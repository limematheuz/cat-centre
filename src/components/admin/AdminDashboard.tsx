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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageMenu } from "@/components/ui/language-menu";
import {
  type BellEntry,
  NotificationBellPopover,
  ToastProvider,
} from "@/components/ui/toast";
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
import type { Locale } from "@/data/therapies";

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

const STAFF_COPY: Record<
  Locale,
  {
    panelAdmin: string;
    panelWorker: string;
    roleAdmin: string;
    roleWorker: string;
    viewPublic: string;
    notifications: string;
    openCalendar: string;
    pendingText: (n: number) => string;
    allClearText: string;
    myProfile: string;
    logout: string;
    groups: { Principal: string; Gestión: string };
    nav: Record<string, string>;
    dock: Record<string, string>;
  }
> = {
  ca: {
    panelAdmin: "Panell Direcció",
    panelWorker: "Panell Fisioterapeuta",
    roleAdmin: "Admin",
    roleWorker: "Treballador",
    viewPublic: "Veure web públic",
    notifications: "Notificacions",
    openCalendar: "Obrir calendari",
    pendingText: (n) =>
      n === 1
        ? "Tens 1 cita pendent de confirmar al calendari."
        : `Tens ${n} cites pendents de confirmar al calendari.`,
    allClearText: "Tot al dia. No hi ha cites pendents de revisió.",
    myProfile: "El meu perfil",
    logout: "Tancar sessió",
    groups: { Principal: "Principal", Gestión: "Gestió" },
    nav: {
      overview: "Resum",
      calendar: "Calendari",
      patients: "Pacients",
      routines: "Rutines pacients",
      workers: "Treballadors",
      exercises: "Exercicis (7×5)",
      exercisesWorker: "Biblioteca (7×5)",
      reviews: "Ressenyes",
    },
    dock: {
      overview: "Resum",
      calendar: "Agenda",
      patients: "Pacients",
      routines: "Rutines",
      exercises: "Exercicis",
      exercisesWorker: "Biblioteca",
    },
  },
  es: {
    panelAdmin: "Panel Dirección",
    panelWorker: "Panel Fisioterapeuta",
    roleAdmin: "Admin",
    roleWorker: "Trabajador",
    viewPublic: "Ver web pública",
    notifications: "Notificaciones",
    openCalendar: "Abrir calendario",
    pendingText: (n) =>
      n === 1
        ? "Tienes 1 cita pendiente de confirmar en el calendario."
        : `Tienes ${n} citas pendientes de confirmar en el calendario.`,
    allClearText: "Todo al día. No hay citas pendientes de revisión.",
    myProfile: "Mi perfil",
    logout: "Cerrar sesión",
    groups: { Principal: "Principal", Gestión: "Gestión" },
    nav: {
      overview: "Resumen",
      calendar: "Calendario",
      patients: "Pacientes",
      routines: "Rutinas pacientes",
      workers: "Trabajadores",
      exercises: "Ejercicios (7×5)",
      exercisesWorker: "Biblioteca (7×5)",
      reviews: "Reseñas",
    },
    dock: {
      overview: "Resumen",
      calendar: "Agenda",
      patients: "Pacientes",
      routines: "Rutinas",
      exercises: "Ejercicios",
      exercisesWorker: "Biblioteca",
    },
  },
  en: {
    panelAdmin: "Admin Panel",
    panelWorker: "Physio Panel",
    roleAdmin: "Admin",
    roleWorker: "Staff",
    viewPublic: "View public site",
    notifications: "Notifications",
    openCalendar: "Open calendar",
    pendingText: (n) =>
      n === 1
        ? "You have 1 pending appointment awaiting confirmation."
        : `You have ${n} pending appointments awaiting confirmation.`,
    allClearText: "All caught up. No pending appointments to review.",
    myProfile: "My profile",
    logout: "Sign out",
    groups: { Principal: "Main", Gestión: "Management" },
    nav: {
      overview: "Overview",
      calendar: "Calendar",
      patients: "Patients",
      routines: "Patient routines",
      workers: "Staff",
      exercises: "Exercises (7×5)",
      exercisesWorker: "Library (7×5)",
      reviews: "Reviews",
    },
    dock: {
      overview: "Overview",
      calendar: "Agenda",
      patients: "Patients",
      routines: "Routines",
      exercises: "Exercises",
      exercisesWorker: "Library",
    },
  },
  fr: {
    panelAdmin: "Espace Direction",
    panelWorker: "Espace Kiné",
    roleAdmin: "Admin",
    roleWorker: "Équipe",
    viewPublic: "Voir le site public",
    notifications: "Notifications",
    openCalendar: "Ouvrir le calendrier",
    pendingText: (n) =>
      n === 1
        ? "Vous avez 1 rendez-vous en attente de confirmation."
        : `Vous avez ${n} rendez-vous en attente de confirmation.`,
    allClearText: "Tout est à jour. Aucun rendez-vous en attente.",
    myProfile: "Mon profil",
    logout: "Déconnexion",
    groups: { Principal: "Principal", Gestión: "Gestion" },
    nav: {
      overview: "Résumé",
      calendar: "Calendrier",
      patients: "Patients",
      routines: "Routines patients",
      workers: "Équipe",
      exercises: "Exercices (7×5)",
      exercisesWorker: "Bibliothèque (7×5)",
      reviews: "Avis",
    },
    dock: {
      overview: "Résumé",
      calendar: "Agenda",
      patients: "Patients",
      routines: "Routines",
      exercises: "Exercices",
      exercisesWorker: "Bibliothèque",
    },
  },
};

function DashboardShell({
  profile,
  locale,
  onLocaleChange,
  onProfileChange,
  onLogout,
}: {
  profile: UserProfile;
  locale: Locale;
  onLocaleChange: (loc: Locale) => void;
  onProfileChange: (p: UserProfile) => void;
  onLogout: () => void;
}) {
  const { open, isMobile, setOpenMobile } = useSidebar();
  const collapsed = !open && !isMobile;
  const isAdmin = profile.role === "admin";
  const sc = STAFF_COPY[locale] ?? STAFF_COPY.es;
  const navItems = isAdmin ? ADMIN_NAV : WORKER_NAV;
  const getNavLabel = (id: StaffTab) =>
    id === "exercises" && !isAdmin ? sc.nav.exercisesWorker : (sc.nav[id] ?? id);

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
      ? sc.myProfile
      : getNavLabel(activeTab);

  const bellEntries = useMemo<BellEntry[]>(() => {
    const out: BellEntry[] = [];
    if (pendingAppointments > 0) {
      out.push({
        id: "pending-appts",
        title: sc.pendingText(pendingAppointments),
        tone: "warning",
        actionLabel: sc.openCalendar,
        onAction: () => changeTab("calendar"),
      });
    }
    const unpaidCount = patients.filter((p) => p.subscription?.payment_status === "pending").length;
    if (isAdmin && unpaidCount > 0) {
      out.push({
        id: "unpaid-patients",
        title: `${unpaidCount} ${unpaidCount === 1 ? "pago pendiente" : "pagos pendientes"}`,
        tone: "info",
        actionLabel: sc.nav.patients,
        onAction: () => changeTab("patients"),
      });
    }
    return out;
  }, [pendingAppointments, patients, isAdmin, sc]);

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
                  {isAdmin ? sc.panelAdmin : sc.panelWorker}
                </p>
              </div>
            )}
          </button>
        </SidebarHeader>

        <SidebarContent>
          {groupedNav.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{sc.groups[group.label as "Principal" | "Gestión"] ?? group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  const label = getNavLabel(item.id);
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={label}
                        onClick={() => changeTab(item.id)}
                      >
                        <Icon aria-hidden="true" />
                        {!collapsed && <span className="flex-1 truncate text-left">{label}</span>}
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
            title={sc.viewPublic}
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{sc.viewPublic}</span>}
          </a>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 bg-[#f4f7f9]">
        {/* Mobile Telemedicine Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#e2e9ef] bg-[#f4f7f9]/92 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => changeTab("profile")}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <div className="relative shrink-0">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                <AvatarFallback className="bg-navy text-xs font-extrabold text-white">
                  {getInitials(profile.full_name) || "CC"}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-ok ring-2 ring-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-accent text-[10px] font-bold uppercase tracking-wider text-brand">
                {isAdmin ? sc.panelAdmin : sc.panelWorker}
              </p>
              <p className="truncate font-display text-sm font-extrabold text-navy leading-tight">
                {activeLabel}
              </p>
            </div>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageMenu
              locale={locale}
              onLocaleChange={onLocaleChange}
              className="h-9 bg-white border-[#dce4ec] shadow-xs"
            />
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce4ec] bg-white shadow-xs">
              <NotificationBellPopover
                badgeCount={pendingAppointments}
                entries={bellEntries}
                title={sc.notifications}
                emptyText={sc.allClearText}
                actionLabel={sc.openCalendar}
                onAction={() => changeTab("calendar")}
              />
            </div>
          </div>
        </div>

        {/* Desktop Sticky Header */}
        <header className="sticky top-0 z-20 hidden lg:flex h-[var(--header-height)] shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface/90 px-5 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <span className="h-5 w-px bg-border-subtle" aria-hidden="true" />
            <h1 className="truncate font-display text-sm sm:text-base font-extrabold text-navy">
              {activeLabel}
            </h1>
            <Badge variant={isAdmin ? "navy" : "sky"} className="hidden sm:inline-flex">
              {isAdmin ? sc.roleAdmin : sc.roleWorker}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher Menu (Admin & Worker) */}
            <LanguageMenu locale={locale} onLocaleChange={onLocaleChange} />

            {/* Notifications Bell Popover */}
            <NotificationBellPopover
              badgeCount={pendingAppointments}
              entries={bellEntries}
              title={sc.notifications}
              emptyText={sc.allClearText}
              actionLabel={sc.openCalendar}
              onAction={() => changeTab("calendar")}
            />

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
                  {sc.myProfile}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-alert focus:bg-alert-soft focus:text-alert"
                >
                  <LogOut aria-hidden="true" />
                  {sc.logout}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto px-3.5 pt-4 pb-28 sm:px-5 lg:p-6">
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
              locale={locale}
              onProfileUpdated={onProfileChange}
            />
          )}
        </div>
      </SidebarInset>

      {/* Apple-Glass Mobile Floating Dock for Admin & Worker */}
      <MobileFloatingDock
        items={(isAdmin
          ? [
              { id: "overview", label: sc.dock.overview, icon: LayoutDashboard },
              { id: "calendar", label: sc.dock.calendar, icon: CalendarDays, badge: pendingAppointments },
              { id: "patients", label: sc.dock.patients, icon: Users },
              { id: "exercises", label: sc.dock.exercises, icon: Dumbbell },
            ]
          : [
              { id: "calendar", label: sc.dock.calendar, icon: CalendarDays, badge: pendingAppointments },
              { id: "routines", label: sc.dock.routines, icon: Users },
              { id: "exercises", label: sc.dock.exercisesWorker, icon: Dumbbell },
            ]
        )}
        activeId={activeTab}
        onSelect={(id) => changeTab(id as StaffTab)}
        userName={profile.full_name}
        userSub={profile.auth_email}
        initials={getInitials(profile.full_name) || "CC"}
        locale={locale}
        onLocaleChange={onLocaleChange}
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
  locale = "es",
  onLocaleChange,
  onProfileChange,
  onLogout,
}: {
  profile: UserProfile;
  locale?: Locale;
  onLocaleChange?: (loc: Locale) => void;
  onProfileChange: (p: UserProfile) => void;
  onLogout: () => void;
}) {
  const [localLocale, setLocalLocale] = useState<Locale>(locale);
  const activeLocale = onLocaleChange ? locale : localLocale;
  const handleLocale = onLocaleChange ?? setLocalLocale;

  return (
    <SidebarProvider defaultOpen={true}>
      <DashboardShell
        profile={profile}
        locale={activeLocale}
        onLocaleChange={handleLocale}
        onProfileChange={onProfileChange}
        onLogout={onLogout}
      />
    </SidebarProvider>
  );
}

export function AdminDashboard() {
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [locale, setLocale] = useState<Locale>("es");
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
            <div className="space-y-1.5">
              <Label htmlFor="adm-user">Correo o usuario</Label>
              <Input
                id="adm-user"
                name="username"
                autoComplete="username"
                spellCheck={false}
                required
                placeholder="correu@exemple.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-pass">Contraseña</Label>
              <Input
                id="adm-pass"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
    <ToastProvider>
      <SidebarProvider defaultOpen={true}>
        <DashboardShell
          profile={profile}
          locale={locale}
          onLocaleChange={setLocale}
          onProfileChange={setProfile}
          onLogout={handleLogout}
        />
      </SidebarProvider>
    </ToastProvider>
  );
}
