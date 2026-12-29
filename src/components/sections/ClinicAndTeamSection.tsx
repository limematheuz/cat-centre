import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Activity, ArrowUpRight, CheckCircle2, HeartPulse, Sparkles } from "lucide-react";
import { BUSINESS } from "@/data/business";
import type { Locale } from "@/i18n";

interface Props {
  locale: Locale;
}

interface TeamMember {
  name: string;
  shortName: string;
  image: string;
  therapySlug: string;
  role: Record<Locale, string>;
  credential: Record<Locale, string>;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Pere Pallejà",
    shortName: "Pere",
    image: "/images/team-pere.webp",
    therapySlug: "osteopatia",
    role: {
      ca: "Director CAT · Osteopatia i Acupuntura",
      es: "Director CAT · Osteopatía y Acupuntura",
      en: "CAT Director · Osteopathy & Acupuncture",
      fr: "Directeur CAT · Ostéopathie & Acupuncture",
    },
    credential: {
      ca: "Fisioteràpia, Osteopatia estructural, visceral i cranial · MTX",
      es: "Fisioterapia, Osteopatía estructural, visceral y craneal · MTC",
      en: "Physiotherapy, structural, visceral & cranial osteopathy · TCM",
      fr: "Kinésithérapie, ostéopathie structurelle, viscérale & crânienne",
    },
  },
  {
    name: "Albert Carol",
    shortName: "Albert",
    image: "/images/team-albert.webp",
    therapySlug: "fisioterapia",
    role: {
      ca: "Fisioteràpia i Readaptació Esportiva",
      es: "Fisioterapia y Readaptación Deportiva",
      en: "Physiotherapy & Sports Rehab",
      fr: "Kinésithérapie & Sport",
    },
    credential: {
      ca: "Diplomat UVic · Diatèrmia Winback, ATM i fibrol·lisi (ganxos)",
      es: "Diplomado UVic · Diatermia Winback, ATM y fibrólisis (ganchos)",
      en: "BSc UVic · Winback Diathermy, TMJ & myofascial hooks",
      fr: "Diplômé UVic · Diathermie Winback, ATM & crochets",
    },
  },
  {
    name: "Patrícia Besem",
    shortName: "Patrícia",
    image: "/images/team-patricia.webp",
    therapySlug: "rpg",
    role: {
      ca: "RPG i Abdominals Hipopressius",
      es: "RPG y Abdominales Hipopresivos",
      en: "RPG & Hypopressive Exercises",
      fr: "RPG & Abdominaux Hypopressifs",
    },
    credential: {
      ca: "Fisioterapeuta Col. 2469 · Mètode Busquet, Ph. Souchard i GAH",
      es: "Fisioterapeuta Col. 2469 · Método Busquet, Ph. Souchard y GAH",
      en: "Licensed Physio #2469 · Busquet, Souchard RPG & Caufrier GAH",
      fr: "Kinésithérapeute #2469 · Busquet, Souchard RPG & GAH",
    },
  },
  {
    name: "Frederic Alegret Nadal",
    shortName: "Frederic",
    image: "/images/team-frederic.webp",
    therapySlug: "osteopatia",
    role: {
      ca: "Osteopatia Miofascial",
      es: "Osteopatía Miofascial",
      en: "Myofascial Osteopathy",
      fr: "Ostéopathie Myofasciale",
    },
    credential: {
      ca: "EUSES-UdG · Màster Canadian Academy of Osteopathy (sense cruiximents)",
      es: "EUSES-UdG · Máster Canadian Academy of Osteopathy (sin crujimientos)",
      en: "EUSES-UdG · MSc Canadian Academy of Osteopathy (gentle approach)",
      fr: "EUSES-UdG · Master Canadian Academy of Osteopathy (douce)",
    },
  },
  {
    name: "Laura Entor Arribas",
    shortName: "Laura",
    image: "/images/team-laura.webp",
    therapySlug: "entrenador-personal",
    role: {
      ca: "Entrenadora Personal",
      es: "Entrenadora Personal",
      en: "Personal Trainer",
      fr: "Coach Personnel",
    },
    credential: {
      ca: "Graduada en CAFD (EUSES-UdG) · Readaptació post-lesió",
      es: "Graduada en CAFD (EUSES-UdG) · Readaptación post-lesión",
      en: "BSc Sports Science (EUSES-UdG) · Post-injury conditioning",
      fr: "Diplômée CAFD (EUSES-UdG) · Réathlétisation post-blessure",
    },
  },
  {
    name: "Elena",
    shortName: "Elena",
    image: "/images/team-elena.webp",
    therapySlug: "homeopatia",
    role: {
      ca: "Homeopatia",
      es: "Homeopatía",
      en: "Homeopathy",
      fr: "Homéopathie",
    },
    credential: {
      ca: "Màster en Homeopatia · Institut Homeopàtic de Catalunya",
      es: "Máster en Homeopatía · Institut Homeopàtic de Catalunya",
      en: "Master in Homeopathy · Institut Homeopàtic de Catalunya",
      fr: "Master en Homéopathie · Institut Homeopàtic de Catalunya",
    },
  },
];

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    trustChips: string[];
    conditionsEyebrow: string;
    conditionsTitle: string;
    conditions: { title: string; desc: string }[];
    teamLabel: string;
    viewTherapy: string;
    ctaLink: string;
  }
> = {
  ca: {
    eyebrow: "El centre i el nostre equip",
    heading: "Tractem l'origen del dolor, no només el símptoma puntual",
    trustChips: ["+20 anys a Torroella", "6 especialistes col·legiats", "Visió global + exercicis actius"],
    conditionsEyebrow: "Què tractem a consulta",
    conditionsTitle: "Recuperació real per al teu dia a dia",
    conditions: [
      { title: "Esquena, cervicals i ciàtica", desc: "Contractures, hèrnies discals, lumbàlgies i rigidesa crònica." },
      { title: "Lesions esportives i articulars", desc: "Genoll, turmell, espatlla, tendinitis i readaptació." },
      { title: "Migranyes, estrès i sòl pelvià", desc: "Osteopatia cranial, PNIE, acupuntura i postpart." },
    ],
    teamLabel: "Equip especialista",
    viewTherapy: "Veure especialitat",
    ctaLink: "Com arribar-hi",
  },
  es: {
    eyebrow: "El centro y nuestro equipo",
    heading: "Tratamos el origen del dolor, no solo el síntoma puntual",
    trustChips: ["+20 años en Torroella", "6 especialistas colegiados", "Visión global + ejercicios activos"],
    conditionsEyebrow: "Qué tratamos en consulta",
    conditionsTitle: "Recuperación real para tu día a día",
    conditions: [
      { title: "Espalda, cervicales y ciática", desc: "Contracturas, hernias discales, lumbalgias y rigidez crónica." },
      { title: "Lesiones deportivas y articulares", desc: "Rodilla, tobillo, hombro, tendinitis y readaptación." },
      { title: "Migrañas, estrés y suelo pélvico", desc: "Osteopatía craneal, PNIE, acupuntura y posparto." },
    ],
    teamLabel: "Equipo especialista",
    viewTherapy: "Ver especialidad",
    ctaLink: "Cómo llegar",
  },
  en: {
    eyebrow: "Our clinic & team",
    heading: "We treat the root cause of pain, never isolated symptoms",
    trustChips: ["20+ yrs in Torroella", "6 licensed specialists", "Global view + active recovery"],
    conditionsEyebrow: "Conditions we treat",
    conditionsTitle: "Lasting relief for everyday movement",
    conditions: [
      { title: "Back, neck & sciatica", desc: "Muscle tension, disc pain, and lower-back stiffness." },
      { title: "Sports & joint injuries", desc: "Knee, ankle, shoulder, tendinopathy, and rehab." },
      { title: "Migraines, stress & pelvic floor", desc: "Cranial osteopathy, PNIE, acupuncture, and postpartum." },
    ],
    teamLabel: "Specialist team",
    viewTherapy: "View specialty",
    ctaLink: "Directions",
  },
  fr: {
    eyebrow: "Le centre et notre équipe",
    heading: "Nous traitons l'origine de la douleur, pas le symptôme isolé",
    trustChips: ["+20 ans à Torroella", "6 spécialistes diplômés", "Approche globale + exercices"],
    conditionsEyebrow: "Pathologies traitées",
    conditionsTitle: "Soulagement durable au quotidien",
    conditions: [
      { title: "Dos, cervicales et sciatique", desc: "Tensions musculaires, douleurs discales et raideurs." },
      { title: "Blessures sportives et articulaires", desc: "Genou, cheville, épaule, tendinites et reprise." },
      { title: "Migraines, stress et périnée", desc: "Ostéopathie crânienne, PNIE, acupuncture et post-partum." },
    ],
    teamLabel: "Équipe spécialiste",
    viewTherapy: "Voir spécialité",
    ctaLink: "Itinéraire",
  },
};

export function ClinicAndTeamSection({ locale }: Props) {
  const c = COPY[locale] ?? COPY.ca;
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const member = TEAM_MEMBERS[activeIdx] ?? TEAM_MEMBERS[0];
  const conditionIcons = [Activity, HeartPulse, Sparkles];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TEAM_MEMBERS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section id="equip" className="bg-surface py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        {/* Compact Header + Inline Trust Chips (eliminates 3 tall stacked cards on mobile) */}
        <div className="max-w-3xl">
          <span className="cat-eyebrow-pill">
            <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
            {c.eyebrow}
          </span>
          <h2 className="mt-3.5 font-display text-2xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight text-navy">
            {c.heading}
          </h2>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {c.trustChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-3 py-1 font-accent text-[11px] font-bold text-navy-soft"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Priority-Ordered 2-Column Grid: Team Spotlight FIRST (mobile top / desktop left), Conditions SECOND — zero nested boxes */}
        <div className="mt-7 grid gap-5 lg:grid-cols-[1.14fr_0.86fr] lg:items-stretch">
          {/* #1 Priority: Interactive Specialist Team Card (single clean container, no inner boxed card) */}
          <div
            className="flex min-w-0 flex-col rounded-[28px] border border-border-subtle bg-canvas p-4 sm:p-6 shadow-[0_10px_30px_rgba(13,59,102,0.05)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-accent text-[11px] font-bold uppercase tracking-[0.08em] text-brand">
                  {c.teamLabel}
                </span>
                <span className="font-accent text-[11px] font-bold text-muted tabular-nums">
                  {activeIdx + 1} / {TEAM_MEMBERS.length}
                </span>
              </div>

              {/* Clickable Avatar Pills Strip */}
              <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {TEAM_MEMBERS.map((m, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-pressed={active}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full p-0.5 pr-3 font-display text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-navy text-surface shadow-sm"
                          : "border border-border-subtle bg-surface text-navy hover:border-brand"
                      }`}
                    >
                      <img
                        src={m.image}
                        alt={m.name}
                        width={28}
                        height={28}
                        loading="lazy"
                        decoding="async"
                        className="h-6.5 w-6.5 rounded-full object-cover object-top"
                      />
                      <span>{m.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Specialist Spotlight directly on card surface (no nested border box) */}
            <motion.div
              key={member.name}
              initial={{ opacity: 0.45, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="mt-4 flex flex-1 flex-col justify-between border-t border-border-subtle pt-4"
            >
              <div className="flex items-center gap-3.5 sm:gap-5">
                <img
                  src={member.image}
                  alt={`${member.name} — ${member.role[locale]}`}
                  width={112}
                  height={112}
                  loading="lazy"
                  decoding="async"
                  className="h-18 w-18 sm:h-24 sm:w-24 shrink-0 rounded-2xl object-cover object-top shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg sm:text-xl font-extrabold leading-snug text-navy">
                    {member.name}
                  </p>
                  <p className="mt-0.5 font-accent text-xs font-bold text-brand">
                    {member.role[locale]}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm leading-snug text-muted">
                    {member.credential[locale]}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {TEAM_MEMBERS.map((m, idx) => (
                    <span
                      key={m.name}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeIdx ? "w-5 bg-brand" : "w-1.5 bg-border-subtle"
                      }`}
                    />
                  ))}
                </div>

                <a
                  href={`/terapies/${member.therapySlug}/`}
                  className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface border border-border-subtle px-4 py-1.5 font-display text-xs font-bold text-navy hover:border-brand hover:bg-brand-sky transition-colors"
                >
                  <span>{c.viewTherapy}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand transition-transform group-hover:rotate-45" aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            {/* Keep all 6 specialist names/roles present for SEO */}
            <ul className="sr-only">
              {TEAM_MEMBERS.map((m) => (
                <li key={m.name}>
                  {m.name} — {m.role[locale]} ({m.credential[locale]})
                </li>
              ))}
            </ul>
          </div>

          {/* #2 Priority: What We Treat — clean hairline-divided list (no nested boxes) */}
          <div className="flex min-w-0 flex-col justify-between rounded-[28px] border border-border-subtle bg-canvas p-4 sm:p-6">
            <div>
              <p className="font-accent text-[11px] font-bold uppercase tracking-[0.08em] text-brand">
                {c.conditionsEyebrow}
              </p>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold leading-tight text-navy">
                {c.conditionsTitle}
              </h3>

              <ul className="mt-3 divide-y divide-border-subtle">
                {c.conditions.map((cond, idx) => {
                  const Icon = conditionIcons[idx] ?? Activity;
                  return (
                    <li key={cond.title} className="flex items-start gap-3 py-3 first:pt-2 last:pb-1">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-sky text-brand mt-0.5">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold text-navy">{cond.title}</p>
                        <p className="mt-0.5 text-xs leading-snug text-muted">{cond.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
              <a
                href={BUSINESS.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-display text-xs font-bold text-navy hover:text-brand"
              >
                {c.ctaLink}
                <ArrowUpRight className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              </a>
              <span className="font-accent text-xs font-bold text-muted tabular-nums">
                {BUSINESS.address.street}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
