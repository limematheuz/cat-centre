import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Globe, LockKeyhole, Menu, X } from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import { LOCALE_META, LOCALES, type Dictionary, type Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
  homePrefix?: string;
  bookingHref?: string;
  logoAlwaysGlass?: boolean;
}

const MANUAL_SLUGS = new Set(["fisioterapia", "osteopatia", "rpg"]);

const GROUP_LABELS: Record<Locale, { manual: string; integrative: string; bookShort: string }> = {
  ca: { manual: "Teràpia manual i postural", integrative: "Salut integrativa i prevenció", bookShort: "Reserva Ara" },
  es: { manual: "Terapia manual y postural", integrative: "Salud integrativa y prevención", bookShort: "Pedir Cita" },
  en: { manual: "Manual & postural therapy", integrative: "Integrative & preventive care", bookShort: "Book Session" },
  fr: { manual: "Thérapie manuelle & posturale", integrative: "Santé intégrative & prévention", bookShort: "Rendez-vous" },
};

export function Navbar({
  dict,
  locale,
  homePrefix = "",
  bookingHref = "#cita",
  logoAlwaysGlass = false,
}: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [therapyOpen, setTherapyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const g = GROUP_LABELS[locale] ?? GROUP_LABELS.ca;
  const anchorBase = homePrefix ? homePrefix : "";
  const resolvedBookingHref = bookingHref;
  const manualTherapies = THERAPIES.filter((t) => MANUAL_SLUGS.has(t.slug));
  const integrativeTherapies = THERAPIES.filter((t) => !MANUAL_SLUGS.has(t.slug));

  useEffect(() => {
    const updateHeaderState = () => {
      setScrolled(window.scrollY > 40);
    };
    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
    window.addEventListener("resize", updateHeaderState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeaderState);
      window.removeEventListener("resize", updateHeaderState);
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setTherapyOpen(false);
        setLangOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTherapyOpen(false);
        setLangOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    const blockScroll = (e: Event) => {
      e.preventDefault();
    };
    const backdrop = backdropRef.current;
    backdrop?.addEventListener("wheel", blockScroll, { passive: false });
    backdrop?.addEventListener("touchmove", blockScroll, { passive: false });

    return () => {
      backdrop?.removeEventListener("wheel", blockScroll);
      backdrop?.removeEventListener("touchmove", blockScroll);
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-3 sm:top-4 z-50 px-3 sm:px-7 lg:px-10 pointer-events-none">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          {/* Left: Official CAT White Web Logo — bare on dark Hero top, Ownet glass pill when scrolled or on light pages */}
          <a
            href={LOCALE_META[locale].path}
            aria-label="CAT Centre — Inici"
            className={`pointer-events-auto inline-flex shrink-0 items-center rounded-full transition-all duration-300 hover:opacity-90 ${
              scrolled || logoAlwaysGlass
                ? "cat-ownet-glass px-3 py-1 sm:px-4 sm:py-1.5"
                : "bg-transparent px-1 py-1 sm:py-1.5"
            }`}
          >
            <img
              src="/brand/cat-barra-web-blanco.svg"
              alt="CAT Centre — Fisioteràpia i Osteopatia"
              width={212}
              height={38}
              className="h-7 w-auto sm:h-8 lg:h-9 transition-all duration-300"
              decoding="async"
            />
          </a>

          {/* Right Split Pills (Unchanging Ownet-style borderless frosted glass — essential links only) */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <nav
              ref={navRef}
              aria-label="Navegació principal"
              className="cat-ownet-glass relative hidden lg:flex items-center gap-1 rounded-full px-2.5 py-1.5 text-white transition-all duration-300"
            >
              <div>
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
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${therapyOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {therapyOpen && (
                  <div
                    onMouseLeave={() => setTherapyOpen(false)}
                    className="absolute left-1/2 top-[calc(100%+0.65rem)] w-[min(92vw,520px)] -translate-x-1/2 rounded-3xl border border-white/16 bg-[#122c42]/95 p-5 text-white shadow-2xl backdrop-blur-2xl backdrop-saturate-150"
                  >
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <p className="font-accent mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
                          01 · {g.manual}
                        </p>
                        <div className="space-y-1">
                          {manualTherapies.map((t) => (
                            <a
                              key={t.slug}
                              href={`/terapies/${t.slug}/`}
                              className="group flex flex-col rounded-2xl px-3 py-2.5 hover:bg-white/10 transition-colors"
                            >
                              <span className="font-display text-sm font-bold text-white flex items-center justify-between gap-2">
                                <span>{t.title[locale]}</span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0 text-[#B8EAE0] opacity-0 group-hover:opacity-100 transition-opacity"
                                  aria-hidden="true"
                                />
                              </span>
                              <span className="text-xs text-white/70">{t.shortTag[locale]}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-accent mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
                          02 · {g.integrative}
                        </p>
                        <div className="space-y-1">
                          {integrativeTherapies.map((t) => (
                            <a
                              key={t.slug}
                              href={`/terapies/${t.slug}/`}
                              className="group flex items-center justify-between gap-2 rounded-2xl px-3 py-2 hover:bg-white/10 transition-colors"
                            >
                              <span className="font-display text-[13px] font-semibold text-white/92 group-hover:text-white">
                                {t.title[locale]}
                              </span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-[#B8EAE0] opacity-0 group-hover:opacity-100 transition-opacity"
                                aria-hidden="true"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <a
                href={`${anchorBase}#equip`}
                className="rounded-full px-3.5 py-1.5 font-display text-[13px] font-semibold text-white/90 hover:bg-white/14 hover:text-white transition-colors"
              >
                {dict.nav.team}
              </a>

              <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />

              <a
                href={`/portal/?lang=${locale}`}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-accent text-xs font-bold text-[#D8EFEA] hover:bg-white/14 hover:text-white transition-colors whitespace-nowrap"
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
                    className="absolute right-0 top-[calc(100%+0.65rem)] w-36 rounded-2xl border border-white/16 bg-[#122c42]/95 p-1.5 text-white shadow-2xl backdrop-blur-2xl backdrop-saturate-150"
                  >
                    {LOCALES.map((code) => (
                      <a
                        key={code}
                        href={LOCALE_META[code].path}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 font-accent text-xs font-bold transition-colors ${
                          code === locale ? "bg-brand text-surface" : "text-white/85 hover:bg-white/12"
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

            {/* Primary CTA Pill (compact on narrow mobile) */}
            <a
              href={resolvedBookingHref}
              className="group inline-flex shrink-0 items-center gap-2 sm:gap-2.5 rounded-full bg-surface pl-3.5 sm:pl-5 pr-1 sm:pr-1.5 py-1 sm:py-1.5 font-display text-xs sm:text-sm font-bold text-navy shadow-lg transition-all duration-300 hover:bg-brand-sky whitespace-nowrap"
            >
              <span>{g.bookShort}</span>
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-brand text-surface transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </a>

            {/* Mobile / Tablet Hamburger Glass Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Obrir menú"
              className="cat-ownet-glass lg:hidden inline-flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full text-white cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Frosted-Glass Drawer (Essential navigation only) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overscroll-none">
          <div
            ref={backdropRef}
            className="absolute inset-0 bg-navy/60 backdrop-blur-sm touch-none"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto overscroll-contain bg-navy/96 p-6 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between pb-5 border-b border-white/15">
              <img
                src="/brand/cat-barra-web-blanco.svg"
                alt="CAT Centre"
                width={176}
                height={32}
                className="h-7 w-auto"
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

            <div className="mt-5 flex flex-col gap-1">
              <a
                href={`${anchorBase}#terapies`}
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10"
              >
                {dict.nav.therapies}
              </a>
              <a
                href={`${anchorBase}#equip`}
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-3 font-display text-lg font-bold hover:bg-white/10"
              >
                {dict.nav.team}
              </a>
            </div>

            <div className="mt-4 rounded-2xl bg-white/8 p-4 space-y-2.5">
              <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
                {dict.nav.therapies}
              </p>
              <div className="flex flex-wrap gap-2">
                {THERAPIES.map((t) => (
                  <a
                    key={t.slug}
                    href={`/terapies/${t.slug}/`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white/92 hover:bg-white/20"
                  >
                    {t.title[locale]}
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              {LOCALES.map((code) => (
                <a
                  key={code}
                  href={LOCALE_META[code].path}
                  className={`flex-1 rounded-full py-2 text-center font-accent text-xs font-bold ${
                    code === locale ? "bg-brand text-surface" : "bg-white/10 text-white/80"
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
                href={resolvedBookingHref}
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
