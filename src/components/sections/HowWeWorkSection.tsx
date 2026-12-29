import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  Check,
  ClipboardList,
  Dumbbell,
  HandHeart,
} from "lucide-react";
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@/components/ui/timeline";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const STEP_ICONS = [ClipboardList, HandHeart, Dumbbell, Activity];

const STEP_IMAGES = [
  "/images/clinic-manual-vertical.webp",
  "/images/therapy-osteopatia.webp",
  "/images/clinica-tecnologia.webp",
  "/images/therapy-fisioterapia.webp",
];

const DELIVERABLES: Record<Locale, string[][]> = {
  ca: [
    ["Anamnesi clínica", "Tests posturals", "Origen real del dolor"],
    ["Fisioteràpia manual", "Osteopatia global", "RPG / PNIE / Acupuntura"],
    ["Usuari privat", "Vídeos HD", "Guies PDF · 2 mesos"],
    ["Revisions a consulta", "Nivells 1 a 5", "Renovació flexible"],
  ],
  es: [
    ["Anamnesis clínica", "Tests posturales", "Origen real del dolor"],
    ["Fisioterapia manual", "Osteopatía global", "RPG / PNIE / Acupuntura"],
    ["Usuario privado", "Vídeos HD", "Guías PDF · 2 meses"],
    ["Revisiones en consulta", "Niveles 1 a 5", "Renovación flexible"],
  ],
  en: [
    ["Clinical intake", "Posture tests", "Root-cause mapping"],
    ["Manual therapy", "Global osteopathy", "RPG / PNIE / Acupuncture"],
    ["Private login", "HD videos", "PDF guides · 2 months"],
    ["In-clinic checkups", "Levels 1 to 5", "Flexible renewal"],
  ],
  fr: [
    ["Anamnèse clinique", "Bilans posturaux", "Origine de la douleur"],
    ["Thérapie manuelle", "Ostéopathie globale", "RPG / PNIE / Acupuncture"],
    ["Accès privé", "Vidéos HD", "Fiches PDF · 2 mois"],
    ["Suivi au cabinet", "Niveaux 1 à 5", "Renouvellement souple"],
  ],
};

const CONTROLS: Record<Locale, { stepLabel: string; activeBadge: string }> = {
  ca: { stepLabel: "PAS", activeBadge: "Pas actual" },
  es: { stepLabel: "PASO", activeBadge: "Paso actual" },
  en: { stepLabel: "STEP", activeBadge: "Current step" },
  fr: { stepLabel: "ÉTAPE", activeBadge: "Étape active" },
};

export function HowWeWorkSection({ dict, locale }: Props) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);

  const steps = dict.process.steps;
  const current = steps[active] ?? steps[0];
  const deliverables = DELIVERABLES[locale] ?? DELIVERABLES.ca;
  const c = CONTROLS[locale] ?? CONTROLS.ca;
  const progressPct = ((active + 1) / steps.length) * 100;

  // Automatic progression without any control buttons (pauses gently while hovering)
  useEffect(() => {
    if (hovered) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % steps.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [hovered, steps.length]);

  return (
    <section id="metode" className="cat-aurora-mesh overflow-hidden py-16 sm:py-24 lg:py-28 text-white">
      {/* Subtle organic warm ambient orbs (non-neon) */}
      <div
        aria-hidden="true"
        className="cat-aurora-orb-a pointer-events-none absolute -top-28 -left-20 h-[28rem] w-[28rem] rounded-full blur-2xl"
      />
      <div
        aria-hidden="true"
        className="cat-aurora-orb-b pointer-events-none absolute top-1/3 -right-24 h-[32rem] w-[32rem] rounded-full blur-2xl"
      />
      <div
        aria-hidden="true"
        className="cat-aurora-orb-c pointer-events-none absolute -bottom-32 left-1/3 h-[26rem] w-[26rem] rounded-full blur-2xl"
      />

      {/* Subtle warm cream contour lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 520"
        fill="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 w-full"
      >
        <path
          d="M-60 360C180 240 420 460 720 330C1020 200 1260 380 1500 260"
          stroke="rgba(250, 248, 244, 0.14)"
          strokeWidth="1.5"
        />
        <path
          d="M-60 410C220 300 480 490 760 380C1060 260 1280 420 1500 320"
          stroke="rgba(250, 248, 244, 0.09)"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        {/* Clean Header (all top playback/stepper buttons removed) */}
        <div className="max-w-2xl">
          <span className="cat-eyebrow-dark">
            <img src="/brand/cat-isotipo-blanco.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
            {dict.process.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {dict.process.title}
          </h2>
        </div>

        <div
          className="mt-10 sm:mt-12 grid gap-8 lg:gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-center"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Left: Dynamic Step Photo + Neutral Transparent Frosted Glass Card */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] border border-white/16 bg-[#14293a] shadow-2xl">
              <img
                key={active}
                src={STEP_IMAGES[active] ?? STEP_IMAGES[0]}
                alt={`${current.title} — CAT Centre`}
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                className="aspect-[4/4.5] min-h-[340px] sm:aspect-[16/10] lg:aspect-[4/4.6] w-full object-cover object-top transition-opacity duration-300"
              />
              {/* Neutral dark bottom vignette so transparent card stays crisp and legible */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 sm:h-3/5 bg-gradient-to-t from-black/70 via-black/32 to-transparent"
              />
            </div>

            {/* High-Transparency Neutral Frosted Glass Overlay (no blue cast) */}
            <div className="cat-glass-photo-card absolute inset-x-3 bottom-3 rounded-[22px] p-4 sm:inset-x-6 sm:bottom-6 sm:rounded-[26px] sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="font-accent text-[11px] font-bold uppercase tracking-[0.09em] text-[#E6EFEA] tabular-nums">
                  {c.stepLabel} {current.number} / 0{steps.length}
                </p>
                <div className="h-1.5 w-20 sm:w-24 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-surface/85 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <p className="mt-2 font-display text-lg sm:text-xl font-extrabold text-white">
                {current.title}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-white/92">
                {current.desc}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(deliverables[active] ?? []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/16 bg-white/14 px-2.5 sm:px-3 py-1 font-accent text-[10px] sm:text-[11px] font-semibold text-surface"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Origin / Coss UI Timeline (click steps directly, zero neon) */}
          <Timeline
            value={active + 1}
            onValueChange={(stepNum) => setActive(stepNum - 1)}
          >
            {steps.map((step, idx) => {
              const Icon = STEP_ICONS[idx] ?? Activity;
              const isActive = idx === active;
              const isCompleted = idx < active;

              return (
                <TimelineItem key={step.number} step={idx + 1}>
                  <TimelineSeparator
                    className={isCompleted ? "bg-[#7fb8ac]" : "bg-white/18"}
                  />

                  <TimelineIndicator
                    className={
                      isActive
                        ? "border-surface bg-surface text-navy shadow-md scale-105"
                        : isCompleted
                        ? "border-[#5da69a] bg-[#2b7a6e] text-surface"
                        : "border-white/20 bg-[#1c364a] text-surface/75"
                    }
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <span className="font-accent text-xs font-extrabold tabular-nums">
                        {step.number}
                      </span>
                    )}
                  </TimelineIndicator>

                  <button
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className={`w-full rounded-[22px] sm:rounded-[24px] border text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "border-surface bg-surface p-4 sm:p-6 text-ink shadow-xl"
                        : "border-white/12 bg-white/[0.06] p-4 sm:p-5 text-surface hover:bg-white/[0.11]"
                    }`}
                  >
                    <TimelineHeader className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                            isActive
                              ? "bg-brand-sky text-navy"
                              : "bg-white/10 text-surface/85"
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <TimelineTitle
                          className={`text-base sm:text-lg font-extrabold ${
                            isActive ? "text-navy" : "text-surface"
                          }`}
                        >
                          {step.title}
                        </TimelineTitle>
                      </div>

                      {isActive && (
                        <span className="shrink-0 rounded-full bg-surface-alt px-2.5 py-0.5 font-accent text-[10px] font-bold uppercase tracking-wider text-navy">
                          {c.activeBadge}
                        </span>
                      )}
                    </TimelineHeader>

                    <TimelineContent
                      className={`mt-2.5 leading-relaxed ${
                        isActive ? "text-muted" : "text-surface/75"
                      }`}
                    >
                      {step.desc}
                    </TimelineContent>

                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                        className="mt-3.5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-3"
                      >
                        {(deliverables[idx] ?? []).map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-border-subtle bg-canvas px-3 py-1 font-accent text-[11px] font-bold text-navy"
                          >
                            {item}
                          </span>
                        ))}
                      </motion.div>
                    )}
                  </button>
                </TimelineItem>
              );
            })}
          </Timeline>
        </div>
      </div>
    </section>
  );
}
