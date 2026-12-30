import { useState } from "react";
import { Bell, CircleUserRound, ExternalLink, Grid2x2, LogOut } from "lucide-react";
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
      className="cat-mobile-dock fixed inset-x-3.5 bottom-3 z-40 mx-auto flex h-[68px] max-w-md items-stretch justify-between gap-0.5 rounded-full p-1 lg:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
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
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 transition-all duration-200 cursor-pointer select-none",
              active
                ? "cat-mobile-dock-pill text-white font-semibold"
                : "border border-transparent text-white/75 hover:text-white font-medium"
            )}
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon className="h-[21px] w-[21px]" aria-hidden="true" />
              {Boolean(item.badge && item.badge > 0) && (
                <span
                  aria-label={`${item.badge}`}
                  className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[#ff4d4f] ring-1 ring-black/35"
                />
              )}
            </span>
            <span className="max-w-full truncate text-[11px] leading-tight tracking-tight">
              {item.label}
            </span>
          </button>
        );
      })}

      {/* 5th Revolut-style slot: "Más" -> smoky floating Liquid-Glass menu */}
      <Popover open={accountOpen} onOpenChange={setAccountOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={t.openAccount}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 transition-all duration-200 cursor-pointer select-none",
              activeId === "profile" || accountOpen
                ? "cat-mobile-dock-pill text-white font-semibold"
                : "border border-transparent text-white/75 hover:text-white font-medium"
            )}
          >
            <span className="relative inline-flex items-center justify-center">
              <Grid2x2 className="h-[21px] w-[21px]" aria-hidden="true" />
              {pendingCount > 0 && (
                <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[#ff4d4f] ring-1 ring-black/35" />
              )}
            </span>
            <span className="max-w-full truncate text-[11px] leading-tight tracking-tight">
              {t.moreLabel}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          side="top"
          align="end"
          sideOffset={10}
          className="cat-mobile-dock-menu w-72 rounded-[28px] p-2.5 text-white border-white/20"
        >
          {/* Stadium-pill user header matching Revolut active item */}
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              onOpenProfile();
            }}
            className="flex w-full items-center gap-3 rounded-full border border-white/18 bg-white/14 px-3.5 py-2.5 text-left transition-colors hover:bg-white/20 cursor-pointer"
          >
            <Avatar className="h-9 w-9 border border-white/30">
              <AvatarFallback className="bg-white text-xs font-extrabold text-navy">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-white leading-tight">
                {userName}
              </p>
              <p className="truncate font-mono text-[10px] text-white/70">{userSub}</p>
            </div>
          </button>

          {validityLabel && (
            <p className="mt-2 rounded-full bg-white/10 px-3 py-1 text-center font-accent text-[10px] font-bold text-[#B8EAE0]">
              {validityLabel}
            </p>
          )}

          {onLocaleChange && (
            <div className="mt-2 grid grid-cols-4 gap-1 rounded-full bg-white/10 p-1">
              {(["ca", "es", "en", "fr"] as Locale[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onLocaleChange(l)}
                  className={cn(
                    "h-7 rounded-full font-accent text-[10px] font-bold uppercase cursor-pointer transition-colors",
                    locale === l
                      ? "bg-white text-navy font-extrabold shadow-xs"
                      : "text-white/80 hover:bg-white/12 hover:text-white"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          )}

          <div className="mt-2 space-y-0.5">
            {onOpenNotifications && (
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  onOpenNotifications();
                }}
                className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-white/92 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3">
                  <Bell className="h-4 w-4 text-white/80" aria-hidden="true" />
                  {NOTIF_LABEL[locale] ?? NOTIF_LABEL.es}
                </span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[#ff4d4f] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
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
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-white/92 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
            >
              <CircleUserRound className="h-4 w-4 text-white/80" aria-hidden="true" />
              {t.profile}
            </button>

            <div className="px-0.5">
              <PwaInstallBanner
                locale={locale}
                menuItem
                onAfterTrigger={() => setAccountOpen(false)}
              />
            </div>

            <a
              href="/"
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-white/92 hover:bg-white/12 hover:text-white transition-colors"
            >
              <ExternalLink className="h-4 w-4 text-white/80" aria-hidden="true" />
              {t.publicWeb}
            </a>
          </div>

          <div className="my-1.5 mx-2 h-px bg-white/12" />

          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-medium text-[#ff9b9b] hover:bg-white/12 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t.logout}
          </button>
        </PopoverContent>
      </Popover>
    </nav>
  );
}
