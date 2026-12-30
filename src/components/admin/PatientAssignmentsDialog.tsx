import { useEffect, useState } from "react";
import { CheckSquare, Save, Sparkles, Square } from "lucide-react";
import { routinesRepository } from "@/repositories/routines.repository";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { BodyZone, ExerciseItem, PatientAssignment } from "@/lib/types";

interface AssignablePatient {
  id: string;
  full_name: string;
  assignments: PatientAssignment[];
}

interface Props {
  patient: AssignablePatient | null;
  zones: BodyZone[];
  exercises: ExerciseItem[];
  assignedBy?: string;
  onClose: () => void;
  onSaved: () => void;
}

interface DraftExercise {
  note: string;
  sets: number;
  reps: string;
  minutes: number;
}

const THERAPIST_OPTIONS = ["Pere Pallejà", "Elena", "Patrícia", "Albert", "Laura", "Frederic"];

const WEEK_DAYS = [
  { id: 1, label: "L" },
  { id: 2, label: "M" },
  { id: 3, label: "X" },
  { id: 4, label: "J" },
  { id: 5, label: "V" },
  { id: 6, label: "S" },
  { id: 7, label: "D" },
];

export function PatientAssignmentsDialog({ patient, zones, exercises, assignedBy, onClose, onSaved }: Props) {
  const { notify } = useToast();
  const [step, setStep] = useState(0);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [levelFilter, setLevelFilter] = useState<number>(0); // 0 = all levels
  const [selectedMap, setSelectedMap] = useState<Map<string, DraftExercise>>(new Map());
  const [programTitle, setProgramTitle] = useState("Plan de Recuperación Activa");
  const [therapistName, setTherapistName] = useState("Pere Pallejà");
  const [scheduledDays, setScheduledDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!patient) return;
    setStep(0);
    const m = new Map<string, DraftExercise>();
    for (const a of patient.assignments) {
      m.set(a.exercise_id, {
        note: a.patient_note ?? "",
        sets: a.custom_sets ?? 3,
        reps: a.custom_reps ?? "10 reps",
        minutes: a.estimated_minutes ?? 4,
      });
    }
    const first = patient.assignments[0];
    setProgramTitle(first?.program_title || "Plan de Recuperación Activa");
    setTherapistName(first?.therapist_name || "Pere Pallejà");
    setScheduledDays(
      first?.scheduled_days && first.scheduled_days.length > 0 ? first.scheduled_days : [1, 2, 3, 4, 5],
    );
    setSelectedMap(m);
    setSelectedZoneId(zones[0]?.id || "");
    setLevelFilter(0);
    setErrorMsg(null);
  }, [patient, zones]);

  if (!patient) return null;

  function toggleExercise(ex: ExerciseItem) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (next.has(ex.id)) {
        next.delete(ex.id);
      } else {
        next.set(ex.id, {
          note: "",
          sets: 3,
          reps: ex.dosage || "10 reps",
          minutes: 4,
        });
      }
      return next;
    });
  }

  function updateDraft(id: string, patch: Partial<DraftExercise>) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      const curr = next.get(id);
      if (!curr) return prev;
      next.set(id, { ...curr, ...patch });
      return next;
    });
  }

  function toggleDay(dayId: number) {
    setScheduledDays((prev) =>
      prev.includes(dayId)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayId)
          : prev
        : [...prev, dayId].sort((a, b) => a - b),
    );
  }

  function applyTemplate(preset: "cervical" | "lumbar" | "postural") {
    const picked = new Map<string, DraftExercise>();
    if (preset === "cervical") {
      setProgramTitle("Plan Cervicalgia Inicial");
      setScheduledDays([1, 2, 3, 4, 5]);
      for (const ex of exercises.filter((e) => e.zone_id === "cervicals" && e.level <= 3)) {
        picked.set(ex.id, { note: "Sin forzar el dolor", sets: 3, reps: ex.dosage || "10 reps", minutes: 4 });
      }
      setSelectedZoneId("cervicals");
    } else if (preset === "lumbar") {
      setProgramTitle("Plan Lumbalgia Activa");
      setScheduledDays([1, 3, 5]);
      for (const ex of exercises.filter((e) => e.zone_id === "lumbars" && e.level <= 3)) {
        picked.set(ex.id, {
          note: "Respiración lenta y control",
          sets: 3,
          reps: ex.dosage || "10 reps",
          minutes: 5,
        });
      }
      setSelectedZoneId("lumbars");
    } else {
      setProgramTitle("Plan Higiene Postural");
      setScheduledDays([1, 2, 3, 4, 5]);
      for (const ex of exercises.filter(
        (e) => (e.zone_id === "dorsals" || e.zone_id === "esquena") && e.level <= 2,
      )) {
        picked.set(ex.id, {
          note: "Pausa activa al final del día",
          sets: 2,
          reps: ex.dosage || "10 reps",
          minutes: 4,
        });
      }
      setSelectedZoneId("dorsals");
    }
    setSelectedMap(picked);
  }

  function toggleGroup(items: ExerciseItem[]) {
    const allChecked = items.length > 0 && items.every((ex) => selectedMap.has(ex.id));
    setSelectedMap((prev) => {
      const next = new Map(prev);
      for (const ex of items) {
        if (allChecked) next.delete(ex.id);
        else if (!next.has(ex.id)) {
          next.set(ex.id, { note: "", sets: 3, reps: ex.dosage || "10 reps", minutes: 4 });
        }
      }
      return next;
    });
  }

  async function handleSave() {
    if (!patient) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = Array.from(selectedMap.entries()).map(([exerciseId, d]) => ({
        exerciseId,
        patientNote: d.note,
        customSets: d.sets,
        customReps: d.reps,
        estimatedMinutes: d.minutes,
        scheduledDays,
        therapistName,
        programTitle,
      }));
      await routinesRepository.setPatientAssignments(patient.id, payload, assignedBy);
      notify({
        title: `Rutina guardada (${payload.length} ejercicios)`,
        description: patient.full_name,
        tone: "success",
      });
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error guardando asignaciones.");
    } finally {
      setSaving(false);
    }
  }

  const zoneExercises = exercises.filter((e) => e.zone_id === selectedZoneId);
  const allZoneChecked = zoneExercises.length > 0 && zoneExercises.every((e) => selectedMap.has(e.id));
  const visibleLevels = levelFilter === 0 ? [1, 2, 3, 4, 5] : [levelFilter];
  const totalMinutes = Array.from(selectedMap.values()).reduce((sum, d) => sum + d.minutes, 0);

  return (
    <Dialog open={Boolean(patient)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[92dvh] w-[min(96vw,920px)] max-w-none flex-col gap-0 overflow-hidden p-0">
        {/* Sticky Header */}
        <DialogHeader className="border-b border-border-subtle px-5 py-4 sm:px-6">
          <DialogTitle className="pr-8">Rutina personalizada · {patient.full_name}</DialogTitle>
          <DialogDescription>
            <strong className="text-brand tabular-nums">
              {selectedMap.size} ejercicios · ~{totalMinutes} min/sesión
            </strong>
          </DialogDescription>
          <nav aria-label="Pasos de la rutina" className="cat-steps mt-3 grid grid-cols-3 gap-1">
            {["Plan", "Ejercicios", "Revisión"].map((name, i) => (
              <button
                type="button"
                key={name}
                onClick={() => setStep(i)}
                disabled={saving}
                aria-current={step === i ? "step" : undefined}
              >
                {i + 1} · {name}
              </button>
            ))}
          </nav>
        </DialogHeader>

        {/* Scrollable Body */}
        <div key={step} className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-5">
          {step === 0 && (
            <div className="rounded-2xl border border-border-subtle bg-canvas/80 p-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="rt-title" className="text-xs">
                    Nombre del plan
                  </Label>
                  <Input
                    id="rt-title"
                    value={programTitle}
                    onChange={(e) => setProgramTitle(e.target.value)}
                    placeholder="Ej. Recuperación cervical"
                    className="h-10 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rt-therapist" className="text-xs">
                    Fisioterapeuta asignado
                  </Label>
                  <Select value={therapistName} onValueChange={setTherapistName}>
                    <SelectTrigger id="rt-therapist" className="min-h-10 h-10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {THERAPIST_OPTIONS.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-muted">
                    Días pautados
                  </p>
                  <div className="grid grid-cols-7 gap-1.5 max-w-[300px]">
                    {WEEK_DAYS.map((d) => {
                      const on = scheduledDays.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => toggleDay(d.id)}
                          className={cn(
                            "h-9 w-9 rounded-full font-accent text-xs font-bold transition-colors cursor-pointer",
                            on
                              ? "bg-brand text-surface shadow-xs"
                              : "border border-border-subtle bg-surface text-muted hover:text-navy",
                          )}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="inline-flex items-center gap-1 font-accent text-[11px] font-bold uppercase tracking-wider text-muted">
                    <Sparkles className="h-3 w-3 text-brand" aria-hidden="true" />
                    Plantillas 1-clic
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyTemplate("cervical")}
                      className="rounded-full border border-brand/30 bg-brand-sky px-3 py-1.5 text-[11px] font-bold text-navy hover:bg-brand hover:text-surface cursor-pointer"
                    >
                      Cervicalgia
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplate("lumbar")}
                      className="rounded-full border border-brand/30 bg-brand-sky px-3 py-1.5 text-[11px] font-bold text-navy hover:bg-brand hover:text-surface cursor-pointer"
                    >
                      Lumbalgia
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplate("postural")}
                      className="rounded-full border border-brand/30 bg-brand-sky px-3 py-1.5 text-[11px] font-bold text-navy hover:bg-brand hover:text-surface cursor-pointer"
                    >
                      Postural
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {step === 1 && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {zones.map((z) => {
                  const zTotal = exercises.filter((e) => e.zone_id === z.id).length;
                  const zSelected = exercises.filter(
                    (e) => e.zone_id === z.id && selectedMap.has(e.id),
                  ).length;
                  const active = selectedZoneId === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        setSelectedZoneId(z.id);
                        setLevelFilter(0);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer tabular-nums",
                        active
                          ? "bg-navy text-surface shadow-xs"
                          : "border border-border-subtle bg-surface text-navy hover:bg-brand-sky",
                      )}
                    >
                      <span>{z.title_es}</span>
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px]",
                          zSelected > 0
                            ? "bg-brand text-surface"
                            : active
                              ? "bg-white/20 text-white"
                              : "bg-surface-alt text-muted",
                        )}
                      >
                        {zSelected}/{zTotal}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Zero-scroll 6-column Level Matrix */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid w-full sm:w-auto grid-cols-6 gap-1 rounded-2xl bg-surface-alt p-1">
                  {[0, 1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={cn(
                        "rounded-xl px-2 py-1.5 font-accent text-xs font-bold cursor-pointer tabular-nums",
                        levelFilter === lvl ? "bg-surface text-navy shadow-xs" : "text-muted hover:text-navy",
                      )}
                    >
                      {lvl === 0 ? "Todo" : `N${lvl}`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => toggleGroup(zoneExercises)}
                  className="cat-btn-tertiary py-1.5 px-3 text-xs"
                >
                  {allZoneChecked ? "Quitar toda la zona" : "Marcar toda la zona"}
                </button>
              </div>

              {/* Exercises List by Level */}
              <div className="space-y-4">
                {visibleLevels.map((lvl) => {
                  const lvlItems = zoneExercises.filter((e) => e.level === lvl);
                  if (lvlItems.length === 0) {
                    return (
                      <div
                        key={lvl}
                        className="rounded-2xl border border-dashed border-border-subtle px-4 py-3 text-xs text-muted"
                      >
                        Nivel {lvl}: sin ejercicios creados en esta zona.
                      </div>
                    );
                  }
                  const lvlAllChecked = lvlItems.every((e) => selectedMap.has(e.id));
                  return (
                    <div
                      key={lvl}
                      className="rounded-2xl border border-border-subtle bg-canvas/70 p-3.5 sm:p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex rounded-full bg-navy px-3 py-1 text-xs font-bold text-surface tabular-nums">
                          Nivel {lvl}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleGroup(lvlItems)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer"
                        >
                          {lvlAllChecked ? (
                            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {lvlAllChecked ? "Quitar nivel" : "Marcar nivel"}
                        </button>
                      </div>

                      {lvlItems.map((ex) => {
                        const draft = selectedMap.get(ex.id);
                        const checked = Boolean(draft);
                        return (
                          <div
                            key={ex.id}
                            className={cn(
                              "rounded-2xl border p-3.5 space-y-3 transition-colors",
                              checked
                                ? "border-brand/50 bg-surface shadow-xs"
                                : "border-border-subtle bg-surface/70",
                            )}
                          >
                            <label className="flex items-start gap-3 cursor-pointer">
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => toggleExercise(ex)}
                                className="mt-0.5"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-navy">{ex.title_es}</p>
                                <p className="text-xs text-muted">{ex.dosage || ex.summary_es}</p>
                              </div>
                            </label>

                            {checked && draft && (
                              <div className="grid gap-2.5 sm:grid-cols-[80px_1fr_80px] pl-0 sm:pl-8">
                                <div className="space-y-1">
                                  <Label className="text-[11px] text-muted">Series</Label>
                                  <Input
                                    type="number"
                                    min={1}
                                    max={20}
                                    value={draft.sets}
                                    onChange={(e) =>
                                      updateDraft(ex.id, { sets: Number(e.target.value) || 1 })
                                    }
                                    className="h-9 text-xs tabular-nums"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[11px] text-muted">Reps / Tiempo</Label>
                                  <Input
                                    type="text"
                                    value={draft.reps}
                                    onChange={(e) => updateDraft(ex.id, { reps: e.target.value })}
                                    placeholder="Ej. 10 reps · 5 s"
                                    className="h-9 text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[11px] text-muted">Min.</Label>
                                  <Input
                                    type="number"
                                    min={1}
                                    max={60}
                                    value={draft.minutes}
                                    onChange={(e) =>
                                      updateDraft(ex.id, { minutes: Number(e.target.value) || 1 })
                                    }
                                    className="h-9 text-xs tabular-nums"
                                  />
                                </div>
                                <div className="sm:col-span-3 space-y-1">
                                  <Label className="text-[11px] text-muted">Nota personal del fisio</Label>
                                  <Input
                                    type="text"
                                    value={draft.note}
                                    onChange={(e) => updateDraft(ex.id, { note: e.target.value })}
                                    placeholder="Indicación clínica personalizada para este paciente..."
                                    className="h-9 text-xs bg-terracotta-soft/45 border-terracotta/30"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {step === 2 && (
            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold">{programTitle}</h3>
              <p>
                {therapistName} ·{" "}
                {WEEK_DAYS.filter((day) => scheduledDays.includes(day.id))
                  .map((day) => day.label)
                  .join(" · ") || "Sin días programados"}
              </p>
              {selectedMap.size === 0 && (
                <p role="alert" className="rounded-2xl bg-warn-soft p-4 text-warn">
                  Si guardas sin ejercicios se quitará la rutina actual.
                </p>
              )}
              {Array.from(selectedMap).map(([id, draft]) => (
                <article key={id} className="rounded-2xl bg-white/10 p-4">
                  <strong>{exercises.find((e) => e.id === id)?.title_es}</strong>
                  <p>
                    {draft.sets} × {draft.reps} · {draft.minutes} min
                  </p>
                  {draft.note && <p className="text-sm">{draft.note}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
        {errorMsg && (
          <p role="alert" className="px-5 py-2 text-sm text-alert">
            {errorMsg}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle px-5 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => (step ? setStep(step - 1) : onClose())}
            className="cat-btn-tertiary"
          >
            {step ? "Atrás" : "Cancelar"}
          </button>
          {step < 2 ? (
            <button type="button" className="cat-btn-primary" onClick={() => setStep(step + 1)}>
              {step ? "Revisar" : "Continuar"}
            </button>
          ) : (
            <button type="button" disabled={saving} onClick={handleSave} className="cat-btn-primary">
              <Save size={16} />
              {saving ? "Guardando…" : "Guardar rutina"}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
