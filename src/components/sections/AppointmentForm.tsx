import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import {
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { BUSINESS } from "@/data/business";
import { THERAPIES } from "@/data/therapies";
import { appointmentRepository } from "@/repositories/appointment.repository";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
  defaultTherapySlug?: string;
  prefillNote?: string;
  formIdPrefix?: string;
}

const COPY: Record<
  Locale,
  {
    badgePrefix: string;
    clearNote: string;
    errRequired: string;
    errNoSlot: string;
    errSlotTaken: string;
    slotLabel: string;
    slotHelp: string;
    loadingSlots: string;
    allFull: string;
    occupiedTag: string;
    reservedLabel: string;
    reservedNote: string;
    portalHintTitle: string;
    portalHintBody: string;
    notesPlaceholder: string;
    phonePlaceholder: string;
    namePlaceholder: string;
    emailPlaceholder: string;
  }
> = {
  ca: {
    badgePrefix: "Preseleccionat:",
    clearNote: "Editar / netejar",
    errRequired: "Completa nom, telèfon, data, hora i accepta la política de privacitat.",
    errNoSlot: "Escull una hora disponible.",
    errSlotTaken: "Aquesta hora acaba de ser reservada per un altre pacient. Tria una altra franja lliure.",
    slotLabel: "Tria hora disponible *",
    slotHelp: "Les hores ja reservades queden bloquejades automàticament.",
    loadingSlots: "Comprovant disponibilitat...",
    allFull: "No queden hores lliures aquest dia. Selecciona un altre dia al calendari.",
    occupiedTag: "Ocupada",
    reservedLabel: "Hora reservada",
    reservedNote: "L'hora ha quedat bloquejada automàticament a la nostra agenda. L'equip et confirmarà la visita per telèfon o WhatsApp.",
    portalHintTitle: "Inclou accés a la nostra App privada d'exercicis",
    portalHintBody: "Després de la valoració a consulta, el teu fisioterapeuta t'activarà 2 mesos d'accés a l'Àrea Privada (/portal/) amb la teva rutina personalitzada en vídeo, calendari i seguiment del dolor.",
    notesPlaceholder: "Ex: dolor cervical des de fa 2 setmanes, valoració inicial...",
    phonePlaceholder: "638 00 00 00",
    namePlaceholder: "Nom i cognoms",
    emailPlaceholder: "nom@exemple.cat",
  },
  es: {
    badgePrefix: "Preseleccionado:",
    clearNote: "Editar / limpiar",
    errRequired: "Completa nombre, teléfono, fecha, hora y acepta la política de privacidad.",
    errNoSlot: "Elige una hora disponible.",
    errSlotTaken: "Esta hora acaba de ser reservada por otro paciente. Selecciona otra hora libre.",
    slotLabel: "Elige hora disponible *",
    slotHelp: "Las horas ya reservadas se bloquean automáticamente.",
    loadingSlots: "Comprobando disponibilidad...",
    allFull: "No quedan horas libres ese día. Elige otro día en el calendario.",
    occupiedTag: "Ocupada",
    reservedLabel: "Hora reservada",
    reservedNote: "La hora ha quedado bloqueada automáticamente en nuestra agenda. Nuestro equipo confirmará tu cita por teléfono o WhatsApp.",
    portalHintTitle: "Incluye acceso a nuestra App privada de ejercicios",
    portalHintBody: "Tras la valoración en consulta, tu fisioterapeuta te activará 2 meses de acceso al Área Privada (/portal/) con tu rutina personalizada en vídeo, calendario y seguimiento del dolor.",
    notesPlaceholder: "Ej: dolor cervical desde hace 2 semanas, valoración inicial...",
    phonePlaceholder: "638 00 00 00",
    namePlaceholder: "Nombre y apellidos",
    emailPlaceholder: "nombre@ejemplo.es",
  },
  en: {
    badgePrefix: "Pre-selected:",
    clearNote: "Edit / clear",
    errRequired: "Please enter name, phone, date, time, and accept the privacy policy.",
    errNoSlot: "Please select an available time slot.",
    errSlotTaken: "This time slot was just booked by another patient. Please pick another free hour.",
    slotLabel: "Pick an available hour *",
    slotHelp: "Booked hours are automatically locked.",
    loadingSlots: "Checking availability...",
    allFull: "No free hours left on this day. Please pick another date.",
    occupiedTag: "Booked",
    reservedLabel: "Reserved slot",
    reservedNote: "This hour is now locked in our clinic schedule. Our team will confirm by phone or WhatsApp.",
    portalHintTitle: "Includes 2-month access to our Rehab App",
    portalHintBody: "After your in-clinic assessment, your physiotherapist activates your private /portal/ account with personalized exercise videos, calendar, and pain progress tracking.",
    notesPlaceholder: "E.g. neck stiffness for 2 weeks, initial assessment...",
    phonePlaceholder: "+34 638 00 00 00",
    namePlaceholder: "Full name",
    emailPlaceholder: "you@example.com",
  },
  fr: {
    badgePrefix: "Présélectionné :",
    clearNote: "Modifier / effacer",
    errRequired: "Indiquez nom, téléphone, date, heure et acceptez la politique de confidentialité.",
    errNoSlot: "Choisissez un créneau disponible.",
    errSlotTaken: "Ce créneau vient d'être réservé. Choisissez une autre heure libre.",
    slotLabel: "Choisissez une heure disponible *",
    slotHelp: "Les heures déjà réservées sont bloquées automatiquement.",
    loadingSlots: "Vérification des disponibilités...",
    allFull: "Aucun créneau libre ce jour-là. Choisissez une autre date.",
    occupiedTag: "Occupé",
    reservedLabel: "Créneau réservé",
    reservedNote: "Ce créneau est bloqué dans notre agenda. Notre équipe confirmera par téléphone ou WhatsApp.",
    portalHintTitle: "Inclut l'accès à notre App privée d'exercices",
    portalHintBody: "Après votre bilan en cabinet, votre kinésithérapeute active 2 mois d'accès à l'espace privé (/portal/) avec vidéos personnalisées, calendrier et suivi de la douleur.",
    notesPlaceholder: "Ex : douleur cervicale depuis 2 semaines, bilan initial...",
    phonePlaceholder: "+34 638 00 00 00",
    namePlaceholder: "Nom complet",
    emailPlaceholder: "vous@exemple.fr",
  },
};

export function AppointmentForm({
  dict,
  locale,
  defaultTherapySlug = "fisioterapia",
  prefillNote = "",
  formIdPrefix = "bk",
}: Props) {
  const pc = COPY[locale] ?? COPY.ca;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [therapySlug, setTherapySlug] = useState(defaultTherapySlug);
  const [preferredDate, setPreferredDate] = useState<Date | undefined>(undefined);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState(prefillNote);
  const [accepted, setAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [confirmedDateLabel, setConfirmedDateLabel] = useState("");
  const [confirmedTimeLabel, setConfirmedTimeLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setTherapySlug(defaultTherapySlug);
  }, [defaultTherapySlug]);

  useEffect(() => {
    if (prefillNote) setNotes(prefillNote);
  }, [prefillNote]);

  // Initialize default open date strictly on client to prevent SSR hydration mismatch
  useEffect(() => {
    setPreferredDate((prev) => prev ?? appointmentRepository.getNextOpenClinicDate());
  }, []);

  const refreshSlotsForDate = useCallback(async (date: Date) => {
    setLoadingSlots(true);
    const iso = appointmentRepository.toIsoDate(date);
    const taken = await appointmentRepository.getBookedSlots(iso);
    setBookedSlots(taken);

    const all = appointmentRepository.getSlotsForDate(date);
    const free = all.filter(
      (s) => !taken.includes(s) && !appointmentRepository.isPastSlotOnDate(date, s)
    );
    setSelectedTime((current) => (current && free.includes(current) ? current : free[0] ?? ""));
    setLoadingSlots(false);
  }, []);

  useEffect(() => {
    if (!preferredDate) return;
    refreshSlotsForDate(preferredDate);
  }, [preferredDate, refreshSlotsForDate]);

  const selectedTherapy = THERAPIES.find((t) => t.slug === therapySlug) ?? THERAPIES[0];
  const daySlots = preferredDate ? appointmentRepository.getSlotsForDate(preferredDate) : [];
  const freeSlots = preferredDate
    ? daySlots.filter(
        (s) =>
          !bookedSlots.includes(s) && !appointmentRepository.isPastSlotOnDate(preferredDate, s)
      )
    : [];

  const dateDisplay = preferredDate ? format(preferredDate, "dd/MM/yyyy") : "";

  const waSummary = `${BUSINESS.whatsappUrl}?text=${encodeURIComponent(
    `Hola CAT Centre! Acabo de reservar hora a la web:\n• Teràpia: ${selectedTherapy.title[locale]}\n• Data: ${confirmedDateLabel || dateDisplay}\n• Hora: ${confirmedTimeLabel || selectedTime} h\n• Nom: ${name}\n• Tel: ${phone}${notes ? `\n• Motiu: ${notes}` : ""}`
  )}`;

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !preferredDate || !accepted) {
      setErrorMsg(pc.errRequired);
      return;
    }
    if (!selectedTime) {
      setErrorMsg(pc.errNoSlot);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const isoDate = appointmentRepository.toIsoDate(preferredDate);
    const res = await appointmentRepository.sendRequest({
      name,
      phone,
      email,
      therapySlug,
      therapy: selectedTherapy.title[locale],
      appointmentDate: isoDate,
      appointmentTime: selectedTime,
      notes,
      locale,
      privacyAccepted: accepted,
      website,
    });

    setSubmitting(false);

    if (!res.ok) {
      if (res.code === "SLOT_TAKEN") {
        setErrorMsg(pc.errSlotTaken);
        await refreshSlotsForDate(preferredDate);
      } else {
        setErrorMsg(res.error ?? "Error enviant la sol·licitud.");
      }
      return;
    }

    setConfirmedDateLabel(dateDisplay);
    setConfirmedTimeLabel(selectedTime);
    setDone(true);
  }

  if (done) {
    return (
      <div className="mt-6 space-y-4 rounded-3xl bg-ok-soft p-6 text-center" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto h-10 w-10 text-ok" aria-hidden="true" />
        <p className="font-display text-xl font-bold text-navy">{dict.appointment.successTitle}</p>
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 font-accent text-sm font-bold text-navy shadow-xs tabular-nums">
          <CalendarCheck2 className="h-4 w-4 text-brand" aria-hidden="true" />
          <span>{pc.reservedLabel}:</span>
          <span className="text-brand-hover">{confirmedDateLabel} · {confirmedTimeLabel} h</span>
        </div>
        <p className="text-sm text-muted max-w-md mx-auto">{pc.reservedNote}</p>
        <div className="mx-auto max-w-md rounded-2xl border border-brand-sky-deep bg-brand-sky/80 p-4 text-left space-y-1">
          <p className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-navy">
            <Sparkles className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
            {pc.portalHintTitle}
          </p>
          <p className="text-xs leading-relaxed text-navy/85">{pc.portalHintBody}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <a
            href={waSummary}
            target="_blank"
            rel="noopener noreferrer"
            className="cat-btn-primary text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {dict.appointment.whatsappFallback}
          </a>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setName("");
              setPhone("");
              setEmail("");
              setNotes(prefillNote);
              if (preferredDate) refreshSlotsForDate(preferredDate);
            }}
            className="cat-btn-tertiary text-sm"
          >
            {dict.appointment.resetBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
      />

      {Boolean(prefillNote) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-sky px-3.5 py-2 text-xs text-navy">
          <span className="inline-flex items-center gap-1.5 font-accent font-bold">
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            {pc.badgePrefix} <span className="text-brand-hover">{selectedTherapy.title[locale]}</span>
          </span>
          {notes && (
            <button
              type="button"
              onClick={() => setNotes("")}
              className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 font-accent text-[11px] font-bold text-muted hover:text-navy cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              {pc.clearNote}
            </button>
          )}
        </div>
      )}

      {/* Name + Phone */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formIdPrefix}-name`}>{dict.appointment.nameLabel}</Label>
          <Input
            id={`${formIdPrefix}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder={pc.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${formIdPrefix}-phone`}>{dict.appointment.phoneLabel}</Label>
          <Input
            id={`${formIdPrefix}-phone`}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder={pc.phonePlaceholder}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      {/* Specialty Select + Email */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${formIdPrefix}-therapy`}>{dict.appointment.therapyLabel}</Label>
          <Select value={therapySlug} onValueChange={setTherapySlug}>
            <SelectTrigger id={`${formIdPrefix}-therapy`}>
              <SelectValue placeholder={dict.appointment.therapyLabel} />
            </SelectTrigger>
            <SelectContent>
              {THERAPIES.map((t) => (
                <SelectItem key={t.slug} value={t.slug}>
                  {t.title[locale]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${formIdPrefix}-email`}>{dict.appointment.emailLabel}</Label>
          <Input
            id={`${formIdPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={pc.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      {/* Date Picker (Sundays blocked) */}
      <div className="space-y-1.5">
        <Label htmlFor={`${formIdPrefix}-date`}>{dict.appointment.dateLabel}</Label>
        <DatePicker
          id={`${formIdPrefix}-date`}
          value={preferredDate}
          onChange={setPreferredDate}
          locale={locale}
        />
      </div>

      {/* Live Atomic Hourly Slot Grid */}
      <fieldset className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="inline-flex items-center gap-1.5 font-accent text-xs font-bold text-navy">
            <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            {pc.slotLabel}
          </legend>
          {loadingSlots && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              {pc.loadingSlots}
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted">{pc.slotHelp}</p>

        {preferredDate && !loadingSlots && freeSlots.length === 0 ? (
          <p className="rounded-2xl border border-warn/30 bg-warn-soft px-4 py-3 text-xs font-semibold text-warn">
            {pc.allFull}
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {daySlots.map((slot) => {
              const isBooked = bookedSlots.includes(slot);
              const isPast = preferredDate
                ? appointmentRepository.isPastSlotOnDate(preferredDate, slot)
                : false;
              const disabled = isBooked || isPast || loadingSlots;
              const active = selectedTime === slot && !disabled;

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedTime(slot)}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center rounded-2xl border px-2 py-2.5 text-center transition-all tabular-nums ${
                    active
                      ? "border-brand bg-brand text-surface shadow-sm cursor-pointer"
                      : disabled
                      ? "border-border-subtle/60 bg-surface-alt/75 text-muted/55 cursor-not-allowed"
                      : "border-border-subtle bg-surface text-navy hover:border-brand hover:bg-brand-sky cursor-pointer"
                  }`}
                >
                  <span
                    className={`font-accent text-xs font-bold ${
                      isBooked ? "line-through" : ""
                    }`}
                  >
                    {slot}
                  </span>
                  {isBooked && (
                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-alert/80">
                      {pc.occupiedTag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </fieldset>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor={`${formIdPrefix}-notes`}>{dict.appointment.notesLabel}</Label>
        <Textarea
          id={`${formIdPrefix}-notes`}
          name="notes"
          rows={3}
          placeholder={pc.notesPlaceholder}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* RGPD Checkbox */}
      <div className="flex items-start gap-3 pt-1">
        <Checkbox
          id={`${formIdPrefix}-privacy`}
          checked={accepted}
          onCheckedChange={(v) => setAccepted(v === true)}
          className="mt-0.5"
        />
        <label
          htmlFor={`${formIdPrefix}-privacy`}
          className="text-xs leading-relaxed text-muted cursor-pointer"
        >
          {dict.appointment.privacyText}{" "}
          <a href="/politica-privacitat/" className="font-bold text-navy underline hover:text-brand">
            RGPD
          </a>
        </label>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-2xl border border-alert-border bg-alert-soft px-4 py-2.5 text-xs font-semibold text-alert"
        >
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || loadingSlots || (Boolean(preferredDate) && freeSlots.length === 0)}
        className="group flex w-full items-center justify-between gap-2 rounded-full bg-brand pl-5 sm:pl-6 pr-2 py-2 font-display text-[13px] sm:text-sm font-bold text-surface shadow-md transition-all hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
      >
        <span className="truncate whitespace-nowrap">
          {submitting
            ? dict.appointment.sendingBtn
            : `${dict.appointment.submitBtn}${selectedTime ? ` · ${selectedTime}` : ""}`}
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-brand transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>
    </form>
  );
}
