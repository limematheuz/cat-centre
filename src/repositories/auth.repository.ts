import { getSupabaseClient } from "@/lib/supabase-client";
import { toAuthEmail } from "@/lib/auth-identifier";
import type { UserProfile } from "@/lib/types";

export const authRepository = {
  async signIn(identifier: string, password: string): Promise<{ profile: UserProfile | null; error: string | null }> {
    const supabase = getSupabaseClient();
    const email = toAuthEmail(identifier);
    if (!email || !password) {
      return { profile: null, error: "Introdueix el codi d'usuari i la contrasenya." };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      if (error?.message?.toLowerCase().includes("banned")) {
        return { profile: null, error: "Aquest compte està donat de baixa. Contacta amb CAT Centre." };
      }
      return { profile: null, error: "Usuari o contrasenya incorrectes." };
    }

    const profile = await this.getOwnProfile(data.user.id);
    if (!profile) {
      return { profile: null, error: "No s'ha trobat el perfil d'usuari." };
    }
    return { profile, error: null };
  },

  async signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
  },

  async getSessionUser(): Promise<UserProfile | null> {
    const supabase = getSupabaseClient();
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) return null;
    return this.getOwnProfile(userId);
  },

  async getOwnProfile(userId: string): Promise<UserProfile | null> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error || !data) return null;
    return data as UserProfile;
  },

  async updateOwnPassword(newPassword: string): Promise<{ ok: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  async acceptPortalPrivacy(policyVersion = "1.0"): Promise<string> {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc("accept_portal_privacy", {
      policy_version: policyVersion,
    });
    if (error || !data) {
      throw new Error(error?.message ?? "No s'ha pogut registrar el consentiment RGPD.");
    }
    return String(data);
  },
};
