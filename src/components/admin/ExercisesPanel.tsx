import { useRef, useState } from "react";
import { Plus, Video, FileText, Trash2, Pencil, Upload, X } from "lucide-react";
import { adminExercisesRepository } from "@/repositories/admin-exercises.repository";
import { portalRepository } from "@/repositories/portal.repository";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import type { BodyZone, ExerciseItem } from "@/lib/types";

interface Props {
  zones: BodyZone[];
  exercises: ExerciseItem[];
  onRefresh: () => void;
}

export function ExercisesPanel({ zones, exercises, onRefresh }: Props) {
  const [zoneId, setZoneId] = useState<string>(zones[0]?.id ?? "cervicals");
  const [level, setLevel] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Exercise modal
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formZone, setFormZone] = useState(zoneId);
  const [formLevel, setFormLevel] = useState(1);
  const [titleCa, setTitleCa] = useState("");
  const [titleEs, setTitleEs] = useState("");
  const [summaryEs, setSummaryEs] = useState("");
  const [instructionsCa, setInstructionsCa] = useState("");
  const [instructionsEs, setInstructionsEs] = useState("");
  const [dosage, setDosage] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string | null>(null);

  // New zone modal
  const zoneDialogRef = useRef<HTMLDialogElement>(null);
  const [newZoneCa, setNewZoneCa] = useState("");
  const [newZoneEs, setNewZoneEs] = useState("");

  const activeZone = zones.find((z) => z.id === zoneId) ?? zones[0];
  const zoneExercises = exercises.filter((e) => e.zone_id === activeZone?.id);
  const levelExercises = zoneExercises.filter((e) => e.level === level);
  const liveVideo = parseVideoEmbedUrl(videoUrl);

  function openNewExercise() {
    setEditingId(null);
    setFormZone(activeZone?.id ?? "cervicals");
    setFormLevel(level);
    setTitleCa("");
    setTitleEs("");
    setSummaryEs("");
    setInstructionsCa("");
    setInstructionsEs("");
    setDosage("3 series × 10 repeticiones");
    setVideoUrl("");
    setPdfPath(null);
    setPdfFilename(null);
    setErrorMsg(null);
    dialogRef.current?.showModal();
  }

  function openEditExercise(ex: ExerciseItem) {
    setEditingId(ex.id);
    setFormZone(ex.zone_id);
    setFormLevel(ex.level);
    setTitleCa(ex.title_ca);
    setTitleEs(ex.title_es);
    setSummaryEs(ex.summary_es);
    setInstructionsCa(ex.instructions_ca);
    setInstructionsEs(ex.instructions_es);
    setDosage(ex.dosage);
    setVideoUrl(ex.video_url ?? "");
    setPdfPath(ex.pdf_storage_path);
    setPdfFilename(ex.pdf_filename);
    setErrorMsg(null);
    dialogRef.current?.showModal();
  }

  async function handlePdfUpload(file: File | undefined) {
    if (!file) return;
    setUploadingPdf(true);
    setErrorMsg(null);
    try {
      const uploaded = await adminExercisesRepository.uploadExercisePdf(file, formZone);
      setPdfPath(uploaded.path);
      setPdfFilename(uploaded.filename);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error subiendo PDF.");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleSaveExercise(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      await adminExercisesRepository.saveExercise({
        id: editingId ?? undefined,
        zone_id: formZone,
        level: formLevel,
        title_ca: titleCa || titleEs,
        title_es: titleEs || titleCa,
        summary_ca: summaryEs,
        summary_es: summaryEs,
        instructions_ca: instructionsCa || instructionsEs,
        instructions_es: instructionsEs || instructionsCa,
        dosage,
        video_url: videoUrl,
        pdf_storage_path: pdfPath,
        pdf_filename: pdfFilename,
        is_published: true,
      });
      dialogRef.current?.close();
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error guardando ejercicio.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ex: ExerciseItem) {
    if (!confirm(`¿Eliminar "${ex.title_es}"?`)) return;
    await adminExercisesRepository.deleteExercise(ex.id);
    onRefresh();
  }

  async function handlePreviewPdf(path: string) {
    const url = await portalRepository.createPdfSignedUrl(path, 300);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleCreateZone(e: React.FormEvent) {
    e.preventDefault();
    if (!newZoneCa.trim()) return;
    const z = await adminExercisesRepository.createZone({
      title_ca: newZoneCa,
      title_es: newZoneEs || newZoneCa,
      sort_order: zones.length + 1,
    });
    zoneDialogRef.current?.close();
    setNewZoneCa("");
    setNewZoneEs("");
    setZoneId(z.id);
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Biblioteca de ejercicios (7 zonas × 5 niveles)
          </h2>
          <p className="text-sm text-muted">
            Incrusta vídeos de YouTube Oculto / Vimeo y sube guías PDF privadas protegidas por Supabase Storage.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => zoneDialogRef.current?.showModal()} className="cat-btn-tertiary text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva zona
          </button>
          <button type="button" onClick={openNewExercise} className="cat-btn-primary text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo ejercicio
          </button>
        </div>
      </div>

      {/* Zones selector */}
      <div className="flex flex-wrap gap-2">
        {zones.map((z) => {
          const cnt = exercises.filter((e) => e.zone_id === z.id).length;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => setZoneId(z.id)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer tabular-nums ${
                activeZone?.id === z.id
                  ? "bg-navy text-white"
                  : "bg-surface border border-border-subtle text-navy hover:bg-brand-sky"
              }`}
            >
              {z.title_es} ({cnt})
            </button>
          );
        })}
      </div>

      {/* 5 Level Tabs */}
      <div className="cat-tablist" role="tablist" aria-label="Niveles">
        {[1, 2, 3, 4, 5].map((lvl) => {
          const cnt = zoneExercises.filter((e) => e.level === lvl).length;
          return (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={level === lvl}
              onClick={() => setLevel(lvl)}
              className="cat-tab-btn"
            >
              Nivel {lvl}
              <span className="rounded-full bg-stone px-2 py-0.5 text-[11px] font-bold text-navy tabular-nums">
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {levelExercises.length === 0 ? (
        <div className="cat-card p-10 text-center space-y-3">
          <p className="text-sm text-muted">
            Sin ejercicios en <strong>{activeZone?.title_es} · Nivel {level}</strong>.
          </p>
          <button type="button" onClick={openNewExercise} className="cat-btn-primary text-xs">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Crear primer ejercicio aquí
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {levelExercises.map((ex) => (
            <article key={ex.id} className="cat-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-brand-sky px-2.5 py-0.5 text-[11px] font-bold text-brand">
                    Nivel {ex.level} · {ex.dosage || "Sin pauta"}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-navy">{ex.title_es}</h3>
                  <p className="text-xs text-muted">{ex.title_ca}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditExercise(ex)}
                    className="rounded-full p-2 text-navy hover:bg-brand-sky cursor-pointer"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ex)}
                    className="rounded-full p-2 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-ink line-clamp-2">{ex.summary_es || ex.instructions_es}</p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-stone">
                {ex.video_url && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone px-2.5 py-1 text-xs font-semibold text-navy">
                    <Video className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                    Vídeo ({ex.video_provider})
                  </span>
                )}
                {ex.pdf_storage_path && (
                  <button
                    type="button"
                    onClick={() => handlePreviewPdf(ex.pdf_storage_path!)}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-sky px-2.5 py-1 text-xs font-bold text-brand cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {ex.pdf_filename || "PDF"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Exercise Form Dialog */}
      <dialog ref={dialogRef} aria-labelledby="ex-modal-title">
        <div className="max-h-[90dvh] w-[min(95vw,660px)] overflow-y-auto rounded-3xl border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <h1 id="ex-modal-title" className="font-display text-xl font-bold text-navy">
              {editingId ? "Editar ejercicio" : "Nuevo ejercicio"}
            </h1>
            <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer" aria-label="Cerrar">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleSaveExercise} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ex-zone" className="cat-label">Zona corporal</label>
                <select id="ex-zone" value={formZone} onChange={(e) => setFormZone(e.target.value)} className="cat-input">
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.title_es}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ex-lvl" className="cat-label">Nivel (1 a 5)</label>
                <select id="ex-lvl" value={formLevel} onChange={(e) => setFormLevel(Number(e.target.value))} className="cat-input">
                  {[1, 2, 3, 4, 5].map((l) => (
                    <option key={l} value={l}>Nivel {l}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ex-t-es" className="cat-label">Título (Español) *</label>
                <input id="ex-t-es" required value={titleEs} onChange={(e) => setTitleEs(e.target.value)} className="cat-input" />
              </div>
              <div>
                <label htmlFor="ex-t-ca" className="cat-label">Títol (Català) *</label>
                <input id="ex-t-ca" required value={titleCa} onChange={(e) => setTitleCa(e.target.value)} className="cat-input" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ex-dos" className="cat-label">Pauta / Dosis</label>
                <input id="ex-dos" placeholder="3 series × 10 repeticiones" value={dosage} onChange={(e) => setDosage(e.target.value)} className="cat-input" />
              </div>
              <div>
                <label htmlFor="ex-sum" className="cat-label">Resumen breve</label>
                <input id="ex-sum" value={summaryEs} onChange={(e) => setSummaryEs(e.target.value)} className="cat-input" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ex-i-es" className="cat-label">Instrucciones (Español)</label>
                <textarea id="ex-i-es" rows={4} value={instructionsEs} onChange={(e) => setInstructionsEs(e.target.value)} className="cat-input text-sm" />
              </div>
              <div>
                <label htmlFor="ex-i-ca" className="cat-label">Instruccions (Català)</label>
                <textarea id="ex-i-ca" rows={4} value={instructionsCa} onChange={(e) => setInstructionsCa(e.target.value)} className="cat-input text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="ex-vid" className="cat-label">Enlace vídeo (YouTube Oculto o Vimeo)</label>
              <input
                id="ex-vid"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="cat-input"
              />
              {liveVideo.embedUrl && (
                <div className="mt-3 aspect-video w-full overflow-hidden rounded-2xl border border-border-subtle bg-navy">
                  <iframe src={liveVideo.embedUrl} title="Vista previa" className="h-full w-full border-0" allowFullScreen />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-dashed border-brand-bright bg-brand-sky/40 p-4 space-y-2">
              <p className="text-xs font-bold text-navy">PDF explicativo privado (Storage protegido)</p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cat-btn-tertiary py-2 px-4 text-xs cursor-pointer">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {uploadingPdf ? "Subiendo PDF..." : "Subir archivo PDF"}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handlePdfUpload(e.target.files?.[0])}
                  />
                </label>
                {pdfPath && (
                  <div className="flex items-center gap-2 rounded-full bg-surface border border-border-subtle px-3 py-1 text-xs font-semibold text-navy">
                    <FileText className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                    <span className="truncate max-w-48">{pdfFilename || pdfPath}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPdfPath(null);
                        setPdfFilename(null);
                      }}
                      className="text-alert font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => dialogRef.current?.close()} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={saving || uploadingPdf} className="cat-btn-primary text-sm">
                {saving ? "Guardando..." : "Guardar ejercicio"}
              </button>
            </div>
          </form>
        </div>
      </dialog>

      {/* New Zone Dialog */}
      <dialog ref={zoneDialogRef} aria-labelledby="new-zone-title">
        <div className="w-[min(92vw,420px)] rounded-3xl border border-border-subtle bg-surface p-6 shadow-2xl">
          <h1 id="new-zone-title" className="font-display text-lg font-bold text-navy">Añadir nueva zona corporal</h1>
          <form onSubmit={handleCreateZone} className="mt-4 space-y-4">
            <div>
              <label htmlFor="nz-ca" className="cat-label">Nom en Català *</label>
              <input id="nz-ca" required placeholder="ex. Espatlla" value={newZoneCa} onChange={(e) => setNewZoneCa(e.target.value)} className="cat-input" />
            </div>
            <div>
              <label htmlFor="nz-es" className="cat-label">Nombre en Español *</label>
              <input id="nz-es" required placeholder="ej. Hombro" value={newZoneEs} onChange={(e) => setNewZoneEs(e.target.value)} className="cat-input" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => zoneDialogRef.current?.close()} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" className="cat-btn-primary text-sm">Crear zona</button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
