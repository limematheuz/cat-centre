import { useEffect, useState } from "react";
import {
  Check,
  Play,
  Pause,
  ExternalLink,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { localizeField } from "@/lib/auth-identifier";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import { ZONE_IMAGES } from "./zone-images";
import { ExercisePdf } from "./ExercisePdf";
import { BUSINESS } from "@/data/business";
import { Dialog, DialogContent, DialogHeader, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { ExerciseItem } from "@/lib/types";
import type { Locale } from "@/data/therapies";

interface GuidedExercisePlayerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercises: ExerciseItem[];
  startIndex: number;
  completedIds: Set<string>;
  locale: Locale;
  onComplete: (exerciseId: string, painScore: number) => Promise<void>;
}

const LABELS: Record<
  Locale,
  {
    of: string;
    setsReps: string;
    instructions: string;
    note: string;
    painTitle: string;
    painHint: string;
    doneToday: string;
    alertPhysio: string;
    viewPdf: string;
    nextUnlockedToast: string;
    allDoneToast: string;
  }
> = {
  ca: {
    of: "de",
    setsReps: "Pauta personalitzada",
    instructions: "Com fer-lo pas a pas",
    note: "Nota del teu fisioterapeuta",
    painTitle: "Com notes la molèstia? (0 = cap dolor, 10 = fort)",
    painHint: "El teu fisio ho veurà abans de la propera sessió.",
    doneToday: "Fet avui",
    alertPhysio: "Em fa mal? Avisar al fisio",
    viewPdf: "Veure PDF explicatiu",
    nextUnlockedToast: "Exercici completat! Següent desbloquejat.",
    allDoneToast: "Rutina completada avui! Excel·lent feina.",
  },
  es: {
    of: "de",
    setsReps: "Pauta personalizada",
    instructions: "Cómo hacerlo paso a paso",
    note: "Nota de tu fisioterapeuta",
    painTitle: "¿Cómo notas la molestia? (0 = sin dolor, 10 = fuerte)",
    painHint: "Tu fisio lo verá antes de la próxima sesión.",
    doneToday: "Hecho hoy",
    alertPhysio: "¿Me duele? Avisar al fisio",
    viewPdf: "Ver PDF explicativo",
    nextUnlockedToast: "¡Ejercicio completado! Siguiente desbloqueado.",
    allDoneToast: "¡Rutina completada hoy! Excelente trabajo.",
  },
  en: {
    of: "of",
    setsReps: "Personalized target",
    instructions: "Step-by-step instructions",
    note: "Your physiotherapist note",
    painTitle: "Pain check-in (0 = none, 10 = strong)",
    painHint: "Your physio reads this before your next visit.",
    doneToday: "Done today",
    alertPhysio: "Too painful? Message physio",
    viewPdf: "View PDF guide",
    nextUnlockedToast: "Exercise completed! Next exercise unlocked.",
    allDoneToast: "Routine completed today! Great work.",
  },
  fr: {
    of: "sur",
    setsReps: "Objectif personnalisé",
    instructions: "Instructions étape par étape",
    note: "Note de votre kiné",
    painTitle: "Niveau de gêne (0 = aucune, 10 = forte)",
    painHint: "Votre kiné le verra avant la prochaine séance.",
    doneToday: "Fait aujourd'hui",
    alertPhysio: "Douleur ? Prévenir le kiné",
    viewPdf: "Voir le guide PDF",
    nextUnlockedToast: "Exercice terminé ! Suivant débloqué.",
    allDoneToast: "Routine terminée aujourd'hui ! Bravo.",
  },
};

const controls = {
  es: {
    exercise: "Ejercicio",
    start: "Iniciar",
    pause: "Pausar",
    resume: "Reanudar",
    previous: "Anterior",
    next: "Siguiente",
    finish: "Completar",
    advance: "Completar y seguir",
    close: "Cerrar",
    saveError: "No se pudo guardar. Inténtalo de nuevo.",
  },
  ca: {
    exercise: "Exercici",
    start: "Inicia",
    pause: "Pausa",
    resume: "Reprèn",
    previous: "Anterior",
    next: "Següent",
    finish: "Completa",
    advance: "Completa i continua",
    close: "Tanca",
    saveError: "No s’ha pogut desar. Torna-ho a provar.",
  },
  en: {
    exercise: "Exercise",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    previous: "Previous",
    next: "Next",
    finish: "Complete",
    advance: "Complete and continue",
    close: "Close",
    saveError: "Could not save. Try again.",
  },
  fr: {
    exercise: "Exercice",
    start: "Démarrer",
    pause: "Pause",
    resume: "Reprendre",
    previous: "Précédent",
    next: "Suivant",
    finish: "Terminer",
    advance: "Terminer et continuer",
    close: "Fermer",
    saveError: "Enregistrement impossible. Réessayez.",
  },
};

function ExerciseTimer({ locale }: { locale: Locale }) {
  const c = controls[locale];
  const [started, setStarted] = useState<number | null>(null);
  const [accumulated, setAccumulated] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (started === null) return;
    const interval = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(interval);
  }, [started]);
  const running = started !== null;
  const seconds = Math.floor((accumulated + (running ? now - started : 0)) / 1000);
  const label = running ? c.pause : accumulated ? c.resume : c.start;
  const Icon = running ? Pause : Play;
  return (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#e6f7f5] px-3 py-2 font-accent text-xs font-bold text-navy"
      onClick={() => {
        const time = performance.now();
        if (running) {
          setAccumulated(accumulated + time - started);
          setStarted(null);
        } else {
          setNow(time);
          setStarted(time);
        }
      }}
    >
      <Icon className="size-3 fill-current" aria-hidden="true" />
      <span className="tabular-nums" role="timer">
        {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
      </span>
      <span className="hidden min-[380px]:inline">{label}</span>
      <span className="sr-only min-[380px]:hidden">{label}</span>
    </button>
  );
}

export function GuidedExercisePlayer({
  open,
  onOpenChange,
  exercises,
  startIndex,
  completedIds,
  locale,
  onComplete,
}: GuidedExercisePlayerProps) {
  const { notify } = useToast();
  const [index, setIndex] = useState(startIndex);
  const [pain, setPain] = useState(2);
  const [saving, setSaving] = useState(false);
  const c = controls[locale];
  const last = index === exercises.length - 1;

  useEffect(() => {
    if (open) {
      setIndex(Math.min(Math.max(0, startIndex), Math.max(0, exercises.length - 1)));
      setPain(2);
    }
  }, [open, startIndex, exercises.length]);

  const l = LABELS[locale] ?? LABELS.ca;
  const ex = exercises[index];
  if (!ex) return null;

  const video = parseVideoEmbedUrl(ex.video_url);
  const videoId = video.embedUrl && new URL(video.embedUrl).pathname.split("/").pop();
  const watchUrl =
    video.provider === "youtube"
      ? `https://www.youtube.com/watch?v=${videoId}`
      : `https://vimeo.com/${videoId}`;
  // The owner of this demo video has disabled embedded playback.
  const externalOnly = video.provider === "youtube" && videoId === "4BOTvaRaDjI";
  const title = localizeField(ex, "title", locale);
  const rawInstructions = localizeField(ex, "instructions", locale);
  const steps = rawInstructions
    .split(/\n+/)
    .map((s) => s.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean);
  const isDone = completedIds.has(ex.id);

  const waPainUrl = `${BUSINESS.whatsappUrl}?text=${encodeURIComponent(
    `Hola CAT Centre, estoy haciendo el ejercicio "${title}" y noto una molestia de ${pain}/10. ¿Debo ajustarlo o parar?`,
  )}`;

  function navigate(next: number) {
    setPain(2);
    setIndex(next);
  }

  async function handleFinish() {
    if (isDone) {
      if (last) onOpenChange(false);
      else navigate(index + 1);
      return;
    }
    setSaving(true);

    try {
      await onComplete(ex.id, pain);
      if (index < exercises.length - 1) {
        notify({
          title: l.nextUnlockedToast,
          description: localizeField(exercises[index + 1], "title", locale),
          tone: "success",
        });
        navigate(index + 1);
      } else {
        notify({
          title: l.allDoneToast,
          tone: "success",
        });
        onOpenChange(false);
      }
    } catch {
      notify({ title: c.saveError, tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!saving) onOpenChange(value);
      }}
    >
      <DialogContent className="cat-player flex h-[min(94dvh,940px)] w-[min(96vw,680px)] max-w-none flex-col gap-0 overflow-hidden rounded-[26px] border-0 bg-white p-0 [&>button]:top-4 [&>button]:right-4 [&>button]:bg-[#f4f8fa] [&>button]:text-navy">
        <DialogHeader className="shrink-0 gap-3 bg-white px-5 pb-4 pt-4 sm:px-7">
          <div className="flex items-center justify-between gap-1 pr-9">
            <DialogDescription className="font-accent text-xs font-bold text-navy">
              {c.exercise} {index + 1} {l.of} {exercises.length}
            </DialogDescription>
            <ExerciseTimer key={ex.id} locale={locale} />
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {exercises.map((item, i) => (
              <span
                key={item.id}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  i === index ? "bg-navy" : completedIds.has(item.id) ? "bg-brand" : "bg-[#e6edf3]",
                )}
              />
            ))}
          </div>
          <DialogTitle className="font-display text-xl leading-tight tracking-tight text-navy sm:text-2xl">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div
          key={ex.id}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#f4f8fa] px-4 py-4 sm:px-6"
        >
          <div className="overflow-hidden rounded-[22px] bg-navy text-white">
            {externalOnly ? (
              <a
                href={watchUrl}
                target="_blank"
                rel="noreferrer"
                className="group relative isolate flex aspect-[2.4] items-center justify-center overflow-hidden"
              >
                <img
                  src={ZONE_IMAGES[ex.zone_id] || "/images/therapy-fisioterapia.webp"}
                  alt=""
                  className="absolute inset-0 -z-10 size-full object-cover opacity-65 transition-transform group-hover:scale-105"
                />
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-navy shadow-sm">
                  <Play className="size-4 fill-current" />
                  {
                    {
                      ca: "Veure a YouTube",
                      es: "Ver en YouTube",
                      fr: "Voir sur YouTube",
                      en: "Watch on YouTube",
                    }[locale]
                  }
                  <ExternalLink size={14} />
                </span>
              </a>
            ) : (
              video.embedUrl && (
                <iframe
                  src={video.embedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="aspect-video w-full border-0"
                />
              )
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
              <div>
                <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#bce2da]">
                  {l.setsReps}
                </p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {ex.custom_sets ?? 3}{" "}
                  {locale === "fr"
                    ? "séries"
                    : locale === "ca"
                      ? "sèries"
                      : locale === "en"
                        ? "sets"
                        : "series"}{" "}
                  × {ex.custom_reps || ex.dosage || "10 reps"}
                </p>
              </div>
              {video.embedUrl && !externalOnly && (
                <a
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
                  target="_blank"
                  rel="noreferrer"
                  href={watchUrl}
                >
                  {video.provider === "youtube" ? "YouTube" : "Vimeo"} <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>

          {/* Therapist Note */}
          {ex.patient_note && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber/35 bg-terracotta-soft px-4 py-3.5 text-sm text-navy">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-dark" aria-hidden="true" />
              <div>
                <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-terracotta-dark">
                  {l.note}
                </p>
                <p className="mt-0.5 font-semibold">{ex.patient_note}</p>
              </div>
            </div>
          )}

          {/* Numbered Coaching Cues (01, 02, 03 — Kinroot style, large readable text) */}
          <div className="rounded-[22px] bg-white p-5 space-y-3">
            <p className="font-display text-base font-extrabold text-navy">{l.instructions}</p>
            <ol className="divide-y divide-[#e6edf3]">
              {(steps.length > 0 ? steps : [rawInstructions]).map((step, i) => (
                <li key={i} className="flex items-start gap-3.5 py-3 first:pt-1 last:pb-1">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-sky font-accent text-xs font-extrabold text-navy tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-base leading-relaxed text-ink font-medium">{step}</p>
                </li>
              ))}
            </ol>
            {ex.pdf_storage_path && (
              <ExercisePdf path={ex.pdf_storage_path} title={l.viewPdf} locale={locale} />
            )}
          </div>

          {isDone ? (
            <p className="flex items-center gap-2 rounded-2xl bg-brand-sky p-4 font-bold text-navy">
              <Check size={18} />
              {l.doneToday}
            </p>
          ) : (
            /* Tactile 0–10 Pain / Comfort Scale (Motus/Kinroot style) */
            <div className="rounded-[22px] bg-white p-5 space-y-3">
              <div>
                <p className="font-display text-sm font-extrabold text-navy">{l.painTitle}</p>
                <p className="text-xs text-muted">{l.painHint}</p>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                {Array.from({ length: 11 }, (_, n) => {
                  const selected = pain === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPain(n)}
                      aria-pressed={selected}
                      className={cn(
                        "flex h-11 items-center justify-center rounded-full font-accent text-sm font-bold text-navy cursor-pointer tabular-nums",
                        selected
                          ? "bg-brand-sky shadow-[inset_0_0_0_2px_#008b7b]"
                          : "bg-[#f4f8fa] hover:bg-brand-sky",
                      )}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-[#e6edf3] bg-white px-4 pb-2 pt-3 sm:px-6">
          <div className="flex items-center gap-3">
            {index > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={() => navigate(index - 1)}
                aria-label={c.previous}
                className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#e6edf3] text-navy hover:bg-brand-sky"
              >
                <ChevronLeft size={21} />
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-navy px-3 py-2 font-display text-sm font-bold text-white hover:bg-[#1b4965] disabled:opacity-70"
            >
              {saving ? <LoaderCircle className="size-5 animate-spin" /> : !isDone && <Check size={18} />}
              {isDone ? (last ? c.close : c.next) : last ? c.finish : c.advance}
              {!last && <ChevronRight className="size-4 text-[#bce2da]" />}
            </button>
          </div>
          <a
            href={waPainUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold text-navy hover:bg-brand-sky"
          >
            <MessageCircle className="size-4 text-brand-hover" aria-hidden="true" />
            {l.alertPhysio}
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
