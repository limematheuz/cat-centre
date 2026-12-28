import { useEffect, useRef, useState } from "react";
import { X, CheckSquare, Square, Save } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import type { BodyZone, ExerciseItem, PatientOverviewRow } from "@/lib/types";

interface Props {
  patient: PatientOverviewRow | null;
  zones: BodyZone[];
  exercises: ExerciseItem[];
  onClose: () => void;
  onSaved: () => void;
}

export function PatientAssignmentsDialog({ patient, zones, exercises, onClose, onSaved }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [selectedMap, setSelectedMap] = useState<Map<string, string>>(new Map());
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (patient) {
      const m = new Map<string, string>();
      for (const a of patient.assignments) m.set(a.exercise_id, a.patient_note ?? "");
      setSelectedMap(m);
      setSelectedZoneId((prev) => prev || zones[0]?.id || "");
      setErrorMsg(null);
      ref.current?.showModal();
    } else if (ref.current?.open) {
      ref.current.close();
    }
  }, [patient, zones]);

  if (!patient) return null;

  function toggleExercise(id: string) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (next.has(id)) next.delete(id);
      else next.set(id, "");
      return next;
    });
  }

  function updateNote(id: string, note: string) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      next.set(id, note);
      return next;
    });
  }

  function toggleGroup(items: ExerciseItem[]) {
    const allChecked = items.length > 0 && items.every((ex) => selectedMap.has(ex.id));
    setSelectedMap((prev) => {
      const next = new Map(prev);
      for (const ex of items) {
        if (allChecked) next.delete(ex.id);
        else if (!next.has(ex.id)) next.set(ex.id, "");
      }
      return next;
    });
  }

  async function handleSave() {
    if (!patient) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = Array.from(selectedMap.entries()).map(([exerciseId, patientNote]) => ({
        exerciseId,
        patientNote,
      }));
      await adminUsersRepository.setAssignments(patient.id, payload);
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

  return (
    <dialog ref={ref} aria-labelledby="assign-dialog-title" onClose={onClose}>
      <div className="flex max-h-[90dvh] w-[min(95vw,860px)] flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-6 py-4">
          <div>
            <h1 id="assign-dialog-title" className="font-display text-xl font-bold text-navy">
              Ejercicios asignados · {patient.full_name}
            </h1>
            <p className="text-xs text-muted">
              Selecciona zonas, niveles (1–5) o ejercicios concretos. Total seleccionados:{" "}
              <strong className="text-brand tabular-nums">{selectedMap.size}</strong>
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer" aria-label="Cerrar">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Zone tabs */}
        <div className="border-b border-border-subtle px-6 pt-2">
          <div className="cat-tablist" role="tablist">
            {zones.map((z) => {
              const zTotal = exercises.filter((e) => e.zone_id === z.id).length;
              const zSelected = exercises.filter((e) => e.zone_id === z.id && selectedMap.has(e.id)).length;
              return (
                <button
                  key={z.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedZoneId === z.id}
                  onClick={() => setSelectedZoneId(z.id)}
                  className="cat-tab-btn text-xs sm:text-sm"
                >
                  {z.title_es}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      zSelected > 0 ? "bg-brand text-white" : "bg-stone text-muted"
                    }`}
                  >
                    {zSelected}/{zTotal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              5 niveles en esta zona
            </p>
            <button
              type="button"
              onClick={() => toggleGroup(zoneExercises)}
              className="cat-btn-tertiary py-1.5 px-3 text-xs"
            >
              {allZoneChecked ? "Quitar toda la zona" : "Marcar toda la zona"}
            </button>
          </div>

          {[1, 2, 3, 4, 5].map((lvl) => {
            const lvlItems = zoneExercises.filter((e) => e.level === lvl);
            if (lvlItems.length === 0) {
              return (
                <div key={lvl} className="rounded-2xl border border-dashed border-border-subtle px-4 py-3 text-xs text-muted">
                  Nivel {lvl}: sin ejercicios creados en esta zona.
                </div>
              );
            }
            const lvlAllChecked = lvlItems.every((e) => selectedMap.has(e.id));
            return (
              <div key={lvl} className="rounded-2xl border border-border-subtle bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-navy px-3 py-1 text-xs font-bold text-white tabular-nums">
                    Nivel {lvl}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleGroup(lvlItems)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer"
                  >
                    {lvlAllChecked ? <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" /> : <Square className="h-3.5 w-3.5" aria-hidden="true" />}
                    {lvlAllChecked ? "Quitar nivel" : "Marcar nivel"}
                  </button>
                </div>

                {lvlItems.map((ex) => {
                  const checked = selectedMap.has(ex.id);
                  return (
                    <div key={ex.id} className="rounded-xl border border-border-subtle bg-surface p-3 space-y-2">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExercise(ex.id)}
                          className="mt-1 h-4 w-4 accent-brand"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-navy">{ex.title_es}</p>
                          <p className="text-xs text-muted">{ex.dosage || ex.summary_es}</p>
                        </div>
                      </label>
                      {checked && (
                        <input
                          type="text"
                          value={selectedMap.get(ex.id) ?? ""}
                          onChange={(e) => updateNote(ex.id, e.target.value)}
                          placeholder="Nota personal para este paciente (opcional)..."
                          className="cat-input py-1.5 text-xs bg-terracotta-soft/40 border-terracotta/30"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface px-6 py-4">
          {errorMsg ? (
            <p className="text-xs font-semibold text-alert">{errorMsg}</p>
          ) : (
            <span className="text-xs text-muted">Los cambios se aplican al instante por seguridad RLS.</span>
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="cat-btn-tertiary text-sm">
              Cancelar
            </button>
            <button type="button" disabled={saving} onClick={handleSave} className="cat-btn-primary text-sm">
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Guardando..." : "Guardar asignación"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
