import { getSupabaseClient } from "@/lib/supabase-client";
import { BUSINESS } from "@/data/business";
import { VERIFIED_REVIEWS } from "@/data/reviews";
import type { GoogleReviewsMeta, ReviewItem } from "@/lib/types";

const DAILY_CACHE_KEY = "cat_reviews_daily_v1";
const DAY_MS = 24 * 60 * 60 * 1000;

interface DailyCachePayload {
  ts: number;
  reviews: ReviewItem[];
  googleMapsUri: string;
}

function readDailyCache(): DailyCachePayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DAILY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyCachePayload;
    if (!parsed || typeof parsed.ts !== "number" || !Array.isArray(parsed.reviews)) return null;
    if (Date.now() - parsed.ts >= DAY_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeDailyCache(payload: DailyCachePayload) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DAILY_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export const reviewsRepository = {
  clearDailyCache(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(DAILY_CACHE_KEY);
    } catch {
      // ignore
    }
  },

  async loadDailyReviews(force = false): Promise<{
    reviews: ReviewItem[];
    googleMapsUri: string;
    fromCache: boolean;
  }> {
    if (!force) {
      const cached = readDailyCache();
      if (cached && cached.reviews.length > 0) {
        return {
          reviews: cached.reviews,
          googleMapsUri: cached.googleMapsUri || BUSINESS.googleMapsUrl,
          fromCache: true,
        };
      }
    }

    // Trigger daily Google sync (edge function enforces 24h cooldown too)
    try {
      await this.triggerGoogleSync(false);
    } catch {
      // Non-blocking fallback
    }

    const [rows, meta] = await Promise.all([
      this.listApproved(),
      this.getGoogleMeta(),
    ]);

    const fallbackRows: ReviewItem[] = VERIFIED_REVIEWS.map((r) => ({
      ...r,
      status: "approved",
      created_at: new Date().toISOString(),
    }));
    const finalReviews = rows.length > 0 ? rows : fallbackRows;
    const finalUri = meta?.google_maps_uri || BUSINESS.googleMapsUrl;

    writeDailyCache({
      ts: Date.now(),
      reviews: finalReviews,
      googleMapsUri: finalUri,
    });

    return { reviews: finalReviews, googleMapsUri: finalUri, fromCache: false };
  },

  async listApproved(): Promise<ReviewItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data ?? []) as ReviewItem[];
  },

  async getGoogleMeta(): Promise<GoogleReviewsMeta | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("google_reviews_meta")
      .select("*")
      .eq("id", "cat-centre")
      .maybeSingle();
    if (error || !data) return null;
    return data as GoogleReviewsMeta;
  },

  async triggerGoogleSync(force = false): Promise<{
    ok: boolean;
    configured?: boolean;
    synced?: boolean;
    cached?: boolean;
    count?: number;
    note?: string;
    error?: string;
  }> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke("sync-google-reviews", {
      body: { force },
    });
    if (error) return { ok: false, error: error.message };
    return data ?? { ok: false, error: "Empty response" };
  },

  async submitWebReview(input: {
    author_name: string;
    therapy_tag: string;
    rating: number;
    quote: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").insert({
      author_name: input.author_name.trim(),
      therapy_tag: input.therapy_tag.trim() || "Fisioteràpia",
      rating: Math.min(5, Math.max(1, input.rating)),
      quote: input.quote.trim(),
      source: "web",
      status: "approved",
    });
    if (error) return { ok: false, error: error.message };
    this.clearDailyCache();
    return { ok: true };
  },

  async listAllAdmin(): Promise<ReviewItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as ReviewItem[];
  },

  async updateStatus(id: string, status: "approved" | "rejected" | "pending"): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    this.clearDailyCache();
  },

  async deleteReview(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) throw new Error(error.message);
    this.clearDailyCache();
  },
};
