import { getSupabaseClient } from "@/lib/supabase-client";
import type { Locale } from "@/data/therapies";

export interface AppointmentPayload {
  name: string;
  phone: string;
  email: string;
  therapy: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
  locale: Locale;
  website?: string;
}

export const appointmentRepository = {
  async sendRequest(payload: AppointmentPayload): Promise<{ ok: boolean; emailSent: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke("send-appointment-email", {
      body: payload,
    });
    if (error) {
      return { ok: false, emailSent: false, error: error.message };
    }
    if (!data?.ok) {
      return { ok: false, emailSent: false, error: data?.error ?? "Error enviant la sol·licitud." };
    }
    return { ok: true, emailSent: Boolean(data.emailSent) };
  },
};
