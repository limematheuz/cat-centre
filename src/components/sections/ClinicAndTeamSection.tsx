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
    quote: string;
    pillars: { title: string; desc: string }[];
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
    quote: "«Amb l'Osteopatia donem moviment a on està restringit, i la vida és moviment.»",
    pillars: [
      { title: "01 · Globalitat", desc: "Columna, postura, vísceres i descans en una sola valoració." },
      { title: "02 · Rigor Clínic", desc: "Més de 20 anys a Torroella de Montgrí amb tracte proper." },
      { title: "03 · Moviment Actiu", desc: "Exercicis personalitzats i seguiment real." },
    ],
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
    quote: "«Con la Osteopatía devolvemos movimiento donde está restringido, y la vida es movimiento.»",
    pillars: [
      { title: "01 · Globalidad", desc: "Columna, postura, vísceras y descanso en una sola valoración." },
      { title: "02 · Rigor Clínico", desc: "Más de 20 años en Torroella de Montgrí con trato cercano." },
      { title: "03 · Movimiento Activo", desc: "Ejercicios personalizados y seguimiento real." },
    ],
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
    quote: "“With Osteopathy we restore movement where it is restricted—and life is movement.”",
    pillars: [
      { title: "01 · Global View", desc: "Spine, posture, habits, and sleep in one assessment." },
      { title: "02 · Clinical Rigor", desc: "Over 20 years in Torroella de Montgrí." },
      { title: "03 · Active Recovery", desc: "Tailored exercises and real follow-up." },
    ],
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
    quote: "« Avec l'ostéopathie nous redonnons du mouvement là où il est restreint, et la vie c'est le mouvement. »",
    pillars: [
      { title: "01 · Globalité", desc: "Colonne, posture, habitudes et sommeil réunis." },
      { title: "02 · Rigueur Clinique", desc: "Plus de 20 ans à Torroella de Montgrí." },
      { title: "03 · Mouvement Actif", desc: "Exercices guidés et suivi continu." },
    ],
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
    <section id="equip" className="bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        {/* Top Row: Compact Philosophy + What We Treat */}
        <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
          <div className="space-y-5">
            <span className="cat-eyebrow-pill">
              <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
              {c.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-[1.14] tracking-tight text-navy sm:text-[2.3rem]">
              {c.heading}
            </h2>
            <p className="border-l-4 border-brand pl-4 text-sm sm:text-base font-medium italic text-navy-soft">
              {c.quote}
            </p>

            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              {c.pillars.map((p) => (
                <div key={p.title} className="rounded-2xl border border-border-subtle bg-canvas p-4">
                  <CheckCircle2 className="h-4.5 w-4.5 text-brand mb-2" aria-hidden="true" />
                  <h3 className="font-accent text-[11px] font-bold uppercase tracking-wider text-navy">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-border-subtle bg-canvas p-5 sm:p-6">
            <p className="font-accent text-[11px] font-bold uppercase tracking-[0.08em] text-brand">
              {c.conditionsEyebrow}
            </p>
            <h3 className="mt-1.5 font-display text-xl font-extrabold leading-tight text-navy">
              {c.conditionsTitle}
            </h3>

            <ul className="mt-4 space-y-2.5">
              {c.conditions.map((cond, idx) => {
                const Icon = conditionIcons[idx] ?? Activity;
                return (
                  <li key={cond.title} className="flex items-start gap-3 rounded-2xl bg-surface p-3.5 border border-border-subtle/70">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-sky text-brand">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-sm font-extrabold text-navy">{cond.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{cond.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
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

        {/* Bottom Row: Contained, Dynamic Interactive Team Dock (6 Real Specialists) */}
        <div
          className="mt-8 rounded-[28px] border border-border-subtle bg-canvas p-4 sm:p-6 shadow-[0_10px_30px_rgba(13,59,102,0.05)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <span className="font-accent text-[11px] font-bold uppercase tracking-[0.08em] text-brand shrink-0">
              {c.teamLabel}
            </span>

            {/* Clickable Avatar Pills Strip */}
            <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TEAM_MEMBERS.map((m, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full p-1 pr-3.5 font-display text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-navy text-surface shadow-sm"
                        : "border border-border-subtle bg-surface text-navy hover:border-brand"
                    }`}
                  >
                    <img
                      src={m.image}
                      alt={m.name}
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      className="h-7 w-7 rounded-full object-cover object-top"
                    />
                    <span>{m.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Specialist Compact Spotlight */}
          <motion.div
            key={member.name}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="mt-4 flex flex-col items-start gap-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
          >
            <img
              src={member.image}
              alt={`${member.name} — ${member.role[locale]}`}
              width={112}
              height={112}
              loading="lazy"
              decoding="async"
              className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl object-cover object-top shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg sm:text-xl font-extrabold text-navy">
                {member.name}
              </p>
              <p className="mt-0.5 font-accent text-xs font-bold text-brand">
                {member.role[locale]}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-muted">
                {member.credential[locale]}
              </p>
            </div>
            <a
              href={`/terapies/${member.therapySlug}/`}
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-sky px-4 py-2 font-display text-xs font-bold text-navy hover:bg-brand hover:text-surface transition-colors"
            >
              <span>{c.viewTherapy}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" aria-hidden="true" />
            </a>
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
      </div>
    </section>
  );
}
