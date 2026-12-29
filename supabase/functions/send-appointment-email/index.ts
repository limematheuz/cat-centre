import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const WEEKDAY_SLOTS = [
  "09:00", "10:00", "11:00", "12:00", "13:00",
  "14:00", "15:00", "16:00", "17:00", "18:00",
];
const SATURDAY_SLOTS = ["10:00", "11:00", "12:00", "13:00"];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ ok: false, error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    // Honeypot anti-spam
    if (body.website && String(body.website).trim() !== "") {
      return jsonResponse({ ok: true, skipped: true });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const therapySlug = String(body.therapySlug ?? "fisioterapia").trim().slice(0, 60);
    const therapy = String(body.therapy ?? "Fisioteràpia").trim().slice(0, 100);
    const appointmentDate = String(body.appointmentDate ?? "").trim();
    const appointmentTime = String(body.appointmentTime ?? "").trim();
    const notes = String(body.notes ?? "").trim().slice(0, 1200);
    const locale = ["ca", "es", "en", "fr"].includes(body.locale) ? body.locale : "ca";
    const privacyAccepted = body.privacyAccepted === true;

    if (!privacyAccepted) {
      return jsonResponse({ ok: false, error: "Cal acceptar la política de privacitat (RGPD)." }, 400);
    }

    if (name.length < 2 || name.length > 120) {
      return jsonResponse({ ok: false, error: "Nom obligatori (mínim 2 caràcters)." }, 400);
    }
    if (phone.length < 6 || phone.length > 40) {
      return jsonResponse({ ok: false, error: "Telèfon obligatori." }, 400);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return jsonResponse({ ok: false, error: "Data no vàlida." }, 400);
    }
    if (!/^[0-2][0-9]:[0-5][0-9]$/.test(appointmentTime)) {
      return jsonResponse({ ok: false, error: "Hora no vàlida." }, 400);
    }

    // Validate day of week & clinic hours (UTC noon avoids timezone drift)
    const parsedDate = new Date(`${appointmentDate}T12:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return jsonResponse({ ok: false, error: "Data no vàlida." }, 400);
    }
    const dayOfWeek = parsedDate.getUTCDay();
    if (dayOfWeek === 0) {
      return jsonResponse({ ok: false, error: "El centre roman tancat els diumenges." }, 400);
    }
    const allowedSlots = dayOfWeek === 6 ? SATURDAY_SLOTS : WEEKDAY_SLOTS;
    if (!allowedSlots.includes(appointmentTime)) {
      return jsonResponse({ ok: false, error: "Hora fora de l'horari del centre." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, error: "Missing Supabase env" }, 500);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Respect both active appointments AND blocking calendar events
    const { data: bookedSlots } = await supabase.rpc("get_booked_slots", {
      target_date: appointmentDate,
    });
    if (
      Array.isArray(bookedSlots) &&
      bookedSlots.some((row: { appointment_time?: string }) => row.appointment_time === appointmentTime)
    ) {
      return jsonResponse({
        ok: false,
        code: "SLOT_TAKEN",
        error: "Aquesta hora no està disponible. Si us plau, tria una altra hora.",
      });
    }

    // Atomic insert — unique partial index enforces single active booking per date + time!
    const { data: inserted, error: insertError } = await supabase
      .from("appointments")
      .insert({
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        therapy_slug: therapySlug || "fisioterapia",
        therapy_title: therapy,
        patient_name: name,
        patient_phone: phone,
        patient_email: email || null,
        notes,
        locale,
        status: "pending",
        privacy_accepted_at: new Date().toISOString(),
        privacy_version: "1.0",
      })
      .select("id")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return jsonResponse({
          ok: false,
          code: "SLOT_TAKEN",
          error: "Aquesta hora acaba de ser reservada. Si us plau, tria una altra hora.",
        });
      }
      return jsonResponse({ ok: false, error: insertError.message }, 500);
    }

    const gmailUser = (Deno.env.get("GMAIL_USER") ?? "").trim();
    const gmailAppPassword = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
    const adminRecipient = (
      Deno.env.get("ADMIN_NOTIFICATION_EMAIL") ?? "cat.centre.cat@gmail.com"
    ).trim();

    let emailSent = false;
    if (gmailUser && gmailAppPassword) {
      try {
        const nodemailer = await import("npm:nodemailer@6.10.0");
        const transporter = nodemailer.default.createTransport({
          service: "gmail",
          auth: { user: gmailUser, pass: gmailAppPassword },
        });

        const html = `
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0F2D3C;">
            <div style="background:#0D3B66;color:#FFFFFF;padding:20px 24px;border-radius:16px 16px 0 0;">
              <h2 style="margin:0;font-size:20px;">Nova cita reservada · CAT Centre</h2>
              <p style="margin:6px 0 0;font-size:13px;color:#D8EFEA;">${escapeHtml(appointmentDate)} · ${escapeHtml(appointmentTime)} h · Idioma: ${escapeHtml(locale.toUpperCase())}</p>
            </div>
            <div style="background:#FAF8F4;padding:20px 24px;border:1px solid #DCD5C9;border-top:0;border-radius:0 0 16px 16px;">
              <p><strong>Pacient:</strong> ${escapeHtml(name)}</p>
              <p><strong>Telèfon:</strong> ${escapeHtml(phone)}</p>
              <p><strong>Correu:</strong> ${escapeHtml(email || "No indicat")}</p>
              <p><strong>Teràpia:</strong> ${escapeHtml(therapy)}</p>
              <p><strong>Data i hora bloquejada:</strong> ${escapeHtml(appointmentDate)} a les ${escapeHtml(appointmentTime)} h</p>
              <p><strong>Comentaris:</strong> ${escapeHtml(notes || "Cap comentari addicional")}</p>
              <p style="margin-top:16px;font-size:12px;color:#4A5D70;">L'hora ha quedat bloquejada automàticament a la web. Gestiona la confirmació o cancel·lació des del panell d'admin o portal de treballadors.</p>
            </div>
          </div>
        `;

        await transporter.sendMail({
          from: `CAT Centre Web <${gmailUser}>`,
          to: adminRecipient,
          replyTo: email || undefined,
          subject: `[CAT Centre] Cita ${appointmentDate} ${appointmentTime} — ${name} (${therapy})`,
          html,
        });
        emailSent = true;
      } catch {
        // Appointment is already safely persisted and slot-locked even if SMTP fails
        emailSent = false;
      }
    }

    return jsonResponse({
      ok: true,
      appointmentId: inserted?.id ?? null,
      emailSent,
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Error reservant cita" },
      500
    );
  }
});
