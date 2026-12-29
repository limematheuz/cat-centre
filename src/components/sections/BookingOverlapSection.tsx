import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { AppointmentForm } from "./AppointmentForm";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
  defaultTherapySlug?: string;
  prefillNote?: string;
  headingOverride?: string;
  introOverride?: string;
  compactTop?: boolean;
}

const LABELS: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    intro: string;
    tableDay: string;
    tableSchedule: string;
    closed: string;
    sunday: string;
    formTitle: string;
    formSub: string;
    cardEmail: string;
    cardCall: string;
    cardLocation: string;
    landlineLabel: string;
    shortWeekdays: string;
    shortSaturday: string;
  }
> = {
  ca: {
    eyebrow: "Cita prèvia · Torroella",
    heading: "A un sol missatge de començar la teva recuperació",
    intro: "Escull especialitat, data i hora lliure en un minut. L'hora queda bloquejada automàticament i l'equip de Pere Pallejà te la confirmarà per telèfon o WhatsApp.",
    tableDay: "Dies",
    tableSchedule: "Horari d'atenció",
    closed: "Tancat",
    sunday: "Diumenge",
    formTitle: "Reserva la teva cita",
    formSub: "Bloqueig automàtic d'hora de dilluns a dissabte.",
    cardEmail: "Escriu-nos un correu",
    cardCall: "Truca o WhatsApp directe",
    cardLocation: "El nostre centre",
    landlineLabel: "Telèfon fix",
    shortWeekdays: "Dl – Dv",
    shortSaturday: "Ds",
  },
  es: {
    eyebrow: "Cita previa · Torroella",
    heading: "A un solo mensaje de empezar tu recuperación",
    intro: "Elige especialidad, fecha y hora libre en un minuto. La hora se bloquea automáticamente y el equipo de Pere Pallejà te la confirmará por teléfono o WhatsApp.",
    tableDay: "Días",
    tableSchedule: "Horario de atención",
    closed: "Cerrado",
    sunday: "Domingo",
    formTitle: "Reserva tu cita",
    formSub: "Bloqueo automático de hora de lunes a sábado.",
    cardEmail: "Escríbenos un correo",
    cardCall: "Llama o WhatsApp directo",
    cardLocation: "Nuestro centro",
    landlineLabel: "Teléfono fijo",
    shortWeekdays: "L – V",
    shortSaturday: "Sáb",
  },
  en: {
    eyebrow: "Appointment · Torroella",
    heading: "Just one message away from starting recovery",
    intro: "Pick your therapy, date, and an open time slot in under a minute. The slot locks automatically while Pere Pallejà's team confirms your visit.",
    tableDay: "Day",
    tableSchedule: "Opening Hours",
    closed: "Closed",
    sunday: "Sunday",
    formTitle: "Book an Appointment",
    formSub: "Instant slot locking Monday through Saturday.",
    cardEmail: "Email Us Today",
    cardCall: "Call or WhatsApp",
    cardLocation: "Our Location",
    landlineLabel: "Landline",
    shortWeekdays: "Mon – Fri",
    shortSaturday: "Sat",
  },
  fr: {
    eyebrow: "Rendez-vous · Torroella",
    heading: "À un seul message de votre récupération",
    intro: "Choisissez votre spécialité, la date et un créneau libre en une minute. Le créneau est bloqué automatiquement avant confirmation de l'équipe.",
    tableDay: "Jours",
    tableSchedule: "Horaires d'ouverture",
    closed: "Fermé",
    sunday: "Dimanche",
    formTitle: "Réserver une séance",
    formSub: "Créneau bloqué automatiquement du lundi au samedi.",
    cardEmail: "Envoyer un e-mail",
    cardCall: "Appeler ou WhatsApp",
    cardLocation: "Notre cabinet",
    landlineLabel: "Téléphone",
    shortWeekdays: "Lun – Ven",
    shortSaturday: "Sam",
  },
};

export function BookingOverlapSection({
  dict,
  locale,
  defaultTherapySlug,
  prefillNote,
  headingOverride,
  introOverride,
  compactTop = false,
}: Props) {
  const l = LABELS[locale] ?? LABELS.ca;

  return (
    <section
      id="cita"
      className={`relative scroll-mt-24 bg-canvas ${compactTop ? "py-14 sm:py-16" : "py-16 sm:py-24"}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        {/* Elevated Warm Alabaster Container */}
        <div className="rounded-[28px] sm:rounded-[34px] border border-border-subtle bg-surface p-4 sm:p-8 lg:p-10 shadow-[0_24px_70px_rgba(13,59,102,0.07)]">
          <div className="grid gap-7 lg:gap-10 lg:grid-cols-[0.74fr_1.26fr] lg:items-start">
            {/* Left Column: Intro + Quiet Unboxed Editorial Schedule (keeps form as main protagonist) */}
            <div className="space-y-5">
              <div>
                <span className="cat-eyebrow-pill">
                  <img
                    src="/brand/cat-isotipo-color.svg"
                    alt=""
                    width={16}
                    height={16}
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                  {l.eyebrow}
                </span>
                <h2 className="mt-3.5 font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-navy">
                  {headingOverride ?? l.heading}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-muted">
                  {introOverride ?? l.intro}
                </p>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <p className="inline-flex items-center gap-1.5 font-accent text-[11px] font-bold uppercase tracking-wider text-muted">
                  <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {l.tableSchedule}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                    <span className="font-semibold text-muted">{l.shortWeekdays}</span>
                    <span className="font-accent font-extrabold text-navy tabular-nums">
                      {BUSINESS.schedule.weekdays}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                    <span className="font-semibold text-muted">{l.shortSaturday}</span>
                    <span className="font-accent font-extrabold text-navy tabular-nums">
                      {BUSINESS.schedule.saturday}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-muted/85">
                    · {l.sunday}: {l.closed}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Prominent shadcn/ui Direct Booking Panel */}
            <div className="rounded-[24px] sm:rounded-[30px] border border-border-subtle bg-canvas p-4 sm:p-7 shadow-sm">
              <h3 className="font-display text-2xl font-extrabold text-navy">{l.formTitle}</h3>
              <p className="mt-1 text-sm text-muted">{l.formSub}</p>

              <AppointmentForm
                dict={dict}
                locale={locale}
                defaultTherapySlug={defaultTherapySlug}
                prefillNote={prefillNote}
                formIdPrefix={defaultTherapySlug ? `th-${defaultTherapySlug}` : "bk"}
              />
            </div>
          </div>

          {/* Mobile Compact Quick-Contact Bento Dock (< md) — Both phone numbers + Email + Maps in 2 slim rows */}
          <div className="mt-6 space-y-2 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={BUSINESS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl bg-brand px-3 py-2.5 text-surface shadow-sm active:scale-[0.99]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-[#E3F7F4]">
                    WhatsApp
                  </p>
                  <p className="truncate font-accent text-xs font-bold tabular-nums">
                    {BUSINESS.phoneMobileDisplay}
                  </p>
                </div>
              </a>

              <a
                href={BUSINESS.phoneLandlineHref}
                className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-canvas px-3 py-2.5 text-navy active:scale-[0.99]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-muted">
                    {l.landlineLabel}
                  </p>
                  <p className="truncate font-accent text-xs font-bold tabular-nums text-navy">
                    {BUSINESS.phoneLandlineDisplay}
                  </p>
                </div>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`mailto:${BUSINESS.email}`}
                className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-canvas/85 px-3 py-2 text-navy active:scale-[0.99]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate font-display text-[11px] font-bold">
                  {BUSINESS.email}
                </span>
              </a>

              <a
                href={BUSINESS.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-1.5 rounded-2xl border border-border-subtle bg-canvas/85 px-3 py-2 text-navy active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                  <span className="truncate font-display text-[11px] font-bold">
                    C/ Roser, 18
                  </span>
                </span>
                <span className="shrink-0 font-accent text-[10px] font-bold text-brand">↗</span>
              </a>
            </div>
          </div>

          {/* Desktop & Tablet 3-Card Contact Strip (md+) */}
          <div className="mt-8 hidden gap-4 md:grid md:grid-cols-3">
            <a
              href={`mailto:${BUSINESS.email}`}
              className="group flex items-center gap-4 rounded-3xl border border-border-subtle bg-canvas p-5 transition-colors hover:border-brand"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-accent text-xs font-bold uppercase tracking-wider text-muted">
                  {l.cardEmail}
                </p>
                <p className="truncate font-display text-sm font-bold text-navy group-hover:text-brand">
                  {BUSINESS.email}
                </p>
              </div>
            </a>

            <a
              href={BUSINESS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-3xl bg-brand p-5 text-surface shadow-lg transition-all hover:bg-brand-hover hover:-translate-y-0.5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-sm transition-transform group-hover:scale-105">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-accent text-xs font-bold uppercase tracking-wider text-[#E3F7F4]">
                  {l.cardCall}
                </p>
                <p className="font-accent text-base font-bold tabular-nums">
                  {BUSINESS.phoneMobileDisplay} · {BUSINESS.phoneLandlineDisplay}
                </p>
              </div>
            </a>

            <a
              href={BUSINESS.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-3xl border border-border-subtle bg-canvas p-5 transition-colors hover:border-brand"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-accent text-xs font-bold uppercase tracking-wider text-muted">
                  {l.cardLocation}
                </p>
                <p className="font-display text-sm font-bold text-navy group-hover:text-brand">
                  {BUSINESS.address.street}, {BUSINESS.address.town}
                </p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
