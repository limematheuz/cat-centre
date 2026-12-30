import { useEffect, useState } from "react";
import { addHours, endOfDay, format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, MessageCircle, Trash2, UserPlus, X } from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import { appointmentRepository } from "@/repositories/appointment.repository";
import { calendarRepository } from "@/repositories/calendar.repository";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { routinesRepository } from "@/repositories/routines.repository";
import { generateClientPassword } from "@/lib/auth-identifier";
import type {
  AppointmentStatus,
  CalendarEventColor,
  UnifiedCalendarItem,
} from "@/lib/types";
import type { IssuedCredentials } from "@/components/admin/CredentialsDialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  buildWhatsAppAppointmentUrl,
  CALENDAR_COLORS,
  mergeDateAndTime,
  TIME_OPTIONS_15MIN,
} from "./calendar-utils";

interface EventDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: UnifiedCalendarItem | null;
  initialDate: Date;
  initialHour?: number;
  currentUserId?: string;
  canDeleteAppointments?: boolean;
  onSaved: () => Promise<void> | void;
  onPatientConverted?: (creds: IssuedCredentials | null, patientId: string, fullName: string) => void;
}

export function EventDrawer({
  open,
  onOpenChange,
  editingItem,
  initialDate,
  initialHour,
  currentUserId,
  canDeleteAppointments = false,
  onSaved,
  onPatientConverted,
}: EventDrawerProps) {
  const { notify } = useToast();
  const [mode, setMode] = useState<"event" | "appointment">("event");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Calendar Event fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState<Date>(initialDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endDate, setEndDate] = useState<Date>(initialDate);
  const [endTime, setEndTime] = useState("10:00");
  const [allDay, setAllDay] = useState(false);
  const [location, setLocation] = useState("");
  const [color, setColor] = useState<CalendarEventColor>("sky");
  const [blocksPublicSlots, setBlocksPublicSlots] = useState(true);

  // Appointment fields
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [therapySlug, setTherapySlug] = useState("fisioterapia");
  const [apptDate, setApptDate] = useState<Date>(initialDate);
  const [apptTime, setApptTime] = useState("10:00");
  const [apptStatus, setApptStatus] = useState<AppointmentStatus>("confirmed");
  const [apptNotes, setApptNotes] = useState("");
  const [staffNotes, setStaffNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);

    if (editingItem?.source === "event" && editingItem.rawEvent) {
      const ev = editingItem.rawEvent;
      setMode("event");
      setTitle(ev.title);
      setDescription(ev.description);
      const s = new Date(ev.start_at);
      const e = new Date(ev.end_at);
      setStartDate(s);
      setEndDate(e);
      setStartTime(format(s, "HH:mm"));
      setEndTime(format(e, "HH:mm"));
      setAllDay(ev.all_day);
      setLocation(ev.location);
      setColor(ev.color);
      setBlocksPublicSlots(ev.blocks_public_slots);
      return;
    }

    if (editingItem?.source === "appointment" && editingItem.rawAppointment) {
      const a = editingItem.rawAppointment;
      setMode("appointment");
      setPatientName(a.patient_name);
      setPatientPhone(a.patient_phone);
      setPatientEmail(a.patient_email ?? "");
      setTherapySlug(a.therapy_slug || "fisioterapia");
      const [y, m, d] = a.appointment_date.split("-").map(Number);
      setApptDate(new Date(y, (m || 1) - 1, d || 1));
      setApptTime(a.appointment_time);
      setApptStatus(a.status);
      setApptNotes(a.notes);
      setStaffNotes(a.staff_notes);
      return;
    }

    // Create mode
    const baseHour = initialHour ?? 9;
    const clampedHour = Math.min(22, Math.max(0, baseHour));
    const startH = `${String(clampedHour).padStart(2, "0")}:00`;
    const endH = `${String(Math.min(23, clampedHour + 1)).padStart(2, "0")}:00`;

    setMode("event");
    setTitle("");
    setDescription("");
    setStartDate(initialDate);
    setEndDate(initialDate);
    setStartTime(startH);
    setEndTime(endH);
    setAllDay(false);
    setLocation("");
    setColor("sky");
    setBlocksPublicSlots(true);

    setPatientName("");
    setPatientPhone("");
    setPatientEmail("");
    setTherapySlug("fisioterapia");
    const openDate = initialDate.getDay() === 0 ? appointmentRepository.getNextOpenClinicDate() : initialDate;
    setApptDate(openDate);
    const validSlots = appointmentRepository.getSlotsForDate(openDate);
    setApptTime(validSlots.includes(startH) ? startH : validSlots[0] ?? "10:00");
    setApptStatus("confirmed");
    setApptNotes("");
    setStaffNotes("");
  }, [open, editingItem, initialDate, initialHour]);

  const clinicSlots = appointmentRepository.getSlotsForDate(apptDate);
  const canDelete =
    editingItem?.source === "event" ||
    (editingItem?.source === "appointment" && canDeleteAppointments);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      if (mode === "event") {
        if (!title.trim()) {
          setErrorMsg("El título es obligatorio.");
          setSaving(false);
          return;
        }
        const sDate = allDay
          ? startOfDay(startDate)
          : mergeDateAndTime(startDate, startTime);
        let eDate = allDay
          ? endOfDay(endDate)
          : mergeDateAndTime(endDate, endTime);
        if (eDate.getTime() < sDate.getTime()) {
          eDate = allDay ? endOfDay(sDate) : addHours(sDate, 1);
        }

        if (editingItem?.rawEvent) {
          await calendarRepository.updateEvent(editingItem.rawEvent.id, {
            title: title.trim(),
            description: description.trim(),
            start_at: sDate.toISOString(),
            end_at: eDate.toISOString(),
            all_day: allDay,
            location: location.trim(),
            color,
            blocks_public_slots: blocksPublicSlots,
          });
        } else {
          await calendarRepository.createEvent({
            title,
            description,
            start_at: sDate.toISOString(),
            end_at: eDate.toISOString(),
            all_day: allDay,
            location,
            color,
            blocks_public_slots: blocksPublicSlots,
            created_by: currentUserId ?? null,
          });
        }
      } else {
        if (!patientName.trim() || !patientPhone.trim()) {
          setErrorMsg("Nombre y teléfono son obligatorios.");
          setSaving(false);
          return;
        }
        const therapy = THERAPIES.find((t) => t.slug === therapySlug) ?? THERAPIES[0];
        const isoDate = appointmentRepository.toIsoDate(apptDate);

        if (editingItem?.rawAppointment) {
          const res = await appointmentRepository.updateStaffAppointment(
            editingItem.rawAppointment.id,
            {
              appointment_date: isoDate,
              appointment_time: apptTime,
              therapy_slug: therapy.slug,
              therapy_title: therapy.title.es,
              patient_name: patientName.trim(),
              patient_phone: patientPhone.trim(),
              patient_email: patientEmail.trim() || null,
              notes: apptNotes.trim(),
              staff_notes: staffNotes.trim(),
              status: apptStatus,
              handled_by: currentUserId ?? null,
            }
          );
          if (!res.ok) {
            setErrorMsg(res.error ?? "No se pudo actualizar la cita.");
            setSaving(false);
            return;
          }
        } else {
          const res = await appointmentRepository.createStaffAppointment({
            appointment_date: isoDate,
            appointment_time: apptTime,
            therapy_slug: therapy.slug,
            therapy_title: therapy.title.es,
            patient_name: patientName,
            patient_phone: patientPhone,
            patient_email: patientEmail,
            notes: apptNotes,
            staff_notes: staffNotes,
            status: apptStatus,
            handled_by: currentUserId,
          });
          if (!res.ok) {
            setErrorMsg(res.error ?? "No se pudo crear la cita.");
            setSaving(false);
            return;
          }
        }
      }

      await onSaved();
      notify({
        title:
          mode === "event"
            ? editingItem
              ? "Evento actualizado"
              : "Evento creado en calendario"
            : editingItem
            ? "Cita actualizada"
            : "Cita creada en calendario",
        description: mode === "event" ? title.trim() : `${patientName.trim()} · ${apptTime} h`,
        tone: "success",
      });
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error guardando.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editingItem) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      if (editingItem.source === "event" && editingItem.rawEvent) {
        await calendarRepository.deleteEvent(editingItem.rawEvent.id);
      } else if (editingItem.source === "appointment" && editingItem.rawAppointment) {
        await appointmentRepository.deleteAppointment(editingItem.rawAppointment.id);
      }
      await onSaved();
      notify({
        title: editingItem.source === "event" ? "Evento eliminado" : "Cita eliminada",
        tone: "info",
      });
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error eliminando.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConvertAppointmentToPatient() {
    if (!editingItem?.rawAppointment) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const a = editingItem.rawAppointment;
      const roster = await routinesRepository.listPatientsForRoutines();
      const emailLower = (a.patient_email ?? "").trim().toLowerCase();
      const slugCode = a.patient_name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32);

      const existing = roster.find(
        (p) =>
          (emailLower && p.login_code.toLowerCase() === emailLower) ||
          p.full_name.toLowerCase() === a.patient_name.trim().toLowerCase()
      );
      if (existing) {
        onOpenChange(false);
        onPatientConverted?.(null, existing.id, existing.full_name);
        return;
      }

      const identifier = emailLower || slugCode || `pac-${Date.now().toString(36)}`;
      const res = await adminUsersRepository.createUser({
        role: "patient",
        fullName: a.patient_name.trim(),
        loginCode: identifier,
        password: generateClientPassword(),
        phone: a.patient_phone.trim(),
        contactEmail: emailLower || undefined,
        durationMonths: 2,
      });
      await onSaved();
      notify({
        title: "Paciente dado de alta desde la cita",
        description: res.profile.full_name,
        tone: "success",
      });
      onOpenChange(false);
      onPatientConverted?.(
        {
          fullName: res.profile.full_name,
          loginCode: res.profile.login_code,
          password: res.generatedPassword,
          phone: res.profile.phone,
          role: "patient",
          expiresAt: res.profile.expires_at,
        },
        res.profile.id,
        res.profile.full_name
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "No se pudo dar de alta al paciente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent>
        <DrawerHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <DrawerTitle>
                {editingItem
                  ? editingItem.source === "appointment"
                    ? "Editar cita de paciente"
                    : "Editar evento"
                  : mode === "appointment"
                  ? "Nueva cita de paciente"
                  : "Crear evento"}
              </DrawerTitle>
              <DrawerDescription>
                {mode === "event"
                  ? "Eventos internos, vacaciones o bloqueos sincronizados con la web."
                  : "Reserva sincronizada con el bloqueo automático de franjas horarias."}
              </DrawerDescription>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full p-1.5 text-muted hover:bg-surface-alt hover:text-navy cursor-pointer"
              aria-label="Cerrar panel"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!editingItem && (
            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-full bg-surface-alt p-1">
              <button
                type="button"
                onClick={() => setMode("event")}
                className={cn(
                  "rounded-full py-1.5 font-accent text-xs font-bold transition-colors cursor-pointer",
                  mode === "event" ? "bg-navy text-surface shadow-xs" : "text-navy"
                )}
              >
                Evento / Bloqueo
              </button>
              <button
                type="button"
                onClick={() => setMode("appointment")}
                className={cn(
                  "rounded-full py-1.5 font-accent text-xs font-bold transition-colors cursor-pointer",
                  mode === "appointment" ? "bg-navy text-surface shadow-xs" : "text-navy"
                )}
              >
                Cita de paciente
              </button>
            </div>
          )}
        </DrawerHeader>

        <form id="calendar-drawer-form" onSubmit={handleSave} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {mode === "event" ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="ev-title">Título *</Label>
                <Input
                  id="ev-title"
                  required
                  placeholder="Ej. Reunión de equipo o Cierre festivo"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-desc">Descripción</Label>
                <Textarea
                  id="ev-desc"
                  rows={3}
                  placeholder="Notas internas del evento..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Fecha inicio</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start rounded-2xl font-normal text-sm">
                        <CalendarIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                        {format(startDate, "d MMM yyyy", { locale: es })}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-3">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={(d) => {
                          if (!d) return;
                          setStartDate(d);
                          if (d > endDate) setEndDate(d);
                        }}
                        locale={es}
                        weekStartsOn={1}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {!allDay && (
                  <div className="space-y-1.5">
                    <Label>Hora inicio</Label>
                    <Select value={startTime} onValueChange={setStartTime}>
                      <SelectTrigger className="min-h-10 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS_15MIN.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Fecha fin</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start rounded-2xl font-normal text-sm">
                        <CalendarIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                        {format(endDate, "d MMM yyyy", { locale: es })}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-3">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={(d) => d && setEndDate(d)}
                        disabled={{ before: startDate }}
                        locale={es}
                        weekStartsOn={1}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {!allDay && (
                  <div className="space-y-1.5">
                    <Label>Hora fin</Label>
                    <Select value={endTime} onValueChange={setEndTime}>
                      <SelectTrigger className="min-h-10 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS_15MIN.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 rounded-2xl border border-border-subtle bg-canvas/70 p-3.5">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <Checkbox
                    checked={allDay}
                    onCheckedChange={(v) => setAllDay(v === true)}
                  />
                  Todo el día
                </label>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <Checkbox
                    checked={blocksPublicSlots}
                    onCheckedChange={(v) => setBlocksPublicSlots(v === true)}
                  />
                  Bloquear horario en reservas web
                </label>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ev-loc">Ubicación / Sala</Label>
                <Input
                  id="ev-loc"
                  placeholder="Ej. Consulta 1 · Torroella"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Etiqueta de color</Label>
                <RadioGroup
                  value={color}
                  onValueChange={(v) => setColor(v as CalendarEventColor)}
                  className="flex flex-wrap gap-3"
                >
                  {CALENDAR_COLORS.map((c) => (
                    <label
                      key={c.id}
                      className="relative flex cursor-pointer items-center"
                      title={c.label}
                    >
                      <RadioGroupItem
                        value={c.id}
                        aria-label={c.label}
                        className={cn(
                          "h-7 w-7 rounded-full border-2 border-transparent text-white shadow-xs",
                          c.swatch,
                          color === c.id && "ring-2 ring-navy ring-offset-2"
                        )}
                      />
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="ap-name">Paciente *</Label>
                <Input
                  id="ap-name"
                  required
                  placeholder="Nombre completo"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ap-phone">Teléfono *</Label>
                  <Input
                    id="ap-phone"
                    required
                    placeholder="638 00 00 00"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ap-email">Email</Label>
                  <Input
                    id="ap-email"
                    type="email"
                    placeholder="opcional"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Especialidad</Label>
                <Select value={therapySlug} onValueChange={setTherapySlug}>
                  <SelectTrigger className="min-h-10 text-sm">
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Fecha</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start rounded-2xl font-normal text-sm">
                        <CalendarIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                        {format(apptDate, "d MMM yyyy", { locale: es })}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-3">
                      <Calendar
                        mode="single"
                        selected={apptDate}
                        onSelect={(d) => {
                          if (!d) return;
                          setApptDate(d);
                          const slots = appointmentRepository.getSlotsForDate(d);
                          if (slots.length > 0 && !slots.includes(apptTime)) {
                            setApptTime(slots[0]);
                          }
                        }}
                        disabled={[{ dayOfWeek: [0] }]}
                        locale={es}
                        weekStartsOn={1}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <Label>Hora clínica</Label>
                  <Select value={apptTime} onValueChange={setApptTime}>
                    <SelectTrigger className="min-h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {clinicSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot} h
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Select
                  value={apptStatus}
                  onValueChange={(v) => setApptStatus(v as AppointmentStatus)}
                >
                  <SelectTrigger className="min-h-10 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendiente (bloquea hora)</SelectItem>
                    <SelectItem value="confirmed">Confirmada (bloquea hora)</SelectItem>
                    <SelectItem value="completed">Completada</SelectItem>
                    <SelectItem value="cancelled">Cancelada (libera hora)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ap-notes">Notas del paciente</Label>
                <Textarea
                  id="ap-notes"
                  rows={2}
                  value={apptNotes}
                  onChange={(e) => setApptNotes(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ap-staff">Nota interna del equipo</Label>
                <Textarea
                  id="ap-staff"
                  rows={2}
                  placeholder="Ej. Asignado a Pere / Albert"
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                />
              </div>

              {editingItem?.rawAppointment && (
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConvertAppointmentToPatient}
                    className="cat-btn-primary w-full text-xs"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Dar de alta como paciente / Asignar rutina
                  </button>
                  <a
                    href={buildWhatsAppAppointmentUrl(editingItem.rawAppointment)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cat-btn-tertiary w-full text-xs"
                  >
                    <MessageCircle className="h-4 w-4 text-brand" aria-hidden="true" />
                    Confirmar cita por WhatsApp
                  </a>
                </div>
              )}
            </>
          )}

          {errorMsg && (
            <p className="rounded-xl bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
              {errorMsg}
            </p>
          )}
        </form>

        <DrawerFooter className="justify-between">
          <div>
            {canDelete && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={saving}
                onClick={handleDelete}
                className="border-alert-border text-alert hover:bg-alert-soft"
                aria-label="Eliminar"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              form="calendar-drawer-form"
              size="sm"
              disabled={saving}
            >
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
