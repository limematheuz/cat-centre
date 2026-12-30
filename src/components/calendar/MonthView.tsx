import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { es } from "date-fns/locale";
import type { UnifiedCalendarItem } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  formatCompactTime,
  getColorStyles,
  getItemsForDay,
  isMultiDayItem,
  isPastItem,
} from "./calendar-utils";

interface MonthViewProps {
  currentDate: Date;
  items: UnifiedCalendarItem[];
  onSelectDate: (date: Date) => void;
  onSelectItem: (item: UnifiedCalendarItem) => void;
}

function DraggablePill({
  item,
  day,
  onSelect,
}: {
  item: UnifiedCalendarItem;
  day: Date;
  onSelect: (item: UnifiedCalendarItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
  });
  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;
  const styles = getColorStyles(item.color);
  const past = isPastItem(item);
  const isContinuation = isMultiDayItem(item) && !isSameDay(item.start, day) && day.getDay() !== 1;

  return (
    <button
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      type="button"
      data-past-event={past ? "true" : undefined}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item);
      }}
      className={cn(
        "flex h-(--event-height) w-full items-center gap-1 truncate rounded-md border px-1.5 text-left text-[11px] font-semibold transition-colors cursor-pointer touch-none",
        styles.pill,
        past && "opacity-65 line-through",
        isDragging && "opacity-40"
      )}
    >
      {!isContinuation && (
        <>
          {!item.allDay && (
            <span className="shrink-0 font-accent text-[10px] font-bold opacity-80 tabular-nums">
              {formatCompactTime(item.start)}
            </span>
          )}
          <span className="truncate">{item.title}</span>
        </>
      )}
      {isContinuation && <span className="sr-only">{item.title}</span>}
    </button>
  );
}

function DayCell({
  day,
  currentDate,
  dayItems,
  onSelectDate,
  onSelectItem,
}: {
  day: Date;
  currentDate: Date;
  dayItems: UnifiedCalendarItem[];
  onSelectDate: (date: Date) => void;
  onSelectItem: (item: UnifiedCalendarItem) => void;
}) {
  const dateKey = format(day, "yyyy-MM-dd");
  const { setNodeRef, isOver } = useDroppable({
    id: `month-day:${dateKey}`,
    data: { date: dateKey },
  });

  const outside = !isSameMonth(day, currentDate);
  const today = isToday(day);
  const MAX_VISIBLE = 3;
  const visible = dayItems.slice(0, MAX_VISIBLE);
  const overflow = dayItems.length - MAX_VISIBLE;

  return (
    <div
      ref={setNodeRef}
      onClick={() => onSelectDate(day)}
      role="gridcell"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectDate(day);
        }
      }}
      className={cn(
        "group relative flex min-w-0 min-h-16 sm:min-h-24 lg:min-h-[max(96px,calc((100dvh-16rem)/6))] flex-col border-b border-r border-border-subtle p-0.5 sm:p-1.5 transition-colors hover:bg-brand-sky/30 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-brand cursor-pointer",
        outside && "bg-surface-alt/40 text-muted",
        isOver && "bg-brand-sky/60 ring-2 ring-inset ring-brand"
      )}
    >
      <div className="mb-1 flex items-center justify-between">
        <span
          className={cn(
            "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 font-accent text-xs font-bold tabular-nums",
            today
              ? "bg-navy text-surface shadow-xs"
              : outside
              ? "text-muted/70"
              : "text-navy group-hover:text-brand"
          )}
        >
          {format(day, "d")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-(--event-gap)">
        {visible.map((item) => (
          <DraggablePill key={`${item.id}-${dateKey}`} item={item} day={day} onSelect={onSelectItem} />
        ))}

        {overflow > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                className="max-w-full rounded-md sm:px-1.5 py-0.5 font-accent text-[11px] font-bold text-brand hover:bg-brand-sky cursor-pointer"
              >
                + {overflow} más
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              onClick={(e) => e.stopPropagation()}
              className="w-60 rounded-2xl p-3"
            >
              <p className="mb-2 font-display text-xs font-extrabold text-navy capitalize">
                {format(day, "EEE d MMM", { locale: es })}
              </p>
              <div className="flex flex-col gap-1.5">
                {dayItems.map((item) => {
                  const st = getColorStyles(item.color);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className={cn(
                        "flex items-center gap-1.5 truncate rounded-lg border px-2 py-1.5 text-left text-xs font-semibold cursor-pointer",
                        st.pill,
                        isPastItem(item) && "opacity-65 line-through"
                      )}
                    >
                      {!item.allDay && (
                        <span className="shrink-0 font-accent text-[10px] font-bold opacity-80 tabular-nums">
                          {formatCompactTime(item.start)}
                        </span>
                      )}
                      <span className="truncate">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function MonthView({
  currentDate,
  items,
  onSelectDate,
  onSelectItem,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div data-slot="month-view" className="flex flex-col">
      <div className="grid grid-cols-7 border-b border-border-subtle bg-surface-alt/70">
        {WEEKDAYS.map((wd) => (
          <div
            key={wd}
            className="border-r border-border-subtle py-2 text-center font-accent text-[11px] font-bold uppercase tracking-wider text-muted last:border-r-0"
          >
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 border-l border-border-subtle">
        {days.map((day) => (
          <DayCell
            key={format(day, "yyyy-MM-dd")}
            day={day}
            currentDate={currentDate}
            dayItems={getItemsForDay(items, day)}
            onSelectDate={onSelectDate}
            onSelectItem={onSelectItem}
          />
        ))}
      </div>
    </div>
  );
}
