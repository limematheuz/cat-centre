import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, Bell, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "info" | "warning" | "error";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  createdAt: number;
  read?: boolean;
}

interface ToastContextValue {
  notify: (input: { title: string; description?: string; tone?: ToastTone; durationMs?: number }) => void;
  dismiss: (id: string) => void;
  markAllRead: () => void;
  clearHistory: () => void;
  history: ToastItem[];
  unreadCount: number;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_META: Record<
  ToastTone,
  { icon: typeof Info; wrap: string; iconCls: string }
> = {
  success: {
    icon: CheckCircle2,
    wrap: "border-ok/30 bg-surface text-ink",
    iconCls: "text-ok",
  },
  info: {
    icon: Info,
    wrap: "border-brand/30 bg-surface text-ink",
    iconCls: "text-brand",
  },
  warning: {
    icon: AlertTriangle,
    wrap: "border-amber/45 bg-surface text-ink",
    iconCls: "text-terracotta-dark",
  },
  error: {
    icon: XCircle,
    wrap: "border-alert-border bg-surface text-ink",
    iconCls: "text-alert",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ToastItem[]>([]);
  const [history, setHistory] = useState<ToastItem[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setActive((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({
      title,
      description,
      tone = "info",
      durationMs = 4600,
    }: {
      title: string;
      description?: string;
      tone?: ToastTone;
      durationMs?: number;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const item: ToastItem = {
        id,
        title,
        description,
        tone,
        createdAt: Date.now(),
        read: false,
      };
      setActive((prev) => [item, ...prev].slice(0, 4));
      setHistory((prev) => [item, ...prev].slice(0, 20));
      setAnnouncement(description ? `${title}. ${description}` : title);

      if (durationMs > 0) {
        const timer = window.setTimeout(() => {
          dismiss(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    [dismiss]
  );

  const markAllRead = useCallback(() => {
    setHistory((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const unreadCount = useMemo(
    () => history.filter((item) => !item.read).length,
    [history]
  );

  const value = useMemo(
    () => ({ notify, dismiss, markAllRead, clearHistory, history, unreadCount }),
    [notify, dismiss, markAllRead, clearHistory, history, unreadCount]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Accessible live announcer for screen readers */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Stackable floating notifications region */}
      <div
        role="region"
        aria-label="Notificaciones"
        className="pointer-events-none fixed inset-x-3 top-3 z-[120] mx-auto flex max-w-sm flex-col gap-2 lg:inset-x-auto lg:right-4 lg:top-auto lg:bottom-4 lg:w-96"
      >
        {active.map((t) => {
          const meta = TONE_META[t.tone];
          const Icon = meta.icon;
          return (
            <div
              key={t.id}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-[0_16px_40px_rgba(13,59,102,0.18)] backdrop-blur-xl transition-all",
                meta.wrap
              )}
            >
              <Icon className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", meta.iconCls)} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xs font-extrabold leading-snug text-navy">
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Cerrar notificación"
                className="shrink-0 rounded-full p-1 text-muted hover:bg-surface-alt hover:text-navy cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

const FALLBACK_TOAST: ToastContextValue = {
  notify: () => {},
  dismiss: () => {},
  markAllRead: () => {},
  clearHistory: () => {},
  history: [],
  unreadCount: 0,
};

export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? FALLBACK_TOAST;
}

export interface BellEntry {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

export function NotificationBellPopover({
  badgeCount = 0,
  entries = [],
  title = "Notificaciones",
  emptyText = "Todo al día. Sin avisos pendientes.",
  actionLabel,
  onAction,
}: {
  badgeCount?: number;
  entries?: BellEntry[];
  title?: string;
  emptyText?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { history, unreadCount, markAllRead } = useToast();
  const totalBadge = badgeCount + unreadCount;

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) markAllRead();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative rounded-full"
          aria-label={title}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {totalBadge > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 font-accent text-[9px] font-extrabold text-white ring-2 ring-surface tabular-nums">
              {totalBadge > 9 ? "9+" : totalBadge}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-display text-sm font-extrabold text-navy">{title}</p>
          {totalBadge > 0 && (
            <span className="rounded-full bg-brand-sky px-2 py-0.5 font-accent text-[10px] font-bold text-navy tabular-nums">
              {totalBadge}
            </span>
          )}
        </div>

        <div className="max-h-64 space-y-2 overflow-y-auto pr-0.5">
          {entries.length === 0 && history.length === 0 ? (
            <p className="rounded-xl bg-canvas p-3 text-xs text-muted">{emptyText}</p>
          ) : (
            <>
              {entries.map((entry) => {
                const meta = TONE_META[entry.tone ?? "info"];
                const Icon = meta.icon;
                return (
                  <div
                    key={entry.id}
                    className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-canvas/80 p-2.5 text-xs"
                  >
                    <Icon className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", meta.iconCls)} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-navy leading-snug">{entry.title}</p>
                      {entry.description && (
                        <p className="mt-0.5 text-[11px] text-muted">{entry.description}</p>
                      )}
                      {entry.actionLabel && entry.onAction && (
                        <button
                          type="button"
                          onClick={entry.onAction}
                          className="mt-1 font-bold text-brand hover:underline cursor-pointer"
                        >
                          {entry.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {history.slice(0, 6).map((item) => {
                const meta = TONE_META[item.tone];
                const Icon = meta.icon;
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 rounded-xl bg-surface-alt/55 p-2.5 text-xs"
                  >
                    <Icon className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", meta.iconCls)} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-navy leading-snug">{item.title}</p>
                      {item.description && (
                        <p className="mt-0.5 text-[11px] text-muted">{item.description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {actionLabel && onAction && (
          <Button size="sm" className="w-full" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
