import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const INTERNAL_EMAIL_DOMAIN = "pacients.catcentre.local";
const CODE_REGEX = /^[a-z0-9._-]{3,40}$/;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

function generateReadablePassword(): string {
  const digits = "23456789";
  const letters = "abcdefghjkmnpqrstuvwxyz";
  const upper = "ABCDEFGHJKMNPQRSTUVWXYZ";
  const pick = (pool: string, count: number) => {
    const arr = new Uint32Array(count);
    crypto.getRandomValues(arr);
    let out = "";
    for (let i = 0; i < count; i++) out += pool[arr[i] % pool.length];
    return out;
  };
  return `Cat-${pick(digits, 4)}-${pick(upper, 1)}${pick(letters, 3)}`;
}

function normalizeIdentifier(raw: string): { loginCode: string; authEmail: string } {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) throw new Error("Codi d'usuari o email obligatori.");
  if (trimmed.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new Error("Format de correu electrònic invàlid.");
    }
    const localPart = trimmed.split("@")[0].replace(/[^a-z0-9._-]/g, "-");
    return { loginCode: trimmed.slice(0, 120) || localPart.slice(0, 40), authEmail: trimmed };
  }
  const clean = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
  if (!CODE_REGEX.test(clean)) {
    throw new Error("El codi d'usuari ha de tenir 3-40 caràcters (lletres, números, ., _, -).");
  }
  return { loginCode: clean, authEmail: `${clean}@${INTERNAL_EMAIL_DOMAIN}` };
}

function addMonthsIso(from: Date, months: number): string {
  const d = new Date(from.getTime());
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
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
    return jsonResponse({ ok: false, error: "No autenticat" }, 401);
  }
  const jwt = authHeader.slice(7).trim();

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser(jwt);
  if (userErr || !userData.user) {
    return jsonResponse({ ok: false, error: "Sessió invàlida o caducada" }, 401);
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Verify caller is an active admin OR active worker (worker is strictly restricted below)
  const callerRoleMeta = userData.user.app_metadata?.role;
  const { data: callerProfile } = await adminClient
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", userData.user.id)
    .maybeSingle();

  const isActiveAdmin =
    callerRoleMeta === "admin" &&
    callerProfile?.role === "admin" &&
    callerProfile.is_active === true;
  const isActiveWorker =
    callerRoleMeta === "worker" &&
    callerProfile?.role === "worker" &&
    callerProfile.is_active === true;

  if (!isActiveAdmin && !isActiveWorker) {
    return jsonResponse({ ok: false, error: "Permís denegat. Només equip autoritzat." }, 403);
  }

  try {
    const body = await req.json();
    const action = String(body.action ?? "");

    // Workers may ONLY create new patient accounts (never ping, admin/worker creation, edit, reset, or delete)
    if (isActiveWorker) {
      const requestedRole = body.role === "admin" ? "admin" : body.role === "worker" ? "worker" : "patient";
      if (action !== "create_user" || requestedRole !== "patient") {
        return jsonResponse({ ok: false, error: "Permís denegat. Només administradors." }, 403);
      }
    }

    if (action === "ping") {
      return jsonResponse({ ok: true, adminId: callerProfile!.id });
    }

    if (action === "create_user") {
      const role = body.role === "admin" ? "admin" : body.role === "worker" ? "worker" : "patient";
      const fullName = String(body.fullName ?? "").trim();
      if (!fullName) return jsonResponse({ ok: false, error: "El nom complet és obligatori." }, 400);

      const { loginCode, authEmail: derivedAuthEmail } = normalizeIdentifier(String(body.loginCode ?? ""));
      const customAuthEmail = String(body.authEmail ?? "").trim().toLowerCase();
      if (customAuthEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customAuthEmail)) {
        return jsonResponse({ ok: false, error: "Format de correu d'accés invàlid." }, 400);
      }
      const authEmail = customAuthEmail || derivedAuthEmail;
      const customPassword = String(body.password ?? "").trim();
      const generatedPassword = customPassword.length >= 6 ? customPassword : generateReadablePassword();
      const durationMonths = Math.min(24, Math.max(1, Number(body.durationMonths ?? 2)));
      const now = new Date();
      const expiresAt = role === "patient" ? addMonthsIso(now, durationMonths) : null;
      const paymentStatus = isActiveAdmin && role === "patient" && ["paid", "pending", "exempt"].includes(body.paymentStatus)
        ? body.paymentStatus
        : "pending";
      const phone = String(body.phone ?? "").trim() || null;
      const contactEmail = String(body.contactEmail ?? "").trim() || null;
      const adminNotes = String(body.adminNotes ?? "").trim();

      const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
        email: authEmail,
        password: generatedPassword,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: { full_name: fullName, login_code: loginCode },
      });

      if (createAuthErr || !createdAuth.user) {
        return jsonResponse({ ok: false, error: createAuthErr?.message ?? "No s'ha pogut crear l'usuari." }, 400);
      }

      const newUserId = createdAuth.user.id;
      const { data: profile, error: profErr } = await adminClient
        .from("profiles")
        .insert({
          id: newUserId,
          role,
          full_name: fullName,
          login_code: loginCode,
          auth_email: authEmail,
          contact_email: contactEmail,
          phone,
          is_active: true,
          first_enrolled_at: now.toISOString(),
          access_starts_at: now.toISOString(),
          expires_at: expiresAt,
          last_password_reset_at: now.toISOString(),
        })
        .select("*")
        .single();

      if (profErr) {
        await adminClient.auth.admin.deleteUser(newUserId);
        return jsonResponse({ ok: false, error: profErr.message }, 400);
      }

      let subscription = null;
      if (role === "patient") {
        const { data: sub } = await adminClient
          .from("patient_subscriptions")
          .insert({
            patient_id: newUserId,
            payment_status: paymentStatus,
            last_paid_at: paymentStatus === "paid" ? now.toISOString() : null,
            paid_until: paymentStatus === "paid" ? expiresAt : null,
            renewal_count: 0,
            duration_months: durationMonths,
            admin_notes: adminNotes,
          })
          .select("*")
          .single();
        subscription = sub;
      }

      if (role === "patient" && Array.isArray(body.exerciseIds) && body.exerciseIds.length > 0) {
        const rows = body.exerciseIds.map((exerciseId: string) => ({
          patient_id: newUserId,
          exercise_id: exerciseId,
          assigned_by: callerProfile.id,
        }));
        await adminClient.from("patient_exercise_assignments").insert(rows);
      }

      return jsonResponse({ ok: true, profile, subscription, generatedPassword });
    }

    if (action === "reset_password") {
      const userId = String(body.userId ?? "");
      if (!userId) return jsonResponse({ ok: false, error: "userId obligatori." }, 400);

      const { data: target, error: targetErr } = await adminClient
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (targetErr || !target) return jsonResponse({ ok: false, error: "Usuari no trobat." }, 404);

      const customPassword = String(body.password ?? "").trim();
      const generatedPassword = customPassword.length >= 6 ? customPassword : generateReadablePassword();
      const now = new Date();
      const renewMonths = target.role === "patient" ? Number(body.renewMonths ?? 2) : 0;

      const { error: pwErr } = await adminClient.auth.admin.updateUserById(userId, {
        password: generatedPassword,
        ban_duration: "none",
      });
      if (pwErr) return jsonResponse({ ok: false, error: pwErr.message }, 400);

      let newExpiresAt = target.expires_at;
      let newRenewalCount = 0;

      if (target.role === "patient" && renewMonths > 0) {
        const baseDate = target.expires_at && new Date(target.expires_at) > now
          ? new Date(target.expires_at)
          : now;
        newExpiresAt = addMonthsIso(baseDate, renewMonths);
      }

      await adminClient
        .from("profiles")
        .update({
          is_active: true,
          access_starts_at: target.role === "patient" && renewMonths > 0 ? now.toISOString() : target.access_starts_at,
          expires_at: target.role === "worker" ? null : newExpiresAt,
          last_password_reset_at: now.toISOString(),
        })
        .eq("id", userId);

      if (target.role === "patient") {
        const { data: existingSub } = await adminClient
          .from("patient_subscriptions")
          .select("*")
          .eq("patient_id", userId)
          .maybeSingle();

        newRenewalCount = (existingSub?.renewal_count ?? 0) + (renewMonths > 0 ? 1 : 0);
        const paymentStatus = ["paid", "pending", "exempt"].includes(body.paymentStatus)
          ? body.paymentStatus
          : (existingSub?.payment_status ?? "pending");

        await adminClient
          .from("patient_subscriptions")
          .upsert({
            patient_id: userId,
            payment_status: paymentStatus,
            last_paid_at: paymentStatus === "paid" ? now.toISOString() : (existingSub?.last_paid_at ?? null),
            paid_until: paymentStatus === "paid" ? newExpiresAt : (existingSub?.paid_until ?? null),
            renewal_count: newRenewalCount,
            duration_months: renewMonths > 0 ? renewMonths : (existingSub?.duration_months ?? 2),
            admin_notes: existingSub?.admin_notes ?? "",
          });
      }

      return jsonResponse({
        ok: true,
        generatedPassword,
        expiresAt: target.role === "worker" ? null : newExpiresAt,
        renewalCount: newRenewalCount,
      });
    }

    if (action === "update_user") {
      const userId = String(body.userId ?? "");
      if (!userId) return jsonResponse({ ok: false, error: "userId obligatori." }, 400);

      const { data: target } = await adminClient
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (!target) return jsonResponse({ ok: false, error: "Usuari no trobat." }, 404);

      const updates: Record<string, unknown> = {};
      if (typeof body.fullName === "string" && body.fullName.trim()) updates.full_name = body.fullName.trim();
      if (body.phone !== undefined) updates.phone = String(body.phone ?? "").trim() || null;
      if (body.contactEmail !== undefined) updates.contact_email = String(body.contactEmail ?? "").trim() || null;
      if (typeof body.isActive === "boolean") updates.is_active = body.isActive;
      if (target.role === "patient" && body.expiresAt !== undefined) {
        updates.expires_at = body.expiresAt ? new Date(body.expiresAt).toISOString() : null;
      }

      const authUpdates: { email?: string; email_confirm?: boolean; ban_duration?: string } = {};
      if (typeof body.authEmail === "string" && body.authEmail.trim()) {
        const nextEmail = body.authEmail.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
          return jsonResponse({ ok: false, error: "Format de correu d'accés invàlid." }, 400);
        }
        if (nextEmail !== target.auth_email.toLowerCase()) {
          const { data: existing } = await adminClient
            .from("profiles")
            .select("id")
            .eq("auth_email", nextEmail)
            .neq("id", userId)
            .maybeSingle();
          if (existing) {
            return jsonResponse({ ok: false, error: "Aquest correu d'accés ja està en ús." }, 409);
          }
          authUpdates.email = nextEmail;
          authUpdates.email_confirm = true;
          updates.auth_email = nextEmail;
          if (target.login_code.includes("@")) {
            updates.login_code = nextEmail;
          }
        }
      }

      if (typeof body.isActive === "boolean" && target.role !== "admin") {
        authUpdates.ban_duration = body.isActive ? "none" : "876000h";
      }

      if (Object.keys(authUpdates).length > 0) {
        const { error: authUpdErr } = await adminClient.auth.admin.updateUserById(userId, authUpdates);
        if (authUpdErr) return jsonResponse({ ok: false, error: authUpdErr.message }, 400);
      }

      if (Object.keys(updates).length > 0) {
        const { error: updErr } = await adminClient.from("profiles").update(updates).eq("id", userId);
        if (updErr) return jsonResponse({ ok: false, error: updErr.message }, 400);
      }

      if (target.role === "patient" && body.subscription) {
        const sub = body.subscription;
        const { data: existingSub } = await adminClient
          .from("patient_subscriptions")
          .select("*")
          .eq("patient_id", userId)
          .maybeSingle();

        const paymentStatus = ["paid", "pending", "exempt"].includes(sub.paymentStatus)
          ? sub.paymentStatus
          : (existingSub?.payment_status ?? "pending");

        const nowIso = new Date().toISOString();
        await adminClient.from("patient_subscriptions").upsert({
          patient_id: userId,
          payment_status: paymentStatus,
          last_paid_at: paymentStatus === "paid" && existingSub?.payment_status !== "paid"
            ? nowIso
            : (existingSub?.last_paid_at ?? null),
          paid_until: sub.paidUntil ?? existingSub?.paid_until ?? null,
          renewal_count: existingSub?.renewal_count ?? 0,
          duration_months: Number(sub.durationMonths ?? existingSub?.duration_months ?? 2),
          admin_notes: typeof sub.adminNotes === "string" ? sub.adminNotes : (existingSub?.admin_notes ?? ""),
        });
      }

      return jsonResponse({ ok: true });
    }

    if (action === "set_assignments") {
      const patientId = String(body.patientId ?? "");
      const assignments: Array<{ exerciseId: string; patientNote?: string }> = Array.isArray(body.assignments)
        ? body.assignments
        : [];
      if (!patientId) return jsonResponse({ ok: false, error: "patientId obligatori." }, 400);

      const { error: delErr } = await adminClient
        .from("patient_exercise_assignments")
        .delete()
        .eq("patient_id", patientId);
      if (delErr) return jsonResponse({ ok: false, error: delErr.message }, 400);

      if (assignments.length > 0) {
        const rows = assignments.map((item) => ({
          patient_id: patientId,
          exercise_id: item.exerciseId,
          patient_note: String(item.patientNote ?? "").trim(),
          assigned_by: callerProfile.id,
        }));
        const { error: insErr } = await adminClient
          .from("patient_exercise_assignments")
          .insert(rows);
        if (insErr) return jsonResponse({ ok: false, error: insErr.message }, 400);
      }

      return jsonResponse({ ok: true, count: assignments.length });
    }

    if (action === "delete_user") {
      const userId = String(body.userId ?? "");
      if (!userId) return jsonResponse({ ok: false, error: "userId obligatori." }, 400);
      if (userId === callerProfile.id) {
        return jsonResponse({ ok: false, error: "No pots eliminar el teu propi compte administrador." }, 400);
      }
      const { error: delErr } = await adminClient.auth.admin.deleteUser(userId);
      if (delErr) return jsonResponse({ ok: false, error: delErr.message }, 400);
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: `Acció desconeguda: ${action}` }, 400);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Error intern" },
      400
    );
  }
});
