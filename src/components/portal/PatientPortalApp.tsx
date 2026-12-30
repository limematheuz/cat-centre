import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import { ca, enGB, es, fr } from "date-fns/locale";
import {
  Activity,
  AlertTriangle,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleUserRound,
  Clock,
  Dumbbell,
  ExternalLink,
  Home,
  Layers,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Play,
  Star,
  TrendingUp,
} from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { portalRepository } from "@/repositories/portal.repository";
import { BUSINESS } from "@/data/business";
import {
  formatShortDate,
  getRemainingDays,
  isExpired,
  localizeField,
} from "@/lib/auth-identifier";
import type {
  BodyZone,
  ExerciseItem,
  PatientAssignment,
  PatientExerciseLog,
  PatientUpcomingAppointment,
  UserProfile,
} from "@/lib/types";
import type { Locale } from "@/data/therapies";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageMenu } from "@/components/ui/language-menu";
import {
  type BellEntry,
  NotificationBellPopover,
  ToastProvider,
  useToast,
} from "@/components/ui/toast";
import { ProfilePanel } from "@/components/admin/ProfilePanel";
import { StaffDashboardView } from "@/components/admin/AdminDashboard";
import { LOCALE_META } from "@/i18n";
import { cn } from "@/lib/utils";
import { getPortalCopy } from "./portal-copy";
import { PortalLoginView } from "./PortalLoginView";
import { PortalExpiredView } from "./PortalExpiredView";
import { PortalPrivacyGate } from "./PortalPrivacyGate";
import { MobileFloatingDock } from "./MobileFloatingDock";
import { GuidedExercisePlayer } from "./GuidedExercisePlayer";
import { PatientCalendarView } from "./PatientCalendarView";
import { PatientProgressView } from "./PatientProgressView";
import { PwaInstallBanner } from "./PwaInstallWidget";
import { PATIENT_COPY } from "./patient-copy";

type PatientTab = "today" | "routine" | "calendar" | "progress" | "profile";

const DATE_LOC = { ca, es, en: enGB, fr };

const ZONE_IMAGES: Record<string, string> = {
  cervicals: "/images/therapy-osteopatia.webp",
  lumbars: "/images/therapy-fisioterapia.webp",
  dorsals: "/images/therapy-rpg.webp",
  genoll: "/images/therapy-entrenador-personal.webp",
  turmell: "/images/therapy-podologia.webp",
  esquena: "/images/clinic-manual-vertical.webp",
  canell: "/images/therapy-acupuntura.webp",
};

const THERAPIST_PHOTOS: Record<string, string> = {
  "Pere Pallejà": "/images/team-pere.webp",
  Elena: "/images/team-elena.webp",
  Patrícia: "/images/team-patricia.webp",
  Albert: "/images/team-albert.webp",
  Laura: "/images/team-laura.webp",
  Frederic: "/images/team-frederic.webp",
};

const TAB_LABELS: Record<Locale, Record<PatientTab, string>> = {
  ca: {
    today: "Avui",
    routine: "Rutina",
    calendar: "Calendari",
    progress: "Progrés",
    profile: "El meu perfil",
  },
  es: {
    today: "Hoy",
    routine: "Rutina",
    calendar: "Calendario",
    progress: "Progreso",
    profile: "Mi perfil",
  },
  en: {
    today: "Today",
    routine: "Routine",
    calendar: "Calendar",
    progress: "Progress",
    profile: "My profile",
  },
  fr: {
    today: "Aujourd'hui",
    routine: "Routine",
    calendar: "Calendrier",
    progress: "Progrès",
    profile: "Mon profil",
  },
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function CircularProgressRing({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="8" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="#7be3d0"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-lg font-extrabold leading-none text-white tabular-nums">
          {done}/{total}
        </span>
        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-white/75">
          {label}
        </span>
      </div>
    </div>
  );
}

function PatientDashboardShell({
  profile,
  zones,
  exercises,
  assignments,
  logs,
  appointments,
  locale,
  onLocaleChange,
  onProfileChange,
  onRefreshBundle,
  onLogout,
}: {
  profile: UserProfile;
  zones: BodyZone[];
  exercises: ExerciseItem[];
  assignments: PatientAssignment[];
  logs: PatientExerciseLog[];
  appointments: PatientUpcomingAppointment[];
  locale: Locale;
  onLocaleChange: (loc: Locale) => void;
  onProfileChange: (p: UserProfile) => void;
  onRefreshBundle: () => Promise<void>;
  onLogout: () => void;
}) {
  const { open, isMobile } = useSidebar();
  const collapsed = !open && !isMobile;
  const { notify } = useToast();
  const copy = getPortalCopy(locale);
  const tLabels = TAB_LABELS[locale] ?? TAB_LABELS.ca;
  const pc = PATIENT_COPY[locale] ?? PATIENT_COPY.es;

  const [tab, setTab] = useState<PatientTab>("today");
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [todayZoneFilter, setTodayZoneFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<number>(0);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playerList, setPlayerList] = useState<ExerciseItem[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [lockAlert, setLockAlert] = useState<string | null>(null);

  const orderedExercises = useMemo(() => {
    return [...exercises].sort((a, b) => {
      if (a.level !== b.level) return a.level - b.level;
      if (a.zone_id !== b.zone_id) return a.zone_id.localeCompare(b.zone_id);
      return a.sort_order - b.sort_order;
    });
  }, [exercises]);

  const todayIso = format(new Date(), "yyyy-MM-dd");
  const completedTodayIds = useMemo(() => {
    const s = new Set<string>();
    for (const l of logs) {
      if (l.completed_date === todayIso) s.add(l.exercise_id);
    }
    return s;
  }, [logs, todayIso]);

  const nextPendingIndex = useMemo(() => {
    const idx = orderedExercises.findIndex((ex) => !completedTodayIds.has(ex.id));
    return idx === -1 ? 0 : idx;
  }, [orderedExercises, completedTodayIds]);

  const firstAssign = assignments[0];
  const programTitle = firstAssign?.program_title || "Plan de Recuperación Activa";
  const therapistName = firstAssign?.therapist_name || "Pere Pallejà";
  const therapistPhoto = THERAPIST_PHOTOS[therapistName] || "/images/team-pere.webp";
  const scheduledDays =
    firstAssign?.scheduled_days && firstAssign.scheduled_days.length > 0
      ? firstAssign.scheduled_days
      : [1, 2, 3, 4, 5];

  const remainingDays = getRemainingDays(profile.expires_at);
  const validityPct = remainingDays !== null ? Math.min(100, Math.max(4, Math.round((remainingDays / 60) * 100))) : 100;
  const totalMinutes = orderedExercises.reduce((s, ex) => s + (ex.estimated_minutes ?? 4), 0);
  const nextAppt = appointments[0] ?? null;

  const completedDateSet = useMemo(
    () => new Set(logs.map((l) => l.completed_date)),
    [logs]
  );

  const streakDays = useMemo(() => {
    let s = 0;
    const d = new Date();
    for (let i = 0; i < 30; i++) {
      const key = format(d, "yyyy-MM-dd");
      if (completedDateSet.has(key)) s += 1;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return s;
  }, [completedDateSet]);

  const latestPainScore = useMemo(() => {
    const sorted = [...logs]
      .filter((l) => l.pain_score !== null)
      .sort((a, b) => b.completed_date.localeCompare(a.completed_date));
    return sorted[0]?.pain_score ?? null;
  }, [logs]);

  const visibleTodayExercises = useMemo(() => {
    if (todayZoneFilter === "all") return orderedExercises;
    return orderedExercises.filter((ex) => ex.zone_id === todayZoneFilter);
  }, [orderedExercises, todayZoneFilter]);

  // 7-Day strip centered ending today (Lea style, zero horizontal scroll)
  const sevenDayStrip = useMemo(() => {
    const dateLocale = DATE_LOC[locale] ?? ca;
    return Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), 6 - i);
      const key = format(d, "yyyy-MM-dd");
      const isoDow = d.getDay() === 0 ? 7 : d.getDay();
      return {
        key,
        dayNum: format(d, "d"),
        dayShort: format(d, "EEE", { locale: dateLocale }).slice(0, 2).toUpperCase(),
        done: completedDateSet.has(key),
        isToday: i === 6,
        scheduled: scheduledDays.includes(isoDow),
        count: logs.filter((l) => l.completed_date === key).length,
      };
    });
  }, [completedDateSet, logs, scheduledDays, locale]);

  function warnLocked(prevEx: ExerciseItem) {
    const prevTitle = localizeField(prevEx, "title", locale);
    const msg = pc.lockedBody(prevTitle);
    setLockAlert(msg);
    notify({
      title: pc.lockedTitle,
      description: msg,
      tone: "warning",
    });
  }

  function openPlayer(list: ExerciseItem[], startIdx = 0) {
    if (list.length === 0) return;
    if (startIdx > 0 && !completedTodayIds.has(list[startIdx - 1].id)) {
      warnLocked(list[startIdx - 1]);
      return;
    }
    setLockAlert(null);
    setPlayerList(list);
    setPlayerIndex(startIdx);
    setPlayerOpen(true);
  }

  async function handleToggleToday(list: ExerciseItem[], idx: number) {
    const ex = list[idx];
    if (!ex) return;
    const isCurrentlyDone = completedTodayIds.has(ex.id);
    if (!isCurrentlyDone && idx > 0 && !completedTodayIds.has(list[idx - 1].id)) {
      warnLocked(list[idx - 1]);
      return;
    }
    setLockAlert(null);
    setTogglingId(ex.id);
    try {
      if (isCurrentlyDone) {
        await portalRepository.unlogExerciseCompletion(profile.id, ex.id, todayIso);
        notify({
          title: localizeField(ex, "title", locale),
          description: pc.pending(orderedExercises.length - completedTodayIds.size + 1, totalMinutes),
          tone: "info",
        });
      } else {
        await portalRepository.logExerciseCompletion({
          patientId: profile.id,
          exerciseId: ex.id,
          completedDate: todayIso,
          painScore: 2,
        });
        const nextEx = list[idx + 1];
        notify({
          title: nextEx
            ? pc.unlockedNext(localizeField(nextEx, "title", locale))
            : pc.allDoneToast,
          tone: "success",
        });
      }
      await onRefreshBundle();
    } finally {
      setTogglingId(null);
    }
  }

  async function handleCompleteFromPlayer(exerciseId: string, painScore: number) {
    await portalRepository.logExerciseCompletion({
      patientId: profile.id,
      exerciseId,
      completedDate: todayIso,
      painScore,
    });
    setLockAlert(null);
    await onRefreshBundle();
  }

  async function handleQuickPainCheckin(score: number) {
    const firstEx = orderedExercises[0];
    if (!firstEx) return;
    await portalRepository.logExerciseCompletion({
      patientId: profile.id,
      exerciseId: firstEx.id,
      completedDate: todayIso,
      painScore: score,
      feedbackNote: `Check-in diario: ${score}/10`,
    });
    notify({ title: pc.painSavedToast(score), tone: "success" });
    await onRefreshBundle();
  }

  const bellEntries = useMemo<BellEntry[]>(() => {
    const out: BellEntry[] = [];
    if (nextAppt) {
      out.push({
        id: "next-appt",
        title: `${pc.nextVisit}: ${formatShortDate(nextAppt.appointment_date, locale)} · ${nextAppt.appointment_time}h`,
        description: nextAppt.therapy_title,
        tone: "info",
        actionLabel: tLabels.calendar,
        onAction: () => setTab("calendar"),
      });
    }
    const leftCount = Math.max(0, orderedExercises.length - completedTodayIds.size);
    if (orderedExercises.length > 0) {
      out.push({
        id: "today-status",
        title: leftCount === 0 ? pc.routineDone : pc.pending(leftCount, totalMinutes),
        description:
          leftCount > 0
            ? localizeField(orderedExercises[nextPendingIndex], "title", locale)
            : undefined,
        tone: leftCount === 0 ? "success" : "warning",
        actionLabel: tLabels.today,
        onAction: () => setTab("today"),
      });
    }
    if (remainingDays !== null && remainingDays <= 10) {
      out.push({
        id: "expiry-warn",
        title: pc.daysLeft(remainingDays),
        tone: "warning",
      });
    }
    return out;
  }, [
    nextAppt,
    orderedExercises,
    completedTodayIds,
    nextPendingIndex,
    totalMinutes,
    remainingDays,
    locale,
    pc,
    tLabels,
  ]);

  const desktopNav: Array<{ id: PatientTab; label: string; icon: typeof Home }> = [
    { id: "today", label: tLabels.today, icon: Home },
    { id: "routine", label: tLabels.routine, icon: Dumbbell },
    { id: "calendar", label: tLabels.calendar, icon: CalendarDays },
    { id: "progress", label: tLabels.progress, icon: TrendingUp },
  ];

  const activeZone = zones.find((z) => z.id === activeZoneId) ?? null;
  const zoneExercises = activeZone
    ? orderedExercises.filter((e) => e.zone_id === activeZone.id)
    : [];
  const filteredZoneExercises =
    levelFilter === 0
      ? zoneExercises
      : zoneExercises.filter((e) => e.level === levelFilter);

  const initials = getInitials(profile.full_name) || "P";

  return (
    <>
      {/* Desktop Left Inset Sidebar (hidden on mobile — replaced by Ownet Floating Glass Dock) */}
      <Sidebar>
        <SidebarHeader className="border-b border-white/12">
          <button
            type="button"
            onClick={() => {
              setTab("today");
              setActiveZoneId(null);
            }}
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
                  {copy.brandSub}
                </p>
              </div>
            )}
          </button>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{pc.myApp}</SidebarGroupLabel>
            <SidebarMenu>
              {desktopNav.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={tab === item.id}
                      tooltip={item.label}
                      onClick={() => {
                        setTab(item.id);
                        if (item.id !== "routine") setActiveZoneId(null);
                      }}
                    >
                      <Icon aria-hidden="true" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <a
            href="/"
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white ${
              collapsed ? "justify-center px-0" : ""
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{copy.backWeb}</span>}
          </a>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 bg-[#f4f7f9]">
        {/* Mobile Telemedicine Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#e2e9ef] bg-[#f4f7f9]/92 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setTab("profile")}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <div className="relative shrink-0">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                <AvatarFallback className="bg-navy text-xs font-extrabold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-ok ring-2 ring-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-accent text-[10px] font-bold uppercase tracking-wider text-brand">
                {format(new Date(), "EEEE, d MMM", { locale: DATE_LOC[locale] ?? ca })}
              </p>
              <p className="truncate font-display text-sm font-extrabold text-navy leading-tight">
                {copy.welcome(profile.full_name.split(" ")[0] || profile.full_name)}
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
                badgeCount={Math.max(0, orderedExercises.length - completedTodayIds.size) > 0 ? 1 : 0}
                entries={bellEntries}
                title={pc.notificationsTitle}
                emptyText={pc.notificationsEmpty}
              />
            </div>
          </div>
        </div>

        {/* Desktop-only Sticky Header */}
        <header className="sticky top-0 z-20 hidden lg:flex h-[var(--header-height)] shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface/95 px-5 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <span className="h-5 w-px bg-border-subtle" aria-hidden="true" />
            <h1 className="truncate font-display text-base font-extrabold text-navy">
              {tab === "routine" && activeZone
                ? localizeField(activeZone, "title", locale)
                : tLabels[tab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {remainingDays !== null && (
              <Badge variant={remainingDays <= 7 ? "warn" : "ok"} className="tabular-nums">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {copy.daysLeft(remainingDays)}
              </Badge>
            )}

            <NotificationBellPopover
              badgeCount={Math.max(0, orderedExercises.length - completedTodayIds.size) > 0 ? 1 : 0}
              entries={bellEntries}
              title={pc.notificationsTitle}
              emptyText={pc.notificationsEmpty}
            />

            <LanguageMenu locale={locale} onLocaleChange={onLocaleChange} />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-surface-alt cursor-pointer"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <p className="truncate font-display text-sm font-bold text-navy">
                    {profile.full_name}
                  </p>
                  <p className="truncate font-mono text-[11px] font-normal text-muted">
                    {profile.login_code}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setTab("profile")}>
                  <CircleUserRound aria-hidden="true" />
                  {tLabels.profile}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-alert focus:bg-alert-soft focus:text-alert"
                >
                  <LogOut aria-hidden="true" />
                  {copy.logout}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Bento Canvas — extra bottom padding on mobile for Floating Glass Dock */}
        <div className="flex-1 overflow-y-auto px-4 pt-5 pb-28 sm:px-6 lg:p-8 min-w-0">
          {tab === "profile" && (
            <div className="space-y-5">
              <ProfilePanel
                profile={profile}
                locale={locale}
                onProfileUpdated={onProfileChange}
              />
              <div className="mx-auto max-w-3xl">
                <PwaInstallBanner locale={locale} />
              </div>
            </div>
          )}

          {tab === "calendar" && (
            <PatientCalendarView
              logs={logs}
              appointments={appointments}
              scheduledDays={scheduledDays}
              locale={locale}
            />
          )}

          {tab === "progress" && (
            <PatientProgressView
              logs={logs}
              totalAssigned={exercises.length}
              locale={locale}
              onQuickPainCheckin={handleQuickPainCheckin}
            />
          )}

          {tab === "today" && (
            <div className="mx-auto max-w-5xl space-y-4 sm:space-y-5">
              {/* Desktop Compact Greeting */}
              <div className="hidden lg:flex items-center justify-between gap-3">
                <div>
                  <p className="font-accent text-[11px] font-extrabold uppercase tracking-wider text-brand">
                    {format(new Date(), "EEEE, d MMM", { locale: DATE_LOC[locale] ?? ca })}
                  </p>
                  <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy">
                    {copy.welcome(profile.full_name.split(" ")[0] || profile.full_name)}
                  </h2>
                </div>
              </div>

              {/* 1. HEALTH-TRACKER HERO CARD (Ring + 3-Column Telemetry Strip) */}
              <div className="relative overflow-hidden rounded-[28px] p-5 sm:p-7 text-white shadow-[0_20px_48px_rgba(13,59,102,0.22)]">
                <img
                  src="/images/hero-massage-cat-828.webp"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-28"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(130deg, rgba(13,59,102,0.96) 0%, rgba(15,82,110,0.9) 56%, rgba(0,139,123,0.78) 100%)",
                  }}
                />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-accent text-[10px] font-bold text-[#B8EAE0] backdrop-blur-md">
                        <Activity className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{programTitle}</span>
                      </span>
                      <p className="font-display text-xl sm:text-3xl font-extrabold leading-tight">
                        {orderedExercises.length > 0
                          ? completedTodayIds.size >= orderedExercises.length
                            ? pc.routineDone
                            : pc.pending(orderedExercises.length - completedTodayIds.size, totalMinutes)
                          : copy.noZonesTitle}
                      </p>
                      {remainingDays !== null && (
                        <div className="max-w-[220px] space-y-1">
                          <div className="flex justify-between text-[10px] font-semibold text-white/80 tabular-nums">
                            <span>{pc.activeAccess}</span>
                            <span>{pc.daysLeft(remainingDays)}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                            <div
                              className="h-full rounded-full bg-[#7be3d0]"
                              style={{ width: `${validityPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                      {orderedExercises.length > 0 && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => openPlayer(orderedExercises, nextPendingIndex)}
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-display text-xs sm:text-sm font-extrabold text-navy shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5 fill-brand text-brand" aria-hidden="true" />
                            {pc.startGuided}
                          </button>
                        </div>
                      )}
                    </div>

                    <CircularProgressRing done={completedTodayIds.size} total={orderedExercises.length} label={pc.ringToday} />
                  </div>

                  {/* 3-Column Health Telemetry Strip */}
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/16 bg-white/12 p-2.5 backdrop-blur-md text-center">
                    <div>
                      <p className="font-display text-base sm:text-lg font-extrabold tabular-nums">
                        {streakDays}d
                      </p>
                      <p className="text-[10px] font-semibold text-white/75">{pc.streakLabel}</p>
                    </div>
                    <div className="border-x border-white/16">
                      <p className="font-display text-base sm:text-lg font-extrabold text-[#9ff0e1] tabular-nums">
                        {latestPainScore !== null ? `${latestPainScore}/10` : "—"}
                      </p>
                      <p className="text-[10px] font-semibold text-white/75">{pc.painLabel}</p>
                    </div>
                    <div>
                      <p className="font-display text-base sm:text-lg font-extrabold tabular-nums">
                        ~{totalMinutes}m
                      </p>
                      <p className="text-[10px] font-semibold text-white/75">{pc.durationLabel}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. 4 CIRCULAR QUICK-ACTION BUTTONS */}
              <div className="grid grid-cols-4 gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={() => openPlayer(orderedExercises, nextPendingIndex)}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="flex h-13 w-13 items-center justify-center rounded-full border border-[#dce5ed] bg-white shadow-[0_6px_18px_rgba(13,59,102,0.06)] active:scale-95 transition-transform">
                    <Play className="h-5 w-5 fill-brand text-brand" aria-hidden="true" />
                  </span>
                  <span className="font-accent text-[11px] font-semibold text-navy">{pc.quickTrain}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("progress")}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="flex h-13 w-13 items-center justify-center rounded-full border border-[#dce5ed] bg-white shadow-[0_6px_18px_rgba(13,59,102,0.06)] active:scale-95 transition-transform">
                    <Activity className="h-5 w-5 text-navy" aria-hidden="true" />
                  </span>
                  <span className="font-accent text-[11px] font-semibold text-navy">{pc.quickPain}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("calendar")}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span className="flex h-13 w-13 items-center justify-center rounded-full border border-[#dce5ed] bg-white shadow-[0_6px_18px_rgba(13,59,102,0.06)] active:scale-95 transition-transform">
                    <CalendarDays className="h-5 w-5 text-brand" aria-hidden="true" />
                  </span>
                  <span className="font-accent text-[11px] font-semibold text-navy">{pc.quickVisits}</span>
                </button>
                <a
                  href={`${BUSINESS.whatsappUrl}?text=${encodeURIComponent(`Hola ${therapistName}, tengo una consulta sobre mi rutina en CAT Centre.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="flex h-13 w-13 items-center justify-center rounded-full border border-[#dce5ed] bg-white shadow-[0_6px_18px_rgba(13,59,102,0.06)] active:scale-95 transition-transform">
                    <MessageCircle className="h-5 w-5 text-ok" aria-hidden="true" />
                  </span>
                  <span className="font-accent text-[11px] font-semibold text-navy">{pc.quickPhysio}</span>
                </a>
              </div>

              {/* 3. VISLUME TELEMEDICINE CARD: Therapist Profile + Next Clinic Visit + Actions */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="cat-telemed-card rounded-[26px] p-4 space-y-3.5 md:col-span-2">
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={therapistPhoto}
                        alt={therapistName}
                        width={56}
                        height={56}
                        className="h-14 w-14 rounded-2xl object-cover object-top border border-[#e3eaf0] shadow-xs"
                      />
                      <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-ok ring-2 ring-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-base font-extrabold text-navy">
                          {therapistName}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#fff5e6] px-2 py-0.5 text-[10px] font-bold text-[#9a5700]">
                          <Star className="h-2.5 w-2.5 fill-amber text-amber" aria-hidden="true" />
                          5.0
                        </span>
                      </div>
                      <p className="truncate text-xs font-medium text-muted">{pc.physioRole}</p>
                    </div>
                  </div>

                  {/* Next Clinic Visit Pill Box */}
                  <div className="flex items-center gap-3 rounded-2xl border border-brand-sky-deep/70 bg-[#f1f8f6] p-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-xs">
                      <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-brand">
                        {pc.nextVisit}
                      </p>
                      {nextAppt ? (
                        <p className="truncate font-display text-xs sm:text-sm font-extrabold text-navy tabular-nums">
                          {formatShortDate(nextAppt.appointment_date, locale)} · {nextAppt.appointment_time}h · {nextAppt.therapy_title}
                        </p>
                      ) : (
                        <a
                          href="/#cita"
                          className="text-xs font-bold text-navy hover:text-brand hover:underline"
                        >
                          {pc.bookVisit}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Dual Telemedicine Action Pills */}
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`${BUSINESS.whatsappUrl}?text=${encodeURIComponent(`Hola ${therapistName}, tengo una consulta sobre mi rutina en CAT Centre.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-brand px-4 text-xs font-bold text-white shadow-xs hover:bg-brand-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      WhatsApp
                    </a>
                    <a
                      href={BUSINESS.phoneLandlineHref}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#dce5ed] bg-[#f8fafc] px-4 text-xs font-bold text-navy hover:bg-brand-sky"
                    >
                      <Phone className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      {pc.callClinic}
                    </a>
                  </div>
                </div>

                {/* Mini Progress Bar Chart Card */}
                <button
                  type="button"
                  onClick={() => setTab("progress")}
                  className="cat-telemed-card rounded-[26px] p-4 text-left flex flex-col justify-between gap-3 hover:border-brand transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-muted">
                        {pc.activity7d}
                      </p>
                      <p className="mt-0.5 font-display text-lg font-extrabold text-navy tabular-nums">
                        {logs.length} {pc.exAbbr}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-sky text-brand">
                      <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="grid grid-cols-7 items-end gap-1.5 h-16 w-full">
                    {sevenDayStrip.map((d) => (
                      <div key={d.key} className="h-full rounded-full bg-[#edf1f5] flex items-end overflow-hidden">
                        <div
                          className="w-full rounded-full bg-gradient-to-t from-navy to-brand"
                          style={{
                            height: `${d.count > 0 ? Math.min(100, Math.max(28, (d.count / Math.max(1, orderedExercises.length)) * 100)) : 0}%`,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </button>
              </div>

              {/* 4. 7-DAY SCHEDULE CAPSULE STRIP */}
              <div className="cat-telemed-card rounded-[24px] p-3">
                <div className="grid grid-cols-7 gap-1.5">
                  {sevenDayStrip.map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setTab("calendar")}
                      className={cn(
                        "flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl transition-all cursor-pointer tabular-nums",
                        d.isToday
                          ? "bg-navy text-white shadow-sm"
                          : d.done
                          ? "bg-ok-soft text-navy border border-ok/20"
                          : "bg-[#f8fafc] text-muted border border-[#e7edf2]"
                      )}
                    >
                      <span className="text-[10px] font-bold uppercase">{d.dayShort}</span>
                      <span className="font-display text-sm font-extrabold">{d.dayNum}</span>
                      {d.done ? (
                        <Check className={cn("h-3 w-3", d.isToday ? "text-[#7be3d0]" : "text-ok")} aria-hidden="true" />
                      ) : d.scheduled ? (
                        <span className={cn("h-1.5 w-1.5 rounded-full", d.isToday ? "bg-[#7be3d0]" : "bg-brand/60")} />
                      ) : (
                        <span className="h-1.5 w-1.5" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. TODAY'S EXERCISES (Wrapped Zone Chips + Numbered Telemedicine Cards) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-navy">
                    {pc.todayExercises}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTab("routine")}
                    className="text-xs font-bold text-brand hover:underline cursor-pointer"
                  >
                    {pc.viewByZones}
                  </button>
                </div>

                {zones.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTodayZoneFilter("all")}
                      className={cn(
                        "rounded-full px-3 py-1.5 font-accent text-xs font-bold cursor-pointer transition-colors",
                        todayZoneFilter === "all"
                          ? "bg-navy text-white"
                          : "border border-[#dce5ed] bg-white text-navy hover:bg-brand-sky"
                      )}
                    >
                      {pc.all} ({orderedExercises.length})
                    </button>
                    {zones.map((z) => {
                      const zCnt = orderedExercises.filter((e) => e.zone_id === z.id).length;
                      if (zCnt === 0) return null;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setTodayZoneFilter(z.id)}
                          className={cn(
                            "rounded-full px-3 py-1.5 font-accent text-xs font-bold cursor-pointer transition-colors",
                            todayZoneFilter === z.id
                              ? "bg-navy text-white"
                              : "border border-[#dce5ed] bg-white text-navy hover:bg-brand-sky"
                          )}
                        >
                          {localizeField(z, "title", locale)} ({zCnt})
                        </button>
                      );
                    })}
                  </div>
                )}

                {lockAlert && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-2xl border border-amber/40 bg-warn-soft px-4 py-3 text-xs font-bold text-warn"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{lockAlert}</span>
                  </div>
                )}

                {visibleTodayExercises.length === 0 ? (
                  <div className="cat-telemed-card rounded-[26px] p-8 text-center space-y-2">
                    <p className="font-display text-lg font-bold text-navy">{copy.noZonesTitle}</p>
                    <p className="text-sm text-muted">{copy.noZonesBody}</p>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {visibleTodayExercises.map((ex) => {
                      const idx = orderedExercises.findIndex((item) => item.id === ex.id);
                      const done = completedTodayIds.has(ex.id);
                      const isLocked = idx > 0 && !completedTodayIds.has(orderedExercises[idx - 1].id);
                      const img = ZONE_IMAGES[ex.zone_id] || "/images/therapy-fisioterapia.webp";
                      return (
                        <article
                          key={ex.id}
                          className={cn(
                            "cat-telemed-card flex items-center gap-3 rounded-[24px] p-3.5 transition-all",
                            done
                              ? "!bg-[#f2fbf7] !border-ok/25"
                              : isLocked
                              ? "!bg-[#f4f6f8] opacity-85"
                              : "hover:border-brand/50"
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => openPlayer(orderedExercises, idx)}
                            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-navy cursor-pointer group"
                            aria-label={
                              isLocked
                                ? pc.lockedTitle
                                : `Ver vídeo de ${localizeField(ex, "title", locale)}`
                            }
                          >
                            <img
                              src={img}
                              alt=""
                              className={cn(
                                "h-full w-full object-cover transition-transform",
                                isLocked ? "opacity-45 grayscale" : "opacity-90 group-hover:scale-105"
                              )}
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-navy/25">
                              {isLocked ? (
                                <Lock className="h-5 w-5 text-white drop-shadow" aria-hidden="true" />
                              ) : (
                                <Play className="h-5 w-5 fill-white text-white drop-shadow" aria-hidden="true" />
                              )}
                            </span>
                            <span className="absolute bottom-1 right-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm tabular-nums">
                              {ex.estimated_minutes ?? 4}m
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openPlayer(orderedExercises, idx)}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                              <span className="rounded-md bg-[#eef3f7] px-1.5 py-0.5 font-accent text-[10px] font-bold text-navy tabular-nums">
                                0{idx + 1} · N{ex.level}
                              </span>
                              <span
                                className={cn(
                                  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold",
                                  done
                                    ? "bg-ok-soft text-ok"
                                    : isLocked
                                    ? "bg-warn-soft text-warn"
                                    : "bg-brand-sky text-brand"
                                )}
                              >
                                {isLocked && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
                                {done ? pc.statusDone : isLocked ? pc.lockedLabel : pc.statusNext}
                              </span>
                            </div>
                            <p
                              className={cn(
                                "font-display text-sm font-extrabold leading-snug line-clamp-2",
                                done ? "text-ok line-through" : isLocked ? "text-muted" : "text-navy"
                              )}
                            >
                              {localizeField(ex, "title", locale)}
                            </p>
                            <p className="mt-0.5 font-accent text-xs font-semibold text-muted tabular-nums">
                              {ex.custom_sets ?? 3} × {ex.custom_reps || ex.dosage || "10 reps"}
                            </p>
                          </button>

                          <button
                            type="button"
                            disabled={togglingId === ex.id}
                            onClick={() => handleToggleToday(orderedExercises, idx)}
                            aria-label={
                              isLocked
                                ? pc.lockedTitle
                                : done
                                ? "Marcar como pendiente"
                                : "Marcar como hecho"
                            }
                            className={cn(
                              "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all cursor-pointer",
                              done
                                ? "bg-ok text-white shadow-sm"
                                : isLocked
                                ? "border border-[#dde5ec] bg-[#eaeff3] text-muted"
                                : "border-2 border-[#d5dfe8] bg-[#f8fafc] text-navy hover:border-brand hover:bg-brand-sky"
                            )}
                          >
                            {isLocked ? (
                              <Lock className="h-4.5 w-4.5" aria-hidden="true" />
                            ) : (
                              <Check className={cn("h-5 w-5", !done && "opacity-40")} aria-hidden="true" />
                            )}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              <PwaInstallBanner locale={locale} />
            </div>
          )}

          {tab === "routine" && (
            <div className="mx-auto max-w-5xl space-y-5">
              {!activeZone ? (
                <>
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-navy">
                      {pc.myZones}
                    </h2>
                    <p className="text-sm text-muted">
                      {pc.myZonesHint}
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {zones.map((z) => {
                      const zEx = exercises.filter((e) => e.zone_id === z.id);
                      const zDone = zEx.filter((e) => completedTodayIds.has(e.id)).length;
                      const pct = zEx.length > 0 ? Math.round((zDone / zEx.length) * 100) : 0;
                      const img = ZONE_IMAGES[z.id] || "/images/therapy-fisioterapia.webp";
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => {
                            setActiveZoneId(z.id);
                            setLevelFilter(0);
                          }}
                          className="group relative overflow-hidden rounded-[28px] border border-border-subtle bg-surface text-left shadow-sm transition-all hover:shadow-lg cursor-pointer"
                        >
                          <div className="relative h-36 overflow-hidden">
                            <img
                              src={img}
                              alt={localizeField(z, "title", locale)}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
                            <span className="absolute right-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 font-accent text-[11px] font-bold text-navy backdrop-blur-md tabular-nums">
                              {zEx.length} {pc.exAbbr}
                            </span>
                            <h3 className="absolute bottom-3 left-4 font-display text-xl font-extrabold text-white">
                              {localizeField(z, "title", locale)}
                            </h3>
                          </div>
                          <div className="p-4 space-y-2.5">
                            <div className="flex justify-between text-xs font-bold text-muted tabular-nums">
                              <span>{pc.doneToday}</span>
                              <span className="text-brand">{zDone}/{zEx.length}</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-alt">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-navy to-brand transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => setActiveZoneId(null)}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 text-sm font-bold text-navy hover:bg-brand-sky cursor-pointer"
                  >
                    ← {copy.allZones}
                  </button>

                  {/* Zone Photo Hero */}
                  <div className="relative overflow-hidden rounded-[28px] p-6 text-white">
                    <img
                      src={ZONE_IMAGES[activeZone.id] || "/images/therapy-fisioterapia.webp"}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/80 to-brand/60"
                    />
                    <div className="relative z-10">
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                        {localizeField(activeZone, "title", locale)}
                      </h2>
                      <p className="mt-1 max-w-xl text-sm text-white/85">
                        {localizeField(activeZone, "description", locale)}
                      </p>
                    </div>
                  </div>

                  {/* ZERO-SCROLL 6-COLUMN LEVEL MATRIX (fits 100% on 390px mobile!) */}
                  <div
                    role="tablist"
                    aria-label={copy.levelsLabel}
                    className="grid grid-cols-6 gap-1.5 rounded-2xl bg-surface-alt p-1.5"
                  >
                    {[0, 1, 2, 3, 4, 5].map((lvl) => {
                      const cnt =
                        lvl === 0
                          ? zoneExercises.length
                          : zoneExercises.filter((e) => e.level === lvl).length;
                      const active = levelFilter === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setLevelFilter(lvl)}
                          className={cn(
                            "flex min-h-[50px] flex-col items-center justify-center rounded-xl px-1 py-1.5 font-accent text-xs font-extrabold transition-all cursor-pointer tabular-nums",
                            active
                              ? "bg-navy text-surface shadow-sm"
                              : cnt > 0
                              ? "bg-surface text-navy hover:bg-brand-sky"
                              : "text-muted/60"
                          )}
                        >
                          <span>{lvl === 0 ? pc.all : `N${lvl}`}</span>
                          <span className={cn("text-[10px]", active ? "text-[#7be3d0]" : "text-muted")}>
                            {cnt}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {filteredZoneExercises.length === 0 ? (
                    <div className="cat-card p-8 text-center text-sm text-muted">
                      {copy.noExercisesInLevel}
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {filteredZoneExercises.map((ex) => {
                        const seqIdx = zoneExercises.findIndex((item) => item.id === ex.id);
                        const done = completedTodayIds.has(ex.id);
                        const isLocked =
                          seqIdx > 0 && !completedTodayIds.has(zoneExercises[seqIdx - 1].id);
                        return (
                          <article
                            key={ex.id}
                            className={cn(
                              "rounded-3xl border p-5 shadow-xs space-y-3",
                              isLocked
                                ? "border-border-subtle/80 bg-surface-alt/55 opacity-85"
                                : "border-border-subtle bg-surface"
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap gap-1.5 mb-2">
                                  <Badge variant="navy">N{ex.level}</Badge>
                                  <Badge variant="sky" className="tabular-nums">
                                    {ex.custom_sets ?? 3} × {ex.custom_reps || ex.dosage || "10 reps"}
                                  </Badge>
                                  {isLocked && (
                                    <Badge variant="warn">
                                      <Lock className="h-3 w-3" aria-hidden="true" />
                                      {pc.lockedLabel}
                                    </Badge>
                                  )}
                                </div>
                                <h3 className="font-display text-base font-extrabold text-navy">
                                  {localizeField(ex, "title", locale)}
                                </h3>
                              </div>
                              <button
                                type="button"
                                disabled={togglingId === ex.id}
                                onClick={() => handleToggleToday(zoneExercises, seqIdx)}
                                className={cn(
                                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl cursor-pointer",
                                  done
                                    ? "bg-ok text-white"
                                    : isLocked
                                    ? "border border-border-subtle bg-surface-alt text-muted"
                                    : "border-2 border-border-subtle bg-canvas text-navy"
                                )}
                                aria-label={isLocked ? pc.lockedTitle : "Completar"}
                              >
                                {isLocked ? (
                                  <Lock className="h-4.5 w-4.5" aria-hidden="true" />
                                ) : (
                                  <Check className={cn("h-5 w-5", !done && "opacity-35")} aria-hidden="true" />
                                )}
                              </button>
                            </div>
                            {ex.patient_note && (
                              <p className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs font-semibold text-navy">
                                {ex.patient_note}
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={() => openPlayer(zoneExercises, seqIdx)}
                              className={cn(
                                "h-12 w-full rounded-2xl text-sm inline-flex items-center justify-center gap-2 font-display font-bold cursor-pointer",
                                isLocked
                                  ? "border border-border-subtle bg-surface-alt text-muted"
                                  : "cat-btn-primary"
                              )}
                            >
                              {isLocked ? (
                                <>
                                  <Lock className="h-4 w-4" aria-hidden="true" />
                                  {pc.lockedTitle}
                                </>
                              ) : (
                                <>
                                  <Play className="h-4 w-4 fill-white" aria-hidden="true" />
                                  {pc.openVideo}
                                </>
                              )}
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </SidebarInset>

      {/* Ownet-Style Mobile Floating Frosted-Glass Dock */}
      <MobileFloatingDock
        items={[
          { id: "today", label: tLabels.today, icon: Home },
          { id: "routine", label: tLabels.routine, icon: Layers },
          { id: "calendar", label: tLabels.calendar, icon: CalendarDays },
          { id: "progress", label: tLabels.progress, icon: TrendingUp },
        ]}
        activeId={tab}
        onSelect={(id) => {
          setTab(id as PatientTab);
          if (id !== "routine") setActiveZoneId(null);
        }}
        userName={profile.full_name}
        userSub={profile.login_code}
        initials={initials}
        locale={locale}
        onLocaleChange={onLocaleChange}
        onOpenProfile={() => setTab("profile")}
        onLogout={onLogout}
        pendingCount={Math.max(0, orderedExercises.length - completedTodayIds.size)}
        onOpenNotifications={() => setTab("calendar")}
        validityLabel={
          remainingDays !== null ? copy.daysLeft(remainingDays) : undefined
        }
      />

      <GuidedExercisePlayer
        open={playerOpen}
        onOpenChange={setPlayerOpen}
        exercises={playerList}
        startIndex={playerIndex}
        completedIds={completedTodayIds}
        locale={locale}
        onComplete={handleCompleteFromPlayer}
      />
    </>
  );
}

function detectInitialPortalLocale(): Locale {
  if (typeof window === "undefined") return "ca";
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get("lang");
  if (langParam && ["ca", "es", "en", "fr"].includes(langParam)) {
    return langParam as Locale;
  }
  try {
    const saved = window.localStorage.getItem("cat_portal_locale");
    if (saved && ["ca", "es", "en", "fr"].includes(saved)) {
      return saved as Locale;
    }
  } catch {
    // Ignore storage access errors
  }
  const nav = (window.navigator?.language || "").toLowerCase();
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("en")) return "en";
  if (nav.startsWith("fr")) return "fr";
  if (nav.startsWith("ca")) return "ca";
  return "ca";
}

function PatientPortalAppInner() {
  const [locale, setLocaleState] = useState<Locale>("ca");
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [zones, setZones] = useState<BodyZone[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [assignments, setAssignments] = useState<PatientAssignment[]>([]);
  const [logs, setLogs] = useState<PatientExerciseLog[]>([]);
  const [appointments, setAppointments] = useState<PatientUpcomingAppointment[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);

  const { notify } = useToast();

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      if (typeof document !== "undefined") {
        document.documentElement.lang = next;
      }
      try {
        window.localStorage.setItem("cat_portal_locale", next);
      } catch {
        // Ignore storage errors
      }
      const pCopy = PATIENT_COPY[next] ?? PATIENT_COPY.ca;
      notify({
        title: pCopy.langChanged(LOCALE_META[next].label),
        tone: "info",
        durationMs: 2400,
      });
    },
    [notify]
  );

  const copy = getPortalCopy(locale);

  useEffect(() => {
    try {
      window.sessionStorage.removeItem("cat_vite_reload");
    } catch {
      // Ignore storage errors
    }
    const detected = detectInitialPortalLocale();
    setLocaleState(detected);
    document.documentElement.lang = detected;

    let cancelled = false;
    const timeout = new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), 3500);
    });

    Promise.race([authRepository.getSessionUser().catch(() => null), timeout])
      .then((user) => {
        if (!cancelled && user) setProfile(user);
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshBundle = useCallback(async () => {
    if (!profile || profile.role !== "patient") return;
    if (!profile.is_active || isExpired(profile.expires_at) || !profile.privacy_accepted_at) {
      setZones([]);
      setExercises([]);
      return;
    }
    setDataError(null);
    try {
      const bundle = await portalRepository.loadFullPatientBundle(profile);
      setZones(bundle.zones);
      setExercises(bundle.exercises);
      setAssignments(bundle.assignments);
      setLogs(bundle.logs);
      setAppointments(bundle.appointments);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : "Error carregant dades.");
    }
  }, [profile]);

  useEffect(() => {
    if (profile?.role === "patient") {
      refreshBundle();
    }
  }, [profile, refreshBundle]);

  async function handleLogout() {
    await authRepository.signOut();
    setProfile(null);
    setZones([]);
    setExercises([]);
    setAssignments([]);
    setLogs([]);
    setAppointments([]);
  }

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas font-semibold text-navy">
        Carregant portal...
      </div>
    );
  }

  if (!profile) {
    return (
      <PortalLoginView
        copy={copy}
        locale={locale}
        onLocaleChange={setLocale}
        onSuccess={(p) => setProfile(p)}
      />
    );
  }

  if (profile.role === "admin" || profile.role === "worker") {
    return (
      <StaffDashboardView
        profile={profile}
        locale={locale}
        onLocaleChange={setLocale}
        onProfileChange={setProfile}
        onLogout={handleLogout}
      />
    );
  }

  if (!profile.is_active || isExpired(profile.expires_at)) {
    return (
      <PortalExpiredView
        profile={profile}
        locale={locale}
        copy={copy}
        onLogout={handleLogout}
      />
    );
  }

  if (!profile.privacy_accepted_at) {
    return (
      <PortalPrivacyGate
        profile={profile}
        locale={locale}
        onLocaleChange={setLocale}
        onAccepted={(ts) =>
          setProfile({ ...profile, privacy_accepted_at: ts, privacy_version: "1.0" })
        }
        onLogout={handleLogout}
      />
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      {dataError && (
        <div className="fixed bottom-24 right-4 z-50 rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-xs font-semibold text-alert shadow-lg lg:bottom-4">
          {dataError}
        </div>
      )}
      <PatientDashboardShell
        profile={profile}
        zones={zones}
        exercises={exercises}
        assignments={assignments}
        logs={logs}
        appointments={appointments}
        locale={locale}
        onLocaleChange={setLocale}
        onProfileChange={setProfile}
        onRefreshBundle={refreshBundle}
        onLogout={handleLogout}
      />
    </SidebarProvider>
  );
}

class PortalErrorBoundary extends Component<
  { children: ReactNode },
  { retryKey: number; fatal: boolean }
> {
  state = { retryKey: 0, fatal: false };

  componentDidCatch(error: Error, _info: ErrorInfo) {
    // Auto-recover from browser-translate / extension DOM mutation errors (NotFoundError)
    if (this.state.retryKey < 2) {
      this.setState((s) => ({ retryKey: s.retryKey + 1, fatal: false }));
    } else {
      console.error("[PortalErrorBoundary]", error);
      this.setState({ fatal: true });
    }
  }

  render() {
    if (this.state.fatal) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas p-6 text-center">
          <p className="font-display text-lg font-extrabold text-navy">
            S&apos;ha produït un error visual al navegador.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cat-btn-primary px-6 py-3 text-sm"
          >
            Recarregar portal
          </button>
        </div>
      );
    }
    return <div key={this.state.retryKey}>{this.props.children}</div>;
  }
}

export function PatientPortalApp() {
  return (
    <PortalErrorBoundary>
      <ToastProvider>
        <PatientPortalAppInner />
      </ToastProvider>
    </PortalErrorBoundary>
  );
}
