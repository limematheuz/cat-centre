import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { format, isToday } from "date-fns";
import { es } from "date-fns/locale";
import type { UnifiedCalendarItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  formatTimeRange,
  getColorStyles,
  getItemsForDay,
  isPastItem,
} from "./calendar-utils";

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7);

function DayHourCell({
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
    id: `day-slot:${dateKey}:${hour}`,
    data: { date: dateKey, hour },
  });

  return (
    <div
      ref={setNodeRef}
      onClick={() => onSelectSlot(day, hour)}
      className={cn(
        "h-(--week-cells-height) border-b border-border-subtle/70 transition-colors hover:bg-brand-sky/30 cursor-pointer",
        isOver && "bg-brand-sky/70 ring-1 ring-inset ring-brand"
      )}
    />
  );
}

function DayTimedBlock({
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
  const clampedStart = Math.max(startMinutes, gridStartMin);
  const clampedEnd = Math.min(Math.max(endMinutes, clampedStart + 30), 22 * 60);
  const topPx = ((clampedStart - gridStartMin) / 60) * 64;
  const heightPx = Math.max(((clampedEnd - clampedStart) / 60) * 64 - 2, 30);
  const styles = getColorStyles(item.color);
  const past = isPastItem(item);

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item);
      }}
      style={{
        top: `${topPx}px`,
        height: `${heightPx}px`,
        transform: transform ? CSS.Translate.toString(transform) : undefined,
      }}
      className={cn(
        "absolute inset-x-3 z-10 overflow-hidden rounded-xl border px-3 py-1.5 text-left shadow-xs cursor-pointer touch-none",
        styles.pill,
        past && "opacity-65 line-through",
        isDragging && "opacity-40"
      )}
    >
      <p className="truncate text-sm font-bold leading-tight">{item.title}</p>
      <p className="truncate font-accent text-xs opacity-80 tabular-nums">
        {formatTimeRange(item)}
        {item.location ? ` · ${item.location}` : ""}
      </p>
    </button>
  );
}

interface DayViewProps {
  currentDate: Date;
  items: UnifiedCalendarItem[];
  onSelectSlot: (date: Date, hour?: number) => void;
  onSelectItem: (item: UnifiedCalendarItem) => void;
}

export function DayView({
  currentDate,
  items,
  onSelectSlot,
  onSelectItem,
}: DayViewProps) {
  const dayItems = getItemsForDay(items, currentDate);
  const allDayItems = dayItems.filter((i) => i.allDay);
  const timedItems = dayItems.filter((i) => !i.allDay);
  const now = new Date();
  const today = isToday(currentDate);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = today && nowMinutes >= 7 * 60 && nowMinutes <= 22 * 60;
  const nowTopPx = ((nowMinutes - 7 * 60) / 60) * 64;

  return (
    <div data-slot="day-view" className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border-subtle bg-surface-alt/70 px-5 py-3">
        <div>
          <p className="font-accent text-xs font-bold uppercase tracking-wider text-muted capitalize">
            {format(currentDate, "EEEE", { locale: es })}
          </p>
          <p className="font-display text-lg font-extrabold text-navy capitalize">
            {format(currentDate, "d 'de' MMMM yyyy", { locale: es })}
          </p>
        </div>
        <span className="rounded-full bg-brand-sky px-3 py-1 font-accent text-xs font-bold text-navy tabular-nums">
          {dayItems.length} {dayItems.length === 1 ? "elemento" : "elementos"}
        </span>
      </div>

      {allDayItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle bg-surface/80 px-5 py-2.5">
          <span className="font-accent text-[11px] font-bold uppercase text-muted">
            Todo el día:
          </span>
          {allDayItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer",
                getColorStyles(item.color).pill
              )}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-[64px_1fr] relative">
          <div className="bg-surface/40">
            {HOURS.map((h) => (
              <div
                key={h}
                className="flex h-(--week-cells-height) items-start justify-end pr-3 pt-1 font-accent text-[11px] font-bold text-muted tabular-nums"
              >
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>
          <div className="relative border-l border-border-subtle">
            {HOURS.map((h) => (
              <DayHourCell
                key={h}
                day={currentDate}
                hour={h}
                onSelectSlot={onSelectSlot}
              />
            ))}
            {showNowLine && (
              <div
                style={{ top: `${nowTopPx}px` }}
                className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
              >
                <span className="h-2.5 w-2.5 -ml-1.25 rounded-full bg-amber" />
                <span className="h-0.5 flex-1 bg-amber" />
              </div>
            )}
            {timedItems.map((item) => (
              <DayTimedBlock key={item.id} item={item} onSelect={onSelectItem} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
