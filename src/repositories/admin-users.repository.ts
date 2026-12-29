import { getSupabaseClient } from "@/lib/supabase-client";
import type {
  PatientAssignment,
  PatientOverviewRow,
  PatientSubscription,
  PaymentStatus,
  UserProfile,
} from "@/lib/types";
import { formatShortDate } from "@/lib/auth-identifier";

async function callAdminFunction<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T> {
  const supabase = getSupabaseClient();
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("Sessió expirada. Torna a iniciar sessió.");

  const { data, error } = await supabase.functions.invoke("admin-manage-users", {
    body: payload,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (error) {
    throw new Error(error.message || "Error al servei d'administració.");
  }
  if (!data?.ok) {
    throw new Error(data?.error || "L'operació no s'ha pogut completar.");
  }
  return data as T;
}

export const adminUsersRepository = {
  async listAllUsers(): Promise<PatientOverviewRow[]> {
    const supabase = getSupabaseClient();
    const sinceDate = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    const [{ data: profiles, error: pErr }, { data: subs }, { data: assigns }, { data: logs }] =
      await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("patient_subscriptions").select("*"),
        supabase.from("patient_exercise_assignments").select("*"),
        supabase
          .from("patient_exercise_logs")
          .select("*")
          .gte("completed_date", sinceDate)
          .order("completed_date", { ascending: false }),
      ]);

    if (pErr) throw new Error(pErr.message);

    const subMap = new Map<string, PatientSubscription>();
    for (const s of (subs ?? []) as PatientSubscription[]) subMap.set(s.patient_id, s);

    const assignMap = new Map<string, PatientAssignment[]>();
    for (const a of (assigns ?? []) as PatientAssignment[]) {
      const list = assignMap.get(a.patient_id) ?? [];
      list.push(a);
      assignMap.set(a.patient_id, list);
    }

    const logMap = new Map<string, import("@/lib/types").PatientExerciseLog[]>();
    for (const l of (logs ?? []) as import("@/lib/types").PatientExerciseLog[]) {
      const list = logMap.get(l.patient_id) ?? [];
      list.push(l);
      logMap.set(l.patient_id, list);
    }

    return ((profiles ?? []) as UserProfile[]).map((p) => ({
      ...p,
      subscription: subMap.get(p.id) ?? null,
      assignments: assignMap.get(p.id) ?? [],
      recentLogs: logMap.get(p.id) ?? [],
    }));
  },

  async createUser(input: {
    role: "patient" | "worker";
    fullName: string;
    loginCode: string;
    authEmail?: string;
    password?: string;
    phone?: string;
    contactEmail?: string;
    durationMonths?: number;
    paymentStatus?: PaymentStatus;
    adminNotes?: string;
    exerciseIds?: string[];
  }): Promise<{ profile: UserProfile; subscription: PatientSubscription | null; generatedPassword: string }> {
    return callAdminFunction({ action: "create_user", ...input });
  },

  async resetPassword(input: {
    userId: string;
    password?: string;
    renewMonths?: number;
    paymentStatus?: PaymentStatus;
  }): Promise<{ generatedPassword: string; expiresAt: string | null; renewalCount: number }> {
    return callAdminFunction({ action: "reset_password", ...input });
  },

  async updateUser(input: {
    userId: string;
    fullName?: string;
    authEmail?: string;
    phone?: string | null;
    contactEmail?: string | null;
    isActive?: boolean;
    expiresAt?: string | null;
    subscription?: {
      paymentStatus?: PaymentStatus;
      paidUntil?: string | null;
      durationMonths?: number;
      adminNotes?: string;
    };
  }): Promise<{ ok: boolean }> {
    return callAdminFunction({ action: "update_user", ...input });
  },

  async setAssignments(
    patientId: string,
    assignments: Array<{ exerciseId: string; patientNote?: string }>
  ): Promise<{ ok: boolean; count: number }> {
    return callAdminFunction({ action: "set_assignments", patientId, assignments });
  },

  async deleteUser(userId: string): Promise<{ ok: boolean }> {
    return callAdminFunction({ action: "delete_user", userId });
  },

  buildWhatsAppCredentialsUrl(input: {
    phone: string | null;
    fullName: string;
    loginCode: string;
    password: string;
    expiresAt: string | null;
    role: "patient" | "worker" | "admin";
  }): string {
    const cleanPhone = (input.phone ?? "").replace(/[^\d]/g, "");
    const portalUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/portal/`
        : "https://www.fisioterapiaosteopatia.cat/portal/";
    const validityLine =
      input.role === "worker"
        ? "Accés permanent (Equip CAT Centre)."
        : `Accés vàlid fins al ${formatShortDate(input.expiresAt, "ca")} (2 mesos).`;

    const msg = [
      `Hola ${input.fullName},`,
      `Aquí tens les teves dades d'accés a l'àrea d'exercicis de CAT Centre:`,
      `🔗 Enllaç: ${portalUrl}`,
      `👤 Usuari: ${input.loginCode}`,
      `🔑 Contrasenya: ${input.password}`,
      validityLine,
      ``,
      `Si tens qualsevol dubte, respon a aquest missatge o truca al 972 75 70 63.`,
    ].join("\n");

    const base = cleanPhone ? `https://wa.me/${cleanPhone.length === 9 ? "34" + cleanPhone : cleanPhone}` : "https://wa.me/";
    return `${base}?text=${encodeURIComponent(msg)}`;
  },
};
