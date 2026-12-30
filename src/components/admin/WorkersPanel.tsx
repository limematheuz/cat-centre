import { teamPortrait } from "../portal/zone-images";
import { useState } from "react";
import { Eye, EyeOff, KeyRound, Pencil, Plus, Power, ShieldCheck, Trash2 } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { formatSeniority, generateClientPassword } from "@/lib/auth-identifier";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import type { PatientOverviewRow } from "@/lib/types";
import type { IssuedCredentials } from "./CredentialsDialog";

interface Props {
  workers: PatientOverviewRow[];
  onRefresh: () => void;
  onShowCredentials: (creds: IssuedCredentials) => void;
}

export function WorkersPanel({ workers, onRefresh, onShowCredentials }: Props) {
  const { notify } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Edit worker modal
  const [editing, setEditing] = useState<PatientOverviewRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  function openCreate() {
    setFullName("");
    setLoginCode("");
    setPhone("");
    setPassword(generateClientPassword());
    setShowPw(false);
    setErrorMsg(null);
    setCreateOpen(true);
  }

  function openEdit(w: PatientOverviewRow) {
    setEditing(w);
    setEditName(w.full_name);
    setEditPhone(w.phone ?? "");
    setEditEmail(w.auth_email);
    setErrorMsg(null);
  }

  async function handleCreate(e: React.SubmitEvent<HTMLFormElement>) {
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
      setCreateOpen(false);
      notify({
        title: "Trabajador dado de alta",
        description: res.profile.full_name,
        tone: "success",
      });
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

  async function handleSaveEdit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      await adminUsersRepository.updateUser({
        userId: editing.id,
        fullName: editName.trim(),
        phone: editPhone.trim() || null,
        authEmail: editEmail.trim() || undefined,
      });
      setEditing(null);
      notify({
        title: "Trabajador actualizado",
        description: editName.trim(),
        tone: "success",
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error guardando cambios.");
    } finally {
      setSavingEdit(false);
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
      notify({
        title: w.is_active ? "Acceso revocado" : "Acceso activado",
        description: w.full_name,
        tone: w.is_active ? "warning" : "success",
      });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(w: PatientOverviewRow) {
    setBusyId(w.id);
    try {
      await adminUsersRepository.deleteUser(w.id);
      notify({
        title: "Trabajador eliminado",
        description: w.full_name,
        tone: "info",
      });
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
            Acceso permanente sin caducidad. Pueden usar el calendario, dar de alta pacientes y asignar rutinas; nunca gestionar pagos ni otros trabajadores.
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

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {workers.map((w) => (
          <article key={w.id} className="cat-bento-glass rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              {teamPortrait(w.full_name) ? <img src={teamPortrait(w.full_name)} alt="" className="size-16 shrink-0 rounded-[20px] object-cover object-top"/> :
              <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-brand-sky font-display text-xl font-bold text-navy">{w.full_name.slice(0,1)}</span>}
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-bold text-navy truncate">{w.full_name}</h3>
                <p className="font-mono text-xs text-brand truncate">{w.login_code}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  w.is_active ? "bg-brand-sky text-brand" : "bg-alert-soft text-alert"
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {w.is_active ? "Activo" : "De baja"}
              </span>
            </div>
            <p className="text-xs text-muted">
              Antigüedad: <strong className="text-navy">{formatSeniority(w.first_enrolled_at, "es")}</strong>
              {w.phone ? ` · ${w.phone}` : ""}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => openEdit(w)}
                className="cat-btn-tertiary py-1.5 px-3 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar
              </button>
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleReset(w)}
                className="cat-btn-tertiary py-1.5 px-3 text-xs"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Clave
              </button>
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleToggle(w)}
                className="cat-btn-tertiary py-1.5 px-3 text-xs"
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                {w.is_active ? "Revocar" : "Activar"}
              </button>
              <button
                type="button"
                disabled={busyId === w.id}
                onClick={() => handleDelete(w)}
                className="rounded-full p-1.5 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer ml-auto"
                aria-label={`Eliminar ${w.full_name}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Create Worker Shadcn Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[min(94vw,460px)]">
          <DialogHeader>
            <DialogTitle>Alta de trabajador</DialogTitle>
            <DialogDescription>Cuenta de equipo clínico sin caducidad.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nw-name">Nombre completo *</Label>
              <Input id="nw-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nw-code">Correo o usuario *</Label>
              <Input id="nw-code" required placeholder="ej. fisio@gmail.com" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} className="font-mono text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nw-phone">Teléfono</Label>
              <Input id="nw-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nw-pw">Contraseña fija</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input id="nw-pw" type={showPw ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="font-mono text-sm pr-10" />
                  <button
                    type="button"
                    translate="no"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="notranslate absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-brand cursor-pointer"
                  >
                    <Eye className={showPw ? "hidden" : "h-4 w-4"} aria-hidden="true" />
                    <EyeOff className={showPw ? "h-4 w-4" : "hidden"} aria-hidden="true" />
                  </button>
                </div>
                <button type="button" onClick={() => setPassword(generateClientPassword())} className="cat-btn-tertiary shrink-0 text-xs">
                  Generar
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={creating} className="cat-btn-primary text-sm">
                {creating ? "Creando..." : "Crear trabajador"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Worker Shadcn Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="w-[min(94vw,440px)]">
          <DialogHeader>
            <DialogTitle>Editar trabajador</DialogTitle>
            <DialogDescription>{editing?.login_code}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ew-name">Nombre completo *</Label>
              <Input id="ew-name" required value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ew-phone">Teléfono</Label>
              <Input id="ew-phone" type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ew-email">Correo de acceso (login)</Label>
              <Input id="ew-email" type="email" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="font-mono text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={savingEdit} className="cat-btn-primary text-sm">
                {savingEdit ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
