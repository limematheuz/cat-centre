import { format } from "date-fns";
import { getSupabaseClient } from "@/lib/supabase-client";
import type { Locale } from "@/data/therapies";
import type { AppointmentRow, AppointmentStatus } from "@/lib/types";

export const WEEKDAY_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
] as const;

export const SATURDAY_SLOTS = ["10:00", "11:00", "12:00", "13:00"] as const;

export function getSlotsForDate(date: Date): string[] {
  const day = date.getDay();
  if (day === 0) return []; // Closed on Sunday
  if (day === 6) return [...SATURDAY_SLOTS];
  return [...WEEKDAY_SLOTS];
}

export function getNextOpenClinicDate(): Date {
  const now = new Date();
  const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const mins = now.getHours() * 60 + now.getMinutes();

  const day = candidate.getDay();
  if (day === 0) {
    candidate.setDate(candidate.getDate() + 1);
  } else if (day === 6 && mins >= 12 * 60 + 30) {
    candidate.setDate(candidate.getDate() + 2); // Monday
  } else if (day >= 1 && day <= 5 && mins >= 17 * 60 + 30) {
    candidate.setDate(candidate.getDate() + 1);
    if (candidate.getDay() === 0) candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

export function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function isPastSlotOnDate(date: Date, slot: string): boolean {
  const now = new Date();
  if (toIsoDate(date) !== toIsoDate(now)) return false;
  const [hh, mm] = slot.split(":").map(Number);
  const slotDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
  // Require at least 30 minutes lead time
  return slotDate.getTime() <= now.getTime() + 30 * 60 * 1000;
}

export interface AppointmentPayload {
  name: string;
  phone: string;
  email: string;
  therapySlug: string;
  therapy: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:MM
  notes: string;
  locale: Locale;
  privacyAccepted: boolean;
  website?: string;
}

export const appointmentRepository = {
  getSlotsForDate,
  getNextOpenClinicDate,
  toIsoDate,
  isPastSlotOnDate,

  async getBookedSlots(dateStr: string): Promise<string[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc("get_booked_slots", {
      target_date: dateStr,
    });
    if (error || !Array.isArray(data)) return [];
    return data.map((row: { appointment_time: string }) => row.appointment_time);
  },

  async sendRequest(payload: AppointmentPayload): Promise<{
    ok: boolean;
    code?: string;
    appointmentId?: string | null;
    emailSent: boolean;
    error?: string;
  }> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke("send-appointment-email", {
      body: payload,
    });
    if (error) {
      return { ok: false, emailSent: false, error: error.message };
    }
    if (!data?.ok) {
      return {
        ok: false,
        code: data?.code,
        emailSent: false,
        error: data?.error ?? "Error enviant la sol·licitud.",
      };
    }
    return {
      ok: true,
      appointmentId: data.appointmentId ?? null,
      emailSent: Boolean(data.emailSent),
    };
  },

  async listStaffAppointments(): Promise<AppointmentRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("appointments")
      .select("*")
      .order("appointment_date", { ascending: true })
      .order("appointment_time", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as AppointmentRow[];
  },

  async updateAppointmentStatus(
    id: string,
    status: AppointmentStatus,
    handledBy?: string
  ): Promise<void> {
    const supabase = getSupabaseClient();
    const update: Record<string, unknown> = { status };
    if (handledBy) update.handled_by = handledBy;
    const { error } = await supabase.from("appointments").update(update).eq("id", id);
    if (error) throw new Error(error.message);
  },

  async updateStaffNotes(id: string, staffNotes: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("appointments")
      .update({ staff_notes: staffNotes })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createStaffAppointment(input: {
    appointment_date: string;
    appointment_time: string;
    therapy_slug: string;
    therapy_title: string;
    patient_name: string;
    patient_phone: string;
    patient_email?: string;
    notes?: string;
    staff_notes?: string;
    status?: AppointmentStatus;
    handled_by?: string;
  }): Promise<{ ok: boolean; code?: string; error?: string }> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("appointments").insert({
      appointment_date: input.appointment_date,
      appointment_time: input.appointment_time,
      therapy_slug: input.therapy_slug,
      therapy_title: input.therapy_title,
      patient_name: input.patient_name.trim(),
      patient_phone: input.patient_phone.trim(),
      patient_email: input.patient_email?.trim() || null,
      notes: input.notes?.trim() ?? "",
      staff_notes: input.staff_notes?.trim() ?? "",
      locale: "ca",
      status: input.status ?? "confirmed",
      handled_by: input.handled_by ?? null,
      privacy_accepted_at: new Date().toISOString(),
      privacy_version: "staff-in-clinic",
    });
    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          code: "SLOT_TAKEN",
          error: "Esa hora ya está ocupada o bloqueada ese día.",
        };
      }
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async updateStaffAppointment(
    id: string,
    patch: Partial<{
      appointment_date: string;
      appointment_time: string;
      therapy_slug: string;
      therapy_title: string;
      patient_name: string;
      patient_phone: string;
      patient_email: string | null;
      notes: string;
      staff_notes: string;
      status: AppointmentStatus;
      handled_by: string | null;
    }>
  ): Promise<{ ok: boolean; code?: string; error?: string }> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("appointments")
      .update(patch)
      .eq("id", id);
    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          code: "SLOT_TAKEN",
          error: "Esa hora ya está ocupada o bloqueada ese día.",
        };
      }
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async deleteAppointment(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
