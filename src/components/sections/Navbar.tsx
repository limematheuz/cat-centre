import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Globe, LockKeyhole, Menu, X } from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import { LOCALE_META, LOCALES, type Dictionary, type Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
  homePrefix?: string;
}

const MANUAL_SLUGS = new Set(["fisioterapia", "osteopatia", "rpg"]);

const GROUP_LABELS: Record<Locale, { manual: string; integrative: string; bookShort: string; method: string }> = {
  ca: { manual: "Teràpia manual i postural", integrative: "Salut integrativa i prevenció", bookShort: "Reserva Ara", method: "Mètode" },
  es: { manual: "Terapia manual y postural", integrative: "Salud integrativa y prevención", bookShort: "Pedir Cita", method: "Método" },
  en: { manual: "Manual & postural therapy", integrative: "Integrative & preventive care", bookShort: "Book Session", method: "Method" },
  fr: { manual: "Thérapie manuelle & posturale", integrative: "Santé intégrative & prévention", bookShort: "Rendez-vous", method: "Méthode" },
};

export function Navbar({ dict, locale, homePrefix = "" }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [therapyOpen, setTherapyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const g = GROUP_LABELS[locale] ?? GROUP_LABELS.ca;
  const anchorBase = homePrefix ? homePrefix : "";
  const manualTherapies = THERAPIES.filter((t) => MANUAL_SLUGS.has(t.slug));
  const integrativeTherapies = THERAPIES.filter((t) => !MANUAL_SLUGS.has(t.slug));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 px-4 sm:px-7 lg:px-10 pointer-events-none">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          {/* Left: Official CAT Brandbook v3 Web Logo (Blanco sobre fondo oscuro/pill) */}
          <a
            href={LOCALE_META[locale].path}
            aria-label="CAT Centre — Inici"
            className={`pointer-events-auto inline-flex items-center rounded-full px-3.5 py-1.5 transition-all duration-300 ${
              scrolled ? "cat-glass-pill-scrolled" : "bg-transparent"
            }`}
          >
            <img
              src="/brand/cat-barra-web-blanco.svg"
              alt="CAT Centre — Fisioteràpia i Osteopatia"
              width={212}
              height={38}
              className="h-8 w-auto sm:h-9"
              decoding="async"
            />
          </a>

          {/* Right Split Pills (Dribbble 27571685 Wellnest Signature) */}
          <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
            {/* Pill 1: Frosted Glass Navigation Links */}
            <nav
              aria-label="Navegació principal"
              className={`hidden lg:flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-all duration-300 text-white ${
                scrolled ? "cat-glass-pill-scrolled" : "cat-glass-pill"
              }`}
            >
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setTherapyOpen((o) => !o);
                    setLangOpen(false);
                  }}
                  aria-expanded={therapyOpen}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/92 hover:bg-white/14 hover:text-white transition-colors cursor-pointer"
                >
                  {dict.nav.therapies}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${therapyOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {therapyOpen && (
                  <div
                    onMouseLeave={() => setTherapyOpen(false)}
                    className="absolute right-0 top-12 w-[540px] rounded-3xl border border-white/20 bg-navy/95 p-5 text-white shadow-2xl backdrop-blur-2xl"
                  >
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <p className="font-accent mb-2.5 text-[11px] font-bold uppercase tracking-wider text-brand-bright">
                          01 · {g.manual}
                        </p>
                        <div className="space-y-1">
                          {manualTherapies.map((t) => (
                            <a
                              key={t.slug}
                              href={`/terapies/${t.slug}/`}
                              className="group flex flex-col rounded-2xl px-3 py-2.5 hover:bg-white/10 transition-colors"
                            >
                              <span className="font-display text-sm font-bold text-white flex items-center justify-between">
                                {t.title[locale]}
                                <ArrowUpRight className="h-3.5 w-3.5 text-brand-bright opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                              </span>
                              <span className="text-xs text-white/68">{t.shortTag[locale]}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-accent mb-2.5 text-[11px] font-bold uppercase tracking-wider text-brand-bright">
                          02 · {g.integrative}
                        </p>
                        <div className="space-y-1">
                          {integrativeTherapies.map((t) => (
                            <a
                              key={t.slug}
                              href={`/terapies/${t.slug}/`}
                              className="group flex items-center justify-between rounded-2xl px-3 py-2 hover:bg-white/10 transition-colors"
                            >
                              <span className="font-display text-[13px] font-semibold text-white/92 group-hover:text-white">
                                {t.title[locale]}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-brand-bright opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <a
                href={`${anchorBase}#metode`}
                className="rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/90 hover:bg-white/14 hover:text-white transition-colors"
              >
                {g.method}
              </a>
              <a
                href={`${anchorBase}#exercicis`}
                className="rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/90 hover:bg-white/14 hover:text-white transition-colors"
              >
                {dict.nav.portalBanner}
              </a>
              <a
                href={`${anchorBase}#equip`}
                className="rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/90 hover:bg-white/14 hover:text-white transition-colors"
              >
                {dict.nav.team}
              </a>
              <a
                href={`${anchorBase}#ressenyes`}
                className="rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/90 hover:bg-white/14 hover:text-white transition-colors"
              >
                {dict.nav.reviews}
              </a>

              <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />

              <a
                href={`/portal/?lang=${locale}`}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-accent text-xs font-bold text-[#9CECE3] hover:bg-white/14 hover:text-white transition-colors whitespace-nowrap"
              >
                <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.nav.patientArea}
              </a>

              {/* Locale Switcher */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setLangOpen((o) => !o);
                    setTherapyOpen(false);
                  }}
                  aria-label="Idioma"
                  aria-expanded={langOpen}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-accent text-xs font-bold text-white/90 hover:bg-white/14 cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  {LOCALE_META[locale].shortLabel}
                </button>
                {langOpen && (
                  <div
                    onMouseLeave={() => setLangOpen(false)}
                    className="absolute right-0 top-11 w-36 rounded-2xl border border-white/20 bg-navy/95 p-1.5 text-white shadow-2xl backdrop-blur-xl"
                  >
                    {LOCALES.map((code) => (
                      <a
                        key={code}
                        href={LOCALE_META[code].path}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 font-accent text-xs font-bold transition-colors ${
                          code === locale ? "bg-brand text-white" : "text-white/85 hover:bg-white/12"
                        }`}
                      >
                        <span>{LOCALE_META[code].label}</span>
                        <span className="opacity-75">{LOCALE_META[code].shortLabel}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Pill 2: Signature Wellnest Primary CTA Pill + Inset Circle Arrow */}
            <a
              href={`${anchorBase}#cita`}
              className={`group inline-flex items-center gap-2.5 rounded-full pl-4 sm:pl-5 pr-1.5 py-1.5 font-display text-xs sm:text-sm font-bold shadow-lg transition-all duration-300 whitespace-nowrap ${
                scrolled
                  ? "bg-brand text-white hover:bg-brand-hover"
                  : "bg-white text-navy hover:bg-brand-sky"
              }`}
            >
              <span>{g.bookShort}</span>
              <span
                className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45 ${
                  scrolled ? "bg-navy text-white" : "bg-navy text-white"
                }`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>

            {/* Mobile Hamburger Glass Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Obrir menú"
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-full cat-glass-pill-scrolled text-white cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Frosted-Glass Full Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto bg-navy/96 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between pb-5 border-b border-white/15">
              <img
                src="/brand/cat-barra-web-blanco.svg"
                alt="CAT Centre"
                width={176}
                height={32}
                className="h-8 w-auto"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tancar menú"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <a href={`${anchorBase}#terapies`} onClick={() => setMobileOpen(false)} className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10">
                {dict.nav.therapies}
              </a>
              <a href={`${anchorBase}#metode`} onClick={() => setMobileOpen(false)} className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10">
                {g.method}
              </a>
              <a href={`${anchorBase}#exercicis`} onClick={() => setMobileOpen(false)} className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10">
                {dict.nav.portalBanner}
              </a>
              <a href={`${anchorBase}#equip`} onClick={() => setMobileOpen(false)} className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10">
                {dict.nav.team}
              </a>
              <a href={`${anchorBase}#ressenyes`} onClick={() => setMobileOpen(false)} className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10">
                {dict.nav.reviews}
              </a>
            </div>

            <div className="mt-6 rounded-2xl border border-white/15 bg-white/8 p-4 space-y-2">
              <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-brand-bright">
                {g.manual}
              </p>
              <div className="flex flex-wrap gap-2">
                {THERAPIES.slice(0, 6).map((t) => (
                  <a
                    key={t.slug}
                    href={`/terapies/${t.slug}/`}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90"
                  >
                    {t.title[locale]}
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {LOCALES.map((code) => (
                <a
                  key={code}
                  href={LOCALE_META[code].path}
                  className={`flex-1 rounded-full py-2 text-center font-accent text-xs font-bold ${
                    code === locale ? "bg-brand text-white" : "bg-white/10 text-white/80"
                  }`}
                >
                  {LOCALE_META[code].shortLabel}
                </a>
              ))}
            </div>

            <div className="mt-auto pt-8 space-y-3">
              <a href={`/portal/?lang=${locale}`} className="cat-btn-glass w-full">
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                {dict.nav.patientArea}
              </a>
              <a
                href={`${anchorBase}#cita`}
                onClick={() => setMobileOpen(false)}
                className="cat-btn-primary w-full"
              >
                {g.bookShort}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
