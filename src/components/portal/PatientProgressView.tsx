import { useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import { ca, enGB, es, fr } from "date-fns/locale";
import { Activity, Flame, TrendingDown, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/therapies";
import type { PatientExerciseLog } from "@/lib/types";

const DATE_LOC = { ca, es, en: enGB, fr };

const COPY: Record<
  Locale,
  {
    currentPain: string;
    ptsLess: (d: number) => string;
    exercisesDone: string;
    activeDays: string;
    painChartTitle: string;
    painChartSub: string;
    improving: string;
    painChartAria: string;
    painEmpty: string;
    weeklyTitle: string;
    weeklySub: string;
    checkinTitle: string;
    checkinSub: string;
    savePainBtn: (n: number) => string;
    saved: string;
  }
> = {
  ca: {
    currentPain: "Dolor actual (EVA)",
    ptsLess: (d) => `${d} pts menys`,
    exercisesDone: "Exercicis fets",
    activeDays: "Dies actius (30d)",
    painChartTitle: "Evolució de la molèstia",
    painChartSub: "Escala 0 (cap dolor) a 10 (fort)",
    improving: "Millorant",
    painChartAria: "Gràfic evolució dolor",
    painEmpty:
      "Registra com a mínim 2 dies d'exercicis per veure la teva corba d'evolució.",
    weeklyTitle: "Constància últims 7 dies",
    weeklySub: "Exercicis completats cada dia",
    checkinTitle: "Com et trobes avui?",
    checkinSub:
      "Toca un número del 0 al 10 per avisar el teu fisioterapeuta de la teva evolució.",
    savePainBtn: (n) => `Desar com em trobo (${n}/10)`,
    saved: "Desat!",
  },
  es: {
    currentPain: "Dolor actual (EVA)",
    ptsLess: (d) => `${d} pts menos`,
    exercisesDone: "Ejercicios hechos",
    activeDays: "Días activos (30d)",
    painChartTitle: "Evolución de la molestia",
    painChartSub: "Escala 0 (sin dolor) a 10 (fuerte)",
    improving: "Mejorando",
    painChartAria: "Gráfico evolución dolor",
    painEmpty:
      "Registra al menos 2 días de ejercicios para ver tu curva de evolución.",
    weeklyTitle: "Constancia últimos 7 días",
    weeklySub: "Ejercicios completados cada día",
    checkinTitle: "¿Cómo te encuentras hoy?",
    checkinSub:
      "Toca un número del 0 al 10 para avisar a tu fisioterapeuta de tu evolución.",
    savePainBtn: (n) => `Guardar cómo me siento (${n}/10)`,
    saved: "¡Guardado!",
  },
  en: {
    currentPain: "Current pain (VAS)",
    ptsLess: (d) => `${d} pts less`,
    exercisesDone: "Exercises done",
    activeDays: "Active days (30d)",
    painChartTitle: "Pain evolution",
    painChartSub: "Scale 0 (no pain) to 10 (severe)",
    improving: "Improving",
    painChartAria: "Pain evolution chart",
    painEmpty:
      "Log at least 2 days of exercises to see your progress curve.",
    weeklyTitle: "Last 7 days consistency",
    weeklySub: "Exercises completed each day",
    checkinTitle: "How do you feel today?",
    checkinSub:
      "Tap a number from 0 to 10 to let your physiotherapist track your progress.",
    savePainBtn: (n) => `Save how I feel (${n}/10)`,
    saved: "Saved!",
  },
  fr: {
    currentPain: "Douleur actuelle (EVA)",
    ptsLess: (d) => `${d} pts de moins`,
    exercisesDone: "Exercices faits",
    activeDays: "Jours actifs (30j)",
    painChartTitle: "Évolution de la gêne",
    painChartSub: "Échelle 0 (aucune douleur) à 10 (forte)",
    improving: "En amélioration",
    painChartAria: "Graphique d'évolution de la douleur",
    painEmpty:
      "Enregistrez au moins 2 jours d'exercices pour voir votre courbe d'évolution.",
    weeklyTitle: "Régularité des 7 derniers jours",
    weeklySub: "Exercices réalisés chaque jour",
    checkinTitle: "Comment vous sentez-vous aujourd'hui ?",
    checkinSub:
      "Touchez un chiffre de 0 à 10 pour informer votre kinésithérapeute de votre évolution.",
    savePainBtn: (n) => `Enregistrer mon ressenti (${n}/10)`,
    saved: "Enregistré !",
  },
};

interface Props {
  logs: PatientExerciseLog[];
  totalAssigned: number;
  locale: Locale;
  onQuickPainCheckin: (score: number) => Promise<void>;
}

export function PatientProgressView({
  logs,
  totalAssigned,
  locale,
  onQuickPainCheckin,
}: Props) {
  const c = COPY[locale] ?? COPY.ca;
  const dateLocale = DATE_LOC[locale] ?? ca;
  const [selectedPain, setSelectedPain] = useState<number>(3);
  const [savedToast, setSavedToast] = useState(false);

  // Build last 10 days pain series
  const painPoints = useMemo(() => {
    const byDate = new Map<string, number[]>();
    for (const l of logs) {
      if (l.pain_score === null) continue;
      const arr = byDate.get(l.completed_date) ?? [];
      arr.push(l.pain_score);
      byDate.set(l.completed_date, arr);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([date, vals]) => ({
        date,
        label: format(new Date(`${date}T12:00:00`), "d MMM", { locale: dateLocale }),
        value: vals.reduce((s, v) => s + v, 0) / vals.length,
      }));
  }, [logs, dateLocale]);

  // Last 7 days adherence bars
  const weeklyBars = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const d = subDays(new Date(), 6 - idx);
      const key = format(d, "yyyy-MM-dd");
      const count = logs.filter((l) => l.completed_date === key).length;
      const pct = totalAssigned > 0 ? Math.min(100, Math.round((count / totalAssigned) * 100)) : 0;
      return {
        label: format(d, "EEE", { locale: dateLocale }).slice(0, 2).toUpperCase(),
        count,
        pct,
      };
    });
  }, [logs, totalAssigned, dateLocale]);

  const latestPain = painPoints.at(-1)?.value ?? null;
  const firstPain = painPoints[0]?.value ?? null;
  const painDelta =
    latestPain !== null && firstPain !== null && painPoints.length > 1
      ? Math.round((latestPain - firstPain) * 10) / 10
      : null;

  const uniqueDays = new Set(logs.map((l) => l.completed_date)).size;

  // Build SVG path for smooth area chart (width 320, height 120)
  const W = 320;
  const H = 120;
  const coords =
    painPoints.length >= 2
      ? painPoints.map((pt, i) => ({
          x: 16 + (i / (painPoints.length - 1)) * (W - 32),
          y: 12 + (1 - Math.min(10, Math.max(0, pt.value)) / 10) * (H - 28),
          ...pt,
        }))
      : [];
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath =
    coords.length >= 2
      ? `${linePath} L ${coords[coords.length - 1].x} ${H - 12} L ${coords[0].x} ${H - 12} Z`
      : "";

  async function handleSavePain() {
    await onQuickPainCheckin(selectedPain);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  }

  return (
    <div className="space-y-5">
      {/* Bento Hero Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="cat-bento-hero rounded-3xl p-5 text-white col-span-2 sm:col-span-1">
          <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
            {c.currentPain}
          </p>
          <p className="mt-1 font-display text-4xl font-extrabold tabular-nums">
            {latestPain !== null ? latestPain.toFixed(1) : "—"}
            <span className="text-lg font-bold text-white/70">/10</span>
          </p>
          {painDelta !== null && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-[11px] font-bold text-[#B8EAE0]">
              <TrendingDown className="h-3 w-3" aria-hidden="true" />
              {painDelta <= 0 ? c.ptsLess(painDelta) : `+${painDelta} pts`}
            </span>
          )}
        </div>

        <div className="cat-telemed-card rounded-[24px] p-5">
          <Activity className="h-5 w-5 text-brand" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-extrabold text-navy tabular-nums">
            {logs.length}
          </p>
          <p className="text-xs font-bold text-muted">{c.exercisesDone}</p>
        </div>

        <div className="cat-telemed-card rounded-[24px] p-5">
          <Flame className="h-5 w-5 text-amber" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-extrabold text-navy tabular-nums">
            {uniqueDays}
          </p>
          <p className="text-xs font-bold text-muted">{c.activeDays}</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Pain Evolution Area Chart (Kinroot style) */}
        <div className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-extrabold text-navy">
                {c.painChartTitle}
              </h3>
              <p className="text-xs text-muted">{c.painChartSub}</p>
            </div>
            {painDelta !== null && painDelta < 0 && (
              <span className="rounded-full bg-ok-soft px-3 py-1 text-xs font-bold text-ok">
                {c.improving}
              </span>
            )}
          </div>

          {coords.length >= 2 ? (
            <div className="w-full overflow-hidden">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-36" role="img" aria-label={c.painChartAria}>
                <defs>
                  <linearGradient id="catPainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00a896" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#00a896" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0, 5, 10].map((val) => {
                  const y = 12 + (1 - val / 10) * (H - 28);
                  return (
                    <line
                      key={val}
                      x1="16"
                      x2={W - 16}
                      y1={y}
                      y2={y}
                      stroke="#dcd5c9"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                  );
                })}
                <path d={areaPath} fill="url(#catPainGrad)" />
                <path d={linePath} fill="none" stroke="#00a896" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {coords.map((c) => (
                  <g key={c.date}>
                    <circle cx={c.x} cy={c.y} r="4.5" fill="#0d3b66" stroke="#faf8f4" strokeWidth="2" />
                    <text x={c.x} y={H - 1} textAnchor="middle" className="fill-[#4a5d70] text-[9px] font-bold">
                      {c.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <p className="rounded-2xl bg-canvas p-6 text-center text-xs text-muted">
              {c.painEmpty}
            </p>
          )}
        </div>

        {/* 7-Day Adherence Bar Chart */}
        <div className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-base font-extrabold text-navy">
              {c.weeklyTitle}
            </h3>
            <p className="text-xs text-muted">{c.weeklySub}</p>
          </div>
          <div className="grid grid-cols-7 items-end gap-2 h-36 pt-2">
            {weeklyBars.map((b, i) => (
              <div key={i} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="font-accent text-[10px] font-bold text-navy tabular-nums">
                  {b.count > 0 ? b.count : ""}
                </span>
                <div className="relative flex w-full max-w-[34px] flex-1 items-end overflow-hidden rounded-full bg-surface-alt">
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-navy via-brand to-brand-bright transition-all duration-500"
                    style={{ height: `${b.count > 0 ? Math.max(18, b.pct) : 0}%` }}
                  />
                </div>
                <span className="font-accent text-[10px] font-bold text-muted">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 1-Tap Daily Pain Check-In (Kinroot style) */}
      <div className="cat-telemed-card rounded-[26px] p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-extrabold text-navy">
            {c.checkinTitle}
          </h3>
          <p className="text-xs text-muted">
            {c.checkinSub}
          </p>
        </div>
        <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
          {Array.from({ length: 11 }, (_, n) => {
            const active = selectedPain === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setSelectedPain(n)}
                className={cn(
                  "flex h-11 items-center justify-center rounded-xl font-accent text-sm font-extrabold transition-all cursor-pointer tabular-nums",
                  active
                    ? "bg-navy text-surface shadow-sm ring-2 ring-brand"
                    : "border border-border-subtle bg-surface text-navy hover:bg-brand-sky"
                )}
              >
                {n}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSavePain}
            className="cat-btn-primary h-11 text-sm px-5"
          >
            {c.savePainBtn(selectedPain)}
          </button>
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ok">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {c.saved}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
