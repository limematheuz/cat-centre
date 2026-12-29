import { useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import { cn } from "@/lib/utils";
import {
  CutoutCard,
  CutoutCardContent,
  CutoutCardFooter,
  CutoutCardImage,
  CutoutCardInsetLabel,
  CutoutCardMedia,
  CutoutCardOverlay,
  CutoutCardPin,
  cutoutCardSurfaceClassName,
  CutoutCorner,
  useCutoutContentStaggerVariants,
} from "@/components/ui/cutout-card";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const MANUAL_SLUGS = new Set(["fisioterapia", "osteopatia", "rpg"]);

const FILTER_LABELS: Record<
  Locale,
  {
    all: string;
    manual: string;
    integrative: string;
    allShort: string;
    manualShort: string;
    integrativeShort: string;
    techUnit: string;
  }
> = {
  ca: {
    all: "Totes les especialitats (9)",
    manual: "Teràpia manual i postural (3)",
    integrative: "Salut integrativa i prevenció (6)",
    allShort: "Totes (9)",
    manualShort: "Manual (3)",
    integrativeShort: "Integrativa (6)",
    techUnit: "tècniques",
  },
  es: {
    all: "Todas las especialidades (9)",
    manual: "Terapia manual y postural (3)",
    integrative: "Salud integrativa y prevención (6)",
    allShort: "Todas (9)",
    manualShort: "Manual (3)",
    integrativeShort: "Integrativa (6)",
    techUnit: "técnicas",
  },
  en: {
    all: "All specialties (9)",
    manual: "Manual & postural therapy (3)",
    integrative: "Integrative & preventive (6)",
    allShort: "All (9)",
    manualShort: "Manual (3)",
    integrativeShort: "Integrative (6)",
    techUnit: "techniques",
  },
  fr: {
    all: "Toutes les spécialités (9)",
    manual: "Thérapie manuelle & posturale (3)",
    integrative: "Santé intégrative & prévention (6)",
    allShort: "Toutes (9)",
    manualShort: "Manuelle (3)",
    integrativeShort: "Intégrative (6)",
    techUnit: "techniques",
  },
};

function TherapyCutoutCard({
  therapy,
  locale,
  techUnit,
  moreInfo,
}: {
  therapy: (typeof THERAPIES)[number];
  locale: Locale;
  techUnit: string;
  moreInfo: string;
}) {
  const stagger = useCutoutContentStaggerVariants();
  const topTechniques = therapy.techniques[locale].slice(0, 3);
  const count = therapy.techniques[locale].length;

  return (
    <a
      href={`/terapies/${therapy.slug}/`}
      className="block h-full rounded-[28px] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
    >
      <CutoutCard className={cn(cutoutCardSurfaceClassName, "flex h-full flex-col")}>
        <CutoutCardMedia className="h-52 sm:h-60 bg-surface-alt">
          <CutoutCardImage
            src={therapy.image}
            alt={`${therapy.title[locale]} — CAT Centre Torroella de Montgrí`}
            width={800}
            height={560}
            loading="lazy"
            decoding="async"
          />
          <CutoutCardOverlay className="from-navy/25 via-transparent to-transparent" />
          <CutoutCardInsetLabel className="bg-surface bottom-0 left-0 z-10 rounded-tr-[20px] px-4 sm:px-5 py-2.5 max-w-[82%]">
            <span className="block truncate font-accent text-[11px] font-bold tracking-widest text-brand uppercase">
              {therapy.shortTag[locale]}
            </span>
            <CutoutCorner className="text-surface absolute -right-[31px] -bottom-px rotate-90" />
            <CutoutCorner className="text-surface absolute -top-[31px] -left-px rotate-90" />
          </CutoutCardInsetLabel>
          <CutoutCardPin className="bg-brand text-surface top-0 right-0 z-10 rounded-bl-[16px] px-3.5 sm:px-4 py-1.5 sm:py-2 font-accent text-xs font-bold shadow-sm tabular-nums">
            {count} {techUnit}
            <CutoutCorner
              className="text-brand absolute top-0 -left-[23px] -rotate-90"
              size={24}
            />
            <CutoutCorner
              className="text-brand absolute right-0 -bottom-[23px] -rotate-90"
              size={24}
            />
          </CutoutCardPin>
        </CutoutCardMedia>

        <CutoutCardContent className="flex flex-1 flex-col p-5 sm:p-6">
          <motion.div
            animate="show"
            className="flex flex-1 flex-col"
            initial="hidden"
            variants={stagger.container}
          >
            <motion.h3
              className="font-display mb-2 text-lg sm:text-xl font-extrabold leading-snug text-navy text-balance transition-colors group-hover/cutout:text-brand"
              variants={stagger.item}
            >
              {therapy.title[locale]}
            </motion.h3>
            <motion.p
              className="text-muted mb-4 text-sm leading-relaxed text-pretty"
              variants={stagger.item}
            >
              {therapy.summary[locale]}
            </motion.p>
            <motion.div className="mb-5 flex flex-wrap gap-1.5" variants={stagger.item}>
              {topTechniques.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-canvas px-2.5 py-1 font-accent text-[11px] font-semibold text-navy-soft"
                >
                  {tech}
                </span>
              ))}
            </motion.div>
            <motion.div className="mt-auto" variants={stagger.item}>
              <CutoutCardFooter className="border-t border-border-subtle pt-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src="/brand/cat-isotipo-color.svg"
                    alt=""
                    width={22}
                    height={22}
                    aria-hidden="true"
                    className="h-5.5 w-5.5 shrink-0"
                  />
                  <span className="truncate font-accent text-xs font-bold text-muted">
                    {therapy.specialist?.name ?? "CAT Centre"}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-display text-sm font-bold text-navy transition-colors group-hover/cutout:text-brand">
                  {moreInfo}
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover/cutout:translate-x-0.5 group-hover/cutout:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </CutoutCardFooter>
            </motion.div>
          </motion.div>
        </CutoutCardContent>
      </CutoutCard>
    </a>
  );
}

export function SpecialtiesSection({ dict, locale }: Props) {
  const f = FILTER_LABELS[locale] ?? FILTER_LABELS.ca;
  const [tab, setTab] = useState<"all" | "manual" | "integrative">("all");
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const visible = THERAPIES.filter((t) => {
    if (tab === "manual") return MANUAL_SLUGS.has(t.slug);
    if (tab === "integrative") return !MANUAL_SLUGS.has(t.slug);
    return true;
  });

  function selectTab(next: "all" | "manual" | "integrative") {
    setTab(next);
    setActiveSlide(0);
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }

  function scrollToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(visible.length - 1, index));
    const slideEl = track.children[clamped] as HTMLElement | undefined;
    if (slideEl) {
      slideEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveSlide(clamped);
    }
  }

  function handleTrackScroll() {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveSlide(closest);
  }

  return (
    <section
      id="terapies"
      className="relative z-20 -mt-8 rounded-t-[40px] bg-canvas pt-16 pb-20 sm:-mt-10 sm:pt-20 sm:pb-24 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="cat-eyebrow-pill">
            <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
            {dict.therapies.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            {dict.therapies.title}
          </h2>
          <p className="mt-3 text-base text-muted">{dict.therapies.subtitle}</p>
        </div>

        {/* Zero-scroll 3-column segmented pill filter on mobile */}
        <div className="mt-8 flex justify-center">
          <div className="grid w-full max-w-md grid-cols-3 items-center gap-1 rounded-full bg-surface-alt p-1 shadow-inner sm:inline-flex sm:w-auto sm:max-w-none sm:gap-1.5 sm:p-1.5">
            {[
              { id: "all" as const, label: f.all, shortLabel: f.allShort },
              { id: "manual" as const, label: f.manual, shortLabel: f.manualShort },
              { id: "integrative" as const, label: f.integrative, shortLabel: f.integrativeShort },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`whitespace-nowrap rounded-full px-2 py-2 text-center font-accent text-[11px] font-bold transition-all cursor-pointer sm:px-4 sm:text-xs ${
                  tab === item.id
                    ? "bg-navy text-surface shadow-sm"
                    : "text-navy hover:bg-surface/70"
                }`}
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Swipeable Carousel (< sm) */}
        <div className="mt-8 sm:hidden">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {visible.map((therapy) => (
              <div key={therapy.slug} className="w-[82vw] max-w-[320px] shrink-0 snap-center">
                <TherapyCutoutCard
                  therapy={therapy}
                  locale={locale}
                  techUnit={f.techUnit}
                  moreInfo={dict.therapies.moreInfo}
                />
              </div>
            ))}
          </div>

          {/* Mobile Carousel Controls */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide === 0 ? visible.length - 1 : activeSlide - 1)}
              aria-label="Anterior"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface text-navy shadow-xs cursor-pointer"
            >
              <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <div className="flex flex-1 items-center justify-center gap-1.5">
              {visible.map((t, i) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => scrollToSlide(i)}
                  aria-label={t.title[locale]}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    i === activeSlide ? "w-6 bg-brand" : "w-2 bg-border-subtle"
                  }`}
                />
              ))}
              <span className="ml-2 font-accent text-[11px] font-bold text-muted tabular-nums">
                {activeSlide + 1}/{visible.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => scrollToSlide((activeSlide + 1) % visible.length)}
              aria-label="Siguiente"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-surface shadow-xs cursor-pointer"
            >
              <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tablet (2-col) & Desktop (3-col) Cult UI CutoutCard Grid */}
        <div className="mt-10 hidden sm:grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((therapy) => (
            <TherapyCutoutCard
              key={therapy.slug}
              therapy={therapy}
              locale={locale}
              techUnit={f.techUnit}
              moreInfo={dict.therapies.moreInfo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
