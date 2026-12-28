import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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
    const therapy = String(body.therapy ?? "Fisioteràpia").trim();
    const preferredDate = String(body.preferredDate ?? "Flexible").trim();
    const timeSlot = String(body.timeSlot ?? "Indiferent").trim();
    const notes = String(body.notes ?? "").trim();
    const locale = ["ca", "es", "en", "fr"].includes(body.locale) ? body.locale : "ca";

    if (!name || (!email && !phone)) {
      return jsonResponse({ ok: false, error: "Nom i telèfon o correu obligatoris." }, 400);
    }

    const gmailUser = (Deno.env.get("GMAIL_USER") ?? "").trim();
    const gmailAppPassword = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
    const adminRecipient = (
      Deno.env.get("ADMIN_NOTIFICATION_EMAIL") ?? "cat.centre.cat@gmail.com"
    ).trim();

    if (!gmailUser || !gmailAppPassword) {
      return jsonResponse({
        ok: true,
        emailSent: false,
        provider: "stateless-pending-secret",
        note: "Configure GMAIL_USER and GMAIL_APP_PASSWORD in Supabase secrets to send SMTP emails.",
      });
    }

    const nodemailer = await import("npm:nodemailer@6.10.0");
    const transporter = nodemailer.default.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailAppPassword },
    });

    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0F2D3C;">
        <div style="background:#0F2D3C;color:#FFFFFF;padding:20px 24px;border-radius:16px 16px 0 0;">
          <h2 style="margin:0;font-size:20px;">Nova sol·licitud de cita · CAT Centre</h2>
          <p style="margin:6px 0 0;font-size:13px;color:#BDE3F5;">Idioma: ${escapeHtml(locale.toUpperCase())}</p>
        </div>
        <div style="background:#F8F7F4;padding:20px 24px;border:1px solid #D9E2E8;border-top:0;border-radius:0 0 16px 16px;">
          <p><strong>Pacient:</strong> ${escapeHtml(name)}</p>
          <p><strong>Telèfon:</strong> ${escapeHtml(phone || "No indicat")}</p>
          <p><strong>Correu:</strong> ${escapeHtml(email || "No indicat")}</p>
          <p><strong>Teràpia:</strong> ${escapeHtml(therapy)}</p>
          <p><strong>Data preferida:</strong> ${escapeHtml(preferredDate)}</p>
          <p><strong>Franja:</strong> ${escapeHtml(timeSlot)}</p>
          <p><strong>Comentaris:</strong> ${escapeHtml(notes || "Cap comentari addicional")}</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `CAT Centre Web <${gmailUser}>`,
      to: adminRecipient,
      replyTo: email || undefined,
      subject: `[CAT Centre] Sol·licitud de cita: ${name} — ${therapy}`,
      html,
    });

    return jsonResponse({ ok: true, emailSent: true, provider: "gmail" });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Error enviant sol·licitud" },
      500
    );
  }
});
