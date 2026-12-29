import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

// Reads Supabase URL, publishable key, and rotated demo credentials exclusively from .env or process.env
const envFromFile = fs.existsSync(".env")
  ? Object.fromEntries(
      fs
        .readFileSync(".env", "utf8")
        .split("\n")
        .filter((l) => l.includes("="))
        .map((l) => {
          const idx = l.indexOf("=");
          return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
        })
    )
  : {};

const getEnv = (key) => process.env[key] ?? envFromFile[key] ?? "";

const url = getEnv("PUBLIC_SUPABASE_URL");
const anonKey = getEnv("PUBLIC_SUPABASE_ANON_KEY");
const adminEmail = getEnv("DEMO_ADMIN_EMAIL") || "elena@gmail.com";
const adminPass = getEnv("DEMO_ADMIN_PASSWORD");
const workerEmail = getEnv("DEMO_WORKER_EMAIL") || "trab@gmail.com";
const workerPass = getEnv("DEMO_WORKER_PASSWORD");
const activePatEmail = getEnv("DEMO_PATIENT_ACTIVE_EMAIL") || "pac1@gmail.com";
const activePatPass = getEnv("DEMO_PATIENT_ACTIVE_PASSWORD");

if (!url || !anonKey || !adminPass || !workerPass || !activePatPass) {
  console.error("Missing required env vars in .env (PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, DEMO_*_PASSWORD).");
  process.exit(1);
}

function makeClient() {
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

async function createSamplePdfBuffer(title) {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 595 842] /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length 120 >> stream
BT /F1 20 Tf 60 760 Td (${title}) Tj 0 -32 Td /F1 12 Tf (CAT Centre - Torroella de Montgri - Guia d'exercicis privada) Tj ET
endstream endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000310 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
480
%%EOF`;
  return Buffer.from(content, "utf8");
}

async function run() {
  const admin = makeClient();
  const { data: admAuth, error: admErr } = await admin.auth.signInWithPassword({
    email: adminEmail,
    password: adminPass,
  });
  assert(!admErr && admAuth.session, "Admin signs in");

  const pdfCerv = await createSamplePdfBuffer("Guia Cervicals CAT Centre");
  const pdfLumb = await createSamplePdfBuffer("Guia Lumbars CAT Centre");
  const pdfSecret = await createSamplePdfBuffer("Guia Unassigned Secret");

  const up1 = await admin.storage.from("cat-exercise-pdfs").upload("guides/guia-cervicals-nivell-1.pdf", pdfCerv, { contentType: "application/pdf", upsert: true });
  assert(!up1.error, "Admin uploaded guides/guia-cervicals-nivell-1.pdf");
  const up2 = await admin.storage.from("cat-exercise-pdfs").upload("guides/guia-lumbars-cat.pdf", pdfLumb, { contentType: "application/pdf", upsert: true });
  assert(!up2.error, "Admin uploaded guides/guia-lumbars-cat.pdf");
  const up3 = await admin.storage.from("cat-exercise-pdfs").upload("guides/unassigned-secret.pdf", pdfSecret, { contentType: "application/pdf", upsert: true });
  assert(!up3.error, "Admin uploaded guides/unassigned-secret.pdf");

  const { data: admProfiles } = await admin.from("profiles").select("id, login_code, role");
  assert(admProfiles && admProfiles.length >= 4, `Admin reads all profiles (${admProfiles?.length})`);

  const { data: admSubs } = await admin.from("patient_subscriptions").select("patient_id, payment_status");
  assert(admSubs && admSubs.length >= 2, `Admin reads all subscriptions (${admSubs?.length})`);

  const { data: pingData, error: pingErr } = await admin.functions.invoke("admin-manage-users", {
    body: { action: "ping" },
    headers: { Authorization: `Bearer ${admAuth.session.access_token}` },
  });
  assert(!pingErr && pingData?.ok === true, "Admin calls admin-manage-users Edge Function -> 200 OK");

  const pat = makeClient();
  const { data: patAuth, error: patErr } = await pat.auth.signInWithPassword({
    email: activePatEmail,
    password: activePatPass,
  });
  assert(!patErr && patAuth.session, "Active patient signs in");

  const { data: patProfiles } = await pat.from("profiles").select("id");
  assert(patProfiles?.length === 1, `Active patient sees ONLY own profile (count=${patProfiles?.length})`);

  const { data: patSubs } = await pat.from("patient_subscriptions").select("*");
  assert((patSubs?.length ?? 0) === 0, "Active patient sees 0 rows in patient_subscriptions");

  const { data: patExercises } = await pat.from("exercises").select("id, zone_id, level");
  assert(patExercises?.length === 7, `Active patient sees ONLY 7 assigned exercises (got ${patExercises?.length})`);

  const { data: okPdf } = await pat.storage.from("cat-exercise-pdfs").createSignedUrl("guides/guia-cervicals-nivell-1.pdf", 60);
  assert(Boolean(okPdf?.signedUrl), "Active patient gets Signed URL for assigned PDF");

  const { data: badPdf, error: badPdfErr } = await pat.storage.from("cat-exercise-pdfs").createSignedUrl("guides/unassigned-secret.pdf", 60);
  assert(!badPdf?.signedUrl || Boolean(badPdfErr), "Active patient BLOCKED from unassigned PDF");

  const { error: patFnErr } = await pat.functions.invoke("admin-manage-users", {
    body: { action: "ping" },
    headers: { Authorization: `Bearer ${patAuth.session.access_token}` },
  });
  assert(Boolean(patFnErr), "Active patient BLOCKED (403) from admin-manage-users");

  // Dynamically verify expired-patient RLS using pac3@gmail.com (restore afterwards)
  const expTargetProfile = admProfiles.find((p) => p.login_code === "pac3@gmail.com");
  if (expTargetProfile) {
    const futureIso = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
    const pastIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    await admin.functions.invoke("admin-manage-users", {
      body: { action: "update_user", userId: expTargetProfile.id, expiresAt: pastIso },
      headers: { Authorization: `Bearer ${admAuth.session.access_token}` },
    });

    const exp = makeClient();
    const { data: expAuth, error: expErr } = await exp.auth.signInWithPassword({
      email: "pac3@gmail.com",
      password: activePatPass,
    });
    assert(!expErr && expAuth.session, "Expired patient signs in to see expiration screen");

    const { data: expExercises } = await exp.from("exercises").select("id");
    assert((expExercises?.length ?? 0) === 0, `Expired patient sees 0 exercises (RLS blocked, got ${expExercises?.length})`);

    const { data: expPdf } = await exp.storage.from("cat-exercise-pdfs").createSignedUrl("guides/guia-cervicals-nivell-1.pdf", 60);
    assert(!expPdf?.signedUrl, "Expired patient BLOCKED from assigned PDF Signed URL");

    await admin.functions.invoke("admin-manage-users", {
      body: { action: "update_user", userId: expTargetProfile.id, expiresAt: futureIso },
      headers: { Authorization: `Bearer ${admAuth.session.access_token}` },
    });
  }

  const wrk = makeClient();
  const { data: wrkAuth, error: wrkErr } = await wrk.auth.signInWithPassword({
    email: workerEmail,
    password: workerPass,
  });
  assert(!wrkErr && wrkAuth.session, "Worker signs in");

  const { data: wrkProfiles } = await wrk.from("profiles").select("id, expires_at");
  assert(wrkProfiles?.length === 1 && wrkProfiles[0].expires_at === null, "Worker sees ONLY own profile with expires_at = null");

  const { data: wrkSubs } = await wrk.from("patient_subscriptions").select("*");
  assert((wrkSubs?.length ?? 0) === 0, "Worker sees 0 rows in patient_subscriptions");

  const { data: wrkExercises } = await wrk.from("exercises").select("id");
  assert((wrkExercises?.length ?? 0) >= 35, `Worker sees all published exercises across 7 zones × 5 levels (got ${wrkExercises?.length})`);

  const { error: wrkFnErr } = await wrk.functions.invoke("admin-manage-users", {
    body: { action: "ping" },
    headers: { Authorization: `Bearer ${wrkAuth.session.access_token}` },
  });
  assert(Boolean(wrkFnErr), "Worker BLOCKED (403) from admin-manage-users ping");

  const { error: wrkCreateWrkErr } = await wrk.functions.invoke("admin-manage-users", {
    body: { action: "create_user", role: "worker", fullName: "Hack", loginCode: "hack-w@gmail.com" },
    headers: { Authorization: `Bearer ${wrkAuth.session.access_token}` },
  });
  assert(Boolean(wrkCreateWrkErr), "Worker BLOCKED (403) from creating worker accounts");

  // Patient exercise logs & upcoming appointments RPC checks
  const { data: patLogs, error: patLogsErr } = await pat.from("patient_exercise_logs").select("id, pain_score");
  assert(!patLogsErr && Array.isArray(patLogs) && patLogs.length > 0, `Patient reads own seeded exercise logs (${patLogs?.length})`);

  const { data: wrkLogs, error: wrkLogsErr } = await wrk.from("patient_exercise_logs").select("id");
  assert(!wrkLogsErr && Array.isArray(wrkLogs) && wrkLogs.length > 0, `Worker reads patient exercise logs for monitoring (${wrkLogs?.length})`);

  const { data: patAppts, error: patApptsErr } = await pat.rpc("get_my_upcoming_appointments");
  assert(!patApptsErr && Array.isArray(patAppts), "Patient calls get_my_upcoming_appointments RPC");

  // Worker CAN list patient roster for routines (non-billing) and manage assignments
  const { data: wrkRoster, error: wrkRosterErr } = await wrk.rpc("staff_list_patients_for_routines");
  assert(!wrkRosterErr && Array.isArray(wrkRoster) && wrkRoster.length >= 2, `Worker lists patient routine roster (${wrkRoster?.length})`);

  const activePatientId = patAuth.user.id;
  const { data: beforeAssigns } = await wrk
    .from("patient_exercise_assignments")
    .select("id, exercise_id, patient_note")
    .eq("patient_id", activePatientId);
  assert(Array.isArray(beforeAssigns) && beforeAssigns.length >= 1, `Worker reads patient assignments (${beforeAssigns?.length})`);

  // Test worker update on a patient assignment note (restore afterwards)
  if (beforeAssigns && beforeAssigns.length > 0) {
    const sample = beforeAssigns[0];
    const { error: updAssignErr } = await wrk
      .from("patient_exercise_assignments")
      .update({ patient_note: sample.patient_note ?? "" })
      .eq("id", sample.id);
    assert(!updAssignErr, "Worker can update patient assignment note");
  }

  // Test patient self-manage-profile: CAN update full_name, BLOCKED from password / authEmail
  const { data: origPatProfile } = await pat.from("profiles").select("full_name").eq("id", patAuth.user.id).single();
  const { data: patNameUpd, error: patNameErr } = await pat.functions.invoke("self-manage-profile", {
    body: { action: "update_profile", fullName: "Marta Vila Test" },
    headers: { Authorization: `Bearer ${patAuth.session.access_token}` },
  });
  assert(!patNameErr && patNameUpd?.ok === true, "Patient CAN update own full_name");

  // Restore original name immediately
  if (origPatProfile?.full_name) {
    await pat.functions.invoke("self-manage-profile", {
      body: { action: "update_profile", fullName: origPatProfile.full_name },
      headers: { Authorization: `Bearer ${patAuth.session.access_token}` },
    });
  }

  const { error: patEmailBlockErr } = await pat.functions.invoke("self-manage-profile", {
    body: { action: "update_profile", fullName: "Marta", authEmail: "hack@example.com" },
    headers: { Authorization: `Bearer ${patAuth.session.access_token}` },
  });
  assert(Boolean(patEmailBlockErr), "Patient BLOCKED (403) from changing authEmail");

  const { error: patPwBlockErr } = await pat.functions.invoke("self-manage-profile", {
    body: { action: "update_password", newPassword: "NewPassword123!" },
    headers: { Authorization: `Bearer ${patAuth.session.access_token}` },
  });
  assert(Boolean(patPwBlockErr), "Patient BLOCKED (403) from changing password");

  // Test calendar_events slot-locking sync with get_booked_slots
  const testDate = "2027-01-12"; // Tuesday
  const { data: evCreated, error: evErr } = await wrk
    .from("calendar_events")
    .insert({
      title: "TEST_BLOCK_EVENT",
      description: "Automated security check",
      start_at: `${testDate}T09:00:00+01:00`,
      end_at: `${testDate}T11:00:00+01:00`,
      all_day: false,
      color: "amber",
      blocks_public_slots: true,
      created_by: wrkAuth.user.id,
    })
    .select("id")
    .single();
  assert(!evErr && Boolean(evCreated?.id), "Worker created blocking calendar event");

  const { data: booked } = await makeClient().rpc("get_booked_slots", { target_date: testDate });
  const bookedTimes = (booked ?? []).map((r) => r.appointment_time);
  assert(bookedTimes.includes("09:00") && bookedTimes.includes("10:00"), `get_booked_slots includes blocked event slots (${bookedTimes.join(",")})`);

  if (evCreated?.id) {
    const { error: evDelErr } = await wrk.from("calendar_events").delete().eq("id", evCreated.id);
    assert(!evDelErr, "Worker cleaned up own calendar event");
  }

  await admin.storage.from("cat-exercise-pdfs").remove(["guides/unassigned-secret.pdf"]);
  console.log("\nALL RLS, STORAGE SIGNED URL, EDGE FUNCTION, RBAC, PROFILE, AND CALENDAR CHECKS PASSED.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
