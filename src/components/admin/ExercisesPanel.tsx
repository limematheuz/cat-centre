import { ZONE_IMAGES } from "../portal/zone-images";
import { useState } from "react";
import { Plus, Video, FileText, Trash2, Pencil, Upload } from "lucide-react";
import { adminExercisesRepository } from "@/repositories/admin-exercises.repository";
import { portalRepository } from "@/repositories/portal.repository";
import { parseVideoEmbedUrl } from "@/lib/video-embed";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { BodyZone, ExerciseItem } from "@/lib/types";

interface Props {
  zones: BodyZone[];
  exercises: ExerciseItem[];
  readOnly?: boolean;
  onRefresh: () => void;
}

export function ExercisesPanel({ zones, exercises, readOnly = false, onRefresh }: Props) {
  const { notify } = useToast();
  const [zoneId, setZoneId] = useState<string>(zones[0]?.id ?? "cervicals");
  const [level, setLevel] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Exercise modal
  const [exDialogOpen, setExDialogOpen] = useState(false);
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
  const [zoneDialogOpen, setZoneDialogOpen] = useState(false);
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
    setExDialogOpen(true);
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
    setExDialogOpen(true);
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

  async function handleSaveExercise(e: React.SubmitEvent<HTMLFormElement>) {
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
      setExDialogOpen(false);
      notify({
        title: editingId ? "Ejercicio actualizado" : "Ejercicio creado",
        description: titleEs || titleCa,
        tone: "success",
      });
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
    notify({
      title: "Ejercicio eliminado",
      description: ex.title_es,
      tone: "info",
    });
    onRefresh();
  }

  async function handlePreviewPdf(path: string) {
    const url = await portalRepository.createPdfSignedUrl(path, 300);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleCreateZone(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newZoneCa.trim()) return;
    const z = await adminExercisesRepository.createZone({
      title_ca: newZoneCa,
      title_es: newZoneEs || newZoneCa,
      sort_order: zones.length + 1,
    });
    setZoneDialogOpen(false);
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
            {readOnly
              ? "Consulta vídeos y guías de ejercicios por zona y nivel."
              : "Organiza los ejercicios, sus vídeos y las guías para pacientes."}
          </p>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setZoneDialogOpen(true)} className="cat-btn-tertiary text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nueva zona
            </button>
            <button type="button" onClick={openNewExercise} className="cat-btn-primary text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo ejercicio
            </button>
          </div>
        )}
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

      {/* Zero-scroll 5-Level Segmented Matrix */}
      <div className="grid grid-cols-5 gap-1.5 rounded-2xl bg-surface-alt p-1.5" role="tablist" aria-label="Niveles">
        {[1, 2, 3, 4, 5].map((lvl) => {
          const cnt = zoneExercises.filter((e) => e.level === lvl).length;
          const active = level === lvl;
          return (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setLevel(lvl)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1 text-xs sm:text-sm font-bold transition-all cursor-pointer tabular-nums ${
                active ? "bg-surface text-navy shadow-xs ring-1 ring-brand/30" : "text-muted hover:text-navy"
              }`}
            >
              <span>
                <span className="sm:hidden">N{lvl}</span>
                <span className="hidden sm:inline">Nivel {lvl}</span>
              </span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-brand text-surface" : "bg-canvas text-muted"}`}>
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
          {!readOnly && (
            <button type="button" onClick={openNewExercise} className="cat-btn-primary text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Crear primer ejercicio aquí
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {levelExercises.map((ex) => (
            <article key={ex.id} className="cat-card overflow-hidden p-4 space-y-3">
              <div className="relative">
                <img src={ZONE_IMAGES[ex.zone_id] || "/images/therapy-fisioterapia.webp"} alt="" loading="lazy" className="h-36 w-full rounded-[18px] object-cover"/>
                <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-navy">{activeZone?.title_es}</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-brand-sky px-2.5 py-0.5 text-[11px] font-bold text-brand">
                    Nivel {ex.level} · {ex.dosage || "Sin pauta"}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-navy">{ex.title_es}</h3>
                  <p className="text-xs text-muted">{ex.title_ca}</p>
                </div>
                {!readOnly && (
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
                )}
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

      {/* Exercise Form Shadcn Dialog */}
      <Dialog open={exDialogOpen} onOpenChange={setExDialogOpen}>
        <DialogContent className="flex max-h-[92dvh] w-[min(95vw,680px)] max-w-none flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-border-subtle px-6 py-4">
            <DialogTitle>{editingId ? "Editar ejercicio" : "Nuevo ejercicio"}</DialogTitle>
            <DialogDescription>Zona, nivel (1–5), instrucciones, vídeo y guía PDF.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveExercise} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ex-zone">Zona corporal</Label>
                <Select value={formZone} onValueChange={setFormZone}>
                  <SelectTrigger id="ex-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((z) => (
                      <SelectItem key={z.id} value={z.id}>{z.title_es}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-lvl">Nivel (1 a 5)</Label>
                <Select value={String(formLevel)} onValueChange={(v) => setFormLevel(Number(v))}>
                  <SelectTrigger id="ex-lvl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((l) => (
                      <SelectItem key={l} value={String(l)}>Nivel {l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ex-t-es">Título (Español) *</Label>
                <Input id="ex-t-es" required value={titleEs} onChange={(e) => setTitleEs(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-t-ca">Títol (Català) *</Label>
                <Input id="ex-t-ca" required value={titleCa} onChange={(e) => setTitleCa(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ex-dos">Pauta / Dosis</Label>
                <Input id="ex-dos" placeholder="3 series × 10 repeticiones" value={dosage} onChange={(e) => setDosage(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-sum">Resumen breve</Label>
                <Input id="ex-sum" value={summaryEs} onChange={(e) => setSummaryEs(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ex-i-es">Instrucciones (Español)</Label>
                <Textarea id="ex-i-es" rows={4} value={instructionsEs} onChange={(e) => setInstructionsEs(e.target.value)} className="text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-i-ca">Instruccions (Català)</Label>
                <Textarea id="ex-i-ca" rows={4} value={instructionsCa} onChange={(e) => setInstructionsCa(e.target.value)} className="text-sm" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ex-vid">Enlace vídeo (YouTube Oculto o Vimeo)</Label>
              <Input
                id="ex-vid"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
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
              <button type="button" onClick={() => setExDialogOpen(false)} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={saving || uploadingPdf} className="cat-btn-primary text-sm">
                {saving ? "Guardando..." : "Guardar ejercicio"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* New Zone Shadcn Dialog */}
      <Dialog open={zoneDialogOpen} onOpenChange={setZoneDialogOpen}>
        <DialogContent className="w-[min(92vw,420px)]">
          <DialogHeader>
            <DialogTitle>Añadir nueva zona corporal</DialogTitle>
            <DialogDescription>Se añadirá al catálogo de ejercicios (niveles 1–5).</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateZone} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nz-ca">Nom en Català *</Label>
              <Input id="nz-ca" required placeholder="ex. Espatlla" value={newZoneCa} onChange={(e) => setNewZoneCa(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nz-es">Nombre en Español *</Label>
              <Input id="nz-es" required placeholder="ej. Hombro" value={newZoneEs} onChange={(e) => setNewZoneEs(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setZoneDialogOpen(false)} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" className="cat-btn-primary text-sm">Crear zona</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
