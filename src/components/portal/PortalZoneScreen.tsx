import { useRef, useState } from "react";
import { ArrowLeft, FileText, Download, X, PlayCircle, Sparkles, Clock } from "lucide-react";
import { localizeField } from "@/lib/auth-identifier";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import { portalRepository } from "@/repositories/portal.repository";
import type { BodyZone, ExerciseItem } from "@/lib/types";
import type { Locale } from "@/data/therapies";
import type { PortalCopy } from "./portal-copy";

interface Props {
  zone: BodyZone;
  exercises: ExerciseItem[];
  locale: Locale;
  copy: PortalCopy;
  onBack: () => void;
}

export function PortalZoneScreen({ zone, exercises, locale, copy, onBack }: Props) {
  const [selectedLevel, setSelectedLevel] = useState<number>(0); // 0 = all levels 1..5
  const [pdfModal, setPdfModal] = useState<{ title: string; url: string } | null>(null);
  const [pdfLoadingId, setPdfLoadingId] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const levelCounts = [1, 2, 3, 4, 5].map(
    (lvl) => exercises.filter((e) => e.level === lvl).length
  );

  const visibleExercises =
    selectedLevel === 0
      ? exercises
      : exercises.filter((e) => e.level === selectedLevel);

  async function openPdf(exercise: ExerciseItem, mode: "preview" | "download") {
    if (!exercise.pdf_storage_path) return;
    setPdfLoadingId(exercise.id);
    setPdfError(null);
    try {
      const signedUrl = await portalRepository.createPdfSignedUrl(exercise.pdf_storage_path, 900);
      if (mode === "download") {
        window.open(signedUrl, "_blank", "noopener,noreferrer");
      } else {
        setPdfModal({
          title: exercise.pdf_filename || localizeField(exercise, "title", locale),
          url: signedUrl,
        });
        dialogRef.current?.showModal();
      }
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : "Error obrint el PDF.");
    } finally {
      setPdfLoadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-navy cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {copy.allZones}
      </button>

      {/* Dedicated Zone Banner */}
      <div className="rounded-3xl bg-navy p-6 sm:p-8 text-white">
        <span className="inline-flex rounded-full bg-brand-bright/25 px-3 py-1 text-xs font-bold text-[#89d6f8]">
          {copy.exercisesCount(exercises.length)}
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {localizeField(zone, "title", locale)}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
          {localizeField(zone, "description", locale)}
        </p>
      </div>

      {/* 5-Level Accessible Tablist (Modern Web Guidance) */}
      <div className="cat-tablist" role="tablist" aria-label={copy.levelsLabel}>
        <button
          type="button"
          role="tab"
          aria-selected={selectedLevel === 0}
          onClick={() => setSelectedLevel(0)}
          className="cat-tab-btn"
        >
          {copy.allLevels}
          <span className="rounded-full bg-stone px-2 py-0.5 text-[11px] font-bold text-navy tabular-nums">
            {exercises.length}
          </span>
        </button>
        {[1, 2, 3, 4, 5].map((lvl, idx) => (
          <button
            key={lvl}
            type="button"
            role="tab"
            aria-selected={selectedLevel === lvl}
            onClick={() => setSelectedLevel(lvl)}
            className="cat-tab-btn"
          >
            {copy.levelPrefix} {lvl}
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                levelCounts[idx] > 0
                  ? "bg-brand-sky text-brand"
                  : "bg-stone text-muted"
              }`}
            >
              {levelCounts[idx]}
            </span>
          </button>
        ))}
      </div>

      {pdfError && (
        <p className="rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
          {pdfError}
        </p>
      )}

      {visibleExercises.length === 0 ? (
        <div className="cat-card p-10 text-center text-sm text-muted">
          {copy.noExercisesInLevel}
        </div>
      ) : (
        <div className="space-y-6">
          {visibleExercises.map((ex) => {
            const video = parseVideoEmbedUrl(ex.video_url);
            return (
              <article
                key={ex.id}
                className="overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-xs"
              >
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="inline-flex items-center rounded-full bg-navy px-3 py-1 text-xs font-bold text-white tabular-nums">
                          {copy.levelPrefix} {ex.level}
                        </span>
                        {ex.dosage && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-sky px-3 py-1 text-xs font-bold text-brand">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {ex.dosage}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl font-bold text-navy">
                        {localizeField(ex, "title", locale)}
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        {localizeField(ex, "summary", locale)}
                      </p>
                    </div>
                  </div>

                  {ex.patient_note && (
                    <div className="rounded-2xl border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-sm text-navy flex items-start gap-2.5">
                      <Sparkles className="h-4 w-4 text-terracotta-dark shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-terracotta-dark">
                          {copy.therapistNote}
                        </p>
                        <p className="mt-0.5">{ex.patient_note}</p>
                      </div>
                    </div>
                  )}

                  <div className={`grid gap-6 ${video.embedUrl ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
                    {video.embedUrl && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand">
                          <PlayCircle className="h-4 w-4" aria-hidden="true" />
                          Vídeo explicatiu
                        </div>
                        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border-subtle bg-navy">
                          <iframe
                            src={video.embedUrl}
                            title={localizeField(ex, "title", locale)}
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="h-full w-full border-0"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wide text-muted mb-2">
                          {copy.instructionsLabel}
                        </h3>
                        <div className="rounded-2xl bg-stone/70 p-4 text-sm leading-relaxed text-ink whitespace-pre-line">
                          {localizeField(ex, "instructions", locale)}
                        </div>
                      </div>

                      {ex.pdf_storage_path && (
                        <div className="flex flex-wrap gap-2.5 pt-2">
                          <button
                            type="button"
                            disabled={pdfLoadingId === ex.id}
                            onClick={() => openPdf(ex, "preview")}
                            className="cat-btn-primary text-xs sm:text-sm"
                          >
                            <FileText className="h-4 w-4" aria-hidden="true" />
                            {pdfLoadingId === ex.id ? "..." : copy.viewPdf}
                          </button>
                          <button
                            type="button"
                            disabled={pdfLoadingId === ex.id}
                            onClick={() => openPdf(ex, "download")}
                            className="cat-btn-tertiary text-xs sm:text-sm"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            {copy.downloadPdf}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Native <dialog> PDF Preview */}
      <dialog ref={dialogRef} aria-labelledby="pdf-preview-title" onClose={() => setPdfModal(null)}>
        <div className="flex h-[88dvh] w-[min(94vw,920px)] flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-3.5">
            <h1 id="pdf-preview-title" className="truncate font-display text-base font-bold text-navy">
              {pdfModal?.title ?? "PDF"}
            </h1>
            <div className="flex items-center gap-2 shrink-0">
              {pdfModal && (
                <a
                  href={pdfModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cat-btn-tertiary py-1.5 px-3 text-xs"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.downloadPdf}
                </a>
              )}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer"
                aria-label={copy.closePdf}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          {pdfModal && (
            <iframe
              src={pdfModal.url}
              title={pdfModal.title}
              className="w-full flex-1 border-0 bg-stone"
            />
          )}
        </div>
      </dialog>
    </div>
  );
}
