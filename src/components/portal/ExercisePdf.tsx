import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, FileText, LoaderCircle } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { portalRepository } from "@/repositories/portal.repository";
import type { Locale } from "@/data/therapies";

const labels = {
  es: ["Página anterior", "Página siguiente", "Abrir PDF", "No se pudo mostrar el PDF", "Reintentar"],
  ca: [
    "Pàgina anterior",
    "Pàgina següent",
    "Obre el PDF",
    "No s’ha pogut mostrar el PDF",
    "Torna-ho a provar",
  ],
  en: ["Previous page", "Next page", "Open PDF", "Unable to display PDF", "Retry"],
  fr: ["Page précédente", "Page suivante", "Ouvrir le PDF", "Impossible d’afficher le PDF", "Réessayer"],
};

export function ExercisePdf({ path, title, locale }: { path: string; title: string; locale: Locale }) {
  const [previous, next, open, error, retry] = labels[locale];
  const [expanded, setExpanded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [url, setUrl] = useState("");
  const [page, setPage] = useState(1);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  // Fetch only after a tap. Collapsing the guide keeps the same document in memory.
  useEffect(() => {
    if (!attempt) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    async function load() {
      const signed = await portalRepository.createPdfSignedUrl(path, 900);
      if (cancelled) return;
      setUrl(signed);
      const pdf = await import("pdfjs-dist");
      if (cancelled) return;
      pdf.GlobalWorkerOptions.workerSrc = workerUrl;
      const task = pdf.getDocument({ url: signed });
      destroy = () => {
        void task.destroy();
      };
      const loaded = await task.promise;
      if (!cancelled) setDoc(loaded);
    }
    load().catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [path, attempt]);

  useEffect(() => {
    const target = canvas.current;
    if (!doc || !target) return;
    let cancelled = false;
    let render: RenderTask | undefined;
    setReady(false);
    doc
      .getPage(page)
      .then(async (sheet) => {
        if (cancelled) return;
        const base = sheet.getViewport({ scale: 1 });
        const viewport = sheet.getViewport({ scale: Math.min(1500 / base.width, 2200 / base.height) });
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        render = sheet.render({ canvas: target, viewport });
        await render.promise;
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      render?.cancel();
    };
  }, [doc, page]);

  return (
    <section className="mt-4 rounded-2xl bg-[#f4f8fa] text-sm text-navy">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => {
          if (!attempt) setAttempt(1);
          setExpanded(!expanded);
        }}
        className="flex w-full cursor-pointer items-center gap-2 px-4 py-3.5 text-left font-bold"
      >
        <FileText size={18} className="text-brand-hover" />
        {title}
        <ChevronRight className={`ml-auto transition-transform ${expanded ? "rotate-90" : ""}`} size={16} />
      </button>
      <div hidden={!expanded} className="px-2 pb-2">
        {failed ? (
          <p role="alert" className="p-3">
            {error}{" "}
            <button
              type="button"
              className="underline"
              onClick={() => {
                setFailed(false);
                setDoc(undefined);
                setReady(false);
                setPage(1);
                setUrl("");
                setAttempt((n) => n + 1);
              }}
            >
              {retry}
            </button>
          </p>
        ) : (
          !ready && <LoaderCircle className="mx-auto my-4 animate-spin" aria-label="PDF" />
        )}
        <canvas
          ref={canvas}
          hidden={!ready || failed}
          aria-label={title}
          className="h-auto w-full rounded-lg"
        />
        <div className="flex items-center justify-between gap-2 px-2 pt-2 text-xs font-bold">
          {doc && doc.numPages > 1 && (
            <>
              <button
                type="button"
                disabled={page === 1}
                aria-label={previous}
                onClick={() => setPage(page - 1)}
                className="p-2 disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>
              {page} / {doc.numPages}
              <button
                type="button"
                disabled={page === doc.numPages}
                aria-label={next}
                onClick={() => setPage(page + 1)}
                className="p-2 disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
          {url && (
            <a className="ml-auto flex items-center gap-1 py-2" href={url} target="_blank" rel="noreferrer">
              {open}
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
