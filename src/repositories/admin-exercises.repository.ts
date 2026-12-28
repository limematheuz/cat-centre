import { getSupabaseClient } from "@/lib/supabase-client";
import { PDF_BUCKET } from "@/repositories/portal.repository";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import type { BodyZone, ExerciseItem } from "@/lib/types";

export const adminExercisesRepository = {
  async listZonesAndExercises(): Promise<{ zones: BodyZone[]; exercises: ExerciseItem[] }> {
    const supabase = getSupabaseClient();
    const [{ data: zones, error: zErr }, { data: exercises, error: eErr }] = await Promise.all([
      supabase.from("body_zones").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("exercises")
        .select("*")
        .order("zone_id", { ascending: true })
        .order("level", { ascending: true })
        .order("sort_order", { ascending: true }),
    ]);

    if (zErr) throw new Error(zErr.message);
    if (eErr) throw new Error(eErr.message);
    return {
      zones: (zones ?? []) as BodyZone[],
      exercises: (exercises ?? []) as ExerciseItem[],
    };
  },

  async createZone(input: {
    title_ca: string;
    title_es: string;
    title_en?: string;
    title_fr?: string;
    description_ca?: string;
    description_es?: string;
    sort_order: number;
  }): Promise<BodyZone> {
    const supabase = getSupabaseClient();
    const slug = input.title_ca
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const { data, error } = await supabase
      .from("body_zones")
      .insert({
        id: slug,
        slug,
        title_ca: input.title_ca.trim(),
        title_es: input.title_es.trim() || input.title_ca.trim(),
        title_en: input.title_en?.trim() || input.title_es.trim() || input.title_ca.trim(),
        title_fr: input.title_fr?.trim() || input.title_es.trim() || input.title_ca.trim(),
        description_ca: input.description_ca?.trim() ?? "",
        description_es: input.description_es?.trim() ?? "",
        icon_name: "Activity",
        sort_order: input.sort_order,
        is_active: true,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as BodyZone;
  },

  async saveExercise(
    input: Partial<ExerciseItem> & {
      zone_id: string;
      level: number;
      title_ca: string;
      title_es: string;
    }
  ): Promise<ExerciseItem> {
    const supabase = getSupabaseClient();
    const parsedVideo = parseVideoEmbedUrl(input.video_url);

    const payload = {
      zone_id: input.zone_id,
      level: Math.min(5, Math.max(1, Number(input.level))),
      sort_order: Number(input.sort_order ?? 1),
      title_ca: input.title_ca.trim(),
      title_es: input.title_es.trim() || input.title_ca.trim(),
      title_en: (input.title_en ?? "").trim(),
      title_fr: (input.title_fr ?? "").trim(),
      summary_ca: (input.summary_ca ?? "").trim(),
      summary_es: (input.summary_es ?? "").trim(),
      summary_en: (input.summary_en ?? "").trim(),
      summary_fr: (input.summary_fr ?? "").trim(),
      instructions_ca: (input.instructions_ca ?? "").trim(),
      instructions_es: (input.instructions_es ?? "").trim(),
      instructions_en: (input.instructions_en ?? "").trim(),
      instructions_fr: (input.instructions_fr ?? "").trim(),
      dosage: (input.dosage ?? "").trim(),
      video_url: (input.video_url ?? "").trim() || null,
      video_provider: parsedVideo.provider,
      pdf_storage_path: input.pdf_storage_path ?? null,
      pdf_filename: input.pdf_filename ?? null,
      is_published: input.is_published ?? true,
    };

    if (input.id) {
      const { data, error } = await supabase
        .from("exercises")
        .update(payload)
        .eq("id", input.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as ExerciseItem;
    }

    const { data, error } = await supabase
      .from("exercises")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ExerciseItem;
  },

  async deleteExercise(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("exercises").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async uploadExercisePdf(file: File, zoneId: string): Promise<{ path: string; filename: string }> {
    const supabase = getSupabaseClient();
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      throw new Error("Només es permeten fitxers PDF (.pdf).");
    }
    if (file.size > 15 * 1024 * 1024) {
      throw new Error("El PDF supera el límit màxim de 15 MB.");
    }
    const safeName = file.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9._-]+/g, "-");
    const storagePath = `guides/${zoneId}/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage.from(PDF_BUCKET).upload(storagePath, file, {
      contentType: "application/pdf",
      upsert: true,
    });
    if (error) throw new Error(error.message);
    return { path: storagePath, filename: file.name };
  },
};
