import { useEffect, useState } from "react";
import { ChevronDown, LogOut, ArrowRight, ShieldCheck, Clock, Layers, CalendarClock } from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { portalRepository } from "@/repositories/portal.repository";
import { appointmentRepository } from "@/repositories/appointment.repository";
import {
  formatShortDate,
  getRemainingDays,
  isExpired,
  localizeField,
} from "@/lib/auth-identifier";
import type { BodyZone, ExerciseItem, UserProfile } from "@/lib/types";
import type { Locale } from "@/data/therapies";
import { getPortalCopy } from "./portal-copy";
import { PortalLoginView } from "./PortalLoginView";
import { PortalExpiredView } from "./PortalExpiredView";
import { PortalPrivacyGate } from "./PortalPrivacyGate";
import { PortalZoneScreen } from "./PortalZoneScreen";
import { AppointmentsPanel } from "@/components/admin/AppointmentsPanel";

export function PatientPortalApp() {
  const [locale, setLocale] = useState<Locale>("ca");
  const [booting, setBooting] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [zones, setZones] = useState<BodyZone[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [activeZoneSlug, setActiveZoneSlug] = useState<string | null>(null);
  const [staffView, setStaffView] = useState<"exercises" | "appointments">("exercises");
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const copy = getPortalCopy(locale);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get("lang");
    if (langParam && ["ca", "es", "en", "fr"].includes(langParam)) {
      setLocale(langParam as Locale);
    }
    const zParam = params.get("zona");
    if (zParam) setActiveZoneSlug(zParam);

    authRepository
      .getSessionUser()
      .then((user) => {
        if (user) setProfile(user);
      })
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    if (!profile) return;
    if (profile.role === "patient" && (!profile.is_active || isExpired(profile.expires_at))) {
      setZones([]);
      setExercises([]);
      return;
    }

    if (profile.role === "patient" && !profile.privacy_accepted_at) {
      setZones([]);
      setExercises([]);
      return;
    }

    setDataError(null);
    portalRepository
      .loadPortalData(profile)
      .then(({ zones: z, exercises: e }) => {
        setZones(z);
        setExercises(e);
      })
      .catch((err) => setDataError(err instanceof Error ? err.message : "Error carregant dades."));

    if (profile.role === "worker" || profile.role === "admin") {
      appointmentRepository
        .listStaffAppointments()
        .then((rows) => setPendingAppointments(rows.filter((r) => r.status === "pending").length))
        .catch(() => {});
    }
  }, [profile]);

  function selectZone(slug: string | null) {
    setActiveZoneSlug(slug);
    setDropdownOpen(false);
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("zona", slug);
    else url.searchParams.delete("zona");
    window.history.replaceState({}, "", url.toString());
  }

  async function handleLogout() {
    await authRepository.signOut();
    setProfile(null);
    setZones([]);
    setExercises([]);
    selectZone(null);
  }

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas text-navy font-semibold">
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

  if (profile.role === "patient" && (!profile.is_active || isExpired(profile.expires_at))) {
    return (
      <PortalExpiredView
        profile={profile}
        locale={locale}
        copy={copy}
        onLogout={handleLogout}
      />
    );
  }

  if (profile.role === "patient" && !profile.privacy_accepted_at) {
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

  const remainingDays = profile.role === "patient" ? getRemainingDays(profile.expires_at) : null;
  const activeZone = zones.find((z) => z.slug === activeZoneSlug) ?? null;

  return (
    <div className="min-h-dvh bg-canvas flex flex-col">
      {/* Top Portal Bar with Exercises Dropdown */}
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => selectZone(null)}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-border-subtle p-1">
                <img src="/brand/cat-isotipo-color.svg" alt="CAT Centre" width={32} height={32} className="h-full w-full object-contain" />
              </span>
              <div className="hidden sm:block text-left">
                <p className="font-display text-sm font-bold text-navy leading-tight">CAT Centre</p>
                <p className="text-[11px] font-semibold text-brand">{copy.brandSub}</p>
              </div>
            </button>

            {/* Requested Dropdown Tab for Body Zones */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-navy-soft cursor-pointer"
              >
                {activeZone ? localizeField(activeZone, "title", locale) : copy.myExercisesDropdown}
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
              {dropdownOpen && (
                <div
                  className="absolute left-0 top-12 w-64 rounded-2xl border border-border-subtle bg-surface p-2 shadow-xl z-40"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => selectZone(null)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold cursor-pointer ${
                      !activeZoneSlug ? "bg-brand-sky text-brand" : "text-navy hover:bg-stone"
                    }`}
                  >
                    <span>{copy.allZones}</span>
                    <span className="text-xs opacity-70 tabular-nums">{zones.length}</span>
                  </button>
                  <div className="my-1 border-t border-stone" />
                  {zones.map((z) => {
                    const count = exercises.filter((e) => e.zone_id === z.id).length;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => selectZone(z.slug)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold cursor-pointer ${
                          activeZoneSlug === z.slug ? "bg-brand-sky text-brand" : "text-navy hover:bg-stone"
                        }`}
                      >
                        <span>{localizeField(z, "title", locale)}</span>
                        <span className="rounded-full bg-stone px-2 py-0.5 text-[11px] font-bold text-muted tabular-nums">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {profile.role === "patient" && remainingDays !== null ? (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums ${
                  remainingDays <= 7
                    ? "bg-warn-soft text-warn"
                    : "bg-ok-soft text-ok"
                }`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.daysLeft(remainingDays)}
              </span>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-brand-sky px-3 py-1.5 text-xs font-bold text-brand">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.permanentAccess}
              </span>
            )}

            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="rounded-full border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs font-bold text-navy uppercase cursor-pointer"
            >
              <option value="ca">CA</option>
              <option value="es">ES</option>
              <option value="en">EN</option>
              <option value="fr">FR</option>
            </select>

            {profile.role === "worker" || profile.role === "admin" ? (
              <button
                type="button"
                onClick={() => setStaffView((v) => (v === "appointments" ? "exercises" : "appointments"))}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  staffView === "appointments"
                    ? "bg-brand text-surface"
                    : "border border-border-subtle bg-canvas text-navy hover:bg-brand-sky"
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Agenda</span>
                {pendingAppointments > 0 && (
                  <span className="rounded-full bg-amber px-1.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                    {pendingAppointments}
                  </span>
                )}
              </button>
            ) : null}

            {profile.role === "admin" && (
              <a href="/admin/" className="hidden sm:inline-flex cat-btn-tertiary py-1.5 px-3 text-xs">
                Admin
              </a>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="cat-btn-danger-soft py-1.5 px-3 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{copy.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {dataError && (
          <p className="mb-6 rounded-2xl border border-alert-border bg-alert-soft px-4 py-3 text-sm font-semibold text-alert">
            {dataError}
          </p>
        )}

        {staffView === "appointments" && (profile.role === "worker" || profile.role === "admin") ? (
          <AppointmentsPanel
            canDelete={profile.role === "admin"}
            currentUserId={profile.id}
            onCountChange={setPendingAppointments}
          />
        ) : activeZone ? (
          <PortalZoneScreen
            zone={activeZone}
            exercises={exercises.filter((e) => e.zone_id === activeZone.id)}
            locale={locale}
            copy={copy}
            onBack={() => selectZone(null)}
          />
        ) : (
          <div className="space-y-8">
            <div className="rounded-3xl bg-navy p-6 sm:p-8 text-white flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">
                  {copy.welcome(profile.full_name)}
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-white/80">
                  {copy.overviewSubtitle}
                </p>
              </div>
              {profile.role === "patient" && profile.expires_at && (
                <div className="shrink-0 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs">
                  <p className="text-white/70">{copy.validUntil}</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#89d6f8] tabular-nums">
                    {formatShortDate(profile.expires_at, locale)}
                  </p>
                </div>
              )}
            </div>

            {zones.length === 0 ? (
              <div className="cat-card p-10 text-center space-y-2">
                <h2 className="font-display text-xl font-bold text-navy">{copy.noZonesTitle}</h2>
                <p className="text-sm text-muted">{copy.noZonesBody}</p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {zones.map((zone) => {
                  const zoneEx = exercises.filter((e) => e.zone_id === zone.id);
                  const levels = Array.from(new Set(zoneEx.map((e) => e.level))).sort();
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => selectZone(zone.slug)}
                      className="group flex flex-col rounded-3xl border border-border-subtle bg-surface p-6 text-left transition-all hover:border-brand hover:shadow-md cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-sky text-brand">
                          <Layers className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-stone px-3 py-1 text-xs font-bold text-navy tabular-nums">
                          {copy.exercisesCount(zoneEx.length)}
                        </span>
                      </div>
                      <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                        {localizeField(zone, "title", locale)}
                      </h2>
                      <p className="mt-1.5 flex-1 text-sm text-muted">
                        {localizeField(zone, "description", locale)}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <span
                            key={lvl}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                              levels.includes(lvl)
                                ? "bg-brand text-white"
                                : "bg-stone text-muted/60"
                            }`}
                          >
                            N{lvl}
                          </span>
                        ))}
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                        {copy.openZone}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
