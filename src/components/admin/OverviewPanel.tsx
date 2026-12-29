import { Users, ClockAlert, CreditCard, Dumbbell, UserCheck, CalendarClock, ArrowRight } from "lucide-react";
import { getRemainingDays, isExpired, formatShortDate } from "@/lib/auth-identifier";
import type { BodyZone, ExerciseItem, PatientOverviewRow } from "@/lib/types";

interface Props {
  patients: PatientOverviewRow[];
  workers: PatientOverviewRow[];
  zones: BodyZone[];
  exercises: ExerciseItem[];
  pendingAppointments?: number;
  onNavigate: (tab: string) => void;
}

export function OverviewPanel({ patients, workers, zones, exercises, pendingAppointments = 0, onNavigate }: Props) {
  const activePatients = patients.filter((p) => p.is_active && !isExpired(p.expires_at));
  const expiredOrSoon = patients.filter((p) => {
    if (!p.is_active) return false;
    const d = getRemainingDays(p.expires_at);
    return d !== null && d <= 7;
  });
  const unpaid = patients.filter((p) => p.subscription?.payment_status === "pending");

  const stats = [
    { label: "Pacientes activos", value: activePatients.length, icon: Users, tone: "bg-brand-sky text-brand" },
    { label: "Caducados / < 7 días", value: expiredOrSoon.length, icon: ClockAlert, tone: "bg-alert-soft text-alert" },
    { label: "Pagos pendientes", value: unpaid.length, icon: CreditCard, tone: "bg-warn-soft text-warn" },
    { label: "Trabajadores fijos", value: workers.filter((w) => w.is_active).length, icon: UserCheck, tone: "bg-ok-soft text-ok" },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-navy p-6 sm:p-8 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-[#89d6f8]">
          CAT Centre · Control Total
        </p>
        <h2 className="mt-1 font-display text-3xl font-extrabold">Resumen de la plataforma</h2>
        <p className="mt-2 text-sm text-white/80">
          {zones.length} zonas corporales · {exercises.length} ejercicios distribuidos en 5 niveles de progresión.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <article key={s.label} className="cat-card p-5 space-y-3">
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${s.tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-display text-3xl font-extrabold text-navy tabular-nums">{s.value}</p>
              <p className="text-xs font-semibold text-muted">{s.label}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cat-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-navy">Requieren atención (renovación / pago)</h3>
            <button type="button" onClick={() => onNavigate("patients")} className="text-xs font-bold text-brand hover:underline cursor-pointer">
              Ver todos
            </button>
          </div>
          {expiredOrSoon.length === 0 && unpaid.length === 0 ? (
            <p className="text-sm text-muted">Todo al día. Ningún paciente caducado ni pendiente de pago.</p>
          ) : (
            <ul className="space-y-2.5">
              {Array.from(new Map([...expiredOrSoon, ...unpaid].map((p) => [p.id, p])).values())
                .slice(0, 6)
                .map((p) => {
                  const expired = isExpired(p.expires_at);
                  return (
                    <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-stone/70 px-4 py-3 text-sm">
                      <div>
                        <p className="font-bold text-navy">{p.full_name}</p>
                        <p className="text-xs text-muted tabular-nums">
                          {p.login_code} · Caduca {formatShortDate(p.expires_at, "es")}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${expired ? "bg-alert-soft text-alert" : "bg-warn-soft text-warn"}`}>
                        {expired ? "Caducado" : "Pago pendiente"}
                      </span>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        <div className="cat-card p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-navy">Acciones rápidas</h3>
          <div className="grid gap-3">
            <button type="button" onClick={() => onNavigate("appointments")} className="flex items-center justify-between rounded-2xl border border-brand/35 bg-brand-sky/40 p-4 text-left hover:bg-brand-sky cursor-pointer">
              <div>
                <p className="font-bold text-navy text-sm inline-flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-brand" aria-hidden="true" />
                  Agenda de citas web ({pendingAppointments} pendientes)
                </p>
                <p className="text-xs text-muted">Confirmar, cancelar (libera hora) o bloquear franjas</p>
              </div>
              <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onNavigate("patients")} className="flex items-center justify-between rounded-2xl border border-border-subtle p-4 text-left hover:bg-brand-sky/50 cursor-pointer">
              <div>
                <p className="font-bold text-navy text-sm">Gestionar pacientes y contraseñas</p>
                <p className="text-xs text-muted">Altas, bajas, renovaciones +2 meses y asignación</p>
              </div>
              <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onNavigate("exercises")} className="flex items-center justify-between rounded-2xl border border-border-subtle p-4 text-left hover:bg-brand-sky/50 cursor-pointer">
              <div>
                <p className="font-bold text-navy text-sm">Subir vídeos y PDFs por zona y nivel</p>
                <p className="text-xs text-muted">{zones.length} zonas × 5 niveles configurables</p>
              </div>
              <Dumbbell className="h-4 w-4 text-brand" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onNavigate("workers")} className="flex items-center justify-between rounded-2xl border border-border-subtle p-4 text-left hover:bg-brand-sky/50 cursor-pointer">
              <div>
                <p className="font-bold text-navy text-sm">Control de trabajadores (sin caducidad)</p>
                <p className="text-xs text-muted">Contraseñas fijas para el equipo clínico</p>
              </div>
              <UserCheck className="h-4 w-4 text-brand" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
