import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase-client";
import { toAuthEmail } from "@/lib/auth-identifier";
import type { UserProfile } from "@/lib/types";

export const authRepository = {
  async resolveLoginEmail(identifier: string): Promise<string> {
    const clean = identifier.trim().toLowerCase();
    if (!clean) return "";
    if (clean.includes("@")) return clean;
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.rpc("resolve_login_email", {
        p_identifier: clean,
      });
      if (!error && typeof data === "string" && data.trim()) {
        return data.trim().toLowerCase();
      }
    } catch {
      // Fall back to deterministic domain mapping
    }
    return toAuthEmail(clean);
  },

  async signIn(identifier: string, password: string): Promise<{ profile: UserProfile | null; error: string | null }> {
    if (!isSupabaseConfigured) {
      return {
        profile: null,
        error:
          "Falta configurar PUBLIC_SUPABASE_URL i PUBLIC_SUPABASE_ANON_KEY a les variables d'entorn de Vercel.",
      };
    }
    const supabase = getSupabaseClient();
    const email = await this.resolveLoginEmail(identifier);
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

  async updateSelfProfile(input: {
    fullName: string;
    phone?: string | null;
    contactEmail?: string | null;
    authEmail?: string;
  }): Promise<{ ok: boolean; profile?: UserProfile; emailChanged?: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) return { ok: false, error: "Sesión expirada. Vuelve a iniciar sesión." };

    const { data, error } = await supabase.functions.invoke("self-manage-profile", {
      body: { action: "update_profile", ...input },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) return { ok: false, error: error.message || "Error actualizando perfil." };
    if (!data?.ok) return { ok: false, error: data?.error || "No se pudo actualizar el perfil." };

    if (data.emailChanged) {
      await supabase.auth.refreshSession().catch(() => {});
    }
    return {
      ok: true,
      profile: data.profile as UserProfile,
      emailChanged: Boolean(data.emailChanged),
    };
  },

  async updateSelfPassword(newPassword: string): Promise<{ ok: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) return { ok: false, error: "Sesión expirada. Vuelve a iniciar sesión." };

    const { data, error } = await supabase.functions.invoke("self-manage-profile", {
      body: { action: "update_password", newPassword },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) return { ok: false, error: error.message || "Error actualizando contraseña." };
    if (!data?.ok) return { ok: false, error: data?.error || "No se pudo actualizar la contraseña." };
    return { ok: true };
  },

  async updateOwnPassword(newPassword: string): Promise<{ ok: boolean; error?: string }> {
    return this.updateSelfPassword(newPassword);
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
