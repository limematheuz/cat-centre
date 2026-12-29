import { useState } from "react";
import type { Locale } from "@/i18n";

interface Props {
  locale: Locale;
}

interface TeamMember {
  name: string;
  image: string;
  role: Record<Locale, string>;
  credential: Record<Locale, string>;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Pere Pallejà",
    image: "/images/team-pere.webp",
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
    image: "/images/team-albert.webp",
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
    image: "/images/team-patricia.webp",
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
    image: "/images/team-frederic.webp",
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
    image: "/images/team-laura.webp",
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
    image: "/images/team-elena.webp",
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

const LABELS: Record<Locale, { eyebrow: string; title: string; subtitle: string }> = {
  ca: {
    eyebrow: "El nostre equip",
    title: "La teva recuperació, en mans d'un equip que s'implica",
    subtitle: "Professionals titulats i col·legiats treballant de forma coordinada a Torroella de Montgrí.",
  },
  es: {
    eyebrow: "Nuestro equipo",
    title: "Tu recuperación, en manos de un equipo que se implica",
    subtitle: "Profesionales titulados y colegiados trabajando de forma coordinada en Torroella de Montgrí.",
  },
  en: {
    eyebrow: "Our team",
    title: "Your healing, powered by specialists who care",
    subtitle: "Licensed professionals working side by side in Torroella de Montgrí.",
  },
  fr: {
    eyebrow: "Notre équipe",
    title: "Votre rétablissement, entre des mains expérimentées",
    subtitle: "Spécialistes diplômés travaillant ensemble à Torroella de Montgrí.",
  },
};

export function TeamAndTourSection({ locale }: Props) {
  const l = LABELS[locale] ?? LABELS.ca;
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section id="equip" className="bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <span className="cat-eyebrow-pill">
            <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
            {l.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            {l.title}
          </h2>
          <p className="mt-3 text-base text-muted">{l.subtitle}</p>
        </div>

        {/* Real Team Portraits with Floating Rounded Nameplates */}
        <div className="mt-10 grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member, idx) => {
            const isActive = idx === activeIdx;
            return (
              <article
                key={member.name}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className="group relative flex h-[23rem] sm:h-[25rem] flex-col justify-end overflow-hidden rounded-[28px] border border-border-subtle bg-navy-soft shadow-[0_8px_28px_rgba(13,59,102,0.08)] transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <img
                  src={member.image}
                  alt={`${member.name} — ${member.role[locale]}`}
                  width={480}
                  height={560}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent"
                />

                {/* Inset Floating Nameplate (clean non-neon accent) */}
                <div
                  className={`relative z-10 m-3.5 rounded-2xl p-4 transition-colors duration-300 ${
                    isActive
                      ? "bg-navy text-white shadow-xl"
                      : "bg-surface/95 text-navy shadow-md backdrop-blur-md"
                  }`}
                >
                  <p className="font-display text-base font-extrabold">{member.name}</p>
                  <p
                    className={`mt-0.5 font-accent text-xs font-bold ${
                      isActive ? "text-[#B8EAE0]" : "text-brand"
                    }`}
                  >
                    {member.role[locale]}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-snug ${
                      isActive ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {member.credential[locale]}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
