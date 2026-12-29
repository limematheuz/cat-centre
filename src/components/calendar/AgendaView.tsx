import { addDays, format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarDays, Lock, MapPin, MessageCircle, Phone } from "lucide-react";
import type { UnifiedCalendarItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  APPOINTMENT_STATUS_LABEL,
  buildWhatsAppAppointmentUrl,
  formatTimeRange,
  getColorStyles,
  getItemsForDay,
  isPastItem,
} from "./calendar-utils";

interface AgendaViewProps {
  currentDate: Date;
  items: UnifiedCalendarItem[];
  onSelectItem: (item: UnifiedCalendarItem) => void;
}

export function AgendaView({ currentDate, items, onSelectItem }: AgendaViewProps) {
  const start = startOfDay(currentDate);
  const grouped = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(start, i);
    return {
      day,
      items: getItemsForDay(items, day),
    };
  }).filter((g) => g.items.length > 0);

  if (grouped.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
        <CalendarDays className="h-10 w-10 text-brand/60" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-extrabold text-navy">
          Sin citas ni eventos próximos
        </p>
        <p className="mt-1 text-sm text-muted">
          No hay nada programado en los próximos 30 días desde esta fecha.
        </p>
      </div>
    );
  }

  return (
    <div data-slot="agenda-view" className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      {grouped.map(({ day, items: dayItems }) => (
        <section key={day.toISOString()} className="space-y-2.5">
          <div className="flex items-center gap-3">
            <h3 className="shrink-0 font-accent text-xs font-extrabold uppercase tracking-wider text-navy">
              {format(day, "d MMM, EEEE", { locale: es })}
            </h3>
            <span className="h-px flex-1 bg-border-subtle" />
          </div>

          <div className="space-y-2">
            {dayItems.map((item) => {
              const styles = getColorStyles(item.color);
              const past = isPastItem(item);
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectItem(item);
                    }
                  }}
                  className={cn(
                    "flex flex-col gap-2 rounded-2xl border p-4 transition-shadow hover:shadow-sm cursor-pointer sm:flex-row sm:items-center sm:justify-between",
                    styles.card,
                    past && "opacity-70"
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cn("font-display text-sm font-extrabold", past && "line-through")}>
                        {item.title}
                      </p>
                      {item.rawAppointment ? (
                        <Badge
                          variant={
                            item.rawAppointment.status === "confirmed"
                              ? "ok"
                              : item.rawAppointment.status === "pending"
                              ? "warn"
                              : "secondary"
                          }
                        >
                          {APPOINTMENT_STATUS_LABEL[item.rawAppointment.status]}
                        </Badge>
                      ) : item.blocksPublicSlots ? (
                        <Badge variant="outline" className="bg-surface/70">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Bloquea web
                        </Badge>
                      ) : null}
                    </div>

                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-accent text-xs font-semibold opacity-85 tabular-nums">
                      <span>{formatTimeRange(item)}</span>
                      {item.location && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            {item.source === "appointment" ? (
                              <Phone className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                            )}
                            {item.location}
                          </span>
                        </>
                      )}
                    </p>

                    {item.description && (
                      <p className="text-xs opacity-80 line-clamp-2">{item.description}</p>
                    )}
                  </div>

                  {item.rawAppointment && (
                    <a
                      href={buildWhatsAppAppointmentUrl(item.rawAppointment)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="cat-btn-tertiary shrink-0 py-1.5 px-3 text-xs self-start sm:self-center"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      WhatsApp
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
