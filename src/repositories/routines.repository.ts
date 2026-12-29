import { getSupabaseClient } from "@/lib/supabase-client";
import type {
  PatientAssignment,
  PatientExerciseLog,
  StaffRoutinePatientRow,
} from "@/lib/types";

export interface AssignmentSaveInput {
  exerciseId: string;
  patientNote?: string;
  customSets?: number;
  customReps?: string;
  estimatedMinutes?: number;
  scheduledDays?: number[];
  therapistName?: string;
  programTitle?: string;
}

export const routinesRepository = {
  async listPatientsForRoutines(): Promise<StaffRoutinePatientRow[]> {
    const supabase = getSupabaseClient();
    const sinceDate = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);

    const [{ data: roster, error: rErr }, { data: assigns, error: aErr }, { data: logs }] =
      await Promise.all([
        supabase.rpc("staff_list_patients_for_routines"),
        supabase.from("patient_exercise_assignments").select("*"),
        supabase
          .from("patient_exercise_logs")
          .select("*")
          .gte("completed_date", sinceDate)
          .order("completed_date", { ascending: false }),
      ]);

    if (rErr) throw new Error(rErr.message);
    if (aErr) throw new Error(aErr.message);

    const assignMap = new Map<string, PatientAssignment[]>();
    for (const a of (assigns ?? []) as PatientAssignment[]) {
      const list = assignMap.get(a.patient_id) ?? [];
      list.push(a);
      assignMap.set(a.patient_id, list);
    }

    const logMap = new Map<string, PatientExerciseLog[]>();
    for (const l of (logs ?? []) as PatientExerciseLog[]) {
      const list = logMap.get(l.patient_id) ?? [];
      list.push(l);
      logMap.set(l.patient_id, list);
    }

    return ((roster ?? []) as Array<{
      id: string;
      full_name: string;
      login_code: string;
      is_active: boolean;
      first_enrolled_at: string;
      expires_at: string | null;
    }>).map((p) => ({
      ...p,
      assignments: assignMap.get(p.id) ?? [],
      recentLogs: logMap.get(p.id) ?? [],
    }));
  },

  async setPatientAssignments(
    patientId: string,
    assignments: AssignmentSaveInput[],
    assignedBy?: string
  ): Promise<{ ok: boolean; count: number }> {
    const supabase = getSupabaseClient();
    const { data: existing, error: exErr } = await supabase
      .from("patient_exercise_assignments")
      .select("id, exercise_id")
      .eq("patient_id", patientId);
    if (exErr) throw new Error(exErr.message);

    const keepIds = new Set(assignments.map((a) => a.exerciseId));
    const toDelete = (existing ?? [])
      .filter((row) => !keepIds.has(row.exercise_id))
      .map((row) => row.id);

    if (toDelete.length > 0) {
      const { error: delErr } = await supabase
        .from("patient_exercise_assignments")
        .delete()
        .in("id", toDelete);
      if (delErr) throw new Error(delErr.message);
    }

    if (assignments.length > 0) {
      const rows = assignments.map((item) => ({
        patient_id: patientId,
        exercise_id: item.exerciseId,
        patient_note: String(item.patientNote ?? "").trim(),
        custom_sets: Math.min(20, Math.max(1, Number(item.customSets ?? 3))),
        custom_reps: String(item.customReps ?? "10 reps").trim() || "10 reps",
        estimated_minutes: Math.min(90, Math.max(1, Number(item.estimatedMinutes ?? 4))),
        scheduled_days:
          Array.isArray(item.scheduledDays) && item.scheduledDays.length > 0
            ? item.scheduledDays
            : [1, 2, 3, 4, 5],
        therapist_name: String(item.therapistName ?? "Pere Pallejà").trim() || "Pere Pallejà",
        program_title:
          String(item.programTitle ?? "Plan de Recuperación Activa").trim() ||
          "Plan de Recuperación Activa",
        assigned_by: assignedBy ?? null,
      }));
      const { error: upErr } = await supabase
        .from("patient_exercise_assignments")
        .upsert(rows, { onConflict: "patient_id,exercise_id" });
      if (upErr) throw new Error(upErr.message);
    }

    return { ok: true, count: assignments.length };
  },
};
