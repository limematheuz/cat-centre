import { ArrowUpRight, Clock, LockKeyhole, Mail, MapPin, MessageCircle, Phone, Shield } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { THERAPIES } from "@/data/therapies";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
  bookingHref?: string;
}

const PREFOOTER: Record<Locale, { title: string; sub: string; cta: string; wa: string }> = {
  ca: {
    title: "Preparat per recuperar el moviment i viure sense dolor?",
    sub: "Reserva una valoració global amb l'equip de CAT Centre a Torroella de Montgrí.",
    cta: "Reserva Ara",
    wa: "WhatsApp Directe",
  },
  es: {
    title: "¿Preparado para recuperar el movimiento y vivir sin dolor?",
    sub: "Reserva una valoración global con el equipo de CAT Centre en Torroella de Montgrí.",
    cta: "Reservar Ahora",
    wa: "WhatsApp Directo",
  },
  en: {
    title: "Ready to restore movement and live pain-free?",
    sub: "Book a global assessment with the CAT Centre team in Torroella de Montgrí.",
    cta: "Book Now",
    wa: "Direct WhatsApp",
  },
  fr: {
    title: "Prêt à retrouver la mobilité et vivre sans douleur ?",
    sub: "Réservez un bilan global avec l'équipe CAT Centre à Torroella de Montgrí.",
    cta: "Réserver",
    wa: "WhatsApp Direct",
  },
};

const COOKIE_LINKS: Record<Locale, { policy: string; settings: string }> = {
  ca: { policy: "Política de Cookies", settings: "Configurar cookies" },
  es: { policy: "Política de Cookies", settings: "Configurar cookies" },
  en: { policy: "Cookie Policy", settings: "Cookie settings" },
  fr: { policy: "Politique de Cookies", settings: "Gérer les cookies" },
};

export function Footer({ dict, locale, bookingHref = "#cita" }: Props) {
  const year = new Date().getFullYear();
  const pf = PREFOOTER[locale] ?? PREFOOTER.ca;
  const cl = COOKIE_LINKS[locale] ?? COOKIE_LINKS.ca;

  return (
    <footer className="bg-navy text-white pt-10 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Pre-Footer Navy-to-Photo Gradient Banner (Healex inspiration) */}
        <div className="relative mb-16 overflow-hidden rounded-[32px] border border-white/15 bg-navy-soft">
          <img
            src="/images/hero-massage-cat-1600.webp"
            alt="CAT Centre fisioteràpia"
            width={1600}
            height={900}
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(92deg, rgba(13,59,102,0.98) 0%, rgba(13,59,102,0.88) 52%, rgba(13,59,102,0.28) 100%)",
            }}
          />
          <div className="relative z-10 max-w-xl p-8 sm:p-12">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              {pf.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/80">{pf.sub}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={bookingHref}
                className="group inline-flex items-center gap-2.5 rounded-full bg-brand pl-5 pr-1.5 py-1.5 font-display text-sm font-bold text-surface hover:bg-brand-hover"
              >
                <span>{pf.cta}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-brand transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
              <a
                href={BUSINESS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cat-btn-glass text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {pf.wa}
              </a>
            </div>
          </div>
        </div>

        {/* 4-Column Official Brandbook v3 Footer */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <img
              src="/brand/cat-horizontal-blanco.svg"
              alt="CAT — Centre Assistència Terapèutica"
              width={210}
              height={54}
              className="h-12 w-auto"
              decoding="async"
            />
            <p className="text-sm leading-relaxed text-white/75">{dict.footer.tagline}</p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={`/portal/?lang=${locale}`}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 font-accent text-xs font-bold text-[#D8EFEA] hover:bg-white/20"
              >
                <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.footer.portalLink}
              </a>
              <a
                href="/admin/"
                className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-white/62 hover:text-white"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.footer.adminLink}
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-accent text-xs font-bold uppercase tracking-wider text-[#B8EAE0] mb-4">
              {dict.footer.therapiesTitle}
            </h2>
            <ul className="space-y-2 text-sm text-white/80">
              {THERAPIES.map((t) => (
                <li key={t.slug}>
                  <a href={`/terapies/${t.slug}/`} className="hover:text-white transition-colors">
                    {t.title[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-accent text-xs font-bold uppercase tracking-wider text-[#B8EAE0] mb-4">
              {dict.footer.contactTitle}
            </h2>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
                <span>
                  {BUSINESS.address.street}
                  <br />
                  {BUSINESS.address.postalCode} {BUSINESS.address.town}, {BUSINESS.address.province}
                </span>
              </li>
              <li className="flex flex-wrap items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
                <a href={BUSINESS.phoneMobileHref} className="font-accent font-bold hover:text-white tabular-nums">
                  {BUSINESS.phoneMobileDisplay}
                </a>
                <span className="text-white/40">·</span>
                <a href={BUSINESS.phoneLandlineHref} className="font-accent font-bold hover:text-white tabular-nums">
                  {BUSINESS.phoneLandlineDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
                <a href={`mailto:${BUSINESS.email}`} className="hover:text-white break-all">
                  {BUSINESS.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-accent text-xs font-bold uppercase tracking-wider text-[#B8EAE0] mb-4">
              {dict.footer.scheduleTitle}
            </h2>
            <div className="space-y-3 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
                <div className="space-y-2">
                  <p>
                    <span className="block text-xs text-white/65">{dict.clinic.weekdaysLabel}</span>
                    <span className="font-accent font-bold tabular-nums text-white">{BUSINESS.schedule.weekdays}</span>
                  </p>
                  <p>
                    <span className="block text-xs text-white/65">{dict.clinic.saturdayLabel}</span>
                    <span className="font-accent font-bold tabular-nums text-white">{BUSINESS.schedule.saturday}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>
            © {year} {BUSINESS.fullName} · {BUSINESS.legalName} (NIF {BUSINESS.nif}). {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="/avis-legal/" className="hover:text-white">{dict.footer.legalNotice}</a>
            <a href="/politica-privacitat/" className="hover:text-white">{dict.footer.privacyPolicy}</a>
            <a href="/politica-cookies/" className="hover:text-white">{cl.policy}</a>
            <button
              type="button"
              data-open-cookies
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              {cl.settings}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
