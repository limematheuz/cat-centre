import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { BUSINESS } from "@/data/business";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const HERO_COPY: Record<
  Locale,
  {
    eyebrow: string;
    line1: string;
    line2: string;
    line3: string;
    sub: string;
    cta1: string;
    cta2: string;
    statValue: string;
    statLabel: string;
    ratingLabel: string;
    slides: { tag: string; title: string; href: string; external: boolean; img: string; alt: string }[];
  }
> = {
  ca: {
    eyebrow: "TORROELLA DE MONTGRÍ · +20 ANYS DE TRAJECTÒRIA",
    line1: "Sent-te millor.",
    line2: "Mou-te lliure.",
    line3: "Viu sense dolor.",
    sub: "Fisioteràpia, osteopatia i salut global per alleujar el dolor, recuperar l'equilibri natural i acompanyar-te amb un seguiment proper i exercicis personalitzats.",
    cta1: "Reserva la teva sessió",
    cta2: "Explorar especialitats",
    statValue: "+20 anys",
    statLabel: "cuidant el Baix Empordà",
    ratingLabel: "5.0 · Pacients verificats",
    slides: [
      {
        tag: "Tour Virtual 360°",
        title: "Visita les nostres sales de teràpia manual i rehabilitació per dins.",
        href: BUSINESS.virtualTourUrl,
        external: true,
        img: "/images/clinica-tecnologia.webp",
        alt: "Sales i tecnologia del CAT Centre a Torroella de Montgrí",
      },
      {
        tag: "Portal Privat 7×5",
        title: "Accedeix als teus exercicis amb vídeos i PDFs personalitzats durant 2 mesos.",
        href: "/portal/?lang=ca",
        external: false,
        img: "/images/clinic-manual-vertical.webp",
        alt: "Fisioterapeuta de CAT Centre amb uniforme Healing Teal",
      },
    ],
  },
  es: {
    eyebrow: "TORROELLA DE MONTGRÍ · +20 AÑOS DE TRAYECTORIA",
    line1: "Siéntete mejor.",
    line2: "Muévete libre.",
    line3: "Vive sin dolor.",
    sub: "Fisioterapia, osteopatía y salud global para aliviar el dolor, recuperar el equilibrio natural y acompañarte con seguimiento cercano y ejercicios guiados.",
    cta1: "Reserva tu sesión",
    cta2: "Explorar especialidades",
    statValue: "+20 años",
    statLabel: "cuidando el Baix Empordà",
    ratingLabel: "5.0 · Pacientes verificados",
    slides: [
      {
        tag: "Tour Virtual 360°",
        title: "Recorre nuestras salas de terapia manual y rehabilitación por dentro.",
        href: BUSINESS.virtualTourUrl,
        external: true,
        img: "/images/clinica-tecnologia.webp",
        alt: "Salas y tecnología de CAT Centre en Torroella de Montgrí",
      },
      {
        tag: "Portal Privado 7×5",
        title: "Accede a tus ejercicios con vídeos y guías PDF durante 2 meses.",
        href: "/portal/?lang=es",
        external: false,
        img: "/images/clinic-manual-vertical.webp",
        alt: "Fisioterapeuta de CAT Centre con casaca Healing Teal",
      },
    ],
  },
  en: {
    eyebrow: "TORROELLA DE MONTGRÍ · 20+ YEARS EXPERIENCE",
    line1: "Feel Better.",
    line2: "Move Freely.",
    line3: "Live Pain-Free.",
    sub: "Physiotherapy, osteopathy, and whole-body care designed to relieve pain, restore natural movement, and support lasting recovery with guided home exercises.",
    cta1: "Book Your Session",
    cta2: "Explore Treatments",
    statValue: "20+ yrs",
    statLabel: "caring for Baix Empordà",
    ratingLabel: "5.0 · Verified patients",
    slides: [
      {
        tag: "360° Virtual Tour",
        title: "Explore our manual therapy and rehabilitation studio from inside.",
        href: BUSINESS.virtualTourUrl,
        external: true,
        img: "/images/clinica-tecnologia.webp",
        alt: "CAT Centre treatment rooms in Torroella de Montgrí",
      },
      {
        tag: "Private Portal 7×5",
        title: "Follow your assigned video & PDF exercise program for 2 months.",
        href: "/portal/?lang=en",
        external: false,
        img: "/images/clinic-manual-vertical.webp",
        alt: "CAT Centre physiotherapist in official Healing Teal scrub tunic",
      },
    ],
  },
  fr: {
    eyebrow: "TORROELLA DE MONTGRÍ · +20 ANS D'EXPÉRIENCE",
    line1: "Sentez-vous mieux.",
    line2: "Bougez librement.",
    line3: "Vivez sans douleur.",
    sub: "Kinésithérapie, ostéopathie et approche globale pour soulager durablement la douleur, restaurer la mobilité et prolonger vos progrès chez vous.",
    cta1: "Réserver une séance",
    cta2: "Voir les spécialités",
    statValue: "+20 ans",
    statLabel: "au service du Baix Empordà",
    ratingLabel: "5.0 · Patients vérifiés",
    slides: [
      {
        tag: "Visite Virtuelle 360°",
        title: "Découvrez nos salles de thérapie manuelle et de rééducation.",
        href: BUSINESS.virtualTourUrl,
        external: true,
        img: "/images/clinica-tecnologia.webp",
        alt: "Salles de soins CAT Centre à Torroella de Montgrí",
      },
      {
        tag: "Portail Privé 7×5",
        title: "Suivez vos exercices en vidéo et fiches PDF pendant 2 mois.",
        href: "/portal/?lang=fr",
        external: false,
        img: "/images/clinic-manual-vertical.webp",
        alt: "Kinésithérapeute CAT Centre en tunique Healing Teal officielle",
      },
    ],
  },
};

const AVATAR_INITIALS = [
  { text: "JP", bg: "bg-brand" },
  { text: "JO", bg: "bg-brand-bright" },
  { text: "AM", bg: "bg-navy-soft" },
  { text: "SL", bg: "bg-[#0e7a56]" },
  { text: "PC", bg: "bg-amber" },
];

export function HeroSection({ locale }: Props) {
  const c = HERO_COPY[locale] ?? HERO_COPY.ca;
  const [slideIdx, setSlideIdx] = useState(0);
  const activeSlide = c.slides[slideIdx];

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[94svh] flex-col justify-between overflow-hidden bg-navy pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      {/* Full-bleed bespoke CAT-uniform manual therapy hero photograph */}
      <picture className="pointer-events-none absolute inset-0 -z-20 h-full w-full">
        <source
          type="image/webp"
          srcSet="/images/hero-massage-cat-828.webp 828w, /images/hero-massage-cat-1600.webp 1600w"
          sizes="100vw"
        />
        <img
          src="/images/hero-massage-cat-1600.webp"
          alt="Fisioterapeuta de CAT Centre amb casaca Healing Teal fent teràpia manual a Torroella de Montgrí"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[72%_25%] sm:object-[68%_22%]"
        />
      </picture>

      {/* Editorial Navy Scrim (keeps therapist + CAT emblem crystal clear on right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(96deg, rgba(9,36,61,0.92) 0%, rgba(13,59,102,0.72) 40%, rgba(13,59,102,0.22) 70%, rgba(13,59,102,0.12) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-navy/85 to-transparent"
      />

      {/* Main Left Editorial Copy Stack */}
      <div className="mx-auto my-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl text-white">
          <p className="cat-animate-in inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 font-accent text-[11px] sm:text-xs font-bold uppercase tracking-[0.09em] text-brand-sky backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-brand-bright animate-pulse" aria-hidden="true" />
            {c.eyebrow}
          </p>

          <h1 className="cat-animate-in-delay-1 mt-6 font-display text-[clamp(2.65rem,5.4vw,4.7rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-white">
            <span className="block">{c.line1}</span>
            <span className="block text-[#8CE9DF]">{c.line2}</span>
            <span className="block">{c.line3}</span>
          </h1>

          <p className="cat-animate-in-delay-2 mt-6 max-w-lg text-base leading-relaxed text-white/86 sm:text-[17px]">
            {c.sub}
          </p>

          {/* Dual Wellnest Pill CTAs */}
          <div className="cat-animate-in-delay-2 mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#cita"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-display text-sm font-bold text-navy shadow-xl transition-all hover:bg-brand-sky hover:-translate-y-0.5"
            >
              {c.cta1}
            </a>
            <a
              href="#terapies"
              className="group inline-flex items-center gap-3 rounded-full border border-white/35 bg-navy/35 pl-5 pr-1.5 py-1.5 font-display text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white/18"
            >
              <span>{c.cta2}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Row: Social Proof Cluster (Left) + Floating Glass Preview Card (Right) */}
      <div className="mx-auto mt-12 flex w-full max-w-7xl flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-10">
        {/* Bottom-Left Social Proof (Wellnest) */}
        <a
          href="#ressenyes"
          className="group inline-flex flex-col gap-2 w-fit rounded-3xl border border-white/14 bg-navy/35 px-5 py-3.5 backdrop-blur-md transition-colors hover:bg-navy/55"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
              {c.statValue}
            </span>
            <span className="font-sans text-xs sm:text-sm font-semibold text-white/78">
              {c.statLabel}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-0.5" role="img" aria-label="5 sobre 5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber text-amber" aria-hidden="true" />
              ))}
            </div>
            <span className="font-accent text-xs font-bold text-white tabular-nums">
              {c.ratingLabel}
            </span>
            <div className="hidden sm:flex -space-x-2">
              {AVATAR_INITIALS.map((av) => (
                <span
                  key={av.text}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${av.bg} font-accent text-[10px] font-bold text-white ring-2 ring-white`}
                >
                  {av.text}
                </span>
              ))}
            </div>
          </div>
        </a>

        {/* Bottom-Right Floating Frosted-Glass Preview Card (Wellnest Notched Corner Motif) */}
        <div className="cat-glass-card cat-float-soft relative w-full max-w-sm rounded-[28px] p-3 text-white">
          <div className="flex items-stretch gap-3.5">
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-navy">
              <img
                src={activeSlide.img}
                alt={activeSlide.alt}
                width={112}
                height={112}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between pr-2 py-0.5">
              <div>
                <p className="font-accent text-[10px] font-bold uppercase tracking-[0.09em] text-[#8CE9DF]">
                  {activeSlide.tag}
                </p>
                <p className="mt-1 text-xs leading-snug text-white/92">
                  {activeSlide.title}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Anterior"
                    onClick={() => setSlideIdx((i) => (i === 0 ? c.slides.length - 1 : i - 1))}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white hover:bg-white/25 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Següent"
                    onClick={() => setSlideIdx((i) => (i + 1) % c.slides.length)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white hover:bg-white/25 cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <a
                  href={activeSlide.href}
                  target={activeSlide.external ? "_blank" : undefined}
                  rel={activeSlide.external ? "noopener noreferrer" : undefined}
                  aria-label={activeSlide.tag}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-md transition-transform hover:rotate-45 hover:scale-105"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
