import { getSupabaseClient } from "@/lib/supabase-client";
import type { CalendarEventColor, CalendarEventRow } from "@/lib/types";

export const calendarRepository = {
  async listEvents(): Promise<CalendarEventRow[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .order("start_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as CalendarEventRow[];
  },

  async createEvent(input: {
    title: string;
    description?: string;
    start_at: string;
    end_at: string;
    all_day: boolean;
    location?: string;
    color: CalendarEventColor;
    blocks_public_slots: boolean;
    created_by?: string | null;
  }): Promise<CalendarEventRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("calendar_events")
      .insert({
        title: input.title.trim(),
        description: (input.description ?? "").trim(),
        start_at: input.start_at,
        end_at: input.end_at,
        all_day: input.all_day,
        location: (input.location ?? "").trim(),
        color: input.color,
        blocks_public_slots: input.blocks_public_slots,
        created_by: input.created_by ?? null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CalendarEventRow;
  },

  async updateEvent(
    id: string,
    patch: Partial<{
      title: string;
      description: string;
      start_at: string;
      end_at: string;
      all_day: boolean;
      location: string;
      color: CalendarEventColor;
      blocks_public_slots: boolean;
    }>
  ): Promise<CalendarEventRow> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("calendar_events")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CalendarEventRow;
  },

  async deleteEvent(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("calendar_events").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
