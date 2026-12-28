import { getSupabaseClient } from "@/lib/supabase-client";
import type { ReviewItem } from "@/lib/types";

export const reviewsRepository = {
  async listApproved(): Promise<ReviewItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data ?? []) as ReviewItem[];
  },

  async submitWebReview(input: {
    author_name: string;
    therapy_tag: string;
    rating: number;
    quote: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").insert({
      author_name: input.author_name.trim(),
      therapy_tag: input.therapy_tag.trim() || "Fisioteràpia",
      rating: Math.min(5, Math.max(1, input.rating)),
      quote: input.quote.trim(),
      source: "web",
      status: "pending",
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  async listAllAdmin(): Promise<ReviewItem[]> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as ReviewItem[];
  },

  async updateStatus(id: string, status: "approved" | "rejected" | "pending"): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
  },

  async deleteReview(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
