import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ ok: false, error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  if (!supabaseUrl || !anonKey || !serviceKey) {
    return jsonResponse({ ok: false, error: "Missing Supabase environment secrets" }, 500);
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ ok: false, error: "No autenticado" }, 401);
  }
  const jwt = authHeader.slice(7).trim();

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser(jwt);
  if (userErr || !userData.user) {
    return jsonResponse({ ok: false, error: "Sesión inválida o caducada" }, 401);
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: profile, error: profErr } = await adminClient
    .from("profiles")
    .select("*")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profErr || !profile || !profile.is_active) {
    return jsonResponse({ ok: false, error: "Perfil inactivo o no encontrado." }, 403);
  }

  if (
    profile.role === "patient" &&
    profile.expires_at &&
    new Date(profile.expires_at).getTime() <= Date.now()
  ) {
    return jsonResponse({ ok: false, error: "Acceso de paciente caducado." }, 403);
  }

  try {
    const body = await req.json();
    const action = String(body.action ?? "");

    if (action === "update_profile") {
      if (profile.role === "patient") {
        if (
          body.authEmail !== undefined ||
          body.password !== undefined ||
          body.phone !== undefined ||
          body.contactEmail !== undefined
        ) {
          return jsonResponse(
            { ok: false, error: "Los pacientes solo pueden modificar su nombre." },
            403
          );
        }

        const fullName = String(body.fullName ?? "").trim();
        if (fullName.length < 2 || fullName.length > 120) {
          return jsonResponse(
            { ok: false, error: "El nombre debe tener entre 2 y 120 caracteres." },
            400
          );
        }

        const { error: authMetaErr } = await adminClient.auth.admin.updateUserById(profile.id, {
          user_metadata: {
            ...(userData.user.user_metadata ?? {}),
            full_name: fullName,
          },
        });
        if (authMetaErr) {
          return jsonResponse({ ok: false, error: authMetaErr.message }, 400);
        }

        const { data: updated, error: updErr } = await adminClient
          .from("profiles")
          .update({ full_name: fullName })
          .eq("id", profile.id)
          .select("*")
          .single();
        if (updErr) {
          return jsonResponse({ ok: false, error: updErr.message }, 400);
        }

        return jsonResponse({ ok: true, profile: updated, emailChanged: false });
      }

      // Admin or Worker self profile update
      const fullName = String(body.fullName ?? profile.full_name).trim();
      if (fullName.length < 2 || fullName.length > 120) {
        return jsonResponse(
          { ok: false, error: "El nombre debe tener entre 2 y 120 caracteres." },
          400
        );
      }

      const phone =
        body.phone !== undefined ? String(body.phone ?? "").trim() || null : profile.phone;
      const contactEmail =
        body.contactEmail !== undefined
          ? String(body.contactEmail ?? "").trim() || null
          : profile.contact_email;

      if (contactEmail && !EMAIL_REGEX.test(contactEmail)) {
        return jsonResponse({ ok: false, error: "Formato de correo de contacto inválido." }, 400);
      }

      let emailChanged = false;
      const profileUpdates: Record<string, unknown> = {
        full_name: fullName,
        phone,
        contact_email: contactEmail,
      };
      const authUpdates: {
        email?: string;
        email_confirm?: boolean;
        user_metadata?: Record<string, unknown>;
      } = {
        user_metadata: {
          ...(userData.user.user_metadata ?? {}),
          full_name: fullName,
        },
      };

      if (body.authEmail !== undefined) {
        const nextEmail = String(body.authEmail ?? "").trim().toLowerCase();
        if (!EMAIL_REGEX.test(nextEmail)) {
          return jsonResponse(
            { ok: false, error: "Formato de correo de acceso inválido." },
            400
          );
        }

        if (nextEmail !== profile.auth_email.toLowerCase()) {
          const { data: existing } = await adminClient
            .from("profiles")
            .select("id")
            .eq("auth_email", nextEmail)
            .neq("id", profile.id)
            .maybeSingle();

          if (existing) {
            return jsonResponse(
              { ok: false, error: "Ese correo de acceso ya está en uso por otro usuario." },
              409
            );
          }

          authUpdates.email = nextEmail;
          authUpdates.email_confirm = true;
          profileUpdates.auth_email = nextEmail;
          if (profile.login_code.includes("@")) {
            profileUpdates.login_code = nextEmail;
          }
          emailChanged = true;
        }
      }

      const { error: authErr } = await adminClient.auth.admin.updateUserById(
        profile.id,
        authUpdates
      );
      if (authErr) {
        return jsonResponse({ ok: false, error: authErr.message }, 400);
      }

      const { data: updated, error: updErr } = await adminClient
        .from("profiles")
        .update(profileUpdates)
        .eq("id", profile.id)
        .select("*")
        .single();
      if (updErr) {
        // Attempt rollback of auth email if DB update failed
        if (emailChanged) {
          await adminClient.auth.admin.updateUserById(profile.id, {
            email: profile.auth_email,
            email_confirm: true,
          });
        }
        return jsonResponse({ ok: false, error: updErr.message }, 400);
      }

      return jsonResponse({ ok: true, profile: updated, emailChanged });
    }

    if (action === "update_password") {
      if (profile.role === "patient") {
        return jsonResponse(
          { ok: false, error: "Los pacientes no pueden cambiar su contraseña." },
          403
        );
      }

      const newPassword = String(body.newPassword ?? "");
      if (newPassword.length < 8) {
        return jsonResponse(
          { ok: false, error: "La nueva contraseña debe tener al menos 8 caracteres." },
          400
        );
      }

      const { error: pwErr } = await adminClient.auth.admin.updateUserById(profile.id, {
        password: newPassword,
      });
      if (pwErr) {
        return jsonResponse({ ok: false, error: pwErr.message }, 400);
      }

      await adminClient
        .from("profiles")
        .update({ last_password_reset_at: new Date().toISOString() })
        .eq("id", profile.id);

      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: `Acción desconocida: ${action}` }, 400);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Error interno" },
      400
    );
  }
});
