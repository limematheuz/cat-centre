import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { THERAPIES } from "@/data/therapies";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const MANUAL_SLUGS = new Set(["fisioterapia", "osteopatia", "rpg"]);

const FILTER_LABELS: Record<Locale, { all: string; manual: string; integrative: string }> = {
  ca: {
    all: "Totes les especialitats (9)",
    manual: "Teràpia manual i postural (3)",
    integrative: "Salut integrativa i prevenció (6)",
  },
  es: {
    all: "Todas las especialidades (9)",
    manual: "Terapia manual y postural (3)",
    integrative: "Salud integrativa y prevención (6)",
  },
  en: {
    all: "All specialties (9)",
    manual: "Manual & postural therapy (3)",
    integrative: "Integrative & preventive (6)",
  },
  fr: {
    all: "Toutes les spécialités (9)",
    manual: "Thérapie manuelle & posturale (3)",
    integrative: "Santé intégrative & prévention (6)",
  },
};

export function SpecialtiesSection({ dict, locale }: Props) {
  const f = FILTER_LABELS[locale] ?? FILTER_LABELS.ca;
  const [tab, setTab] = useState<"all" | "manual" | "integrative">("all");
  const [activeSlug, setActiveSlug] = useState("osteopatia");

  const visible = THERAPIES.filter((t) => {
    if (tab === "manual") return MANUAL_SLUGS.has(t.slug);
    if (tab === "integrative") return !MANUAL_SLUGS.has(t.slug);
    return true;
  });

  return (
    <section id="terapies" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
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

        {/* Interactive Segmented Pill Filter */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex flex-wrap justify-center gap-1.5 rounded-full border border-border-subtle bg-canvas p-1.5">
            {[
              { id: "all" as const, label: f.all },
              { id: "manual" as const, label: f.manual },
              { id: "integrative" as const, label: f.integrative },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-4 py-2 font-accent text-xs font-bold transition-all cursor-pointer ${
                  tab === item.id
                    ? "bg-navy text-white shadow-sm"
                    : "text-navy hover:bg-surface-alt"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid (Active card highlighted in Menta Suave #E6F7F5 like Healex) */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((therapy) => {
            const highlighted = activeSlug === therapy.slug;
            return (
              <article
                key={therapy.slug}
                onMouseEnter={() => setActiveSlug(therapy.slug)}
                className={`group flex flex-col overflow-hidden rounded-[26px] border transition-all duration-300 ${
                  highlighted
                    ? "border-brand bg-brand-sky/75 shadow-[0_18px_42px_rgba(0,168,150,0.14)] -translate-y-1"
                    : "border-border-subtle bg-surface hover:border-brand"
                }`}
              >
                <div className="p-3 pb-0">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface-alt">
                    <img
                      src={therapy.image}
                      alt={`${therapy.title[locale]} — CAT Centre Torroella de Montgrí`}
                      width={800}
                      height={560}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-brand">
                    {therapy.shortTag[locale]}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-navy">
                    {therapy.title[locale]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {therapy.summary[locale]}
                  </p>
                  <div className="mt-5 pt-4 border-t border-border-subtle/70 flex items-center justify-between">
                    <a
                      href={`/terapies/${therapy.slug}/`}
                      className={`inline-flex items-center gap-1.5 font-display text-sm font-bold transition-colors ${
                        highlighted ? "text-brand-hover" : "text-navy group-hover:text-brand"
                      }`}
                    >
                      {dict.therapies.moreInfo}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </a>
                    <span className="font-accent text-[11px] font-bold text-muted/80">
                      {therapy.techniques[locale].length} tèc.
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
