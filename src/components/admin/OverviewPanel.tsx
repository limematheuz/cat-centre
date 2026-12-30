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

const SPECIALISTS = [
  { name: "Pere", role: "Osteopatía", img: "/images/team-pere.webp" },
  { name: "Elena", role: "Dirección", img: "/images/team-elena.webp" },
  { name: "Albert", role: "Fisio", img: "/images/team-albert.webp" },
  { name: "Patrícia", role: "RPG", img: "/images/team-patricia.webp" },
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function ActiveRateRing({ pct }: { pct: number }) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6.5" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#7be3d0"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute font-display text-base font-extrabold text-white tabular-nums">
        {pct}%
      </span>
    </div>
  );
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
  const totalWeeklyLogs = bars.reduce((sum, b) => sum + b.total, 0);

  const attentionList = Array.from(
    new Map([...expiredOrSoon, ...unpaid].map((p) => [p.id, p])).values()
  ).slice(0, 5);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Immersive Health-Tracker Hero Card with Ring & Telemetry Strip */}
      <div className="relative overflow-hidden rounded-[28px] p-5 sm:p-7 text-white shadow-[0_18px_42px_rgba(13,59,102,0.2)]">
        <img
          src="/images/hero-equip-1600.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(130deg, rgba(13,59,102,0.96) 0%, rgba(16,82,110,0.9) 55%, rgba(0,139,123,0.78) 100%)",
          }}
        />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/16 px-2.5 py-0.5 font-accent text-[10px] font-bold uppercase tracking-wider text-[#B8EAE0] backdrop-blur-md">
                <Activity className="h-3 w-3" aria-hidden="true" />
                CAT Centre · Live
              </p>
              <h2 className="mt-2 font-display text-xl sm:text-3xl font-extrabold leading-tight">
                Centro de Control Clínico
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-white/80">
                {zones.length} zonas · {exercises.length} ejercicios · {activeWorkers.length} fisios activos
              </p>
            </div>
            <ActiveRateRing pct={activePct} />
          </div>

          {/* 3-Column Translucent Telemetry Strip */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/16 bg-white/12 p-2.5 backdrop-blur-md text-center">
            <div>
              <p className="font-display text-lg sm:text-xl font-extrabold tabular-nums">
                {activePatients.length}
              </p>
              <p className="text-[10px] font-semibold text-white/75">Activos</p>
            </div>
            <div className="border-x border-white/16">
              <p className="font-display text-lg sm:text-xl font-extrabold text-[#ffcf99] tabular-nums">
                {pendingAppointments}
              </p>
              <p className="text-[10px] font-semibold text-white/75">Citas pend.</p>
            </div>
            <div>
              <p className="font-display text-lg sm:text-xl font-extrabold text-[#9ff0e1] tabular-nums">
                {totalWeeklyLogs}
              </p>
              <p className="text-[10px] font-semibold text-white/75">Logs 7d</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Circular Quick-Action Buttons (Telemedicine / Revolut style) */}
      <div className="grid grid-cols-4 gap-2 sm:hidden">
        {[
          { id: "calendar", label: "Agenda", icon: CalendarClock, badge: pendingAppointments, tone: "text-navy" },
          { id: "patients", label: "Pacientes", icon: Users, badge: unpaid.length, tone: "text-brand" },
          { id: "workers", label: "Equipo", icon: UserCheck, badge: 0, tone: "text-ok" },
          { id: "exercises", label: "Ejercicios", icon: Dumbbell, badge: 0, tone: "text-navy" },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onNavigate(q.id)}
              className="flex flex-col items-center gap-1.5 cursor-pointer"
            >
              <span className="relative flex h-13 w-13 items-center justify-center rounded-full border border-[#dce5ed] bg-white shadow-[0_6px_18px_rgba(13,59,102,0.06)] transition-transform active:scale-95">
                <Icon className={`h-5 w-5 ${q.tone}`} aria-hidden="true" />
                {q.badge > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#ff4d4f] px-1 text-[9px] font-extrabold text-white ring-2 ring-[#f4f7f9] tabular-nums">
                    {q.badge}
                  </span>
                )}
              </span>
              <span className="font-accent text-[11px] font-semibold text-navy">
                {q.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2x2 / 4-col Crisp White Telemetry KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
            <article key={s.label} className="cat-telemed-card rounded-[24px] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${s.tone}`}>
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-navy tabular-nums">
                  {s.value}
                </p>
              </div>
              <p className="text-xs font-semibold text-muted">{s.label}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#edf1f5]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-navy to-brand"
                  style={{ width: `${Math.max(s.value > 0 ? 18 : 0, s.bar)}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Main Content Cards: Adherence + Attention + Specialists */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Global Patient Adherence Chart */}
        <div className="cat-telemed-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-extrabold text-navy">
                Adherencia global (7d)
              </h3>
              <p className="text-xs text-muted">Ejercicios registrados</p>
            </div>
            <span className="rounded-full bg-brand-sky px-2.5 py-1 font-accent text-[11px] font-bold text-navy tabular-nums">
              {totalWeeklyLogs} total
            </span>
          </div>
          <div className="grid grid-cols-7 items-end gap-2 h-36 pt-2">
            {bars.map((b) => (
              <div key={b.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="font-accent text-[10px] font-bold text-navy tabular-nums">
                  {b.total > 0 ? b.total : ""}
                </span>
                <div className="flex w-full max-w-[30px] flex-1 items-end overflow-hidden rounded-full bg-[#edf1f5]">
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

        {/* Telemedicine-Style Attention Queue */}
        <div className="cat-telemed-card rounded-[26px] p-5 space-y-3.5">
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
            <ul className="space-y-2.5">
              {attentionList.map((p) => {
                const expired = isExpired(p.expires_at);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate("patients")}
                      className="flex w-full items-center gap-3 rounded-2xl border border-[#e7edf2] bg-[#f8fafc] p-2.5 text-left transition-colors hover:bg-brand-sky/45 cursor-pointer"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                        {getInitials(p.full_name) || "P"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-navy">{p.full_name}</p>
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
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Team Specialists + Desktop Quick Links */}
        <div className="cat-telemed-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-navy">Especialistas CAT</h3>
            <button
              type="button"
              onClick={() => onNavigate("workers")}
              className="text-xs font-bold text-brand hover:underline cursor-pointer"
            >
              Equipo
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SPECIALISTS.map((sp) => (
              <div key={sp.name} className="flex flex-col items-center gap-1 text-center">
                <div className="relative">
                  <img
                    src={sp.img}
                    alt={sp.name}
                    width={52}
                    height={52}
                    className="h-12 w-12 rounded-2xl object-cover object-top border border-[#e3eaf0] shadow-xs"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-ok ring-2 ring-white" />
                </div>
                <p className="truncate w-full text-[11px] font-bold text-navy leading-tight">{sp.name}</p>
                <p className="truncate w-full text-[9px] font-medium text-muted">{sp.role}</p>
              </div>
            ))}
          </div>

          <div className="hidden sm:block space-y-2 pt-2 border-t border-[#e8eef3]">
            <button
              type="button"
              onClick={() => onNavigate("calendar")}
              className="flex w-full items-center justify-between rounded-2xl bg-navy p-3 text-left text-white hover:bg-navy-soft cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold">
                <CalendarClock className="h-4 w-4 text-[#7be3d0]" aria-hidden="true" />
                Calendario ({pendingAppointments} pend.)
              </span>
              <ArrowRight className="h-4 w-4 text-[#7be3d0]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("patients")}
              className="flex w-full items-center justify-between rounded-2xl border border-[#e2e9ef] bg-[#f8fafc] p-3 text-left hover:bg-brand-sky cursor-pointer"
            >
              <span className="text-xs font-bold text-navy">Pacientes y accesos</span>
              <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
