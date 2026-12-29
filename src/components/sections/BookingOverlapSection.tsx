import { Mail, MapPin, Phone } from "lucide-react";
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
          <div className="grid gap-10 lg:grid-cols-[0.84fr_1.16fr] lg:items-start">
            {/* Left Column: Intro + Rounded Schedule Table */}
            <div className="space-y-6">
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
                <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl">
                  {headingOverride ?? l.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted">
                  {introOverride ?? l.intro}
                </p>
              </div>

              <div className="overflow-hidden rounded-3xl border border-border-subtle bg-canvas/65">
                <table className="w-full text-sm">
                  <thead className="bg-surface-alt/70 text-navy">
                    <tr>
                      <th className="px-4 py-3 text-left font-accent text-xs font-bold uppercase tracking-wider">
                        {l.tableDay}
                      </th>
                      <th className="px-4 py-3 text-right font-accent text-xs font-bold uppercase tracking-wider">
                        {l.tableSchedule}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    <tr>
                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {dict.clinic.weekdaysLabel}
                      </td>
                      <td className="px-4 py-3.5 text-right font-accent font-bold text-navy tabular-nums">
                        {BUSINESS.schedule.weekdays}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {dict.clinic.saturdayLabel}
                      </td>
                      <td className="px-4 py-3.5 text-right font-accent font-bold text-navy tabular-nums">
                        {BUSINESS.schedule.saturday}
                      </td>
                    </tr>
                    <tr className="bg-surface-alt/40">
                      <td className="px-4 py-3.5 font-semibold text-muted">{l.sunday}</td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex rounded-full bg-surface-alt px-3 py-0.5 font-accent text-xs font-bold text-muted">
                          {l.closed}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: shadcn/ui Direct Booking Panel */}
            <div className="rounded-[24px] sm:rounded-[28px] border border-border-subtle bg-canvas p-4 sm:p-7">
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

          {/* Mobile Compact Quick-Contact Bento Dock (< md) — saves ~65% vertical scroll */}
          <div className="mt-6 space-y-2 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={BUSINESS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-2xl bg-brand px-3 py-2.5 text-surface shadow-sm active:scale-[0.99]"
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
                href={`mailto:${BUSINESS.email}`}
                className="flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-canvas px-3 py-2.5 text-navy active:scale-[0.99]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-muted">
                    Email
                  </p>
                  <p className="truncate font-display text-xs font-bold text-navy">
                    {BUSINESS.email}
                  </p>
                </div>
              </a>
            </div>

            <a
              href={BUSINESS.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-canvas/85 px-3.5 py-2 text-navy active:scale-[0.99]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate font-display text-xs font-bold">
                  {BUSINESS.address.street}, {BUSINESS.address.town}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-brand-sky px-2.5 py-0.5 font-accent text-[10px] font-bold text-brand">
                Mapa ↗
              </span>
            </a>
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
