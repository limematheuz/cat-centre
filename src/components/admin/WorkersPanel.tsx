import { useRef, useState } from "react";
import { Plus, KeyRound, Power, Trash2, ShieldCheck, X } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { formatSeniority, generateClientPassword } from "@/lib/auth-identifier";
import type { PatientOverviewRow } from "@/lib/types";
import type { IssuedCredentials } from "./CredentialsDialog";

interface Props {
  workers: PatientOverviewRow[];
  onRefresh: () => void;
  onShowCredentials: (creds: IssuedCredentials) => void;
}

export function WorkersPanel({ workers, onRefresh, onShowCredentials }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [fullName, setFullName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function openCreate() {
    setFullName("");
    setLoginCode("");
    setPhone("");
    setPassword(generateClientPassword());
    setErrorMsg(null);
    ref.current?.showModal();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);
    try {
      const res = await adminUsersRepository.createUser({
        role: "worker",
        fullName,
        loginCode,
        password,
        phone,
      });
      ref.current?.close();
      onShowCredentials({
        fullName: res.profile.full_name,
        loginCode: res.profile.login_code,
        password: res.generatedPassword,
        phone: res.profile.phone,
        role: "worker",
        expiresAt: null,
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error creando trabajador.");
    } finally {
      setCreating(false);
    }
  }

  async function handleReset(w: PatientOverviewRow) {
    setBusyId(w.id);
    try {
      const res = await adminUsersRepository.resetPassword({ userId: w.id, renewMonths: 0 });
      onShowCredentials({
        fullName: w.full_name,
        loginCode: w.login_code,
        password: res.generatedPassword,
        phone: w.phone,
        role: "worker",
        expiresAt: null,
      });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggle(w: PatientOverviewRow) {
    setBusyId(w.id);
    try {
      await adminUsersRepository.updateUser({ userId: w.id, isActive: !w.is_active });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(w: PatientOverviewRow) {
    setBusyId(w.id);
    try {
      await adminUsersRepository.deleteUser(w.id);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">Trabajadores / Equipo CAT</h2>
          <p className="text-sm text-muted">
            Contraseña fija sin caducidad. Pueden consultar los 7 apartados y 5 niveles de ejercicios, pero nunca datos de pacientes ni el panel admin.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="cat-btn-primary text-sm shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo trabajador
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
          {errorMsg}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {workers.map((w) => (
          <article key={w.id} className="cat-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-navy">{w.full_name}</h3>
                <p className="font-mono text-xs text-brand">{w.login_code}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  w.is_active ? "bg-brand-sky text-brand" : "bg-alert-soft text-alert"
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {w.is_active ? "Sin caducidad" : "De baja"}
              </span>
            </div>
            <p className="text-xs text-muted">
              Antigüedad: <strong className="text-navy">{formatSeniority(w.first_enrolled_at, "es")}</strong>
              {w.phone ? ` · ${w.phone}` : ""}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone">
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleReset(w)}
                className="cat-btn-tertiary py-1.5 px-3 text-xs"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Cambiar clave
              </button>
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleToggle(w)}
                className="cat-btn-tertiary py-1.5 px-3 text-xs"
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                {w.is_active ? "Baja" : "Alta"}
              </button>
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleDelete(w)}
                className="rounded-full p-1.5 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer"
                aria-label={`Eliminar ${w.full_name}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog ref={ref} aria-labelledby="new-worker-title">
        <div className="w-[min(94vw,460px)] rounded-3xl border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <h1 id="new-worker-title" className="font-display text-xl font-bold text-navy">
              Alta de trabajador
            </h1>
            <button type="button" onClick={() => ref.current?.close()} className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer" aria-label="Cerrar">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div>
              <label htmlFor="nw-name" className="cat-label">Nombre completo *</label>
              <input id="nw-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="cat-input" />
            </div>
            <div>
              <label htmlFor="nw-code" className="cat-label">Usuario fijo *</label>
              <input id="nw-code" required placeholder="ej. albert-fisio" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} className="cat-input font-mono text-sm" />
            </div>
            <div>
              <label htmlFor="nw-phone" className="cat-label">Teléfono</label>
              <input id="nw-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="cat-input" />
            </div>
            <div>
              <label htmlFor="nw-pw" className="cat-label">Contraseña fija (no caduca)</label>
              <div className="flex gap-2">
                <input id="nw-pw" required value={password} onChange={(e) => setPassword(e.target.value)} className="cat-input font-mono text-sm" />
                <button type="button" onClick={() => setPassword(generateClientPassword())} className="cat-btn-tertiary shrink-0 text-xs">
                  Generar
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => ref.current?.close()} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={creating} className="cat-btn-primary text-sm">
                {creating ? "Creando..." : "Crear trabajador"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
