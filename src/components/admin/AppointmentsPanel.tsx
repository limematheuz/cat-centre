import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck2,
  CalendarClock,
  Check,
  Clock,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import { appointmentRepository } from "@/repositories/appointment.repository";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AppointmentRow, AppointmentStatus } from "@/lib/types";

interface Props {
  canDelete?: boolean;
  currentUserId?: string;
  onCountChange?: (pendingCount: number) => void;
}

type FilterMode = "upcoming" | "pending" | "confirmed" | "history";

const STATUS_BADGE: Record<AppointmentStatus, { label: string; cls: string }> = {
  pending: { label: "Pendiente", cls: "bg-warn-soft text-warn" },
  confirmed: { label: "Confirmada", cls: "bg-ok-soft text-ok" },
  completed: { label: "Completada", cls: "bg-brand-sky text-navy" },
  cancelled: { label: "Cancelada (hora libre)", cls: "bg-surface-alt text-muted" },
};

function formatDateLabel(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(d);
}

function buildWaConfirmUrl(appt: AppointmentRow): string {
  const digits = appt.patient_phone.replace(/\D/g, "");
  const phone = digits.startsWith("34") || digits.length > 9 ? digits : `34${digits}`;
  const text = `Hola ${appt.patient_name}, desde CAT Centre confirmamos tu cita de ${appt.therapy_title} el ${formatDateLabel(appt.appointment_date)} a las ${appt.appointment_time} h en Carrer del Roser, 18 (Torroella de Montgrí).`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function AppointmentsPanel({
  canDelete = false,
  currentUserId,
  onCountChange,
}: Props) {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>("upcoming");
  const [showCreate, setShowCreate] = useState(false);

  // Manual phone booking / block form state
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);
  const [newTime, setNewTime] = useState("10:00");
  const [newTherapySlug, setNewTherapySlug] = useState("fisioterapia");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await appointmentRepository.listStaffAppointments();
      setRows(data);
      const pending = data.filter((r) => r.status === "pending").length;
      onCountChange?.(pending);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando citas.");
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    loadAppointments();
    setNewDate(appointmentRepository.getNextOpenClinicDate());
  }, [loadAppointments]);

  async function handleStatus(id: string, status: AppointmentStatus) {
    try {
      await appointmentRepository.updateAppointmentStatus(id, status, currentUserId);
      await loadAppointments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar el estado.");
    }
  }

  async function handleSaveNote(id: string) {
    const val = notesDraft[id];
    if (val === undefined) return;
    try {
      await appointmentRepository.updateStaffNotes(id, val);
      await loadAppointments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error guardando nota interna.");
    }
  }

  async function handleDelete(id: string) {
    if (!canDelete) return;
    try {
      await appointmentRepository.deleteAppointment(id);
      await loadAppointments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error eliminando cita.");
    }
  }

  async function handleCreateManual(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newDate || !newName.trim() || !newPhone.trim()) {
      setCreateError("Completa fecha, nombre y teléfono (o 'BLOQUEO').");
      return;
    }
    setCreating(true);
    setCreateError(null);
    const therapy = THERAPIES.find((t) => t.slug === newTherapySlug) ?? THERAPIES[0];
    const res = await appointmentRepository.createStaffAppointment({
      appointment_date: appointmentRepository.toIsoDate(newDate),
      appointment_time: newTime,
      therapy_slug: therapy.slug,
      therapy_title: therapy.title.es,
      patient_name: newName,
      patient_phone: newPhone,
      notes: newNotes,
      status: "confirmed",
      handled_by: currentUserId,
    });
    setCreating(false);
    if (!res.ok) {
      setCreateError(res.error ?? "No se pudo guardar.");
      return;
    }
    setShowCreate(false);
    setNewName("");
    setNewPhone("");
    setNewNotes("");
    await loadAppointments();
  }

  const todayIso = appointmentRepository.toIsoDate(new Date());
  const visible = rows.filter((r) => {
    if (filter === "pending") return r.status === "pending";
    if (filter === "confirmed") return r.status === "confirmed";
    if (filter === "history") return r.status === "cancelled" || r.status === "completed";
    return (
      (r.status === "pending" || r.status === "confirmed") &&
      r.appointment_date >= todayIso
    );
  });

  const pendingCount = rows.filter((r) => r.status === "pending").length;
  const confirmedCount = rows.filter((r) => r.status === "confirmed" && r.appointment_date >= todayIso).length;
  const availableManualSlots = newDate ? appointmentRepository.getSlotsForDate(newDate) : [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-3xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-accent text-xs font-bold uppercase tracking-wider text-[#B8EAE0]">
            Agenda automática sincronizada con la web
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold">
            Citas y bloqueo de horas
          </h2>
          <p className="mt-1 text-sm text-white/80 tabular-nums">
            {pendingCount} pendientes · {confirmedCount} confirmadas próximas · Cancelar libera la hora al instante en la web.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadAppointments}
            className="cat-btn-glass text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Actualizar
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setShowCreate((v) => !v);
            }}
            className="cat-btn-primary text-xs"
          >
            {showCreate ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {showCreate ? "Cerrar" : "Bloquear / Nueva cita"}
          </button>
        </div>
      </div>

      {/* Manual Phone Booking / Block Hour Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateManual}
          className="rounded-3xl border border-brand/40 bg-surface p-6 shadow-sm space-y-4"
        >
          <h3 className="font-display text-lg font-bold text-navy flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-brand" aria-hidden="true" />
            Registrar cita telefónica o bloquear hora
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Fecha</Label>
              <DatePicker value={newDate} onChange={setNewDate} locale="es" />
            </div>
            <div className="space-y-1.5">
              <Label>Hora</Label>
              <Select value={newTime} onValueChange={setNewTime}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableManualSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      {slot} h
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Especialidad</Label>
              <Select value={newTherapySlug} onValueChange={setNewTherapySlug}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {THERAPIES.map((t) => (
                    <SelectItem key={t.slug} value={t.slug}>
                      {t.title.es}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Paciente (o «BLOQUEO INTERNO»)</Label>
              <Input
                required
                placeholder="Ej. María López"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Teléfono</Label>
              <Input
                required
                placeholder="638 00 00 00"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nota (opcional)</Label>
              <Input
                placeholder="Ej. Reserva por teléfono"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
              />
            </div>
          </div>
          {createError && (
            <p className="rounded-2xl bg-alert-soft px-4 py-2 text-xs font-semibold text-alert">
              {createError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="cat-btn-tertiary text-xs"
            >
              Cancelar
            </button>
            <button type="submit" disabled={creating} className="cat-btn-primary text-xs">
              {creating ? "Guardando..." : "Guardar y bloquear hora"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "upcoming" as const, label: "Próximas activas" },
          { id: "pending" as const, label: `Pendientes (${pendingCount})` },
          { id: "confirmed" as const, label: "Confirmadas" },
          { id: "history" as const, label: "Canceladas / Historial" },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-2 font-accent text-xs font-bold transition-colors cursor-pointer ${
              filter === f.id
                ? "bg-navy text-surface"
                : "border border-border-subtle bg-surface text-navy hover:bg-brand-sky"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
          {error}
        </p>
      )}

      {/* List */}
      {loading ? (
        <div className="cat-card p-8 text-center text-sm text-muted">Cargando agenda...</div>
      ) : visible.length === 0 ? (
        <div className="cat-card p-10 text-center space-y-2">
          <CalendarClock className="mx-auto h-9 w-9 text-brand/60" aria-hidden="true" />
          <p className="font-display text-lg font-bold text-navy">Sin citas en esta vista</p>
          <p className="text-sm text-muted">
            Las nuevas reservas de la web aparecerán aquí al instante y bloquearán su hora automáticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((appt) => {
            const badge = STATUS_BADGE[appt.status];
            const draftVal = notesDraft[appt.id] ?? appt.staff_notes ?? "";
            return (
              <article
                key={appt.id}
                className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-canvas px-3.5 py-2.5 text-center border border-border-subtle min-w-[82px]">
                      <span className="font-accent text-[11px] font-bold uppercase text-muted">
                        {formatDateLabel(appt.appointment_date)}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 font-display text-base font-extrabold text-navy tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                        {appt.appointment_time}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-extrabold text-navy">
                          {appt.patient_name}
                        </h3>
                        <span className={`rounded-full px-2.5 py-0.5 font-accent text-[11px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="font-accent text-xs font-bold text-brand">
                        {appt.therapy_title}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                        <a
                          href={`tel:${appt.patient_phone.replace(/\s+/g, "")}`}
                          className="inline-flex items-center gap-1 font-semibold text-navy hover:text-brand tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {appt.patient_phone}
                        </a>
                        {appt.patient_email && <span>{appt.patient_email}</span>}
                      </div>
                      {appt.notes && (
                        <p className="mt-1.5 rounded-xl bg-canvas px-3 py-2 text-xs text-ink">
                          {appt.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <a
                      href={buildWaConfirmUrl(appt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cat-btn-tertiary py-1.5 px-3 text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      WhatsApp
                    </a>
                    {appt.status !== "confirmed" && appt.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(appt.id, "confirmed")}
                        className="cat-btn-primary py-1.5 px-3 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Confirmar
                      </button>
                    )}
                    {appt.status === "confirmed" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(appt.id, "completed")}
                        className="cat-btn-secondary py-1.5 px-3 text-xs"
                      >
                        Completar
                      </button>
                    )}
                    {appt.status !== "cancelled" && appt.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(appt.id, "cancelled")}
                        className="cat-btn-danger-soft py-1.5 px-3 text-xs"
                      >
                        Cancelar (liberar hora)
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(appt.id)}
                        aria-label="Eliminar cita"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle text-muted hover:bg-alert-soft hover:text-alert cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Internal Staff Note */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-3 border-t border-border-subtle/70">
                  <Input
                    value={draftVal}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [appt.id]: e.target.value }))
                    }
                    placeholder="Nota interna (ej. asignado a Pere / Albert)..."
                    className="text-xs h-9"
                  />
                  {draftVal !== (appt.staff_notes ?? "") && (
                    <button
                      type="button"
                      onClick={() => handleSaveNote(appt.id)}
                      className="cat-btn-tertiary py-1.5 px-3 text-xs shrink-0"
                    >
                      Guardar nota
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
