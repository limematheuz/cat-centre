import { useState } from "react";
import { Activity, Dumbbell, Eye, EyeOff, Plus, Search } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { formatShortDate, generateClientPassword, isExpired } from "@/lib/auth-identifier";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BodyZone, ExerciseItem, StaffRoutinePatientRow } from "@/lib/types";
import type { IssuedCredentials } from "./CredentialsDialog";
import { PatientAssignmentsDialog } from "./PatientAssignmentsDialog";

interface Props {
  patients: StaffRoutinePatientRow[];
  zones: BodyZone[];
  exercises: ExerciseItem[];
  currentUserId: string;
  onRefresh: () => void;
  onShowCredentials?: (creds: IssuedCredentials) => void;
}

type FilterMode = "all" | "active" | "expired";

export function WorkerRoutinesPanel({
  patients,
  zones,
  exercises,
  currentUserId,
  onRefresh,
  onShowCredentials,
}: Props) {
  const { notify } = useToast();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [assigningPatient, setAssigningPatient] = useState<StaffRoutinePatientRow | null>(null);

  // Worker quick patient onboarding dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function openCreate() {
    setFullName("");
    setLoginCode("");
    setPhone("");
    setPassword(generateClientPassword());
    setShowPw(false);
    setErrorMsg(null);
    setCreateOpen(true);
  }

  async function handleCreatePatient(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);
    try {
      const res = await adminUsersRepository.createUser({
        role: "patient",
        fullName,
        loginCode,
        password,
        phone,
        durationMonths: 2,
      });
      setCreateOpen(false);
      notify({
        title: "Paciente dado de alta",
        description: res.profile.full_name,
        tone: "success",
      });
      onRefresh();
      onShowCredentials?.({
        fullName: res.profile.full_name,
        loginCode: res.profile.login_code,
        password: res.generatedPassword,
        phone: res.profile.phone,
        role: "patient",
        expiresAt: res.profile.expires_at,
      });
      setAssigningPatient({
        id: res.profile.id,
        full_name: res.profile.full_name,
        login_code: res.profile.login_code,
        is_active: true,
        first_enrolled_at: res.profile.first_enrolled_at,
        expires_at: res.profile.expires_at,
        assignments: [],
        recentLogs: [],
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error creando paciente.");
    } finally {
      setCreating(false);
    }
  }

  const filtered = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.login_code.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    const expired = !p.is_active || isExpired(p.expires_at);
    if (filter === "active") return !expired;
    if (filter === "expired") return expired;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Pacientes y rutinas
          </h2>
          <p className="text-sm text-muted">
            Da de alta nuevos pacientes, personaliza sus ejercicios (series, reps y días) y revisa su progreso y dolor.
          </p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo paciente
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="!pl-10"
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
          {[
            { id: "all" as const, label: `Todos (${patients.length})` },
            { id: "active" as const, label: "Activos" },
            { id: "expired" as const, label: "Caducados" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1.5 font-accent text-xs font-bold cursor-pointer ${
                filter === f.id
                  ? "bg-navy text-surface"
                  : "border border-border-subtle bg-surface text-navy hover:bg-brand-sky"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cat-card overflow-hidden">
        <div className="cat-table-wrapper" role="region" aria-label="Pacientes para rutinas" tabIndex={0}>
          <table className="cat-table">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Estado acceso</th>
                <th>Progreso 7d</th>
                <th>Rutina asignada</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-muted">
                    No hay pacientes que coincidan con este filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const expired = isExpired(p.expires_at);
                  const zonesCount = new Set(
                    p.assignments
                      .map((a) => exercises.find((e) => e.id === a.exercise_id)?.zone_id)
                      .filter(Boolean)
                  ).size;
                  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
                  const weekLogs = (p.recentLogs ?? []).filter((l) => l.completed_date >= weekAgo);
                  const activeDays = new Set(weekLogs.map((l) => l.completed_date)).size;
                  const latestPain =
                    (p.recentLogs ?? []).find((l) => l.pain_score !== null)?.pain_score ?? null;

                  return (
                    <tr key={p.id}>
                      <th>
                        <p className="font-display font-bold text-navy">{p.full_name}</p>
                        <p className="font-mono text-xs text-brand break-all">{p.login_code}</p>
                      </th>
                      <td data-label="Estado">
                        {!p.is_active ? (
                          <Badge variant="alert">En pausa</Badge>
                        ) : expired ? (
                          <Badge variant="warn">
                            Caducado ({formatShortDate(p.expires_at, "es")})
                          </Badge>
                        ) : (
                          <Badge variant="ok">
                            Activo hasta {formatShortDate(p.expires_at, "es")}
                          </Badge>
                        )}
                      </td>
                      <td data-label="Progreso 7d">
                        <div className="flex flex-col gap-1 items-end sm:items-start">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-navy tabular-nums">
                            <Activity className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                            {activeDays} días activos
                          </span>
                          {latestPain !== null ? (
                            <Badge variant={latestPain >= 6 ? "alert" : latestPain >= 4 ? "warn" : "ok"}>
                              Dolor {latestPain}/10
                            </Badge>
                          ) : (
                            <span className="text-[11px] text-muted">Sin registros</span>
                          )}
                        </div>
                      </td>
                      <td data-label="Rutina">
                        <Badge variant="sky" className="tabular-nums">
                          {p.assignments.length} ejercicios ({zonesCount} zonas)
                        </Badge>
                      </td>
                      <td data-label="Acción">
                        <Button size="sm" onClick={() => setAssigningPatient(p)}>
                          <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar rutina
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Patient Modal (Worker) */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[min(94vw,480px)]">
          <DialogHeader>
            <DialogTitle>Alta rápida de paciente</DialogTitle>
            <DialogDescription>
              El paciente quedará dado de alta por 2 meses (pago pendiente para revisión de dirección) y se abrirá su rutina.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreatePatient} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="wp-name">Nombre completo *</Label>
              <Input id="wp-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wp-code">Correo o usuario *</Label>
              <Input id="wp-code" required placeholder="ej. paciente@gmail.com" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} className="font-mono text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wp-phone">Teléfono (WhatsApp)</Label>
              <Input id="wp-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wp-pw">Contraseña inicial</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input id="wp-pw" type={showPw ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="font-mono text-sm pr-10" />
                  <button
                    type="button"
                    translate="no"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="notranslate absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-brand cursor-pointer"
                  >
                    <Eye className={showPw ? "hidden" : "h-4 w-4"} aria-hidden="true" />
                    <EyeOff className={showPw ? "h-4 w-4" : "hidden"} aria-hidden="true" />
                  </button>
                </div>
                <button type="button" onClick={() => setPassword(generateClientPassword())} className="cat-btn-tertiary shrink-0 text-xs">
                  Generar
                </button>
              </div>
            </div>
            {errorMsg && (
              <p className="rounded-xl bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
                {errorMsg}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="cat-btn-tertiary text-sm">Cancelar</button>
              <button type="submit" disabled={creating} className="cat-btn-primary text-sm">
                {creating ? "Creando..." : "Crear y asignar rutina"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <PatientAssignmentsDialog
        patient={assigningPatient}
        zones={zones}
        exercises={exercises}
        assignedBy={currentUserId}
        onClose={() => setAssigningPatient(null)}
        onSaved={onRefresh}
      />
    </div>
  );
}
