import { useRef, useState } from "react";
import {
  Plus,
  Search,
  KeyRound,
  Dumbbell,
  Power,
  Trash2,
  CreditCard,
  X,
} from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import {
  formatSeniority,
  formatShortDate,
  generateClientPassword,
  getRemainingDays,
  isExpired,
} from "@/lib/auth-identifier";
import type { BodyZone, ExerciseItem, PatientOverviewRow, PaymentStatus } from "@/lib/types";
import type { IssuedCredentials } from "./CredentialsDialog";
import { PatientAssignmentsDialog } from "./PatientAssignmentsDialog";

interface Props {
  patients: PatientOverviewRow[];
  zones: BodyZone[];
  exercises: ExerciseItem[];
  onRefresh: () => void;
  onShowCredentials: (creds: IssuedCredentials) => void;
}

type FilterKey = "all" | "active" | "expired" | "inactive" | "unpaid" | "paid";

export function PatientsPanel({ patients, zones, exercises, onRefresh, onShowCredentials }: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [assigningPatient, setAssigningPatient] = useState<PatientOverviewRow | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create patient dialog state
  const createDialogRef = useRef<HTMLDialogElement>(null);
  const [fullName, setFullName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [phone, setPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [password, setPassword] = useState("");
  const [durationMonths, setDurationMonths] = useState(2);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid");
  const [adminNotes, setAdminNotes] = useState("");
  const [creating, setCreating] = useState(false);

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
    setDurationMonths(2);
    setPaymentStatus("paid");
    setAdminNotes("");
    setErrorMsg(null);
    createDialogRef.current?.showModal();
  }

  async function handleCreate(e: React.FormEvent) {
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
      createDialogRef.current?.close();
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

  async function handleRenewPassword(p: PatientOverviewRow) {
    setBusyId(p.id);
    setErrorMsg(null);
    try {
      const res = await adminUsersRepository.resetPassword({
        userId: p.id,
        renewMonths: 2,
        paymentStatus: "paid",
      });
      onShowCredentials({
        fullName: p.full_name,
        loginCode: p.login_code,
        password: res.generatedPassword,
        phone: p.phone,
        role: "patient",
        expiresAt: res.expiresAt,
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
      setConfirmDeleteId(null);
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
          <p className="text-sm text-muted">
            Control de contraseñas aleatorias, vigencia de 2 meses, antigüedad, pagos y ejercicios asignados.
          </p>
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

      {/* Search + filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, usuario o teléfono..."
            className="cat-input pl-10 py-2.5 text-sm"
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
                filter === f.id ? "bg-navy text-white" : "bg-surface border border-border-subtle text-navy hover:bg-stone"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="cat-card overflow-hidden">
        <div className="cat-table-wrapper" role="region" aria-label="Tabla de pacientes" tabIndex={0}>
          <table className="cat-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Antigüedad</th>
                <th>Acceso (2 meses)</th>
                <th>Pago</th>
                <th>Ejercicios</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-muted">
                    No hay pacientes con este filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const days = getRemainingDays(p.expires_at);
                  const expired = isExpired(p.expires_at);
                  const paid = p.subscription?.payment_status === "paid";
                  const zonesCount = new Set(
                    p.assignments
                      .map((a) => exercises.find((e) => e.id === a.exercise_id)?.zone_id)
                      .filter(Boolean)
                  ).size;

                  return (
                    <tr key={p.id}>
                      <th>
                        <p className="font-display font-bold text-navy">{p.full_name}</p>
                        <p className="text-xs font-mono text-brand">{p.login_code}</p>
                        {p.phone && <p className="text-[11px] text-muted tabular-nums">{p.phone}</p>}
                        {p.privacy_accepted_at ? (
                          <span
                            className="mt-1 inline-flex items-center gap-1 rounded-full bg-ok-soft px-2 py-0.5 text-[10px] font-bold text-ok"
                            title={`RGPD v${p.privacy_version ?? "1.0"} · ${new Date(p.privacy_accepted_at).toLocaleString("es-ES")}`}
                          >
                            RGPD ✓ {formatShortDate(p.privacy_accepted_at, "es")}
                          </span>
                        ) : (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-stone px-2 py-0.5 text-[10px] font-semibold text-muted">
                            RGPD pendiente (1r login)
                          </span>
                        )}
                      </th>
                      <td data-label="Antigüedad">
                        <p className="font-bold text-navy text-xs tabular-nums">
                          {formatSeniority(p.first_enrolled_at, "es")}
                        </p>
                        <p className="text-[11px] text-muted">
                          Renovaciones: {p.subscription?.renewal_count ?? 0}
                        </p>
                      </td>
                      <td data-label="Acceso">
                        {!p.is_active ? (
                          <span className="inline-flex rounded-full bg-alert-soft px-2.5 py-1 text-xs font-bold text-alert">
                            De baja
                          </span>
                        ) : expired ? (
                          <div>
                            <span className="inline-flex rounded-full bg-alert-soft px-2.5 py-1 text-xs font-bold text-alert">
                              Caducado
                            </span>
                            <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                              {formatShortDate(p.expires_at, "es")}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                                days !== null && days <= 7
                                  ? "bg-warn-soft text-warn"
                                  : "bg-ok-soft text-ok"
                              }`}
                            >
                              {days !== null ? `${days} días` : "Sin límite"}
                            </span>
                            <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                              Hasta {formatShortDate(p.expires_at, "es")}
                            </p>
                          </div>
                        )}
                      </td>
                      <td data-label="Pago">
                        <button
                          type="button"
                          disabled={busyId === p.id}
                          onClick={() => handleTogglePayment(p)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                            paid
                              ? "bg-ok-soft text-ok border border-ok/20"
                              : "bg-warn-soft text-warn border border-warn/20"
                          }`}
                          title="Pulsar para cambiar estado de pago"
                        >
                          <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                          {paid ? "Pagado" : "Pendiente"}
                        </button>
                      </td>
                      <td data-label="Ejercicios">
                        <button
                          type="button"
                          onClick={() => setAssigningPatient(p)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-sky px-3 py-1 text-xs font-bold text-brand hover:bg-brand-sky-deep cursor-pointer tabular-nums"
                        >
                          <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                          {p.assignments.length} ({zonesCount} z.)
                        </button>
                      </td>
                      <td data-label="Acciones">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleRenewPassword(p)}
                            title="Nueva contraseña y renovar +2 meses"
                            className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-xs font-bold text-navy hover:bg-brand-sky cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                            +2m
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleToggleActive(p)}
                            title={p.is_active ? "Dar de baja" : "Dar de alta"}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                              p.is_active
                                ? "bg-stone text-navy hover:bg-alert-soft hover:text-alert"
                                : "bg-ok-soft text-ok"
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            {p.is_active ? "Baja" : "Alta"}
                          </button>
                          {confirmDeleteId === p.id ? (
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => handleDelete(p)}
                              className="cat-btn-danger py-1 px-2.5 text-xs"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              title="Eliminar paciente"
                              className="rounded-full p-1.5 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer"
                              aria-label={`Eliminar ${p.full_name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Patient Dialog */}
      <dialog ref={createDialogRef} aria-labelledby="new-patient-title">
        <div className="w-[min(94vw,520px)] rounded-3xl border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <h1 id="new-patient-title" className="font-display text-xl font-bold text-navy">
              Alta de nuevo paciente
            </h1>
            <button
              type="button"
              onClick={() => createDialogRef.current?.close()}
              className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="np-name" className="cat-label">Nombre completo *</label>
                <input
                  id="np-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="cat-input"
                />
              </div>
              <div>
                <label htmlFor="np-code" className="cat-label">Usuario / Código *</label>
                <input
                  id="np-code"
                  required
                  placeholder="ej. maria-lopez"
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  className="cat-input font-mono text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="np-phone" className="cat-label">Teléfono (WhatsApp)</label>
                <input
                  id="np-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="cat-input"
                />
              </div>
              <div>
                <label htmlFor="np-email" className="cat-label">Email contacto (opcional)</label>
                <input
                  id="np-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="cat-input"
                />
              </div>
            </div>
            <div>
              <label htmlFor="np-pw" className="cat-label">Contraseña aleatoria</label>
              <div className="flex gap-2">
                <input
                  id="np-pw"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="cat-input font-mono text-sm"
                />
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
              <div>
                <label htmlFor="np-dur" className="cat-label">Duración acceso</label>
                <select
                  id="np-dur"
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(Number(e.target.value))}
                  className="cat-input"
                >
                  <option value={1}>1 mes</option>
                  <option value={2}>2 meses (estándar)</option>
                  <option value={3}>3 meses</option>
                  <option value={6}>6 meses</option>
                </select>
              </div>
              <div>
                <label htmlFor="np-pay" className="cat-label">Estado de pago</label>
                <select
                  id="np-pay"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="cat-input"
                >
                  <option value="paid">Pagado</option>
                  <option value="pending">Pendiente de pago</option>
                  <option value="exempt">Exento</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="np-notes" className="cat-label">Notas internas (solo admin)</label>
              <textarea
                id="np-notes"
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="cat-input text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => createDialogRef.current?.close()} className="cat-btn-tertiary text-sm">
                Cancelar
              </button>
              <button type="submit" disabled={creating} className="cat-btn-primary text-sm">
                {creating ? "Creando..." : "Crear paciente"}
              </button>
            </div>
          </form>
        </div>
      </dialog>

      <PatientAssignmentsDialog
        patient={assigningPatient}
        zones={zones}
        exercises={exercises}
        onClose={() => setAssigningPatient(null)}
        onSaved={onRefresh}
      />
    </div>
  );
}
