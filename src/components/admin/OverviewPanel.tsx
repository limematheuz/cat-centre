import {
  Activity,
  ArrowRight,
  CalendarClock,
  ClockAlert,
  CreditCard,
  Dumbbell,
  UserCheck,
  Users,
} from "lucide-react";
import { formatShortDate, getRemainingDays, isExpired } from "@/lib/auth-identifier";
import type { BodyZone, ExerciseItem, PatientOverviewRow } from "@/lib/types";

interface Props {
  patients: PatientOverviewRow[];
  workers: PatientOverviewRow[];
  zones: BodyZone[];
  exercises: ExerciseItem[];
  pendingAppointments?: number;
  onNavigate: (tab: string) => void;
}

export function OverviewPanel({
  patients,
  workers,
  zones,
  exercises,
  pendingAppointments = 0,
  onNavigate,
}: Props) {
  const activePatients = patients.filter((p) => p.is_active && !isExpired(p.expires_at));
  const expiredOrSoon = patients.filter((p) => {
    if (!p.is_active) return false;
    const d = getRemainingDays(p.expires_at);
    return d !== null && d <= 7;
  });
  const unpaid = patients.filter((p) => p.subscription?.payment_status === "pending");
  const activeWorkers = workers.filter((w) => w.is_active);
  const activePct = patients.length > 0 ? Math.round((activePatients.length / patients.length) * 100) : 0;

  // Weekly exercise log counts across all patients
  const bars = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("es-ES", { weekday: "short" })
      .format(d)
      .slice(0, 2)
      .toUpperCase();
    const total = patients.reduce(
      (sum, p) => sum + (p.recentLogs ?? []).filter((l) => l.completed_date === key).length,
      0
    );
    return { key, label, total };
  });
  const maxBar = Math.max(1, ...bars.map((b) => b.total));

  const attentionList = Array.from(
    new Map([...expiredOrSoon, ...unpaid].map((p) => [p.id, p])).values()
  ).slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Photo + Gradient Aurora Bento Hero */}
      <div className="relative overflow-hidden rounded-[32px] p-6 sm:p-8 text-white shadow-[0_22px_50px_rgba(13,59,102,0.22)]">
        <img
          src="/images/hero-equip-1600.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, rgba(13,59,102,0.96) 0%, rgba(16,80,108,0.88) 55%, rgba(0,139,123,0.72) 100%)",
          }}
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-accent text-[11px] font-bold uppercase tracking-wider text-[#B8EAE0] backdrop-blur-md">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              CAT Centre · Torroella de Montgrí
            </p>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
              Centro de Control Clínico
            </h2>
            <p className="mt-1.5 text-sm text-white/80">
              {zones.length} zonas corporales · {exercises.length} ejercicios en 5 niveles · {activeWorkers.length} especialistas activos.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/14 px-4 py-3 backdrop-blur-md border border-white/15 shrink-0">
            <div>
              <p className="text-[10px] font-bold uppercase text-white/75">Tasa activos</p>
              <p className="font-display text-2xl font-extrabold tabular-nums">{activePct}%</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-[10px] font-bold uppercase text-white/75">Citas pend.</p>
              <p className="font-display text-2xl font-extrabold text-[#ffcf99] tabular-nums">
                {pendingAppointments}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bento KPI Row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Pacientes activos",
            value: activePatients.length,
            icon: Users,
            tone: "bg-brand-sky text-brand",
            bar: activePct,
          },
          {
            label: "Caducan < 7 días",
            value: expiredOrSoon.length,
            icon: ClockAlert,
            tone: "bg-alert-soft text-alert",
            bar: patients.length ? Math.round((expiredOrSoon.length / patients.length) * 100) : 0,
          },
          {
            label: "Pagos pendientes",
            value: unpaid.length,
            icon: CreditCard,
            tone: "bg-warn-soft text-warn",
            bar: patients.length ? Math.round((unpaid.length / patients.length) * 100) : 0,
          },
          {
            label: "Equipo activo",
            value: activeWorkers.length,
            icon: UserCheck,
            tone: "bg-ok-soft text-ok",
            bar: workers.length ? Math.round((activeWorkers.length / workers.length) * 100) : 0,
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <article key={s.label} className="cat-bento-glass rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${s.tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="font-display text-3xl font-extrabold text-navy tabular-nums">
                  {s.value}
                </p>
              </div>
              <p className="text-xs font-bold text-muted">{s.label}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-alt">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-navy to-brand"
                  style={{ width: `${Math.max(s.value > 0 ? 15 : 0, s.bar)}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Charts + Attention + Quick Actions Bento Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Global Patient Adherence Chart */}
        <div className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-base font-extrabold text-navy">
              Adherencia global (7 días)
            </h3>
            <p className="text-xs text-muted">Ejercicios registrados por tus pacientes</p>
          </div>
          <div className="grid grid-cols-7 items-end gap-2 h-40 pt-2">
            {bars.map((b) => (
              <div key={b.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="font-accent text-[10px] font-bold text-navy tabular-nums">
                  {b.total > 0 ? b.total : ""}
                </span>
                <div className="flex w-full max-w-[30px] flex-1 items-end overflow-hidden rounded-full bg-surface-alt">
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-navy via-brand to-brand-bright transition-all duration-500"
                    style={{ height: `${b.total > 0 ? Math.max(18, Math.round((b.total / maxBar) * 100)) : 0}%` }}
                  />
                </div>
                <span className="font-accent text-[10px] font-bold text-muted">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Attention Queue */}
        <div className="rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-navy">
              Requieren atención
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("patients")}
              className="text-xs font-bold text-brand hover:underline cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          {attentionList.length === 0 ? (
            <p className="rounded-2xl bg-ok-soft p-5 text-center text-xs font-bold text-ok">
              Todo al día. Sin pagos pendientes ni cuentas por caducar.
            </p>
          ) : (
            <ul className="space-y-2">
              {attentionList.map((p) => {
                const expired = isExpired(p.expires_at);
                return (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-canvas px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-navy">{p.full_name}</p>
                      <p className="truncate text-[11px] text-muted tabular-nums">
                        Caduca {formatShortDate(p.expires_at, "es")}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        expired ? "bg-alert-soft text-alert" : "bg-warn-soft text-warn"
                      }`}
                    >
                      {expired ? "Caducado" : "Pendiente"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Quick Actions */}
        <div className="cat-bento-glass rounded-3xl p-5 space-y-3">
          <h3 className="font-display text-base font-extrabold text-navy">Acciones rápidas</h3>
          <button
            type="button"
            onClick={() => onNavigate("calendar")}
            className="flex w-full items-center justify-between rounded-2xl bg-navy p-3.5 text-left text-white hover:bg-navy-soft cursor-pointer"
          >
            <div>
              <p className="font-bold text-xs inline-flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-[#7be3d0]" aria-hidden="true" />
                Calendario ({pendingAppointments} pend.)
              </p>
              <p className="text-[11px] text-white/75">Mes, Semana, Día, Agenda</p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#7be3d0]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("patients")}
            className="flex w-full items-center justify-between rounded-2xl border border-border-subtle bg-surface p-3.5 text-left hover:bg-brand-sky cursor-pointer"
          >
            <div>
              <p className="font-bold text-navy text-xs">Pacientes y accesos</p>
              <p className="text-[11px] text-muted">Altas, pagos y rutinas</p>
            </div>
            <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("exercises")}
            className="flex w-full items-center justify-between rounded-2xl border border-border-subtle bg-surface p-3.5 text-left hover:bg-brand-sky cursor-pointer"
          >
            <div>
              <p className="font-bold text-navy text-xs inline-flex items-center gap-1.5">
                <Dumbbell className="h-4 w-4 text-brand" aria-hidden="true" />
                Biblioteca 7×5
              </p>
              <p className="text-[11px] text-muted">Vídeos y guías PDF</p>
            </div>
            <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
