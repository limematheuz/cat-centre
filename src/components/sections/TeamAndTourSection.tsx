import { useState } from "react";
import { ArrowUpRight, Compass } from "lucide-react";
import { BUSINESS } from "@/data/business";
import type { Locale } from "@/i18n";

interface Props {
  locale: Locale;
}

const TEAM_MEMBERS = [
  {
    name: "Pere Pallejà",
    role: "Direcció Clínica · Fisioteràpia, Osteopatia i Acupuntura",
    initials: "PP",
    bg: "from-[#0D3B66] to-[#1B4965]",
  },
  {
    name: "Patrícia",
    role: "Fisioteràpia · RPG i Hipopressius",
    initials: "PT",
    bg: "from-[#008B7B] to-[#00A896]",
  },
  {
    name: "Albert",
    role: "Osteopatia · Readaptació Funcional",
    initials: "AL",
    bg: "from-[#1B4965] to-[#007894]",
  },
  {
    name: "Equip Integratiu",
    role: "Podologia · PNIE · Homeopatia · Entrenador Personal",
    initials: "CAT",
    bg: "from-[#0D3B66] to-[#00A896]",
  },
];

const LABELS: Record<Locale, { eyebrow: string; title: string; tourSub: string; tourCta: string }> = {
  ca: {
    eyebrow: "El nostre equip",
    title: "La teva recuperació, en mans d'un equip que s'implica",
    tourSub: "Explora cada sala i box del centre amb el Tour Virtual 360°",
    tourCta: "Obrir Tour 360°",
  },
  es: {
    eyebrow: "Nuestro equipo",
    title: "Tu recuperación, en manos de un equipo que se implica",
    tourSub: "Explora cada sala y box del centro con el Tour Virtual 360°",
    tourCta: "Abrir Tour 360°",
  },
  en: {
    eyebrow: "Our team",
    title: "Your healing, powered by specialists who care",
    tourSub: "Walk through every treatment room with our 360° Virtual Tour",
    tourCta: "Open 360° Tour",
  },
  fr: {
    eyebrow: "Notre équipe",
    title: "Votre rétablissement, entre des mains expérimentées",
    tourSub: "Parcourez chaque salle de soin avec la visite virtuelle 360°",
    tourCta: "Ouvrir la visite 360°",
  },
};

export function TeamAndTourSection({ locale }: Props) {
  const l = LABELS[locale] ?? LABELS.ca;
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section id="equip" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="cat-eyebrow-pill">
              <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
              {l.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              {l.title}
            </h2>
          </div>

          <a
            href={BUSINESS.virtualTourUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-2.5 rounded-full border border-border-subtle bg-canvas pl-4 pr-1.5 py-1.5 font-display text-xs font-bold text-navy hover:border-brand hover:bg-brand-sky"
          >
            <Compass className="h-4 w-4 text-brand" aria-hidden="true" />
            <span>{l.tourCta}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-white transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* Healex-inspired Portrait Cards with Floating Inset Nameplates */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member, idx) => {
            const isActive = idx === activeIdx;
            return (
              <article
                key={member.name}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`relative flex h-80 flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br ${member.bg} p-4 transition-transform duration-300 hover:-translate-y-1 cursor-pointer`}
              >
                <div className="flex items-start justify-between">
                  <span className="inline-flex rounded-full bg-white/15 px-3 py-1 font-accent text-[11px] font-bold text-white backdrop-blur-sm">
                    CAT Centre
                  </span>
                  <img
                    src="/brand/cat-isotipo-blanco.svg"
                    alt=""
                    width={36}
                    height={36}
                    aria-hidden="true"
                    className="h-9 w-9 opacity-30"
                  />
                </div>

                <div className="my-auto text-center">
                  <span className="inline-flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/12 font-display text-3xl font-extrabold text-white backdrop-blur-md">
                    {member.initials}
                  </span>
                </div>

                {/* Inset Floating Nameplate (Active = Deep Navy, Inactive = Blanco Clínico) */}
                <div
                  className={`rounded-2xl p-4 transition-colors duration-300 ${
                    isActive
                      ? "bg-navy text-white shadow-xl"
                      : "bg-surface text-navy shadow-md"
                  }`}
                >
                  <p className="font-display text-base font-extrabold">{member.name}</p>
                  <p
                    className={`mt-0.5 text-xs leading-snug ${
                      isActive ? "text-[#8CE9DF]" : "text-muted"
                    }`}
                  >
                    {member.role}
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
