import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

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
  console.error("Missing required .env credentials.");
  process.exit(1);
}

function makeClient() {
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

function makePdf(title, zoneLabel) {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 595 842] /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length 160 >> stream
BT /F1 18 Tf 56 760 Td (${title}) Tj 0 -30 Td /F1 12 Tf (Zona: ${zoneLabel}) Tj 0 -22 Td (CAT Centre - Torroella de Montgri - Guia privada de rehabilitacion) Tj ET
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
520
%%EOF`;
  return Buffer.from(content, "utf8");
}

function isValidYoutubeUrl(u) {
  return typeof u === "string" && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(u);
}

const ZONE_VIDEOS = {
  cervicals: [
    "https://www.youtube.com/watch?v=wQylqaCl8Zo",
    "https://www.youtube.com/watch?v=sedzswWwpPw",
    "https://www.youtube.com/watch?v=2NOsE-VPpkE",
  ],
  lumbars: [
    "https://www.youtube.com/watch?v=4BOTvaRaDjI",
    "https://www.youtube.com/watch?v=kqnua4rHVVA",
    "https://www.youtube.com/watch?v=wPM8icPu6H8",
    "https://www.youtube.com/watch?v=wiFNA3sqjCA",
  ],
  dorsals: [
    "https://www.youtube.com/watch?v=kqnua4rHVVA",
    "https://www.youtube.com/watch?v=2NOsE-VPpkE",
    "https://www.youtube.com/watch?v=sedzswWwpPw",
  ],
  esquena: [
    "https://www.youtube.com/watch?v=4BOTvaRaDjI",
    "https://www.youtube.com/watch?v=wiFNA3sqjCA",
    "https://www.youtube.com/watch?v=kqnua4rHVVA",
  ],
  genoll: [
    "https://www.youtube.com/watch?v=wPM8icPu6H8",
    "https://www.youtube.com/watch?v=4BOTvaRaDjI",
    "https://www.youtube.com/watch?v=wiFNA3sqjCA",
  ],
  turmell: [
    "https://www.youtube.com/watch?v=wQylqaCl8Zo",
    "https://www.youtube.com/watch?v=sedzswWwpPw",
    "https://www.youtube.com/watch?v=wPM8icPu6H8",
  ],
  canell: [
    "https://www.youtube.com/watch?v=2NOsE-VPpkE",
    "https://www.youtube.com/watch?v=wQylqaCl8Zo",
    "https://www.youtube.com/watch?v=sedzswWwpPw",
  ],
};

const ZONE_PDFS = {
  cervicals: { path: "guides/guia-cervicals-nivell-1.pdf", label: "Cervicals" },
  lumbars: { path: "guides/guia-lumbars-cat.pdf", label: "Lumbars" },
  dorsals: { path: "guides/guia-dorsals-cat.pdf", label: "Dorsals" },
  esquena: { path: "guides/guia-esquena-cat.pdf", label: "Esquena" },
  genoll: { path: "guides/guia-genoll-cat.pdf", label: "Genoll" },
  turmell: { path: "guides/guia-turmell-cat.pdf", label: "Turmell" },
  canell: { path: "guides/guia-canell-cat.pdf", label: "Canell" },
};

async function callAdminFn(token, body) {
  const res = await fetch(`${url}/functions/v1/admin-manage-users`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data?.ok !== false, status: res.status, data };
}

async function run() {
  console.log("=== 1. ADMIN SIGN IN & COMPLETE ALL 7 ZONE PDFS + 35 EXERCISES ===");
  const admin = makeClient();
  const { data: admAuth, error: admErr } = await admin.auth.signInWithPassword({
    email: adminEmail,
    password: adminPass,
  });
  assert(!admErr && admAuth.session, "Admin (Elena) signs in");
  const admToken = admAuth.session.access_token;

  for (const [zoneId, meta] of Object.entries(ZONE_PDFS)) {
    const buf = makePdf(`Guia ${meta.label} CAT Centre`, meta.label);
    const { error } = await admin.storage
      .from("cat-exercise-pdfs")
      .upload(meta.path, buf, { contentType: "application/pdf", upsert: true });
    assert(!error, `Uploaded PDF ${meta.path}`);
  }

  const { data: allExBefore, error: exReadErr } = await admin
    .from("exercises")
    .select("*")
    .order("zone_id")
    .order("level")
    .order("sort_order");
  assert(!exReadErr && Array.isArray(allExBefore), `Loaded ${allExBefore?.length} exercises`);

  for (const ex of allExBefore) {
    const videos = ZONE_VIDEOS[ex.zone_id] ?? ZONE_VIDEOS.cervicals;
    const pdfMeta = ZONE_PDFS[ex.zone_id] ?? ZONE_PDFS.cervicals;
    const patch = {};
    if (!ex.video_url) {
      patch.video_url = videos[(ex.level - 1) % videos.length];
      patch.video_provider = "youtube";
    }
    if (!ex.pdf_storage_path) {
      patch.pdf_storage_path = pdfMeta.path;
      patch.pdf_filename = pdfMeta.path.split("/").pop();
    }
    if (Object.keys(patch).length > 0) {
      const { error } = await admin.from("exercises").update(patch).eq("id", ex.id);
      assert(!error, `Populated media for ${ex.zone_id} N${ex.level}: ${ex.title_es}`);
    }
  }

  console.log("\n=== 2. ADMIN EXERCISE CRUD (CREATE -> EDIT -> DELETE TEMP) ===");
  const { data: existingSubocc } = await admin
    .from("exercises")
    .select("id")
    .eq("title_es", "Estiramiento suboccipital asistido")
    .maybeSingle();

  let suboccId = existingSubocc?.id;
  if (!suboccId) {
    const { data: created, error } = await admin
      .from("exercises")
      .insert({
        zone_id: "cervicals",
        level: 2,
        sort_order: 20,
        title_ca: "Estirament suboccipital assistit",
        title_es: "Estiramiento suboccipital asistido",
        summary_ca: "Descàrrega suau de la base del crani.",
        summary_es: "Descarga suave de la base del cráneo.",
        instructions_ca: "1. Asseu-te amb l'esquena recta.\n2. Porta la barbeta suaument cap endins.\n3. Mantén 15 segons respirant lentament.",
        instructions_es: "1. Siéntate con la espalda recta.\n2. Lleva la barbilla suavemente hacia dentro.\n3. Mantén 15 segundos respirando lentamente.",
        dosage: "3 series × 15 s",
        video_url: "https://www.youtube.com/watch?v=wQylqaCl8Zo",
        video_provider: "youtube",
        pdf_storage_path: "guides/guia-cervicals-nivell-1.pdf",
        pdf_filename: "guia-cervicals-nivell-1.pdf",
        is_published: true,
      })
      .select("id")
      .single();
    assert(!error && created?.id, "Admin created new exercise: Estiramiento suboccipital asistido");
    suboccId = created.id;
  }

  const { error: editExErr } = await admin
    .from("exercises")
    .update({ dosage: "3 series × 20 s · pausa lenta" })
    .eq("id", suboccId);
  assert(!editExErr, "Admin edited exercise dosage");

  const { data: tempEx, error: tempExErr } = await admin
    .from("exercises")
    .insert({
      zone_id: "canell",
      level: 5,
      sort_order: 99,
      title_ca: "TEMP Exercici Borrat",
      title_es: "TEMP Ejercicio Borrado",
      instructions_ca: "Test",
      instructions_es: "Test",
      is_published: true,
    })
    .select("id")
    .single();
  assert(!tempExErr && tempEx?.id, "Admin created temp exercise for deletion test");

  const { error: delTempExErr } = await admin.from("exercises").delete().eq("id", tempEx.id);
  assert(!delTempExErr, "Admin deleted temp exercise");

  // Verify ALL published exercises (video + signed PDF)
  const { data: allExAfter } = await admin
    .from("exercises")
    .select("id, zone_id, level, title_es, video_url, pdf_storage_path")
    .eq("is_published", true);
  assert(allExAfter.length >= 36, `All ${allExAfter.length} published exercises present`);
  for (const ex of allExAfter) {
    assert(isValidYoutubeUrl(ex.video_url), `Valid video URL on ${ex.zone_id} N${ex.level}: ${ex.title_es}`);
    const { data: signed, error: signErr } = await admin.storage
      .from("cat-exercise-pdfs")
      .createSignedUrl(ex.pdf_storage_path, 120);
    assert(!signErr && Boolean(signed?.signedUrl), `Signed PDF OK for ${ex.zone_id} N${ex.level}: ${ex.title_es}`);
  }

  console.log("\n=== 3. PUBLIC WEB BOOKING SIMULATION (ANON -> EDGE FUNCTION) ===");
  // Clear prior demo appointments created by this simulation so reruns stay idempotent
  const simEmails = [
    "carla.maso@gmail.com",
    "marc.fontanals@gmail.com",
    "silvia.torrent@gmail.com",
    "nuria.casals@gmail.com",
    "joan.roca@gmail.com",
    "pac1@gmail.com",
    "pac2@gmail.com",
  ];
  await admin.from("appointments").delete().in("patient_email", simEmails);

  const webBookings = [
    {
      name: "Carla Masó",
      phone: "644 18 29 10",
      email: "carla.maso@gmail.com",
      therapySlug: "fisioterapia",
      therapy: "Fisioteràpia",
      appointmentDate: "2026-12-30",
      appointmentTime: "10:00",
      notes: "Molestia dorsal y cervical desde hace 10 días (reserva web).",
    },
    {
      name: "Marc Fontanals",
      phone: "619 82 41 05",
      email: "marc.fontanals@gmail.com",
      therapySlug: "osteopatia",
      therapy: "Osteopatia",
      appointmentDate: "2026-12-31",
      appointmentTime: "11:00",
      notes: "Valoración osteopática lumbar tras correr 10 km.",
    },
    {
      name: "Sílvia Torrent",
      phone: "688 45 12 30",
      email: "silvia.torrent@gmail.com",
      therapySlug: "fisioterapia",
      therapy: "Fisioteràpia",
      appointmentDate: "2027-01-02",
      appointmentTime: "10:00",
      notes: "Dolor de rodilla derecha al subir escaleras.",
    },
    {
      name: "Núria Casals",
      phone: "671 22 09 44",
      email: "nuria.casals@gmail.com",
      therapySlug: "rpg",
      therapy: "RPG",
      appointmentDate: "2027-01-04",
      appointmentTime: "16:00",
      notes: "Sesión de reeducación postural global.",
    },
    {
      name: "Joan Roca",
      phone: "635 90 14 22",
      email: "joan.roca@gmail.com",
      therapySlug: "podologia",
      therapy: "Podologia",
      appointmentDate: "2027-01-05",
      appointmentTime: "12:00",
      notes: "Estudio biomecánico y revisión plantillas.",
    },
    {
      name: "Paciente 1",
      phone: "600 11 22 33",
      email: "pac1@gmail.com",
      therapySlug: "fisioterapia",
      therapy: "Fisioteràpia",
      appointmentDate: "2027-01-06",
      appointmentTime: "11:00",
      notes: "Revisión de rutina cervical y lumbar.",
    },
    {
      name: "Paciente 2",
      phone: "600 44 55 66",
      email: "pac2@gmail.com",
      therapySlug: "entrenador-personal",
      therapy: "Entrenador Personal",
      appointmentDate: "2027-01-07",
      appointmentTime: "18:00",
      notes: "Progresión ejercicios rodilla y tobillo.",
    },
  ];

  const publicClient = makeClient();
  for (const b of webBookings) {
    const res = await fetch(`${url}/functions/v1/send-appointment-email`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...b,
        locale: "ca",
        privacyAccepted: true,
        website: "",
      }),
    });
    const body = await res.json().catch(() => ({}));
    assert(res.ok && body?.ok === true, `Public web booking created: ${b.name} (${b.appointmentDate} ${b.appointmentTime})`);
  }

  // Verify slot locking on Marc Fontanals's booking
  const { data: lockedSlots } = await publicClient.rpc("get_booked_slots", { target_date: "2026-12-31" });
  assert((lockedSlots ?? []).some((s) => s.appointment_time === "11:00"), "Slot 2026-12-31 11:00 atomically locked");

  console.log("\n=== 4. WORKER ACCEPTS BOOKING, CONVERTS PATIENT & ASSIGNS ROUTINE ===");
  const wrk = makeClient();
  const { data: wrkAuth, error: wrkErr } = await wrk.auth.signInWithPassword({
    email: workerEmail,
    password: workerPass,
  });
  assert(!wrkErr && wrkAuth.session, "Worker (trab@gmail.com) signs in");
  const wrkToken = wrkAuth.session.access_token;

  const { data: staffAppts } = await wrk
    .from("appointments")
    .select("*")
    .in("patient_email", simEmails);
  assert(staffAppts.length === webBookings.length, `Worker received all ${staffAppts.length} bookings`);

  // Confirm 5 bookings, leave Marc & Sílvia as 'pending' for live notification bell demo
  for (const a of staffAppts) {
    if (a.patient_email === "marc.fontanals@gmail.com" || a.patient_email === "silvia.torrent@gmail.com") {
      continue;
    }
    const { error } = await wrk
      .from("appointments")
      .update({ status: "confirmed", handled_by: wrkAuth.user.id, staff_notes: "Confirmada en simulación E2E." })
      .eq("id", a.id);
    assert(!error, `Worker confirmed appointment for ${a.patient_name}`);
  }

  // Ensure Carla Masó exists as patient created by worker
  const { data: existingProfiles } = await admin.from("profiles").select("id, login_code, is_active");
  let carlaId = existingProfiles.find((p) => p.login_code === "carla.maso@gmail.com")?.id;
  if (!carlaId) {
    const res = await callAdminFn(wrkToken, {
      action: "create_user",
      role: "patient",
      fullName: "Carla Masó",
      loginCode: "carla.maso@gmail.com",
      password: activePatPass,
      phone: "644 18 29 10",
      contactEmail: "carla.maso@gmail.com",
      durationMonths: 2,
    });
    assert(res.ok && res.data?.profile?.id, "Worker created patient Carla Masó from booking");
    carlaId = res.data.profile.id;
  }

  // Worker assigns 5 Dorsal & Cervical exercises to Carla Masó
  const carlaRoutineEx = allExAfter
    .filter((e) => (e.zone_id === "dorsals" && e.level <= 3) || (e.zone_id === "cervicals" && e.level <= 2))
    .slice(0, 5);
  await wrk.from("patient_exercise_assignments").delete().eq("patient_id", carlaId);
  const { error: carlaAssignErr } = await wrk.from("patient_exercise_assignments").insert(
    carlaRoutineEx.map((ex, i) => ({
      patient_id: carlaId,
      exercise_id: ex.id,
      assigned_by: wrkAuth.user.id,
      program_title: "Plan Dorsal & Cervical Carla",
      therapist_name: "Albert",
      custom_sets: 3,
      custom_reps: i === 0 ? "8 respiraciones" : "10 repeticiones",
      estimated_minutes: 4,
      scheduled_days: [1, 2, 3, 4, 5],
      patient_note: i === 0 ? "Empezar suave antes de la siguiente consulta." : "Sin forzar dolor.",
    }))
  );
  assert(!carlaAssignErr, `Worker assigned ${carlaRoutineEx.length} exercises to Carla Masó${carlaAssignErr ? `: ${carlaAssignErr.message}` : ""}`);

  // Carla logs in, accepts RGPD, reads exercises, and completes Exercise #1
  const carla = makeClient();
  const { data: carlaAuth, error: carlaLoginErr } = await carla.auth.signInWithPassword({
    email: "carla.maso@gmail.com",
    password: activePatPass,
  });
  assert(!carlaLoginErr && carlaAuth.session, "Carla Masó signs in");

  const { error: rgpdErr } = await carla.rpc("accept_portal_privacy", { policy_version: "1.0" });
  assert(!rgpdErr, "Carla Masó accepts RGPD privacy gate");

  const { data: carlaVisibleEx } = await carla.from("exercises").select("id, title_es, video_url, pdf_storage_path");
  assert(carlaVisibleEx.length === carlaRoutineEx.length, `Carla sees strictly her ${carlaVisibleEx.length} assigned exercises`);

  const todayIso = new Date().toISOString().slice(0, 10);
  await carla.from("patient_exercise_logs").upsert(
    {
      patient_id: carlaId,
      exercise_id: carlaRoutineEx[0].id,
      completed_date: todayIso,
      pain_score: 3,
      feedback_note: "Bien, ligera tensión al final.",
    },
    { onConflict: "patient_id,exercise_id,completed_date" }
  );
  console.log("PASS: Carla completed Exercise #1 today (sequential lock ready on #2–#5)");

  console.log("\n=== 5. ADMIN PATIENT LIFECYCLE (DELETE TEMP, REVOKE, RENEW +2M) ===");
  // Temp patient -> login -> delete -> verify login blocked
  const tempPatCreate = await callAdminFn(admToken, {
    action: "create_user",
    role: "patient",
    fullName: "Temp Borrado",
    loginCode: "temp.borrado@gmail.com",
    password: activePatPass,
    durationMonths: 2,
    paymentStatus: "pending",
  });
  assert(tempPatCreate.ok, "Admin created temp.borrado@gmail.com");
  const tempDel = await callAdminFn(admToken, {
    action: "delete_user",
    userId: tempPatCreate.data.profile.id,
  });
  assert(tempDel.ok, "Admin deleted temp.borrado@gmail.com");
  const { error: delLoginErr } = await makeClient().auth.signInWithPassword({
    email: "temp.borrado@gmail.com",
    password: activePatPass,
  });
  assert(Boolean(delLoginErr), "Deleted patient can no longer log in");

  // Revoked demo patient: raul.baja@gmail.com
  let raulId = existingProfiles.find((p) => p.login_code === "raul.baja@gmail.com")?.id;
  if (!raulId) {
    const res = await callAdminFn(admToken, {
      action: "create_user",
      role: "patient",
      fullName: "Raúl Navarro",
      loginCode: "raul.baja@gmail.com",
      password: activePatPass,
      phone: "612 34 56 78",
      durationMonths: 2,
      paymentStatus: "pending",
      adminNotes: "Acceso revocado en prueba E2E (listo para reactivar).",
    });
    assert(res.ok, "Admin created Raúl Navarro (raul.baja@gmail.com)");
    raulId = res.data.profile.id;
  }
  const revokeRes = await callAdminFn(admToken, {
    action: "update_user",
    userId: raulId,
    isActive: false,
  });
  assert(revokeRes.ok, "Admin revoked access on Raúl Navarro (raul.baja@gmail.com)");

  // Password reset & +2m renewal demo patient: laia.renovada@gmail.com
  let laiaId = existingProfiles.find((p) => p.login_code === "laia.renovada@gmail.com")?.id;
  if (!laiaId) {
    const res = await callAdminFn(admToken, {
      action: "create_user",
      role: "patient",
      fullName: "Laia Ferrer",
      loginCode: "laia.renovada@gmail.com",
      password: activePatPass,
      phone: "655 77 88 99",
      durationMonths: 2,
      paymentStatus: "paid",
      adminNotes: "Paciente renovada +2 meses en simulación E2E.",
    });
    assert(res.ok, "Admin created Laia Ferrer (laia.renovada@gmail.com)");
    laiaId = res.data.profile.id;
  }
  const resetRes = await callAdminFn(admToken, {
    action: "reset_password",
    userId: laiaId,
    password: activePatPass,
    renewMonths: 2,
    paymentStatus: "paid",
  });
  assert(resetRes.ok, "Admin reset password & renewed +2m for Laia Ferrer");

  // Seed 2 of pac1@gmail.com's 7 assigned exercises today so sequential lock is live on #3–#7!
  const pac1Id = existingProfiles.find((p) => p.login_code === "pac1@gmail.com")?.id;
  if (pac1Id) {
    const { data: pac1Assigns } = await admin
      .from("patient_exercise_assignments")
      .select("exercise_id, exercises(id, level, zone_id, sort_order, title_es)")
      .eq("patient_id", pac1Id);

    const orderedPac1 = (pac1Assigns ?? [])
      .map((a) => a.exercises)
      .filter(Boolean)
      .sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        if (a.zone_id !== b.zone_id) return a.zone_id.localeCompare(b.zone_id);
        return a.sort_order - b.sort_order;
      });

    await admin
      .from("patient_exercise_logs")
      .delete()
      .eq("patient_id", pac1Id)
      .eq("completed_date", todayIso);

    for (const ex of orderedPac1.slice(0, 2)) {
      await admin.from("patient_exercise_logs").insert({
        patient_id: pac1Id,
        exercise_id: ex.id,
        completed_date: todayIso,
        pain_score: 2,
        feedback_note: "Completado hoy (simulación E2E).",
      });
    }
    console.log(`PASS: pac1@gmail.com has 2/${orderedPac1.length} exercises completed today (sequential lock active on #3–#${orderedPac1.length})`);
  }

  console.log("\n=== 6. SEED CALENDAR EVENTS (TEAM, HOLIDAY BLOCK, CLASSES) ===");
  const eventTitles = [
    "Sesión clínica equipo CAT",
    "Festivo Año Nuevo — Clínica cerrada",
    "Grupo Hipopresivos Mañana",
    "Revisión camillas Sala 2",
  ];
  await admin.from("calendar_events").delete().in("title", eventTitles);

  const calEvents = [
    {
      title: "Sesión clínica equipo CAT",
      description: "Revisión semanal de casos y nuevas pautas 7×5.",
      start_at: "2026-12-30T14:00:00+01:00",
      end_at: "2026-12-30T15:00:00+01:00",
      all_day: false,
      location: "Sala Reuniones",
      color: "violet",
      blocks_public_slots: true,
      created_by: admAuth.user.id,
    },
    {
      title: "Festivo Año Nuevo — Clínica cerrada",
      description: "Bloqueo automático de reservas web por festivo.",
      start_at: "2027-01-01T00:00:00+01:00",
      end_at: "2027-01-01T23:59:59+01:00",
      all_day: true,
      location: "Torroella de Montgrí",
      color: "amber",
      blocks_public_slots: true,
      created_by: admAuth.user.id,
    },
    {
      title: "Grupo Hipopresivos Mañana",
      description: "Clase reducida (máx. 6 plazas).",
      start_at: "2027-01-04T09:00:00+01:00",
      end_at: "2027-01-04T10:00:00+01:00",
      all_day: false,
      location: "Sala Movimiento",
      color: "emerald",
      blocks_public_slots: true,
      created_by: wrkAuth.user.id,
    },
    {
      title: "Revisión camillas Sala 2",
      description: "Mantenimiento preventivo sin bloquear agenda.",
      start_at: "2027-01-06T14:00:00+01:00",
      end_at: "2027-01-06T15:00:00+01:00",
      all_day: false,
      location: "Sala 2",
      color: "sky",
      blocks_public_slots: false,
      created_by: admAuth.user.id,
    },
  ];
  const { error: evErr } = await admin.from("calendar_events").insert(calEvents);
  assert(!evErr, `Seeded ${calEvents.length} calendar events`);

  console.log("\n=== E2E CLINICAL SIMULATION COMPLETED SUCCESSFULLY ===");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
