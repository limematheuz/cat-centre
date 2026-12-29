import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarClock,
  Users,
  UserCheck,
  Dumbbell,
  Star,
  CircleUserRound,
  LogOut,
  ExternalLink,
  Menu,
  X,
  LockKeyhole,
  ShieldAlert,
} from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { adminExercisesRepository } from "@/repositories/admin-exercises.repository";
import { appointmentRepository } from "@/repositories/appointment.repository";
import type { BodyZone, ExerciseItem, PatientOverviewRow, UserProfile } from "@/lib/types";
import { OverviewPanel } from "./OverviewPanel";
import { AppointmentsPanel } from "./AppointmentsPanel";
import { PatientsPanel } from "./PatientsPanel";
import { WorkersPanel } from "./WorkersPanel";
import { ExercisesPanel } from "./ExercisesPanel";
import { ReviewsPanel } from "./ReviewsPanel";
import { ProfilePanel } from "./ProfilePanel";
import { CredentialsDialog, type IssuedCredentials } from "./CredentialsDialog";

type AdminTab = "overview" | "appointments" | "patients" | "workers" | "exercises" | "reviews" | "profile";

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Resumen", icon: LayoutDashboard },
  { id: "appointments", label: "Citas / Agenda", icon: CalendarClock },
  { id: "patients", label: "Pacientes", icon: Users },
  { id: "workers", label: "Trabajadores", icon: UserCheck },
  { id: "exercises", label: "Ejercicios (7×5)", icon: Dumbbell },
  { id: "reviews", label: "Reseñas", icon: Star },
  { id: "profile", label: "Perfil", icon: CircleUserRound },
];

export function AdminDashboard() {
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Login form state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Data state
  const [allUsers, setAllUsers] = useState<PatientOverviewRow[]>([]);
  const [zones, setZones] = useState<BodyZone[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [issuedCreds, setIssuedCreds] = useState<IssuedCredentials | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tab") as AdminTab | null;
    if (t && NAV_ITEMS.some((n) => n.id === t)) setActiveTab(t);

    authRepository
      .getSessionUser()
      .then((user) => setProfile(user))
      .finally(() => setBooting(false));
  }, []);

  async function refreshAll() {
    setLoadError(null);
    try {
      const [usersData, exData, apptsData] = await Promise.all([
        adminUsersRepository.listAllUsers(),
        adminExercisesRepository.listZonesAndExercises(),
        appointmentRepository.listStaffAppointments().catch(() => []),
      ]);
      setAllUsers(usersData);
      setZones(exData.zones);
      setExercises(exData.exercises);
      setPendingAppointments(apptsData.filter((a) => a.status === "pending").length);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Error cargando datos.");
    }
  }

  useEffect(() => {
    if (profile?.role === "admin") refreshAll();
  }, [profile]);

  function changeTab(tab: AdminTab) {
    setActiveTab(tab);
    setSidebarOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState({}, "", url.toString());
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    const { profile: p, error } = await authRepository.signIn(identifier, password);
    setLoggingIn(false);
    if (error || !p) {
      setLoginError(error ?? "Credenciales incorrectas.");
      return;
    }
    setProfile(p);
  }

  async function handleLogout() {
    await authRepository.signOut();
    setProfile(null);
    setAllUsers([]);
  }

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas text-navy font-semibold">
        Cargando panel de administración...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5 py-12">
        <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy p-1.5">
              <LockKeyhole className="h-6 w-6 text-[#89d6f8]" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold text-navy">Admin CAT Centre</h1>
              <p className="text-xs text-muted">Acceso exclusivo dirección clínica</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adm-user" className="cat-label">Correo o usuario administrador</label>
              <input
                id="adm-user"
                name="username"
                autoComplete="username"
                spellCheck={false}
                required
                placeholder="cat.centre.cat@gmail.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="cat-input"
              />
            </div>
            <div>
              <label htmlFor="adm-pass" className="cat-label">Contraseña</label>
              <input
                id="adm-pass"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="cat-input"
              />
            </div>
            {loginError && (
              <p className="rounded-xl bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
                {loginError}
              </p>
            )}
            <button type="submit" disabled={loggingIn} className="cat-btn-secondary w-full py-3">
              {loggingIn ? "Entrando..." : "Iniciar sesión"}
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-muted">
            <a href="/portal/" className="underline hover:text-brand">¿Eres paciente o trabajador? Ir al portal</a>
          </p>
        </div>
      </div>
    );
  }

  if (profile.role !== "admin") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5">
        <div className="max-w-md rounded-3xl border border-alert-border bg-surface p-8 text-center space-y-4 shadow-lg">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alert-soft text-alert">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold text-navy">Acceso restringido</h1>
          <p className="text-sm text-muted">
            Tu cuenta (<strong>{profile.login_code}</strong>) no tiene permisos de administrador.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <a href="/portal/" className="cat-btn-primary text-sm">Ir a mis ejercicios</a>
            <button type="button" onClick={handleLogout} className="cat-btn-danger-soft text-sm">
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  const patients = allUsers.filter((u) => u.role === "patient");
  const workers = allUsers.filter((u) => u.role === "worker");

  return (
    <div className="flex min-h-dvh bg-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-border-subtle bg-navy text-white p-5">
        <div className="flex items-center gap-3 pb-6 border-b border-white/15">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white p-1">
            <img src="/brand/cat-isotipo-color.svg" alt="CAT Centre" width={36} height={36} className="h-full w-full object-contain" />
          </span>
          <div>
            <p className="font-display text-base font-bold leading-tight">CAT Centre</p>
            <p className="text-[11px] text-[#89d6f8]">Panel Admin</p>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1.5" aria-label="Menú administración">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => changeTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  active ? "bg-brand-bright text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.id === "appointments" && pendingAppointments > 0 && (
                  <span className="rounded-full bg-amber px-2 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                    {pendingAppointments}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 pt-4 border-t border-white/15">
          <a href="/portal/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver portal pacientes
          </a>
          <a href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver web pública
          </a>
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-navy/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-navy text-white p-5 flex flex-col">
            <div className="flex items-center justify-between pb-5 border-b border-white/15">
              <p className="font-display font-bold">CAT Centre Admin</p>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1 cursor-pointer">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="mt-5 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => changeTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                      activeTab === item.id ? "bg-brand-bright text-white" : "text-white/80"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border-subtle bg-surface/95 px-4 py-3 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-navy hover:bg-stone lg:hidden cursor-pointer"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="font-display text-lg font-bold text-navy">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => changeTab("profile")} className="hidden sm:inline-flex cat-btn-tertiary py-1.5 px-3 text-xs">
              <CircleUserRound className="h-4 w-4" aria-hidden="true" />
              {profile.login_code}
            </button>
            <button type="button" onClick={handleLogout} className="cat-btn-danger-soft py-1.5 px-3 text-xs">
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Salir
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {loadError && (
            <p className="mb-6 rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
              {loadError}
            </p>
          )}

          {activeTab === "overview" && (
            <OverviewPanel
              patients={patients}
              workers={workers}
              zones={zones}
              exercises={exercises}
              pendingAppointments={pendingAppointments}
              onNavigate={(t) => changeTab(t as AdminTab)}
            />
          )}
          {activeTab === "appointments" && (
            <AppointmentsPanel
              canDelete={true}
              currentUserId={profile.id}
              onCountChange={setPendingAppointments}
            />
          )}
          {activeTab === "patients" && (
            <PatientsPanel
              patients={patients}
              zones={zones}
              exercises={exercises}
              onRefresh={refreshAll}
              onShowCredentials={setIssuedCreds}
            />
          )}
          {activeTab === "workers" && (
            <WorkersPanel
              workers={workers}
              onRefresh={refreshAll}
              onShowCredentials={setIssuedCreds}
            />
          )}
          {activeTab === "exercises" && (
            <ExercisesPanel
              zones={zones}
              exercises={exercises}
              onRefresh={refreshAll}
            />
          )}
          {activeTab === "reviews" && <ReviewsPanel />}
          {activeTab === "profile" && <ProfilePanel profile={profile} />}
        </main>
      </div>

      <CredentialsDialog credentials={issuedCreds} onClose={() => setIssuedCreds(null)} />
    </div>
  );
}
