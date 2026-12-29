import { useState } from "react";
import { ArrowUpRight, FileText, LockKeyhole, PlayCircle, ShieldCheck } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const PREVIEW_ZONES = [
  { id: "cervicals", label: "Cervicals", sample: "Retracció cervical suau · Isomètrics 4 direccions", dosage: "3 × 10 rep · 5 s" },
  { id: "lumbars", label: "Lumbars", sample: "Basculació pèlvica · Pont de glutis · Bird-Dog", dosage: "3 × 12 rep" },
  { id: "dorsals", label: "Dorsals", sample: "Respiració costal · Open Book · Wall Angels", dosage: "2 × 8 / costat" },
  { id: "genoll", label: "Genoll", sample: "Isomètric quàdriceps · Step-down controlat", dosage: "3 × 8 / cama" },
  { id: "turmell", label: "Turmell", sample: "Dorsiflexió a paret · Equilibri monopodal", dosage: "3 × 30 s" },
  { id: "esquena", label: "Esquena", sample: "Auto-estirament axial RPG · Rem amb goma", dosage: "4 × 20 s" },
  { id: "canell", label: "Canell", sample: "Lliscaments tendinosos · Excèntric avantbraç", dosage: "3 × 10 rep" },
];

export function InteractivePortalPreview({ dict, locale }: Props) {
  const [zoneIdx, setZoneIdx] = useState(0);
  const [level, setLevel] = useState(1);
  const z = PREVIEW_ZONES[zoneIdx];

  return (
    <section id="exercicis" className="bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <span className="cat-eyebrow-pill">
              <LockKeyhole className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              {dict.digitalPortal.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl">
              {dict.digitalPortal.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {dict.digitalPortal.subtitle}
            </p>

            <ul className="mt-7 space-y-4">
              {dict.digitalPortal.features.map((feat, idx) => {
                const Icon = [ShieldCheck, PlayCircle, FileText][idx] ?? ShieldCheck;
                return (
                  <li key={feat.title} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-sky text-brand border border-brand-sky-deep">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-navy">{feat.title}</h3>
                      <p className="text-sm text-muted">{feat.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={`/portal/?lang=${locale}`}
                className="group inline-flex items-center gap-3 rounded-full bg-brand pl-6 pr-2 py-2 font-display text-sm font-bold text-surface shadow-lg hover:bg-brand-hover transition-all"
              >
                <span>{dict.digitalPortal.cta}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-brand transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
              <p className="text-xs text-muted">{dict.digitalPortal.ctaNote}</p>
            </div>
          </div>

          {/* Interactive Glassmorphic Portal Preview Window */}
          <div className="rounded-[32px] border border-border-subtle bg-surface p-5 sm:p-7 shadow-[0_24px_60px_rgba(13,59,102,0.08)]">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <img src="/brand/cat-isotipo-color.svg" alt="CAT" width={26} height={26} className="h-6.5 w-6.5" />
                <span className="font-display text-sm font-bold text-navy">Vista prèvia · Àrea Pacients</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-sky px-3 py-1 font-accent text-[11px] font-bold text-navy tabular-nums">
                <ShieldCheck className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                2 mesos · Privat
              </span>
            </div>

            {/* Interactive 7 Zone Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {PREVIEW_ZONES.map((zone, idx) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setZoneIdx(idx)}
                  className={`rounded-full px-3.5 py-1.5 font-accent text-xs font-bold transition-all cursor-pointer ${
                    zoneIdx === idx
                      ? "bg-navy text-white shadow-sm"
                      : "bg-canvas text-navy border border-border-subtle hover:border-brand"
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>

            {/* 5 Interactive Progression Levels */}
            <div className="mt-5 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-2xl border py-2.5 font-accent text-xs font-bold tabular-nums transition-all cursor-pointer ${
                    level === lvl
                      ? "border-brand bg-brand text-white shadow-sm"
                      : "border-border-subtle bg-canvas text-navy hover:bg-brand-sky"
                  }`}
                >
                  Nivell {lvl}
                </button>
              ))}
            </div>

            {/* Active Zone Screen Mock */}
            <div className="mt-5 rounded-3xl bg-navy p-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-brand-bright/22 px-3 py-1 font-accent text-[11px] font-bold text-[#8CE9DF] tabular-nums">
                  {z.label} · Nivell {level} de 5
                </span>
                <span className="font-accent text-xs font-bold text-white/75 tabular-nums">
                  {z.dosage}
                </span>
              </div>
              <p className="mt-3 font-display text-lg font-bold">{z.sample}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white">
                  <PlayCircle className="h-3.5 w-3.5 text-[#8CE9DF]" aria-hidden="true" />
                  Vídeo HD incrustat
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white">
                  <FileText className="h-3.5 w-3.5 text-[#8CE9DF]" aria-hidden="true" />
                  PDF privat protegit
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
