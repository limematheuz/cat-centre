import { useState } from "react";
import {
  Activity,
  ChevronDown,
  List,
  LayoutGrid,
  LoaderCircle,
  CreditCard,
  Dumbbell,
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
} from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import {
  formatSeniority,
  formatShortDate,
  generateClientPassword,
  getRemainingDays,
  isExpired,
} from "@/lib/auth-identifier";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { BodyZone, ExerciseItem, PatientOverviewRow, PaymentStatus } from "@/lib/types";
import type { IssuedCredentials } from "./CredentialsDialog";
import { PatientAssignmentsDialog } from "./PatientAssignmentsDialog";

interface Props {
  patients: PatientOverviewRow[];
  zones: BodyZone[];
  exercises: ExerciseItem[];
  currentUserId?: string;
  onRefresh: () => void;
  onShowCredentials: (creds: IssuedCredentials) => void;
}

type FilterKey = "all" | "active" | "expired" | "inactive" | "unpaid" | "paid";

function computeAdherenceSummary(p: PatientOverviewRow) {
  const logs = p.recentLogs ?? [];
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const weekLogs = logs.filter((l) => l.completed_date >= weekAgo);
  const activeDays = new Set(weekLogs.map((l) => l.completed_date)).size;
  const latestPain = logs.find((l) => l.pain_score !== null)?.pain_score ?? null;
  return { activeDays, count: weekLogs.length, latestPain };
}

export function PatientsPanel({
  patients,
  zones,
  exercises,
  currentUserId,
  onRefresh,
  onShowCredentials,
}: Props) {
  const { notify } = useToast();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    patient: PatientOverviewRow;
    action: "renew" | "revoke" | "delete";
  } | null>(null);
  function requestConfirmation(patient: PatientOverviewRow, action: "renew" | "revoke" | "delete") {
    setErrorMsg(null);
    setConfirmation({ patient, action });
  }
  const [assigningPatient, setAssigningPatient] = useState<PatientOverviewRow | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create patient dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [phone, setPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [durationMonths, setDurationMonths] = useState(2);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid");
  const [adminNotes, setAdminNotes] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit patient dialog state
  const [editingPatient, setEditingPatient] = useState<PatientOverviewRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editContactEmail, setEditContactEmail] = useState("");
  const [editAuthEmail, setEditAuthEmail] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const filtered = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.login_code.toLowerCase().includes(q) ||
      (p.phone ?? "").toLowerCase().includes(q);
    if (!matchesSearch) return false;

    const expired = isExpired(p.expires_at);
    const paid = p.subscription?.payment_status === "paid";

    if (filter === "active") return p.is_active && !expired;
    if (filter === "expired") return p.is_active && expired;
    if (filter === "inactive") return !p.is_active;
    if (filter === "unpaid") return !paid && p.subscription?.payment_status !== "exempt";
    if (filter === "paid") return paid;
    return true;
  });

  function openCreate() {
    setFullName("");
    setLoginCode("");
    setPhone("");
    setContactEmail("");
    setPassword(generateClientPassword());
    setShowPw(false);
    setDurationMonths(2);
    setPaymentStatus("paid");
    setAdminNotes("");
    setErrorMsg(null);
    setCreateOpen(true);
  }

  function openEdit(p: PatientOverviewRow) {
    setEditingPatient(p);
    setEditName(p.full_name);
    setEditPhone(p.phone ?? "");
    setEditContactEmail(p.contact_email ?? "");
    setEditAuthEmail(p.auth_email);
    setEditNotes(p.subscription?.admin_notes ?? "");
    setErrorMsg(null);
  }

  async function handleCreate(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);
    try {
      const res = await adminUsersRepository.createUser({
        role: "patient",
        fullName,
        loginCode,
        password,
        phone,
        contactEmail,
        durationMonths,
        paymentStatus,
        adminNotes,
      });
      setCreateOpen(false);
      notify({
        title: "Paciente dado de alta",
        description: res.profile.full_name,
        tone: "success",
      });
      onShowCredentials({
        fullName: res.profile.full_name,
        loginCode: res.profile.login_code,
        password: res.generatedPassword,
        phone: res.profile.phone,
        role: "patient",
        expiresAt: res.profile.expires_at,
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error creando paciente.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingPatient) return;
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      await adminUsersRepository.updateUser({
        userId: editingPatient.id,
        fullName: editName.trim(),
        phone: editPhone.trim() || null,
        contactEmail: editContactEmail.trim() || null,
        authEmail: editAuthEmail.trim() || undefined,
        subscription: { adminNotes: editNotes.trim() },
      });
      setEditingPatient(null);
      notify({
        title: "Ficha actualizada",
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

  async function handleRenewPassword(p: PatientOverviewRow) {
    setBusyId(p.id);
    setErrorMsg(null);
    try {
      const res = await adminUsersRepository.resetPassword({
        userId: p.id,
        renewMonths: 2,
        paymentStatus: "paid",
      });
      setConfirmation(null);
      onShowCredentials({
        fullName: p.full_name,
        loginCode: p.login_code,
        password: res.generatedPassword,
        phone: p.phone,
        role: "patient",
        expiresAt: res.expiresAt,
      });
      notify({
        title: "Acceso renovado +2 meses",
        description: p.full_name,
        tone: "success",
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error renovando contraseña.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(p: PatientOverviewRow) {
    setBusyId(p.id);
    setErrorMsg(null);
    try {
      await adminUsersRepository.updateUser({ userId: p.id, isActive: !p.is_active });
      setConfirmation(null);
      notify({
        title: p.is_active ? "Acceso revocado" : "Acceso activado",
        description: p.full_name,
        tone: p.is_active ? "warning" : "success",
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error actualizando estado.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePayment(p: PatientOverviewRow) {
    setBusyId(p.id);
    setErrorMsg(null);
    try {
      const next: PaymentStatus = p.subscription?.payment_status === "paid" ? "pending" : "paid";
      await adminUsersRepository.updateUser({
        userId: p.id,
        subscription: { paymentStatus: next },
      });
      notify({
        title: next === "paid" ? "Pago registrado" : "Pago marcado como pendiente",
        description: p.full_name,
        tone: next === "paid" ? "success" : "info",
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error actualizando pago.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(p: PatientOverviewRow) {
    setBusyId(p.id);
    setErrorMsg(null);
    try {
      await adminUsersRepository.deleteUser(p.id);
      setConfirmation(null);
      notify({
        title: "Paciente eliminado",
        description: p.full_name,
        tone: "info",
      });
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error eliminando paciente.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">Pacientes</h2>
          <p className="text-sm text-muted">{patients.length} pacientes · Accesos, pagos y rutinas</p>
        </div>
        <button type="button" onClick={openCreate} className="cat-btn-primary text-sm shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo paciente
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
          {errorMsg}
        </p>
      )}

      {/* Search + wrapped filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar paciente"
            placeholder="Nombre, usuario o teléfono"
            className="!pl-10 min-h-10 h-10 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all" as const, label: `Todos (${patients.length})` },
            { id: "active" as const, label: "Activos" },
            { id: "expired" as const, label: "Caducados" },
            { id: "inactive" as const, label: "De baja" },
            { id: "unpaid" as const, label: "Pendiente pago" },
            { id: "paid" as const, label: "Pagado" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                filter === f.id
                  ? "bg-navy text-white"
                  : "bg-surface border border-border-subtle text-navy hover:bg-stone"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-muted" aria-live="polite">
          {filtered.length} de {patients.length}
        </span>
        <div className="flex rounded-full bg-surface-alt p-1" role="group" aria-label="Vista de pacientes">
          {[false, true].map((dense) => {
            const Icon = dense ? List : LayoutGrid;
            return (
              <button
                key={String(dense)}
                type="button"
                aria-pressed={compact === dense}
                onClick={() => setCompact(dense)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-muted aria-pressed:bg-white aria-pressed:text-navy aria-pressed:shadow-xs"
              >
                <Icon size={15} />
                {dense ? "Compacta" : "Tarjetas"}
              </button>
            );
          })}
        </div>
      </div>
      <div className={compact ? "space-y-1" : "grid items-start gap-3 xl:grid-cols-2"}>
        {filtered.length === 0 && <p className="text-sm text-muted">No hay pacientes con este filtro.</p>}
        {filtered.map((p) => {
          const days = getRemainingDays(p.expires_at);
          const expired = isExpired(p.expires_at);
          const paid = p.subscription?.payment_status === "paid";
          const exempt = p.subscription?.payment_status === "exempt";
          const zonesCount = new Set(
            p.assignments.map((a) => exercises.find((e) => e.id === a.exercise_id)?.zone_id).filter(Boolean),
          ).size;
          const adh = computeAdherenceSummary(p);

          return (
            <details
              key={p.id}
              className={`group min-w-0 bg-white text-navy open:ring-1 open:ring-brand/30 ${compact ? "rounded-xl" : "rounded-[22px] shadow-xs"}`}
            >
              <summary
                className={`flex cursor-pointer list-none items-center gap-3 px-4 [&::-webkit-details-marker]:hidden ${compact ? "min-h-11 py-2" : "py-4"}`}
              >
                {!compact && (
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-sky text-sm font-bold">
                    {p.full_name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toUpperCase()}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-sm font-bold">{p.full_name}</span>
                  {!compact && (
                    <span className="block truncate text-xs text-muted">
                      {p.phone || p.login_code} · {exempt ? "Exento" : paid ? "Pagado" : "Pago pendiente"}
                    </span>
                  )}
                </span>
                <Badge
                  variant={!p.is_active || expired ? "alert" : days !== null && days <= 7 ? "warn" : "sky"}
                >
                  {!p.is_active
                    ? "De baja"
                    : expired
                      ? "Caducado"
                      : days === null
                        ? "Sin límite"
                        : `${days} días`}
                </Badge>
                <ChevronDown size={16} className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mx-4 grid grid-cols-2 gap-4 border-t border-border-subtle py-4 text-xs [&_button]:min-h-9">
                <div className="col-span-2">
                  <p className="text-xs font-semibold text-navy break-all">{p.login_code}</p>
                  {p.phone && <p className="text-[11px] text-muted tabular-nums">{p.phone}</p>}
                  <p className="text-[10px] text-muted mt-0.5">
                    Antigüedad: {formatSeniority(p.first_enrolled_at, "es")}
                  </p>
                  {p.expires_at && (
                    <p className="text-xs text-muted">Vencimiento {formatShortDate(p.expires_at, "es")}</p>
                  )}
                </div>
                <div>
                  <p className="mb-1 font-semibold text-muted">Seguimiento</p>
                  <div className="flex flex-col gap-1 items-start">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-navy tabular-nums">
                      <Activity className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      {adh.activeDays} días activos
                    </span>
                    {adh.latestPain !== null ? (
                      <Badge
                        variant={adh.latestPain >= 6 ? "alert" : adh.latestPain >= 4 ? "warn" : "ok"}
                        className="tabular-nums"
                      >
                        Dolor {adh.latestPain}/10
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-muted">Sin registros</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="mb-1 font-semibold text-muted">Pago</p>
                  <button
                    type="button"
                    disabled={!!busyId}
                    onClick={() => handleTogglePayment(p)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      paid
                        ? "bg-ok-soft text-ok border border-ok/20"
                        : "bg-warn-soft text-warn border border-warn/20"
                    }`}
                    title="Pulsar para cambiar estado de pago"
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    {exempt ? "Exento" : paid ? "Pagado" : "Pendiente"}
                  </button>
                </div>
                <div>
                  <p className="mb-1 font-semibold text-muted">Rutina</p>
                  <button
                    type="button"
                    onClick={() => setAssigningPatient(p)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-sky px-3 py-1 text-xs font-bold text-brand hover:bg-brand-sky-deep cursor-pointer tabular-nums"
                  >
                    <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                    {p.assignments.length} ({zonesCount} z.)
                  </button>
                </div>
                <div className="col-span-2">
                  <p className="mb-1 font-semibold text-muted">Acciones</p>
                  <div className="flex flex-wrap gap-1.5 justify-start">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Editar ficha del paciente"
                      className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-xs font-bold text-navy hover:bg-brand-sky cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={!!busyId}
                      onClick={() => requestConfirmation(p, "renew")}
                      title="Nueva contraseña y renovar +2 meses"
                      className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-xs font-bold text-navy hover:bg-brand-sky cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      +2m
                    </button>
                    <button
                      type="button"
                      disabled={!!busyId}
                      onClick={() => (p.is_active ? requestConfirmation(p, "revoke") : handleToggleActive(p))}
                      title={p.is_active ? "Revocar acceso" : "Dar acceso"}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                        p.is_active
                          ? "bg-stone text-navy hover:bg-alert-soft hover:text-alert"
                          : "bg-ok-soft text-ok"
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      {p.is_active ? "Revocar" : "Dar acceso"}
                    </button>
                    <button
                      type="button"
                      disabled={!!busyId}
                      onClick={() => requestConfirmation(p, "delete")}
                      title="Eliminar paciente"
                      className="rounded-full p-1.5 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer"
                      aria-label={`Eliminar ${p.full_name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </details>
          );
        })}
      </div>

      <Dialog
        open={!!confirmation}
        onOpenChange={(open) => {
          if (!open && !busyId) setConfirmation(null);
        }}
      >
        {confirmation && (
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>
                {confirmation.action === "renew"
                  ? "Renovar 2 meses"
                  : confirmation.action === "revoke"
                    ? "Revocar acceso"
                    : "Eliminar paciente"}
              </DialogTitle>
              <DialogDescription>
                <strong className="block mb-2 text-navy">{confirmation.patient.full_name}</strong>
                {confirmation.action === "renew"
                  ? "Se generará una nueva contraseña y se marcará el pago como realizado."
                  : confirmation.action === "revoke"
                    ? "Perderá el acceso al portal. Podrás volver a activarlo desde su ficha."
                    : "Se eliminará la cuenta de forma permanente. Esta acción no se puede deshacer."}
              </DialogDescription>
            </DialogHeader>
            {errorMsg && (
              <p role="alert" className="text-sm text-alert">
                {errorMsg}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="cat-btn-secondary"
                disabled={!!busyId}
                onClick={() => setConfirmation(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!!busyId}
                className={confirmation.action === "renew" ? "cat-btn-primary" : "cat-btn-danger"}
                onClick={() => {
                  const { patient, action } = confirmation;
                  if (action === "renew") return handleRenewPassword(patient);
                  if (action === "revoke") return handleToggleActive(patient);
                  return handleDelete(patient);
                }}
              >
                {busyId ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" /> Procesando…
                  </>
                ) : confirmation.action === "renew" ? (
                  "Renovar"
                ) : confirmation.action === "revoke" ? (
                  "Revocar"
                ) : (
                  "Eliminar"
                )}
              </button>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Create Patient Shadcn Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="flex max-h-[90dvh] w-[min(95vw,560px)] max-w-none flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-border-subtle px-6 py-4">
            <DialogTitle>Alta de nuevo paciente</DialogTitle>
            <DialogDescription>
              Genera credenciales de acceso para el portal privado (2 meses por defecto).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="np-name">Nombre completo *</Label>
                <Input id="np-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="np-code">Correo o usuario *</Label>
                <Input
                  id="np-code"
                  required
                  placeholder="ej. maria@gmail.com"
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="np-phone">Teléfono (WhatsApp)</Label>
                <Input id="np-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="np-email">Email contacto (opcional)</Label>
                <Input
                  id="np-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="np-pw">Contraseña aleatoria</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id="np-pw"
                    type={showPw ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="font-mono text-sm pr-10"
                  />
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
                <button
                  type="button"
                  onClick={() => setPassword(generateClientPassword())}
                  className="cat-btn-tertiary shrink-0 text-xs"
                >
                  Generar
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="np-dur">Duración acceso</Label>
                <Select value={String(durationMonths)} onValueChange={(v) => setDurationMonths(Number(v))}>
                  <SelectTrigger id="np-dur">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 mes</SelectItem>
                    <SelectItem value="2">2 meses (estándar)</SelectItem>
                    <SelectItem value="3">3 meses</SelectItem>
                    <SelectItem value="6">6 meses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="np-pay">Estado de pago</Label>
                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as PaymentStatus)}>
                  <SelectTrigger id="np-pay">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Pagado</SelectItem>
                    <SelectItem value="pending">Pendiente de pago</SelectItem>
                    <SelectItem value="exempt">Exento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="np-notes">Notas internas (solo admin)</Label>
              <Textarea
                id="np-notes"
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="cat-btn-tertiary text-sm">
                Cancelar
              </button>
              <button type="submit" disabled={creating} className="cat-btn-primary text-sm">
                {creating ? "Creando..." : "Crear paciente"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Patient Shadcn Dialog */}
      <Dialog open={Boolean(editingPatient)} onOpenChange={(o) => !o && setEditingPatient(null)}>
        <DialogContent className="flex max-h-[90dvh] w-[min(95vw,520px)] max-w-none flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-border-subtle px-6 py-4">
            <DialogTitle>Editar ficha del paciente</DialogTitle>
            <DialogDescription>{editingPatient?.login_code}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ep-name">Nombre completo *</Label>
              <Input id="ep-name" required value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ep-phone">Teléfono (WhatsApp)</Label>
                <Input
                  id="ep-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ep-cemail">Email de contacto</Label>
                <Input
                  id="ep-cemail"
                  type="email"
                  value={editContactEmail}
                  onChange={(e) => setEditContactEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ep-aemail">Email de acceso (login)</Label>
              <Input
                id="ep-aemail"
                type="email"
                required
                value={editAuthEmail}
                onChange={(e) => setEditAuthEmail(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ep-notes">Notas internas (solo admin)</Label>
              <Textarea
                id="ep-notes"
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPatient(null)}
                className="cat-btn-tertiary text-sm"
              >
                Cancelar
              </button>
              <button type="submit" disabled={savingEdit} className="cat-btn-primary text-sm">
                {savingEdit ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <PatientAssignmentsDialog
        patient={assigningPatient}
        zones={zones}
        exercises={exercises}
        assignedBy={currentUserId}
        onClose={() => setAssigningPatient(null)}
        onSaved={onRefresh}
      />
    </div>
  );
}
