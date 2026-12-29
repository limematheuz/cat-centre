import * as React from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { UnifiedCalendarItem } from "@/lib/types";
import { getColorStyles, formatCompactTime } from "./calendar-utils";
import { cn } from "@/lib/utils";

interface CalendarDndContextProps {
  items: UnifiedCalendarItem[];
  onReschedule: (item: UnifiedCalendarItem, targetDate: Date, targetHour?: number) => void;
  children: React.ReactNode;
}

export function CalendarDndContext({
  items,
  onReschedule,
  children,
}: CalendarDndContextProps) {
  const [activeItem, setActiveItem] = React.useState<UnifiedCalendarItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Allows crisp single-clicks to open the drawer without initiating drag
      activationConstraint: { distance: 8 },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    const found = items.find((i) => i.id === id) ?? null;
    setActiveItem(found);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveItem(null);
    if (!over) return;

    const item = items.find((i) => i.id === String(active.id));
    if (!item) return;

    const overData = over.data.current as { date?: string; hour?: number } | undefined;
    if (!overData?.date) return;

    const [y, m, d] = overData.date.split("-").map(Number);
    const targetDate = new Date(y, (m || 1) - 1, d || 1);
    onReschedule(item, targetDate, overData.hour);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveItem(null)}
    >
      {children}
      <DragOverlay dropAnimation={null}>
        {activeItem ? (
          <div
            className={cn(
              "max-w-[220px] truncate rounded-md border px-2 py-1 text-xs font-bold shadow-lg",
              getColorStyles(activeItem.color).pill
            )}
          >
            {!activeItem.allDay && (
              <span className="mr-1 opacity-75">{formatCompactTime(activeItem.start)}</span>
            )}
            {activeItem.title}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
