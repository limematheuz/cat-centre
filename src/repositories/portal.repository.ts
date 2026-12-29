import { getSupabaseClient } from "@/lib/supabase-client";
import type {
  BodyZone,
  ExerciseItem,
  PatientAssignment,
  PatientExerciseLog,
  PatientUpcomingAppointment,
  UserProfile,
} from "@/lib/types";

export const PDF_BUCKET = "cat-exercise-pdfs";

export interface PatientPortalBundle {
  zones: BodyZone[];
  exercises: ExerciseItem[];
  assignments: PatientAssignment[];
  logs: PatientExerciseLog[];
  appointments: PatientUpcomingAppointment[];
}

export const portalRepository = {
  async loadPortalData(profile: UserProfile): Promise<{ zones: BodyZone[]; exercises: ExerciseItem[] }> {
    const bundle = await this.loadFullPatientBundle(profile);
    return { zones: bundle.zones, exercises: bundle.exercises };
  },

  async loadFullPatientBundle(profile: UserProfile): Promise<PatientPortalBundle> {
    const supabase = getSupabaseClient();
    const sinceDate = new Date(Date.now() - 35 * 86400000).toISOString().slice(0, 10);

    const [{ data: zonesData, error: zErr }, { data: exData, error: eErr }] = await Promise.all([
      supabase.from("body_zones").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
      supabase
        .from("exercises")
        .select("*")
        .eq("is_published", true)
        .order("level", { ascending: true })
        .order("sort_order", { ascending: true }),
    ]);

    if (zErr) throw new Error(zErr.message);
    if (eErr) throw new Error(eErr.message);

    let exercises = (exData ?? []) as ExerciseItem[];
    let assignments: PatientAssignment[] = [];
    let logs: PatientExerciseLog[] = [];
    let appointments: PatientUpcomingAppointment[] = [];

    if (profile.role === "patient") {
      const [{ data: assignData }, { data: logsData }, { data: apptsData }] = await Promise.all([
        supabase
          .from("patient_exercise_assignments")
          .select("*")
          .eq("patient_id", profile.id),
        supabase
          .from("patient_exercise_logs")
          .select("*")
          .eq("patient_id", profile.id)
          .gte("completed_date", sinceDate)
          .order("completed_date", { ascending: false }),
        supabase.rpc("get_my_upcoming_appointments"),
      ]);

      assignments = (assignData ?? []) as PatientAssignment[];
      logs = (logsData ?? []) as PatientExerciseLog[];
      appointments = Array.isArray(apptsData)
        ? (apptsData as PatientUpcomingAppointment[])
        : [];

      const assignMap = new Map<string, PatientAssignment>();
      for (const row of assignments) assignMap.set(row.exercise_id, row);

      exercises = exercises.map((ex) => {
        const a = assignMap.get(ex.id);
        return {
          ...ex,
          patient_note: a?.patient_note ?? "",
          custom_sets: a?.custom_sets ?? 3,
          custom_reps: a?.custom_reps ?? ex.dosage ?? "10 reps",
          estimated_minutes: a?.estimated_minutes ?? 4,
          scheduled_days: a?.scheduled_days ?? [1, 2, 3, 4, 5],
          therapist_name: a?.therapist_name ?? "Pere Pallejà",
          program_title: a?.program_title ?? "Plan de Recuperación Activa",
        };
      });
    }

    const allZones = (zonesData ?? []) as BodyZone[];
    const accessibleZones =
      profile.role === "patient"
        ? allZones.filter((z) => exercises.some((ex) => ex.zone_id === z.id))
        : allZones;

    return { zones: accessibleZones, exercises, assignments, logs, appointments };
  },

  async logExerciseCompletion(input: {
    patientId: string;
    exerciseId: string;
    completedDate: string;
    painScore: number | null;
    feedbackNote?: string;
  }): Promise<PatientExerciseLog> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("patient_exercise_logs")
      .upsert(
        {
          patient_id: input.patientId,
          exercise_id: input.exerciseId,
          completed_date: input.completedDate,
          pain_score: input.painScore,
          feedback_note: (input.feedbackNote ?? "").trim(),
        },
        { onConflict: "patient_id,exercise_id,completed_date" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as PatientExerciseLog;
  },

  async unlogExerciseCompletion(
    patientId: string,
    exerciseId: string,
    completedDate: string
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("patient_exercise_logs")
      .delete()
      .eq("patient_id", patientId)
      .eq("exercise_id", exerciseId)
      .eq("completed_date", completedDate);
    if (error) throw new Error(error.message);
  },

  async createPdfSignedUrl(storagePath: string, expiresInSeconds = 900): Promise<string> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(PDF_BUCKET)
      .createSignedUrl(storagePath, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw new Error(error?.message ?? "No s'ha pogut generar l'enllaç segur del PDF.");
    }
    return data.signedUrl;
  },
};
