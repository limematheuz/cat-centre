import { useState } from "react";
import { Activity, ClipboardList, Dumbbell, HandHeart } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale: Locale;
}

const STEP_ICONS = [ClipboardList, HandHeart, Dumbbell, Activity];

export function HowWeWorkSection({ dict }: Props) {
  const [active, setActive] = useState(0);
  const current = dict.process.steps[active] ?? dict.process.steps[0];

  return (
    <section id="metode" className="cat-navy-grid relative overflow-hidden py-20 sm:py-28 text-white">
      {/* Decorative translucent Brandbook watermarks */}
      <img
        src="/brand/cat-isotipo-blanco.svg"
        alt=""
        width={340}
        height={340}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 opacity-[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-bright/14 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
          {/* Left: Tall Vertical Editorial Photo (Physiotherapist in CAT Healing Teal uniform) */}
          <div className="relative">
            <div className="overflow-hidden rounded-[30px] border border-white/18 bg-navy-soft shadow-2xl">
              <img
                src="/images/clinic-manual-vertical.webp"
                alt="Osteopatia i teràpia manual amb uniforme oficial CAT Centre"
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>

            {/* Dynamic Frosted Glass Step Overlay */}
            <div className="cat-glass-card absolute inset-x-4 bottom-4 rounded-2xl p-4 sm:inset-x-6 sm:bottom-6 sm:p-5">
              <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#8CE9DF] tabular-nums">
                PAS {current.number} / 04
              </p>
              <p className="mt-1 font-display text-lg font-bold text-white">{current.title}</p>
              <p className="mt-1 text-xs text-white/82 sm:text-sm">{current.desc}</p>
            </div>
          </div>

          {/* Right: 4 Interactive Stacked Step Cards (Healex signature) */}
          <div>
            <span className="cat-eyebrow-dark">
              <img src="/brand/cat-isotipo-blanco.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
              {dict.process.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {dict.process.title}
            </h2>

            <div className="mt-8 space-y-3.5">
              {dict.process.steps.map((step, idx) => {
                const Icon = STEP_ICONS[idx] ?? Activity;
                const isActive = idx === active;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActive(idx)}
                    onMouseEnter={() => setActive(idx)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-surface border-surface text-navy shadow-2xl scale-[1.01]"
                        : "bg-white/[0.06] border-white/14 text-white hover:bg-white/[0.11]"
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isActive
                          ? "bg-brand text-white"
                          : "bg-brand-bright/18 text-[#8CE9DF]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3
                        className={`font-display text-lg font-extrabold ${
                          isActive ? "text-navy" : "text-white"
                        }`}
                      >
                        <span className="font-accent mr-2 opacity-75 tabular-nums">{step.number}.</span>
                        {step.title}
                      </h3>
                      <p
                        className={`mt-1 text-sm leading-relaxed ${
                          isActive ? "text-muted" : "text-white/74"
                        }`}
                      >
                        {step.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
