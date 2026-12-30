import { Sun } from "lucide-react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { eachDayOfInterval, endOfWeek, format, isToday, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import type { UnifiedCalendarItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatTimeRange, getColorStyles, getItemsForDay, isPastItem } from "./calendar-utils";

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 – 21:00

function HourSlotCell({
  day,
  hour,
  onSelectSlot,
}: {
  day: Date;
  hour: number;
  onSelectSlot: (date: Date, hour: number) => void;
}) {
  const dateKey = format(day, "yyyy-MM-dd");
  const { setNodeRef, isOver } = useDroppable({
    id: `week-slot:${dateKey}:${hour}`,
    data: { date: dateKey, hour },
  });

  return (
    <div
      ref={setNodeRef}
      onClick={() => onSelectSlot(day, hour)}
      className={cn(
        "max-md:flex-1 max-md:min-h-0 md:h-(--week-cells-height) border-b border-border-subtle/70 transition-colors hover:bg-brand-sky/35 cursor-pointer",
        isOver && "bg-brand-sky/70 ring-1 ring-inset ring-brand",
      )}
    />
  );
}

function TimedBlock({
  item,
  onSelect,
}: {
  item: UnifiedCalendarItem;
  onSelect: (item: UnifiedCalendarItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
  });
  const startMinutes = item.start.getHours() * 60 + item.start.getMinutes();
  const endMinutes = item.end.getHours() * 60 + item.end.getMinutes();
  const gridStartMin = 7 * 60;
  const gridEndMin = 22 * 60;
  const clampedStart = Math.max(startMinutes, gridStartMin);
  const clampedEnd = Math.min(Math.max(endMinutes, clampedStart + 30), gridEndMin);

  const span = gridEndMin - gridStartMin;
  const top = ((clampedStart - gridStartMin) / span) * 100;
  const duration = clampedEnd - clampedStart;
  const initials = item.title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const styles = getColorStyles(item.color);
  const past = isPastItem(item);

  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-label={`${item.title}, ${formatTimeRange(item)}`}
      title={`${item.title} · ${formatTimeRange(item)}`}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item);
      }}
      style={{
        top: `${top}%`,
        height: `calc(${(duration / span) * 100}% - 2px)`,
        transform: transform ? CSS.Translate.toString(transform) : undefined,
      }}
      className={cn(
        "week-event absolute inset-x-1 z-10 overflow-hidden rounded-lg border px-1.5 py-1 text-left shadow-xs cursor-pointer touch-none",
        styles.pill,
        past && "opacity-65 line-through",
        isDragging && "z-30 opacity-40",
      )}
    >
      <span className="hidden max-md:block">{initials}</span>
      <p className="max-md:hidden truncate text-[11px] font-bold leading-tight">{item.title}</p>
      {duration >= 40 && (
        <p className="max-md:hidden truncate font-accent text-[10px] opacity-80 tabular-nums">
          {formatTimeRange(item)}
        </p>
      )}
    </button>
  );
}

interface WeekViewProps {
  onSelectDay: (day: Date) => void;
  currentDate: Date;
  items: UnifiedCalendarItem[];
  onSelectSlot: (date: Date, hour?: number) => void;
  onSelectItem: (item: UnifiedCalendarItem) => void;
}

export function WeekView({ onSelectDay, currentDate, items, onSelectSlot, onSelectItem }: WeekViewProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = nowMinutes >= 7 * 60 && nowMinutes <= 22 * 60;
  const nowTop = ((nowMinutes - 7 * 60) / (HOURS.length * 60)) * 100;

  const tzLabel = `GMT${-now.getTimezoneOffset() / 60 >= 0 ? "+" : ""}${-now.getTimezoneOffset() / 60}`;

  return (
    <div data-slot="week-view" className="flex flex-1 flex-col overflow-hidden">
      {/* Column Headers */}
      <div className="grid week-row border-b border-border-subtle bg-surface-alt/70">
        <div className="flex items-end justify-center pb-2 font-accent text-[10px] font-bold text-muted">
          <span className="hidden md:inline">{tzLabel}</span>
        </div>
        {days.map((day) => {
          const today = isToday(day);
          return (
            <button
              type="button"
              aria-label={format(day, "'Ver' EEEE d 'de' MMMM", { locale: es })}
              onClick={() => onSelectDay(day)}
              key={day.toISOString()}
              className={cn(
                "cursor-pointer border-l border-border-subtle py-1 md:py-2.5 text-center hover:bg-brand-sky",
                today && "bg-brand-sky/45",
              )}
            >
              <p className="font-accent text-[10px] font-bold uppercase tracking-wider text-muted">
                {format(day, "EEE", { locale: es })}
              </p>
              <p
                className={cn(
                  "mx-auto mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full font-display text-sm font-extrabold tabular-nums",
                  today ? "bg-navy text-surface" : "text-navy",
                )}
              >
                {format(day, "d")}
              </p>
            </button>
          );
        })}
      </div>

      {/* All-day row */}
      <div className="grid week-row border-b border-border-subtle bg-surface/80 min-h-9">
        <div className="flex items-center justify-center px-1 text-center font-accent text-[10px] font-bold text-muted leading-tight">
          <span className="hidden md:inline">Todo el día</span>
          <Sun className="size-4 md:hidden" aria-label="Todo el día" />
        </div>
        {days.map((day) => {
          const allDayItems = getItemsForDay(items, day).filter((i) => i.allDay);
          return (
            <div
              key={`all-${day.toISOString()}`}
              onClick={() => onSelectSlot(day)}
              className="flex min-w-0 flex-col gap-1 border-l border-border-subtle p-0.5 md:p-1 cursor-pointer hover:bg-brand-sky/25"
            >
              {allDayItems.length > 1 && (
                <button
                  type="button"
                  className="md:hidden rounded-lg bg-brand-sky py-1 font-bold text-navy"
                  aria-label={allDayItems.map((i) => i.title).join(", ")}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDay(day);
                  }}
                >
                  {allDayItems.length}
                </button>
              )}
              {allDayItems.map((item) => (
                <button
                  key={item.id}
                  title={item.title}
                  aria-label={item.title}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectItem(item);
                  }}
                  className={cn(
                    "w-full min-w-0 truncate rounded-md border px-1 py-1 text-center md:text-left text-xs font-bold cursor-pointer",
                    allDayItems.length > 1 && "max-md:hidden",
                    getColorStyles(item.color).pill,
                  )}
                >
                  <span className="hidden md:inline">{item.title}</span>
                  <span className="md:hidden">{item.title.slice(0, 3)}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>

      {/* Hourly Scroll Grid */}
      <div className="min-h-0 flex-1 md:overflow-y-auto">
        <div className="grid week-row relative max-md:h-full">
          {/* Time Gutter */}
          <div className="bg-surface/40 flex flex-col">
            {HOURS.map((h) => (
              <div
                key={h}
                className="flex max-md:flex-1 max-md:min-h-0 md:h-(--week-cells-height) items-start justify-center md:justify-end md:pr-2 md:pt-1 font-accent text-[10px] font-bold text-muted tabular-nums"
              >
                {String(h).padStart(2, "0")}
                <span className="hidden md:inline">:00</span>
              </div>
            ))}
          </div>

          {/* 7 Day Columns */}
          {days.map((day) => {
            const timedItems = getItemsForDay(items, day).filter((i) => !i.allDay);
            const today = isToday(day);
            return (
              <div
                key={`col-${day.toISOString()}`}
                className={cn(
                  "relative flex flex-col border-l border-border-subtle",
                  today && "bg-brand-sky/12",
                )}
              >
                {HOURS.map((h) => (
                  <HourSlotCell
                    key={`${day.toISOString()}-${h}`}
                    day={day}
                    hour={h}
                    onSelectSlot={onSelectSlot}
                  />
                ))}

                {today && showNowLine && (
                  <div
                    style={{ top: `${nowTop}%` }}
                    className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                  >
                    <span className="h-2.5 w-2.5 -ml-1.25 rounded-full bg-amber shadow-xs" />
                    <span className="h-0.5 flex-1 bg-amber" />
                  </div>
                )}

                {timedItems.map((item) => (
                  <TimedBlock key={item.id} item={item} onSelect={onSelectItem} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
