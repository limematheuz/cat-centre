import { useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { ca, enGB, es, fr } from "date-fns/locale";
import { Check, Play, Type } from "lucide-react";
import { localizeField } from "@/lib/auth-identifier";
import type { ExerciseItem, PatientExerciseLog } from "@/lib/types";
import type { Locale } from "@/data/therapies";
import { ZONE_IMAGES } from "./zone-images";

export const motto = {
  es: "La vida es movimiento",
  ca: "La vida és moviment",
  en: "Life is movement",
  fr: "La vie est mouvement",
};
export function ReadingSize({ locale }: { locale: Locale }) {
  const [large, setLarge] = useState(
    () => typeof document !== "undefined" && document.documentElement.dataset.reading === "large",
  );
  const [title, normal, big] = {
    es: ["Tamaño del texto", "Normal", "Grande"],
    ca: ["Mida del text", "Normal", "Gran"],
    fr: ["Taille du texte", "Normale", "Grande"],
    en: ["Text size", "Normal", "Large"],
  }[locale];
  return (
    <section className="cat-card flex flex-wrap items-center justify-between gap-3 p-5">
      <h3 className="flex items-center gap-2 font-display font-bold text-navy">
        <Type size={20} />
        {title}
      </h3>
      <div className="cat-segment">
        {[normal, big].map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={large === !!i}
            onClick={() => {
              const size = i ? "large" : "normal";
              document.documentElement.dataset.reading = size;
              setLarge(!!i);
              try {
                localStorage.setItem("cat-reading", size);
              } catch {
                /* Session only */
              }
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}

export function RoutineDays({
  locale,
  exercises,
  logs,
  open,
}: {
  locale: Locale;
  exercises: ExerciseItem[];
  logs: PatientExerciseLog[];
  open: (list: ExerciseItem[], index: number) => void;
}) {
  const today = new Date();
  const [day, setDay] = useState((today.getDay() + 6) % 7);
  const dateLocale = { ca, es, fr, en: enGB }[locale];
  const week = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(today, { weekStartsOn: 1 }), i));
  const key = format(week[day], "yyyy-MM-dd");
  const list = exercises.filter((ex) => ex.scheduled_days?.includes(day + 1));
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-7 gap-1">
        {week.map((date, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === day}
            onClick={() => setDay(i)}
            className="cursor-pointer rounded-2xl bg-white/80 py-3 text-navy aria-pressed:bg-navy aria-pressed:text-white"
          >
            <span className="block text-xs font-bold uppercase">
              {format(date, "EEEEEE", { locale: dateLocale })}
            </span>
            <strong className="text-lg">{date.getDate()}</strong>
          </button>
        ))}
      </div>
      <h3 className="font-display text-lg font-bold capitalize text-navy">
        {format(week[day], "EEEE, d MMMM", { locale: dateLocale })}
      </h3>
      {!list.length && (
        <p className="cat-card p-5">
          {
            {
              es: "Sin ejercicios programados",
              ca: "Sense exercicis programats",
              en: "No exercises scheduled",
              fr: "Aucun exercice prévu",
            }[locale]
          }
        </p>
      )}
      {list.map((ex) => {
        const done = logs.some((l) => l.completed_date === key && l.exercise_id === ex.id);
        const isToday = key === format(today, "yyyy-MM-dd");
        return (
          <button
            type="button"
            key={ex.id}
            disabled={!isToday}
            onClick={() => open(exercises, exercises.indexOf(ex))}
            className="cat-card flex w-full items-center gap-3 p-3 text-left enabled:cursor-pointer"
          >
            <img
              className="size-14 rounded-2xl object-cover"
              src={ZONE_IMAGES[ex.zone_id] || "/images/therapy-fisioterapia.webp"}
              alt=""
            />
            <span className="flex-1">
              <strong className="block text-navy">{localizeField(ex, "title", locale)}</strong>
              <span className="text-sm text-muted">
                {ex.custom_sets} × {ex.custom_reps || ex.dosage}
              </span>
            </span>
            {done ? <Check className="text-brand-hover" /> : isToday && <Play className="text-navy" />}
          </button>
        );
      })}
    </section>
  );
}
