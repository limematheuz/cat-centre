import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours cache (1x/day sync)
const DEFAULT_PLACE_ID = "ChIJ91U6aSRYuhIRAescdUPbnho";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ ok: false, error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const googleApiKey = (Deno.env.get("GOOGLE_PLACES_API_KEY") ?? "").trim();
    const configuredPlaceId = (Deno.env.get("GOOGLE_PLACE_ID") ?? "").trim();

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, error: "Missing Supabase env" }, 500);
    }

    const body = await req.json().catch(() => ({}));
    const force = body?.force === true;

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: meta } = await supabase
      .from("google_reviews_meta")
      .select("*")
      .eq("id", "cat-centre")
      .maybeSingle();

    if (!googleApiKey) {
      return jsonResponse({
        ok: true,
        configured: false,
        synced: false,
        rating: meta?.rating ?? 5.0,
        userRatingCount: meta?.user_rating_count ?? 118,
        note: "Set GOOGLE_PLACES_API_KEY in Supabase Edge Function secrets to enable automatic Google Maps sync.",
      });
    }

    // Respect 24h cache unless caller passes force: true
    if (!force && meta?.last_synced_at) {
      const elapsed = Date.now() - new Date(meta.last_synced_at).getTime();
      if (elapsed < COOLDOWN_MS) {
        return jsonResponse({
          ok: true,
          configured: true,
          synced: false,
          cached: true,
          lastSyncedAt: meta.last_synced_at,
          rating: meta.rating,
          userRatingCount: meta.user_rating_count,
          googleMapsUri: meta.google_maps_uri,
        });
      }
    }

    let placeId = configuredPlaceId || meta?.place_id || DEFAULT_PLACE_ID;

    // Auto-discover CAT Centre Place ID via Places API (New) Text Search
    if (!placeId) {
      const searchRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": googleApiKey,
          "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress",
        },
        body: JSON.stringify({
          textQuery: "CAT Centre d'Assistència Terapèutica Carrer del Roser 18 Torroella de Montgrí",
          languageCode: "ca",
          maxResultCount: 1,
        }),
      });
      if (!searchRes.ok) {
        const errText = await searchRes.text();
        return jsonResponse({ ok: false, configured: true, error: `Places search failed: ${errText}` }, 502);
      }
      const searchData = await searchRes.json();
      placeId = searchData?.places?.[0]?.id ?? "";
      if (!placeId) {
        return jsonResponse({ ok: false, configured: true, error: "Place ID not found on Google Maps" }, 404);
      }
    }

    // Fetch live Place Details & latest reviews
    const placeRes = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=ca`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": googleApiKey,
        "X-Goog-FieldMask": "id,displayName,rating,userRatingCount,googleMapsUri,reviews",
      },
    });

    if (!placeRes.ok) {
      const errText = await placeRes.text();
      return jsonResponse({ ok: false, configured: true, error: `Places details failed: ${errText}` }, 502);
    }

    const place = await placeRes.json();
    const nowIso = new Date().toISOString();

    await supabase.from("google_reviews_meta").upsert(
      {
        id: "cat-centre",
        place_id: place.id ?? placeId,
        rating: place.rating ?? 5.0,
        user_rating_count: place.userRatingCount ?? 0,
        google_maps_uri: place.googleMapsUri ?? null,
        last_synced_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "id" }
    );

    const googleReviews = Array.isArray(place.reviews) ? place.reviews : [];
    const rows = googleReviews
      .map((rev: Record<string, any>) => {
        const author = String(rev?.authorAttribution?.displayName ?? "").trim();
        const text = String(rev?.text?.text ?? rev?.originalText?.text ?? "").trim();
        const externalId = String(rev?.name ?? `${placeId}-${author}-${rev?.publishTime ?? ""}`);
        if (!author || !text) return null;
        return {
          external_id: externalId,
          author_name: author,
          author_avatar_url: rev?.authorAttribution?.photoUri ?? null,
          therapy_tag: "Google Maps · Verificat",
          rating: Math.min(5, Math.max(1, Number(rev?.rating ?? 5))),
          quote: text,
          source: "google",
          status: "approved",
          published_at: rev?.publishTime ? new Date(rev.publishTime).toISOString() : nowIso,
          google_maps_uri: rev?.googleMapsUri ?? place.googleMapsUri ?? null,
        };
      })
      .filter(Boolean);

    if (rows.length > 0) {
      const { error: upsertErr } = await supabase
        .from("reviews")
        .upsert(rows, { onConflict: "external_id" });
      if (upsertErr) {
        return jsonResponse({ ok: false, error: upsertErr.message }, 500);
      }
    }

    return jsonResponse({
      ok: true,
      configured: true,
      synced: true,
      count: rows.length,
      rating: place.rating ?? 5.0,
      userRatingCount: place.userRatingCount ?? rows.length,
      googleMapsUri: place.googleMapsUri ?? null,
      lastSyncedAt: nowIso,
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Sync error" },
      500
    );
  }
});
