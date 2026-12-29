import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  ShieldAlert,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { adminExercisesRepository } from "@/repositories/admin-exercises.repository";
import { appointmentRepository } from "@/repositories/appointment.repository";
import { routinesRepository } from "@/repositories/routines.repository";
import type {
  BodyZone,
  ExerciseItem,
  PatientOverviewRow,
  StaffRoutinePatientRow,
  UserProfile,
} from "@/lib/types";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OverviewPanel } from "./OverviewPanel";
import { PatientsPanel } from "./PatientsPanel";
import { WorkerRoutinesPanel } from "./WorkerRoutinesPanel";
import { WorkersPanel } from "./WorkersPanel";
import { ExercisesPanel } from "./ExercisesPanel";
import { ReviewsPanel } from "./ReviewsPanel";
import { ProfilePanel } from "./ProfilePanel";
import { CredentialsDialog, type IssuedCredentials } from "./CredentialsDialog";
import { PatientAssignmentsDialog } from "./PatientAssignmentsDialog";
import { EventCalendarApp } from "@/components/calendar/EventCalendarApp";
import { MobileFloatingDock } from "@/components/portal/MobileFloatingDock";

type StaffTab =
  | "overview"
  | "calendar"
  | "appointments"
  | "patients"
  | "routines"
  | "workers"
  | "exercises"
  | "reviews"
  | "profile";

interface NavItem {
  id: StaffTab;
  label: string;
  group: "Principal" | "Gestión" | "Cuenta";
  icon: typeof LayoutDashboard;
}

const ADMIN_NAV: NavItem[] = [
  { id: "overview", label: "Resumen", group: "Principal", icon: LayoutDashboard },
  { id: "calendar", label: "Calendario", group: "Principal", icon: CalendarDays },
  { id: "patients", label: "Pacientes", group: "Gestión", icon: Users },
  { id: "workers", label: "Trabajadores", group: "Gestión", icon: UserCheck },
  { id: "exercises", label: "Ejercicios (7×5)", group: "Gestión", icon: Dumbbell },
  { id: "reviews", label: "Reseñas", group: "Gestión", icon: Star },
];

const WORKER_NAV: NavItem[] = [
  { id: "calendar", label: "Calendario", group: "Principal", icon: CalendarDays },
  { id: "routines", label: "Rutinas pacientes", group: "Gestión", icon: Users },
  { id: "exercises", label: "Biblioteca (7×5)", group: "Gestión", icon: Dumbbell },
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function DashboardShell({
  profile,
  onProfileChange,
  onLogout,
}: {
  profile: UserProfile;
  onProfileChange: (p: UserProfile) => void;
  onLogout: () => void;
}) {
  const { open, isMobile, setOpenMobile } = useSidebar();
  const collapsed = !open && !isMobile;
  const isAdmin = profile.role === "admin";
  const navItems = isAdmin ? ADMIN_NAV : WORKER_NAV;

  const [activeTab, setActiveTab] = useState<StaffTab>(isAdmin ? "overview" : "calendar");
  const [allUsers, setAllUsers] = useState<PatientOverviewRow[]>([]);
  const [routinePatients, setRoutinePatients] = useState<StaffRoutinePatientRow[]>([]);
  const [zones, setZones] = useState<BodyZone[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [issuedCreds, setIssuedCreds] = useState<IssuedCredentials | null>(null);
  const [convertedPatient, setConvertedPatient] = useState<{ id: string; full_name: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawTab = params.get("tab") as StaffTab | null;
    if (rawTab === "appointments") {
      setActiveTab("calendar");
    } else if (rawTab === "profile" || (rawTab && navItems.some((n) => n.id === rawTab))) {
      setActiveTab(rawTab);
    } else {
      setActiveTab(isAdmin ? "overview" : "calendar");
    }
  }, [isAdmin]);

  async function refreshAll() {
    setLoadError(null);
    try {
      if (isAdmin) {
        const [usersData, exData, apptsData] = await Promise.all([
          adminUsersRepository.listAllUsers(),
          adminExercisesRepository.listZonesAndExercises(),
          appointmentRepository.listStaffAppointments().catch(() => []),
        ]);
        setAllUsers(usersData);
        setZones(exData.zones);
        setExercises(exData.exercises);
        setPendingAppointments(apptsData.filter((a) => a.status === "pending").length);
      } else {
        const [rosterData, exData, apptsData] = await Promise.all([
          routinesRepository.listPatientsForRoutines(),
          adminExercisesRepository.listZonesAndExercises(),
          appointmentRepository.listStaffAppointments().catch(() => []),
        ]);
        setRoutinePatients(rosterData);
        setZones(exData.zones);
        setExercises(exData.exercises);
        setPendingAppointments(apptsData.filter((a) => a.status === "pending").length);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Error cargando datos.");
    }
  }

  useEffect(() => {
    refreshAll();
  }, [profile.id, profile.role]);

  function changeTab(tab: StaffTab) {
    const resolved: StaffTab = tab === "appointments" ? "calendar" : tab;
    if (resolved !== "profile" && !navItems.some((n) => n.id === resolved)) return;
    setActiveTab(resolved);
    setOpenMobile(false);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", resolved);
    window.history.replaceState({}, "", url.toString());
  }

  const groupedNav = useMemo(() => {
    const groups: Array<{ label: NavItem["group"]; items: NavItem[] }> = [];
    for (const label of ["Principal", "Gestión"] as const) {
      const items = navItems.filter((n) => n.group === label);
      if (items.length > 0) groups.push({ label, items });
    }
    return groups;
  }, [navItems]);

  const patients = allUsers.filter((u) => u.role === "patient");
  const workers = allUsers.filter((u) => u.role === "worker");
  const activeLabel =
    activeTab === "profile"
      ? "Mi perfil"
      : (navItems.find((n) => n.id === activeTab)?.label ?? "Dashboard");

  return (
    <>
      <Sidebar>
        <SidebarHeader className="border-b border-white/12">
          <button
            type="button"
            onClick={() => changeTab(isAdmin ? "overview" : "calendar")}
            className={`flex items-center gap-3 cursor-pointer ${collapsed ? "justify-center" : ""}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface p-1 shadow-xs">
              <img
                src="/brand/cat-isotipo-color.svg"
                alt="CAT Centre"
                width={32}
                height={32}
                className="h-full w-full object-contain"
              />
            </span>
            {!collapsed && (
              <div className="text-left min-w-0">
                <p className="truncate font-display text-sm font-extrabold leading-tight text-white">
                  CAT Centre
                </p>
                <p className="truncate text-[11px] font-semibold text-[#89d6f8]">
                  {isAdmin ? "Panel Dirección" : "Panel Fisioterapeuta"}
                </p>
              </div>
            )}
          </button>
        </SidebarHeader>

        <SidebarContent>
          {groupedNav.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.label}
                        onClick={() => changeTab(item.id)}
                      >
                        <Icon aria-hidden="true" />
                        {!collapsed && <span className="flex-1 truncate text-left">{item.label}</span>}
                        {!collapsed && item.id === "calendar" && pendingAppointments > 0 && (
                          <span className="rounded-full bg-amber px-2 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                            {pendingAppointments}
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <a
            href="/"
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white ${
              collapsed ? "justify-center px-0" : ""
            }`}
            title="Ver web pública"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Ver web pública</span>}
          </a>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0">
        {/* Desktop Sticky Header (HIDDEN on mobile — all controls live inside Floating Glass Dock) */}
        <header className="sticky top-0 z-20 hidden lg:flex h-[var(--header-height)] shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface/90 px-5 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <span className="h-5 w-px bg-border-subtle" aria-hidden="true" />
            <h1 className="truncate font-display text-sm sm:text-base font-extrabold text-navy">
              {activeLabel}
            </h1>
            <Badge variant={isAdmin ? "navy" : "sky"} className="hidden sm:inline-flex">
              {isAdmin ? "Admin" : "Trabajador"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications Bell Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="relative rounded-lg" aria-label="Notificaciones">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {pendingAppointments > 0 && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber ring-2 ring-surface" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 rounded-2xl p-4">
                <p className="font-display text-sm font-extrabold text-navy">Notificaciones</p>
                <p className="mt-1 text-xs text-muted">
                  {pendingAppointments > 0
                    ? `Tienes ${pendingAppointments} ${pendingAppointments === 1 ? "cita pendiente" : "citas pendientes"} de confirmar en el calendario.`
                    : "Todo al día. No hay citas pendientes de revisión."}
                </p>
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => changeTab("calendar")}
                >
                  Abrir calendario
                </Button>
              </PopoverContent>
            </Popover>

            <span className="hidden sm:block h-5 w-px bg-border-subtle" aria-hidden="true" />

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-surface-alt cursor-pointer"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{getInitials(profile.full_name) || "CC"}</AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline max-w-[140px] truncate text-xs font-bold text-navy">
                    {profile.full_name}
                  </span>
                  <ChevronDown className="hidden md:block h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate font-display text-sm font-bold text-navy">
                    {profile.full_name}
                  </p>
                  <p className="truncate font-mono text-[11px] font-normal text-muted">
                    {profile.auth_email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => changeTab("profile")}>
                  <CircleUserRound aria-hidden="true" />
                  Mi perfil
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-alert focus:bg-alert-soft focus:text-alert"
                >
                  <LogOut aria-hidden="true" />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto px-3 pt-4 pb-28 sm:px-5 lg:p-6">
          {loadError && (
            <p className="mb-4 rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
              {loadError}
            </p>
          )}

          {activeTab === "overview" && isAdmin && (
            <OverviewPanel
              patients={patients}
              workers={workers}
              zones={zones}
              exercises={exercises}
              pendingAppointments={pendingAppointments}
              onNavigate={(t) => changeTab(t as StaffTab)}
            />
          )}

          {activeTab === "calendar" && (
            <EventCalendarApp
              currentUserId={profile.id}
              canDeleteAppointments={isAdmin}
              onPendingCountChange={setPendingAppointments}
              onPatientConverted={(creds, patientId, fullName) => {
                refreshAll();
                if (creds) setIssuedCreds(creds);
                else setConvertedPatient({ id: patientId, full_name: fullName });
              }}
            />
          )}

          {activeTab === "patients" && isAdmin && (
            <PatientsPanel
              patients={patients}
              zones={zones}
              exercises={exercises}
              currentUserId={profile.id}
              onRefresh={refreshAll}
              onShowCredentials={setIssuedCreds}
            />
          )}

          {activeTab === "routines" && !isAdmin && (
            <WorkerRoutinesPanel
              patients={routinePatients}
              zones={zones}
              exercises={exercises}
              currentUserId={profile.id}
              onRefresh={refreshAll}
              onShowCredentials={setIssuedCreds}
            />
          )}

          {activeTab === "workers" && isAdmin && (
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
              readOnly={!isAdmin}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === "reviews" && isAdmin && <ReviewsPanel />}

          {activeTab === "profile" && (
            <ProfilePanel
              profile={profile}
              onProfileUpdated={onProfileChange}
            />
          )}
        </div>
      </SidebarInset>

      {/* Ownet-Style Mobile Floating Frosted-Glass Dock for Admin & Worker */}
      <MobileFloatingDock
        items={(isAdmin
          ? [
              { id: "overview", label: "Resumen", icon: LayoutDashboard },
              { id: "calendar", label: "Agenda", icon: CalendarDays, badge: pendingAppointments },
              { id: "patients", label: "Pacientes", icon: Users },
              { id: "exercises", label: "Ejercicios", icon: Dumbbell },
            ]
          : [
              { id: "calendar", label: "Agenda", icon: CalendarDays, badge: pendingAppointments },
              { id: "routines", label: "Rutinas", icon: Users },
              { id: "exercises", label: "Biblioteca", icon: Dumbbell },
            ]
        )}
        activeId={activeTab}
        onSelect={(id) => changeTab(id as StaffTab)}
        userName={profile.full_name}
        userSub={profile.auth_email}
        initials={getInitials(profile.full_name) || "CC"}
        onOpenProfile={() => changeTab("profile")}
        onLogout={onLogout}
        pendingCount={pendingAppointments}
        onOpenNotifications={() => changeTab("calendar")}
      />

      <CredentialsDialog credentials={issuedCreds} onClose={() => setIssuedCreds(null)} />

      <PatientAssignmentsDialog
        patient={
          convertedPatient
            ? {
                id: convertedPatient.id,
                full_name: convertedPatient.full_name,
                assignments: [],
              }
            : null
        }
        zones={zones}
        exercises={exercises}
        assignedBy={profile.id}
        onClose={() => setConvertedPatient(null)}
        onSaved={refreshAll}
      />
    </>
  );
}

export function StaffDashboardView({
  profile,
  onProfileChange,
  onLogout,
}: {
  profile: UserProfile;
  onProfileChange: (p: UserProfile) => void;
  onLogout: () => void;
}) {
  return (
    <SidebarProvider defaultOpen={true}>
      <DashboardShell
        profile={profile}
        onProfileChange={onProfileChange}
        onLogout={onLogout}
      />
    </SidebarProvider>
  );
}

export function AdminDashboard() {
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    authRepository
      .getSessionUser()
      .then((user) => setProfile(user))
      .finally(() => setBooting(false));
  }, []);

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
  }

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas font-semibold text-navy">
        Cargando panel clínico...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5 py-12">
        <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-surface p-8 shadow-xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy p-1.5">
              <LockKeyhole className="h-6 w-6 text-[#89d6f8]" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-extrabold text-navy">Panel CAT Centre</h1>
              <p className="text-xs text-muted">Acceso dirección y equipo clínico</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adm-user" className="cat-label">Correo o usuario</label>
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
            <a href="/portal/" className="underline hover:text-brand">
              ¿Eres paciente? Ir al portal de ejercicios
            </a>
          </p>
        </div>
      </div>
    );
  }

  if (profile.role === "patient") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5">
        <div className="max-w-md space-y-4 rounded-3xl border border-alert-border bg-surface p-8 text-center shadow-lg">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-alert-soft text-alert">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold text-navy">Acceso restringido</h1>
          <p className="text-sm text-muted">
            Tu cuenta de paciente (<strong>{profile.login_code}</strong>) solo tiene acceso a tu área privada de ejercicios.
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

  return (
    <SidebarProvider defaultOpen={true}>
      <DashboardShell
        profile={profile}
        onProfileChange={setProfile}
        onLogout={handleLogout}
      />
    </SidebarProvider>
  );
}
