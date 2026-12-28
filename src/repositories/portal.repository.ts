import { getSupabaseClient } from "@/lib/supabase-client";
import type { BodyZone, ExerciseItem, UserProfile } from "@/lib/types";

export const PDF_BUCKET = "cat-exercise-pdfs";

export const portalRepository = {
  async loadPortalData(profile: UserProfile): Promise<{ zones: BodyZone[]; exercises: ExerciseItem[] }> {
    const supabase = getSupabaseClient();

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

    // Enrich with personalized notes for patients
    if (profile.role === "patient" && exercises.length > 0) {
      const { data: assignData } = await supabase
        .from("patient_exercise_assignments")
        .select("exercise_id, patient_note")
        .eq("patient_id", profile.id);

      const noteMap = new Map<string, string>();
      for (const row of assignData ?? []) {
        if (row.patient_note) noteMap.set(row.exercise_id, row.patient_note);
      }

      exercises = exercises.map((ex) => ({
        ...ex,
        patient_note: noteMap.get(ex.id) ?? "",
      }));
    }

    const allZones = (zonesData ?? []) as BodyZone[];
    // For patients, only display zones where they actually have assigned exercises
    const accessibleZones =
      profile.role === "patient"
        ? allZones.filter((z) => exercises.some((ex) => ex.zone_id === z.id))
        : allZones;

    return { zones: accessibleZones, exercises };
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
