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
    eyebrow: "Torroella de Montgrí · +20 anys de trajectòria",
    line1: "Sent-te millor.",
    line2: "Mou-te lliure.",
    line3: "Viu sense dolor.",
    sub: "Fisioteràpia, osteopatia i salut global per alleujar el dolor, recuperar l'equilibri natural i acompanyar-te amb un seguiment proper i exercicis personalitzats.",
    cta1: "Reserva la teva sessió",
    cta2: "Explorar especialitats",
    statValue: "+20 anys",
    statLabel: "cuidant el Baix Empordà",
    ratingLabel: "5.0 · Ressenyes Google",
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
        alt: "Fisioterapeuta de CAT Centre amb casaca Healing Teal",
      },
    ],
  },
  es: {
    eyebrow: "Torroella de Montgrí · +20 años de trayectoria",
    line1: "Siéntete mejor.",
    line2: "Muévete libre.",
    line3: "Vive sin dolor.",
    sub: "Fisioterapia, osteopatía y salud global para aliviar el dolor, recuperar el equilibrio natural y acompañarte con seguimiento cercano y ejercicios guiados.",
    cta1: "Reserva tu sesión",
    cta2: "Explorar especialidades",
    statValue: "+20 años",
    statLabel: "cuidando el Baix Empordà",
    ratingLabel: "5.0 · Reseñas Google",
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
    eyebrow: "Torroella de Montgrí · 20+ years experience",
    line1: "Feel Better.",
    line2: "Move Freely.",
    line3: "Live Pain-Free.",
    sub: "Physiotherapy, osteopathy, and whole-body care designed to relieve pain, restore natural movement, and support lasting recovery with guided home exercises.",
    cta1: "Book Your Session",
    cta2: "Explore Treatments",
    statValue: "20+ yrs",
    statLabel: "caring for Baix Empordà",
    ratingLabel: "5.0 · Google Reviews",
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
    eyebrow: "Torroella de Montgrí · +20 ans d'expérience",
    line1: "Sentez-vous mieux.",
    line2: "Bougez librement.",
    line3: "Vivez sans douleur.",
    sub: "Kinésithérapie, ostéopathie et approche globale pour soulager durablement la douleur, restaurer la mobilité et prolonger vos progrès chez vous.",
    cta1: "Réserver une séance",
    cta2: "Voir les spécialités",
    statValue: "+20 ans",
    statLabel: "au service du Baix Empordà",
    ratingLabel: "5.0 · Avis Google",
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
      className="relative isolate flex min-h-[88svh] flex-col justify-between overflow-hidden bg-navy pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      {/* Full-bleed manual therapy hero photograph */}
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
          className="h-full w-full object-cover object-[72%_24%] sm:object-[68%_22%]"
        />
      </picture>

      {/* Editorial Navy + Subtle Warm Vignette Scrim (strong contrast on mobile portrait too) */}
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
        className="pointer-events-none absolute inset-0 -z-10 bg-navy/35 lg:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-navy/85 to-transparent"
      />

      {/* Main Left Editorial Copy Stack — Refined Wellnest scale (Dribbble 27599333) */}
      <div className="mx-auto mt-auto mb-2 sm:mb-4 lg:mb-6 pt-24 sm:pt-28 lg:pt-32 w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-lg text-white">
          <h1 className="cat-animate-in max-w-md font-display text-[clamp(1.65rem,2.45vw,2.35rem)] font-semibold leading-[1.16] tracking-[-0.02em] text-white text-balance">
            {c.line1} {c.line2} {c.line3}
          </h1>

          <p className="cat-animate-in-delay-2 mt-3 max-w-sm text-xs leading-relaxed text-white/82 sm:text-[14px]">
            {c.sub}
          </p>

          {/* Dual Pill CTAs */}
          <div className="cat-animate-in-delay-2 mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#cita"
              className="inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3 font-display text-sm font-bold text-navy shadow-xl transition-all hover:bg-brand-sky hover:-translate-y-0.5"
            >
              {c.cta1}
            </a>
            <a
              href="#terapies"
              className="cat-ownet-glass group inline-flex items-center gap-3 rounded-full pl-5 pr-1.5 py-1.5 font-display text-sm font-bold text-white transition-all duration-300 hover:brightness-110 hover:-translate-y-0.5"
            >
              <span>{c.cta2}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-navy transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Row: Bare Social Proof (SIN contenedor) + Notched Glass Preview Card (Flecha blanca POR FUERA) */}
      <div className="mx-auto mt-6 sm:mt-8 flex w-full max-w-7xl flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-10">
        {/* Bottom-Left Social Proof — clean, zero box/container */}
        <a
          href="#ressenyes"
          className="group inline-flex flex-col gap-1.5 w-fit transition-opacity hover:opacity-90"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums drop-shadow-sm">
              {c.statValue}
            </span>
            <span className="font-sans text-xs sm:text-sm font-semibold text-white/86 drop-shadow-sm">
              {c.statLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-0.5" role="img" aria-label="5 sobre 5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber text-amber drop-shadow-sm" aria-hidden="true" />
              ))}
            </div>
            <span className="font-accent text-xs font-bold text-white tabular-nums drop-shadow-sm">
              {c.ratingLabel}
            </span>
            <div className="hidden sm:flex -space-x-2">
              {AVATAR_INITIALS.map((av) => (
                <span
                  key={av.text}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${av.bg} font-accent text-[10px] font-bold text-white ring-2 ring-surface/90`}
                >
                  {av.text}
                </span>
              ))}
            </div>
          </div>
        </a>

        {/* Bottom-Right Floating Glass Card with Smooth Rounded-Shoulder Cutout Pocket */}
        <div className="cat-float-soft relative w-full max-w-sm">
          {/* Borderless frosted glass body carved out at bottom-right with smooth rounded shoulders */}
          <div className="cat-ownet-glass cat-hero-cutout-mask rounded-[30px] p-3 pr-4 pb-3.5 text-white">
            <div className="flex items-stretch gap-3">
              <div className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[22px] bg-navy">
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
              <div className="flex flex-1 flex-col justify-between py-0.5 pr-10 sm:pr-12">
                <div>
                  <p className="font-accent text-[10px] font-bold uppercase tracking-[0.09em] text-[#B8EAE0]">
                    {activeSlide.tag}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-white/94">
                    {activeSlide.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Anterior"
                    onClick={() => setSlideIdx((i) => (i === 0 ? c.slides.length - 1 : i - 1))}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/16 text-white hover:bg-white/28 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Següent"
                    onClick={() => setSlideIdx((i) => (i + 1) % c.slides.length)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/16 text-white hover:bg-white/28 cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* External White Circular Arrow Button nestled outside the carved cutout pocket */}
          <a
            href={activeSlide.href}
            target={activeSlide.external ? "_blank" : undefined}
            rel={activeSlide.external ? "noopener noreferrer" : undefined}
            aria-label={activeSlide.tag}
            className="absolute bottom-0 right-0 z-10 inline-flex h-13 w-13 items-center justify-center rounded-full bg-surface text-navy shadow-[0_14px_30px_rgba(7,28,48,0.34)] transition-transform duration-300 hover:rotate-45 hover:scale-105"
          >
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
