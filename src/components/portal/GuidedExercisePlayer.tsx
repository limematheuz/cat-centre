import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Lock,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { localizeField } from "@/lib/auth-identifier";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import { portalRepository } from "@/repositories/portal.repository";
import { BUSINESS } from "@/data/business";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    doneBtn: string;
    doneToday: string;
    savedNext: string;
    alertPhysio: string;
    viewPdf: string;
    downloadPdf: string;
    lockedNextWarning: string;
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
    doneBtn: "Exercici completat!",
    doneToday: "Fet avui",
    savedNext: "Completat! Passant al següent...",
    alertPhysio: "Em fa mal? Avisar al fisio",
    viewPdf: "Veure PDF explicatiu",
    downloadPdf: "Descarregar PDF",
    lockedNextWarning: "Has de completar aquest entrenament abans de passar al següent.",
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
    doneBtn: "¡Ejercicio completado!",
    doneToday: "Hecho hoy",
    savedNext: "¡Completado! Pasando al siguiente...",
    alertPhysio: "¿Me duele? Avisar al fisio",
    viewPdf: "Ver PDF explicativo",
    downloadPdf: "Descargar PDF",
    lockedNextWarning: "Debes completar este entrenamiento antes de pasar al siguiente.",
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
    doneBtn: "Mark exercise done!",
    doneToday: "Done today",
    savedNext: "Saved! Moving to next...",
    alertPhysio: "Too painful? Message physio",
    viewPdf: "View PDF guide",
    downloadPdf: "Download PDF",
    lockedNextWarning: "You must complete this exercise before moving to the next one.",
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
    doneBtn: "Exercice terminé !",
    doneToday: "Fait aujourd'hui",
    savedNext: "Enregistré ! Exercice suivant...",
    alertPhysio: "Douleur ? Prévenir le kiné",
    viewPdf: "Voir le guide PDF",
    downloadPdf: "Télécharger PDF",
    lockedNextWarning: "Vous devez terminer cet exercice avant de passer au suivant.",
    nextUnlockedToast: "Exercice terminé ! Suivant débloqué.",
    allDoneToast: "Routine terminée aujourd'hui ! Bravo.",
  },
};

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
  const [skipWarning, setSkipWarning] = useState<string | null>(null);
  const [pdfPreview, setPdfPreview] = useState<{ title: string; url: string } | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setIndex(Math.min(Math.max(0, startIndex), Math.max(0, exercises.length - 1)));
      setPain(2);
      setSkipWarning(null);
    }
  }, [open, startIndex, exercises.length]);

  const l = LABELS[locale] ?? LABELS.ca;
  const ex = exercises[index];
  if (!ex) return null;

  const video = parseVideoEmbedUrl(ex.video_url);
  const title = localizeField(ex, "title", locale);
  const rawInstructions = localizeField(ex, "instructions", locale);
  const steps = rawInstructions
    .split(/\n+/)
    .map((s) => s.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean);
  const isDone = completedIds.has(ex.id);
  const progressPct = Math.round(((index + 1) / exercises.length) * 100);

  const waPainUrl = `${BUSINESS.whatsappUrl}?text=${encodeURIComponent(
    `Hola CAT Centre, estoy haciendo el ejercicio "${title}" y noto una molestia de ${pain}/10. ¿Debo ajustarlo o parar?`
  )}`;

  async function handleOpenPdf() {
    if (!ex.pdf_storage_path) return;
    setPdfLoading(true);
    try {
      const signed = await portalRepository.createPdfSignedUrl(ex.pdf_storage_path, 900);
      setPdfPreview({ title: ex.pdf_filename || title, url: signed });
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleFinish() {
    setSaving(true);
    setSkipWarning(null);
    try {
      await onComplete(ex.id, pain);
      if (index < exercises.length - 1) {
        notify({
          title: l.nextUnlockedToast,
          description: localizeField(exercises[index + 1], "title", locale),
          tone: "success",
        });
        setIndex((i) => i + 1);
      } else {
        notify({
          title: l.allDoneToast,
          tone: "success",
        });
        onOpenChange(false);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleNextClick() {
    if (index >= exercises.length - 1) return;
    if (!isDone) {
      setSkipWarning(l.lockedNextWarning);
      notify({
        title: l.lockedNextWarning,
        description: title,
        tone: "warning",
      });
      return;
    }
    setSkipWarning(null);
    setIndex((i) => Math.min(exercises.length - 1, i + 1));
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[94dvh] w-[min(96vw,780px)] max-w-none flex-col gap-0 overflow-hidden p-0 rounded-[28px]">
          {/* Header with Progress Bar */}
          <DialogHeader className="border-b border-border-subtle bg-surface px-5 py-4">
            <div className="flex items-center justify-between pr-8">
              <span className="inline-flex rounded-full bg-brand-sky px-3 py-1 font-accent text-xs font-extrabold text-navy tabular-nums">
                {index + 1} {l.of} {exercises.length}
              </span>
              <span className="inline-flex items-center gap-1 font-accent text-xs font-bold text-muted tabular-nums">
                <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                ~{ex.estimated_minutes ?? 4} min
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-alt">
              <div
                className="h-full rounded-full bg-gradient-to-r from-navy to-brand transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <DialogTitle className="mt-2 text-xl sm:text-2xl leading-tight">
              {title}
            </DialogTitle>
          </DialogHeader>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-canvas">
            {/* Video Player */}
            {video.embedUrl && (
              <div className="aspect-video w-full overflow-hidden rounded-3xl border border-border-subtle bg-navy shadow-md">
                <iframe
                  src={video.embedUrl}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            )}

            {/* Big Senior-Friendly Sets & Reps Card */}
            <div className="cat-bento-hero rounded-3xl p-5 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0]">
                  {l.setsReps}
                </p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {ex.custom_sets ?? 3} series × {ex.custom_reps || ex.dosage || "10 reps"}
                </p>
              </div>
              {isDone && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur-md">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {l.doneToday}
                </span>
              )}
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
            <div className="rounded-3xl border border-border-subtle bg-surface p-5 space-y-3">
              <p className="font-accent text-xs font-extrabold uppercase tracking-wider text-muted">
                {l.instructions}
              </p>
              <ol className="divide-y divide-border-subtle">
                {(steps.length > 0 ? steps : [rawInstructions]).map((step, i) => (
                  <li key={i} className="flex items-start gap-3.5 py-3 first:pt-1 last:pb-1">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-sky font-accent text-xs font-extrabold text-navy tabular-nums">
                      0{i + 1}
                    </span>
                    <p className="text-base leading-relaxed text-ink font-medium">{step}</p>
                  </li>
                ))}
              </ol>
              {ex.pdf_storage_path && (
                <button
                  type="button"
                  disabled={pdfLoading}
                  onClick={handleOpenPdf}
                  className="cat-btn-tertiary mt-2 w-full sm:w-auto h-11 text-sm"
                >
                  <FileText className="h-4 w-4 text-brand" aria-hidden="true" />
                  {pdfLoading ? "..." : l.viewPdf}
                </button>
              )}
            </div>

            {/* Tactile 0–10 Pain / Comfort Scale (Motus/Kinroot style) */}
            <div className="rounded-3xl border border-border-subtle bg-surface p-5 space-y-3">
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
                      className={cn(
                        "flex h-11 items-center justify-center rounded-xl font-accent text-sm font-extrabold transition-all cursor-pointer tabular-nums",
                        selected
                          ? n >= 7
                            ? "bg-alert text-surface shadow-sm ring-2 ring-alert/40"
                            : n >= 4
                            ? "bg-amber text-surface shadow-sm ring-2 ring-amber/40"
                            : "bg-ok text-surface shadow-sm ring-2 ring-ok/40"
                          : "border border-border-subtle bg-canvas text-navy hover:bg-brand-sky"
                      )}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Senior-Friendly Action Footer */}
          <div className="border-t border-border-subtle bg-surface px-4 py-3.5 sm:px-6 space-y-2.5">
            {skipWarning && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-2xl border border-amber/40 bg-warn-soft px-3.5 py-2.5 text-xs font-bold text-warn"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{skipWarning}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  setSkipWarning(null);
                  setIndex((i) => Math.max(0, i - 1));
                }}
                aria-label="Anterior"
                className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-canvas text-navy disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="cat-btn-primary h-13 flex-1 rounded-2xl text-base shadow-md"
              >
                <Check className="h-5 w-5" aria-hidden="true" />
                {saving ? l.savedNext : l.doneBtn}
              </button>

              <button
                type="button"
                disabled={index === exercises.length - 1}
                onClick={handleNextClick}
                aria-label="Siguiente"
                className={cn(
                  "flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border disabled:opacity-35 cursor-pointer transition-colors",
                  index < exercises.length - 1 && !isDone
                    ? "border-amber/45 bg-warn-soft/70 text-warn"
                    : "border-border-subtle bg-canvas text-navy"
                )}
              >
                {index < exercises.length - 1 && !isDone ? (
                  <Lock className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>

            <a
              href={waPainUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold text-alert hover:bg-alert-soft"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {l.alertPhysio}
            </a>
          </div>
        </DialogContent>
      </Dialog>

      {/* Non-clipping Shadcn PDF Preview Dialog */}
      <Dialog open={Boolean(pdfPreview)} onOpenChange={(o) => !o && setPdfPreview(null)}>
        <DialogContent className="flex h-[88dvh] w-[min(96vw,940px)] max-w-none flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="flex-row items-center justify-between border-b border-border-subtle px-5 py-3.5 pr-12">
            <DialogTitle className="truncate text-base">{pdfPreview?.title}</DialogTitle>
            {pdfPreview && (
              <a
                href={pdfPreview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="cat-btn-tertiary shrink-0 py-1.5 px-3 text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {l.downloadPdf}
              </a>
            )}
          </DialogHeader>
          {pdfPreview && (
            <iframe
              src={pdfPreview.url}
              title={pdfPreview.title}
              className="w-full flex-1 border-0 bg-canvas"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
