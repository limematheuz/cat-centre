import * as React from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("cat-rdp p-1", className)}
      classNames={{
        months: "relative flex flex-col gap-3",
        month: "space-y-3",
        month_caption: "flex h-9 items-center justify-center px-10",
        caption_label: "font-display text-sm font-bold text-navy capitalize",
        nav: "pointer-events-none absolute top-0.5 inset-x-1 z-10 flex items-center justify-between",
        button_previous:
          "pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-canvas text-navy hover:bg-brand-sky hover:border-brand transition-colors cursor-pointer disabled:opacity-40",
        button_next:
          "pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-canvas text-navy hover:bg-brand-sky hover:border-brand transition-colors cursor-pointer disabled:opacity-40",
        month_grid: "w-full border-collapse",
        weekdays: "grid grid-cols-7 mb-1",
        weekday: "font-accent text-[11px] font-bold uppercase text-muted text-center py-1",
        weeks: "space-y-1",
        week: "grid grid-cols-7",
        day: "flex items-center justify-center p-0.5 text-center text-sm",
        day_button:
          "inline-flex h-9 w-9 items-center justify-center rounded-full font-accent text-xs font-semibold text-navy transition-colors hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer disabled:pointer-events-none disabled:opacity-35 disabled:line-through",
        selected:
          "[&>button]:bg-brand [&>button]:text-surface [&>button]:font-bold [&>button]:shadow-sm [&>button]:hover:bg-brand-hover",
        today: "[&>button]:ring-1 [&>button]:ring-brand [&>button]:text-brand",
        outside: "opacity-40",
        disabled: "opacity-30",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ),
      }}
      {...props}
    />
  );
}
