import { useState } from "react";
import { Bell, CircleUserRound, ExternalLink, LogOut, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PwaInstallBanner } from "./PwaInstallWidget";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/therapies";
import { PATIENT_COPY } from "./patient-copy";

export interface DockNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface MobileFloatingDockProps {
  items: DockNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  userName: string;
  userSub: string;
  initials: string;
  locale?: Locale;
  onLocaleChange?: (locale: Locale) => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  pendingCount?: number;
  onOpenNotifications?: () => void;
  validityLabel?: string;
}

export function MobileFloatingDock({
  items,
  activeId,
  onSelect,
  userName,
  userSub,
  initials,
  locale = "ca",
  onLocaleChange,
  onOpenProfile,
  onLogout,
  pendingCount = 0,
  onOpenNotifications,
  validityLabel,
}: MobileFloatingDockProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const t = PATIENT_COPY[locale] ?? PATIENT_COPY.es;

  return (
    <>
      <nav
        aria-label="Navegación móvil"
        className="cat-mobile-dock fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center justify-between gap-1 rounded-[28px] px-2 py-2 lg:hidden"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {items.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] px-1.5 text-[10px] font-bold transition-all cursor-pointer",
                active
                  ? "bg-brand text-surface shadow-[0_8px_20px_rgba(0,168,150,0.4)]"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate max-w-full leading-tight">{item.label}</span>
              {Boolean(item.badge && item.badge > 0) && (
                <span className="absolute right-1.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 text-[9px] font-extrabold text-white tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Avatar Account Pill (holds Language, Profile, Notifications, PWA, Logout) */}
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          aria-label={t.openAccount}
          className={cn(
            "relative flex min-h-[52px] w-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[20px] transition-all cursor-pointer",
            activeId === "profile"
              ? "bg-white text-navy shadow-md"
              : "bg-white/12 text-white hover:bg-white/20"
          )}
        >
          <Avatar className="h-7 w-7 border border-white/30">
            <AvatarFallback className="bg-brand-sky text-[10px] font-extrabold text-navy">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-[9px] font-bold leading-none">
            {onLocaleChange ? locale.toUpperCase() : t.moreLabel}
          </span>
          {pendingCount > 0 && (
            <span className="absolute right-1.5 top-1 h-2.5 w-2.5 rounded-full bg-amber ring-2 ring-navy" />
          )}
        </button>
      </nav>

      {/* Account, Language & PWA Bottom Sheet */}
      <Drawer open={accountOpen} onOpenChange={setAccountOpen} direction="bottom">
        <DrawerContent className="rounded-t-[32px] border-border-subtle bg-surface pb-6">
          <DrawerHeader className="flex-row items-center justify-between border-b border-border-subtle px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="h-11 w-11 border-2 border-brand-sky-deep">
                <AvatarFallback className="text-sm">{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <DrawerTitle className="truncate text-base">{userName}</DrawerTitle>
                <p className="truncate font-mono text-[11px] text-muted">{userSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              aria-label="Cerrar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-alt text-navy cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </DrawerHeader>

          <div className="space-y-4 px-5 pt-4">
            {validityLabel && (
              <div className="rounded-2xl bg-brand-sky/75 px-4 py-2.5 text-center font-accent text-xs font-bold text-navy border border-brand-sky-deep">
                {validityLabel}
              </div>
            )}

            {onLocaleChange && (
              <div className="space-y-1.5">
                <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-muted">
                  {t.language}
                </p>
                <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-surface-alt p-1.5">
                  {(["ca", "es", "en", "fr"] as Locale[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onLocaleChange(l)}
                      className={cn(
                        "h-10 rounded-xl font-accent text-xs font-extrabold uppercase cursor-pointer transition-all",
                        locale === l
                          ? "bg-navy text-surface shadow-xs"
                          : "text-navy hover:bg-surface/70"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-2">
              {onOpenNotifications && (
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onOpenNotifications();
                  }}
                  className="flex h-12 w-full items-center justify-between rounded-2xl border border-border-subtle bg-canvas px-4 text-sm font-bold text-navy cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Bell className="h-4.5 w-4.5 text-brand" aria-hidden="true" />
                    Notificaciones / Calendario
                  </span>
                  {pendingCount > 0 && (
                    <span className="rounded-full bg-amber px-2.5 py-0.5 text-xs font-extrabold text-white tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  onOpenProfile();
                }}
                className="flex h-12 w-full items-center gap-2.5 rounded-2xl border border-border-subtle bg-canvas px-4 text-sm font-bold text-navy cursor-pointer"
              >
                <CircleUserRound className="h-4.5 w-4.5 text-brand" aria-hidden="true" />
                {t.profile}
              </button>

              <PwaInstallBanner locale={locale} compact />

              <a
                href="/"
                className="flex h-12 w-full items-center gap-2.5 rounded-2xl border border-border-subtle bg-canvas px-4 text-sm font-bold text-navy"
              >
                <ExternalLink className="h-4.5 w-4.5 text-brand" aria-hidden="true" />
                {t.publicWeb}
              </a>

              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  onLogout();
                }}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-alert-border bg-alert-soft px-4 text-sm font-bold text-alert cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
                {t.logout}
              </button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
