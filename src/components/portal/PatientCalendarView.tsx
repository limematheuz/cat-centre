import { useMemo, useState } from "react";
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ca, enGB, es, fr } from "date-fns/locale";
import { CalendarCheck2, Check, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PatientExerciseLog, PatientUpcomingAppointment } from "@/lib/types";
import type { Locale } from "@/data/therapies";

const DATE_LOC = { ca, es, en: enGB, fr };

interface Props {
  logs: PatientExerciseLog[];
  appointments: PatientUpcomingAppointment[];
  scheduledDays: number[]; // 1=Mon..7=Sun
  locale: Locale;
}

const COPY: Record<
  Locale,
  {
    weekHdr: string[];
    kicker: string;
    streak: string;
    prevMonth: string;
    nextMonth: string;
    legendDone: string;
    legendScheduled: string;
    legendClinic: string;
    dayFormat: string;
    clinicAppt: (time: string) => string;
    completedCount: (n: number) => string;
    avgPain: (avg: string) => string;
    emptyDay: string;
  }
> = {
  ca: {
    weekHdr: ["DL", "DT", "DC", "DJ", "DV", "DS", "DG"],
    kicker: "Calendari de recuperació",
    streak: "Ratxa",
    prevMonth: "Mes anterior",
    nextMonth: "Mes següent",
    legendDone: "Completat",
    legendScheduled: "Dia pautat",
    legendClinic: "Cita clínica",
    dayFormat: "EEEE d MMMM",
    clinicAppt: (time) => `Cita a CAT Centre · ${time} h`,
    completedCount: (n) => (n === 1 ? "1 exercici completat!" : `${n} exercicis completats!`),
    avgPain: (avg) => `Molèstia mitjana registrada: ${avg} / 10`,
    emptyDay: "Sense registres en aquesta data. Completa els exercicis des de la pestanya «Avui».",
  },
  es: {
    weekHdr: ["L", "M", "X", "J", "V", "S", "D"],
    kicker: "Calendario de recuperación",
    streak: "Racha",
    prevMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    legendDone: "Completado",
    legendScheduled: "Día pautado",
    legendClinic: "Cita clínica",
    dayFormat: "EEEE d 'de' MMMM",
    clinicAppt: (time) => `Cita en CAT Centre · ${time} h`,
    completedCount: (n) => (n === 1 ? "¡1 ejercicio completado!" : `¡${n} ejercicios completados!`),
    avgPain: (avg) => `Molestia media registrada: ${avg} / 10`,
    emptyDay: "Sin registros en esta fecha. Completa tus ejercicios desde la pestaña «Hoy».",
  },
  en: {
    weekHdr: ["M", "T", "W", "T", "F", "S", "S"],
    kicker: "Recovery calendar",
    streak: "Streak",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    legendDone: "Completed",
    legendScheduled: "Scheduled day",
    legendClinic: "Clinic visit",
    dayFormat: "EEEE, d MMMM",
    clinicAppt: (time) => `Visit at CAT Centre · ${time}`,
    completedCount: (n) => (n === 1 ? "1 exercise completed!" : `${n} exercises completed!`),
    avgPain: (avg) => `Average pain logged: ${avg} / 10`,
    emptyDay: "No logs for this date. Complete your exercises from the «Today» tab.",
  },
  fr: {
    weekHdr: ["L", "M", "M", "J", "V", "S", "D"],
    kicker: "Calendrier de récupération",
    streak: "Série",
    prevMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    legendDone: "Terminé",
    legendScheduled: "Jour prévu",
    legendClinic: "RDV clinique",
    dayFormat: "EEEE d MMMM",
    clinicAppt: (time) => `RDV à CAT Centre · ${time}`,
    completedCount: (n) => (n === 1 ? "1 exercice terminé !" : `${n} exercices terminés !`),
    avgPain: (avg) => `Gêne moyenne enregistrée : ${avg} / 10`,
    emptyDay: "Aucun enregistrement à cette date. Complétez vos exercices depuis l'onglet «Aujourd'hui».",
  },
};

export function PatientCalendarView({ logs, appointments, scheduledDays, locale }: Props) {
  const c = COPY[locale] ?? COPY.ca;
  const [month, setMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => format(new Date(), "yyyy-MM-dd"));

  const [weekly, setWeekly] = useState(false);
  const names = {
    es: ["Semana", "Mes", "Anterior", "Siguiente"],
    ca: ["Setmana", "Mes", "Anterior", "Següent"],
    en: ["Week", "Month", "Previous", "Next"],
    fr: ["Semaine", "Mois", "Précédent", "Suivant"],
  }[locale];
  function move(direction: number) {
    const target = weekly
      ? addWeeks(month, direction)
      : direction > 0
        ? addMonths(month, 1)
        : subMonths(month, 1);
    setMonth(target);
    setSelectedDay(format(target, "yyyy-MM-dd"));
  }
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const gridStart = startOfWeek(weekly ? month : monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(weekly ? month : monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const completedMap = useMemo(() => {
    const m = new Map<string, { count: number; scores: number; avgPain: number | null }>();
    for (const l of logs) {
      const curr = m.get(l.completed_date) ?? { count: 0, scores: 0, avgPain: null };
      curr.count += 1;
      if (l.pain_score !== null) {
        curr.avgPain = ((curr.avgPain ?? 0) * curr.scores + l.pain_score) / (curr.scores + 1);
        curr.scores++;
      }
      m.set(l.completed_date, curr);
    }
    return m;
  }, [logs]);

  const apptMap = useMemo(() => {
    const m = new Map<string, PatientUpcomingAppointment[]>();
    for (const a of appointments) {
      const list = m.get(a.appointment_date) ?? [];
      list.push(a);
      m.set(a.appointment_date, list);
    }
    return m;
  }, [appointments]);

  const streak = useMemo(() => {
    let s = 0;
    const d = new Date();
    for (let i = 0; i < 30; i++) {
      const key = format(d, "yyyy-MM-dd");
      if (completedMap.has(key)) {
        s += 1;
      } else if (i > 0) {
        break;
      }
      d.setDate(d.getDate() - 1);
    }
    return s;
  }, [completedMap]);

  const selCompleted = completedMap.get(selectedDay);
  const selAppts = apptMap.get(selectedDay) ?? [];

  return (
    <div className="space-y-5">
      {/* Gradient Summary Header */}
      <div className="cat-bento-hero rounded-3xl p-6 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
            {c.kicker}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold capitalize">
            {format(month, "MMMM yyyy", { locale: DATE_LOC[locale] ?? ca })}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 px-4 py-2 backdrop-blur-md text-center">
            <p className="inline-flex items-center gap-1 font-display text-xl font-extrabold tabular-nums">
              <Flame className="h-5 w-5 text-amber" aria-hidden="true" />
              {streak}
            </p>
            <p className="text-[10px] font-bold uppercase text-white/80">{c.streak}</p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label={weekly ? names[2] : c.prevMonth}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label={weekly ? names[3] : c.nextMonth}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 hover:bg-white/25 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Zero-Scroll 7-Column Calendar Card */}
      <div className="cat-telemed-card rounded-[26px] p-4 sm:p-6 space-y-3">
        <div className="cat-segment mx-auto">
          {[true, false].map((w, i) => (
            <button type="button" key={i} aria-pressed={weekly === w} onClick={() => setWeekly(w)}>
              {names[i]}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-7 text-center">
          {c.weekHdr.map((wd, i) => (
            <span key={`${wd}-${i}`} className="py-1 font-accent text-xs font-extrabold uppercase text-muted">
              {wd}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const outside = !isSameMonth(day, month);
            const today = isToday(day);
            const selected = key === selectedDay;
            const comp = completedMap.get(key);
            const hasAppt = apptMap.has(key);
            const isoDow = day.getDay() === 0 ? 7 : day.getDay();
            const isScheduled = scheduledDays.includes(isoDow);

            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                aria-label={format(day, "PPPP", { locale: DATE_LOC[locale] })}
                onClick={() => {
                  setSelectedDay(key);
                  setMonth(day);
                }}
                className={cn(
                  "relative flex min-h-[54px] sm:min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border p-1 transition-all cursor-pointer tabular-nums",
                  selected
                    ? "border-navy bg-navy text-surface shadow-md"
                    : comp
                      ? "border-ok/30 bg-ok-soft text-navy"
                      : hasAppt
                        ? "border-amber/40 bg-warn-soft text-navy"
                        : outside
                          ? "border-transparent bg-transparent text-muted/45"
                          : "border-border-subtle/70 bg-surface text-navy hover:bg-brand-sky/50",
                  today && !selected && "ring-2 ring-brand",
                )}
              >
                <span className="font-display text-sm font-extrabold">{format(day, "d")}</span>
                <div className="flex items-center gap-1">
                  {comp && (
                    <span
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-full",
                        selected ? "bg-brand text-white" : "bg-ok text-white",
                      )}
                    >
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  )}
                  {!comp && isScheduled && !outside && (
                    <span
                      className={cn("h-1.5 w-1.5 rounded-full", selected ? "bg-brand-bright" : "bg-brand")}
                    />
                  )}
                  {hasAppt && <span className="h-2 w-2 rounded-full bg-amber" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-border-subtle text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ok" />
            {c.legendDone}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand" />
            {c.legendScheduled}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber" />
            {c.legendClinic}
          </span>
        </div>
      </div>

      {/* Selected Day Summary Widget */}
      <div className="cat-card p-5 space-y-3">
        <p className="font-accent text-xs font-bold uppercase tracking-wider text-muted capitalize">
          {format(new Date(`${selectedDay}T12:00:00`), c.dayFormat, {
            locale: DATE_LOC[locale] ?? ca,
          })}
        </p>

        {selAppts.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-amber/35 bg-terracotta-soft p-4"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber text-white">
                <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-extrabold text-navy">
                  {c.clinicAppt(a.appointment_time)}
                </p>
                <p className="text-xs text-navy/80">{a.therapy_title}</p>
              </div>
            </div>
          </div>
        ))}

        {selCompleted ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-ok-soft p-4">
            <div>
              <p className="font-display text-sm font-extrabold text-ok">
                {c.completedCount(selCompleted.count)}
              </p>
              {selCompleted.avgPain !== null && (
                <p className="text-xs text-navy/80 tabular-nums">
                  {c.avgPain(selCompleted.avgPain.toFixed(1))}
                </p>
              )}
            </div>
            <Check className="h-7 w-7 text-ok shrink-0" aria-hidden="true" />
          </div>
        ) : selAppts.length === 0 ? (
          <p className="text-sm text-muted">{c.emptyDay}</p>
        ) : null}
      </div>
    </div>
  );
}
