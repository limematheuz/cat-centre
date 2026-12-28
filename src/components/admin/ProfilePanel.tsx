import { useState } from "react";
import { CircleUserRound, KeyRound, CheckCircle2 } from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import type { UserProfile } from "@/lib/types";

interface Props {
  profile: UserProfile;
}

export function ProfilePanel({ profile }: Props) {
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setErrorMsg("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setMessage(null);
    const res = await authRepository.updateOwnPassword(newPassword);
    setSaving(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? "No se pudo actualizar la contraseña.");
      return;
    }
    setNewPassword("");
    setMessage("Contraseña actualizada correctamente.");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="cat-card p-6 flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-sky text-brand">
          <CircleUserRound className="h-8 w-8" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-navy">{profile.full_name}</h2>
          <p className="font-mono text-xs text-brand">{profile.login_code} · Rol: {profile.role}</p>
          {profile.contact_email && <p className="text-xs text-muted">{profile.contact_email}</p>}
        </div>
      </div>

      <form onSubmit={handleChangePassword} className="cat-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-navy font-display font-bold">
          <KeyRound className="h-5 w-5 text-brand" aria-hidden="true" />
          Cambiar contraseña de administrador
        </div>
        <div>
          <label htmlFor="admin-new-pw" className="cat-label">Nueva contraseña (mínimo 8 caracteres)</label>
          <input
            id="admin-new-pw"
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="cat-input"
          />
        </div>
        {message && (
          <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-3.5 py-2.5 text-xs font-semibold text-ok">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {message}
          </p>
        )}
        {errorMsg && (
          <p className="rounded-xl bg-alert-soft px-3.5 py-2.5 text-xs font-semibold text-alert">
            {errorMsg}
          </p>
        )}
        <button type="submit" disabled={saving} className="cat-btn-primary text-sm">
          {saving ? "Guardando..." : "Actualizar contraseña"}
        </button>
      </form>
    </div>
  );
}
