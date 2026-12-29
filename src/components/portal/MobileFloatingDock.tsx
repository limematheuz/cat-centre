import { useState } from "react";
import { Bell, CircleUserRound, ExternalLink, LogOut } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

const NOTIF_LABEL: Record<Locale, string> = {
  ca: "Notificacions",
  es: "Notificaciones",
  en: "Notifications",
  fr: "Notifications",
};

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
    <nav
      aria-label="Navegación móvil"
      className="cat-mobile-dock fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center justify-between gap-1 rounded-[28px] px-1.5 py-1.5 lg:hidden"
      style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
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
              "relative flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1.5 text-[10px] font-semibold transition-colors cursor-pointer",
              active
                ? "bg-white/22 text-white ring-1 ring-white/35 shadow-xs"
                : "text-white/80 hover:bg-white/10 hover:text-white"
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

      {/* Avatar Account Trigger -> Compact Navbar-style Dark Glass Popover */}
      <Popover open={accountOpen} onOpenChange={setAccountOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={t.openAccount}
            className={cn(
              "relative flex min-h-[50px] w-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[22px] transition-colors cursor-pointer",
              activeId === "profile" || accountOpen
                ? "bg-white/24 text-white ring-1 ring-white/40"
                : "bg-white/10 text-white/90 hover:bg-white/18"
            )}
          >
            <Avatar className="h-6.5 w-6.5 border border-white/40">
              <AvatarFallback className="bg-white/85 text-[10px] font-extrabold text-navy">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-[9px] font-bold leading-none">
              {onLocaleChange ? locale.toUpperCase() : t.moreLabel}
            </span>
            {pendingCount > 0 && (
              <span className="absolute right-1.5 top-1 h-2 w-2 rounded-full bg-amber ring-2 ring-navy/70" />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          side="top"
          align="end"
          sideOffset={12}
          className="w-60 rounded-2xl border border-white/18 bg-[#122c42]/92 p-2 text-white shadow-2xl backdrop-blur-2xl backdrop-saturate-150"
        >
          <div className="flex items-center gap-2.5 border-b border-white/12 px-2.5 pb-2.5 pt-1">
            <Avatar className="h-8 w-8 border border-white/30">
              <AvatarFallback className="bg-white/90 text-[11px] font-extrabold text-navy">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-xs font-bold text-white leading-tight">
                {userName}
              </p>
              <p className="truncate font-mono text-[10px] text-white/65">{userSub}</p>
            </div>
          </div>

          {validityLabel && (
            <p className="mt-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-center font-accent text-[10px] font-bold text-[#B8EAE0]">
              {validityLabel}
            </p>
          )}

          {onLocaleChange && (
            <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-white/10 p-1">
              {(["ca", "es", "en", "fr"] as Locale[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onLocaleChange(l)}
                  className={cn(
                    "h-7 rounded-lg font-accent text-[10px] font-bold uppercase cursor-pointer transition-colors",
                    locale === l
                      ? "bg-white text-navy shadow-xs"
                      : "text-white/80 hover:bg-white/12 hover:text-white"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          )}

          <div className="mt-1.5 space-y-0.5 border-b border-white/12 pb-1.5">
            {onOpenNotifications && (
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  onOpenNotifications();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Bell className="h-3.5 w-3.5 text-[#B8EAE0]" aria-hidden="true" />
                  {NOTIF_LABEL[locale] ?? NOTIF_LABEL.es}
                </span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-amber px-1.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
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
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
            >
              <CircleUserRound className="h-3.5 w-3.5 text-[#B8EAE0]" aria-hidden="true" />
              {t.profile}
            </button>

            <PwaInstallBanner
              locale={locale}
              menuItem
              onAfterTrigger={() => setAccountOpen(false)}
            />

            <a
              href="/"
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/12 hover:text-white transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#B8EAE0]" aria-hidden="true" />
              {t.publicWeb}
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              onLogout();
            }}
            className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#ffd1c2] hover:bg-white/12 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t.logout}
          </button>
        </PopoverContent>
      </Popover>
    </nav>
  );
}
