import {
  addHours,
  endOfDay,
  format,
  isBefore,
  isSameDay,
  startOfDay,
} from "date-fns";
import type {
  AppointmentRow,
  AppointmentStatus,
  CalendarEventColor,
  CalendarEventRow,
  UnifiedCalendarItem,
} from "@/lib/types";

export type CalendarView = "month" | "week" | "day" | "agenda";

export const CALENDAR_COLORS: Array<{
  id: CalendarEventColor;
  label: string;
  swatch: string;
  pill: string;
  card: string;
}> = [
  {
    id: "sky",
    label: "Celeste",
    swatch: "bg-sky-500",
    pill: "bg-sky-100 text-sky-900 border-sky-200 hover:bg-sky-200/80",
    card: "bg-sky-100/80 border-sky-200 text-sky-950",
  },
  {
    id: "emerald",
    label: "Esmeralda",
    swatch: "bg-emerald-500",
    pill: "bg-emerald-100 text-emerald-900 border-emerald-200 hover:bg-emerald-200/80",
    card: "bg-emerald-100/80 border-emerald-200 text-emerald-950",
  },
  {
    id: "amber",
    label: "Ámbar",
    swatch: "bg-amber-500",
    pill: "bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200/80",
    card: "bg-amber-100/80 border-amber-200 text-amber-950",
  },
  {
    id: "violet",
    label: "Violeta",
    swatch: "bg-violet-500",
    pill: "bg-violet-100 text-violet-900 border-violet-200 hover:bg-violet-200/80",
    card: "bg-violet-100/80 border-violet-200 text-violet-950",
  },
  {
    id: "rose",
    label: "Rosa",
    swatch: "bg-rose-500",
    pill: "bg-rose-100 text-rose-900 border-rose-200 hover:bg-rose-200/80",
    card: "bg-rose-100/80 border-rose-200 text-rose-950",
  },
  {
    id: "orange",
    label: "Naranja",
    swatch: "bg-orange-500",
    pill: "bg-orange-100 text-orange-900 border-orange-200 hover:bg-orange-200/80",
    card: "bg-orange-100/80 border-orange-200 text-orange-950",
  },
];

export function getColorStyles(color: CalendarEventColor) {
  return CALENDAR_COLORS.find((c) => c.id === color) ?? CALENDAR_COLORS[0];
}

export const APPOINTMENT_STATUS_COLOR: Record<AppointmentStatus, CalendarEventColor> = {
  pending: "amber",
  confirmed: "emerald",
  completed: "sky",
  cancelled: "rose",
};

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
};

export const TIME_OPTIONS_15MIN: string[] = Array.from({ length: 96 }, (_, i) => {
  const hh = String(Math.floor(i / 4)).padStart(2, "0");
  const mm = String((i % 4) * 15).padStart(2, "0");
  return `${hh}:${mm}`;
});

export function formatCompactTime(date: Date): string {
  const h = date.getHours();
  const m = date.getMinutes();
  return m === 0 ? `${h}h` : `${h}:${String(m).padStart(2, "0")}`;
}

export function formatTimeRange(item: UnifiedCalendarItem): string {
  if (item.allDay) return "Todo el día";
  return `${format(item.start, "HH:mm")} – ${format(item.end, "HH:mm")}`;
}

export function isPastItem(item: UnifiedCalendarItem): boolean {
  const now = new Date();
  if (item.rawAppointment?.status === "cancelled") return true;
  if (item.allDay) return isBefore(endOfDay(item.end), now);
  return isBefore(item.end, now);
}

export function mergeDateAndTime(date: Date, timeStr: string): Date {
  const [hh, mm] = timeStr.split(":").map(Number);
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hh || 0, mm || 0, 0, 0);
  return d;
}

export function mapEventToItem(ev: CalendarEventRow): UnifiedCalendarItem {
  return {
    id: `event:${ev.id}`,
    source: "event",
    title: ev.title,
    description: ev.description,
    start: new Date(ev.start_at),
    end: new Date(ev.end_at),
    allDay: ev.all_day,
    location: ev.location,
    color: ev.color,
    blocksPublicSlots: ev.blocks_public_slots,
    rawEvent: ev,
  };
}

export function mapAppointmentToItem(appt: AppointmentRow): UnifiedCalendarItem {
  const [y, m, d] = appt.appointment_date.split("-").map(Number);
  const [hh, mm] = appt.appointment_time.split(":").map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1, hh || 9, mm || 0, 0, 0);
  const end = addHours(start, 1);

  return {
    id: `appt:${appt.id}`,
    source: "appointment",
    title: `${appt.patient_name} · ${appt.therapy_title}`,
    description: [appt.notes, appt.staff_notes].filter(Boolean).join(" — "),
    start,
    end,
    allDay: false,
    location: appt.patient_phone,
    color: APPOINTMENT_STATUS_COLOR[appt.status] ?? "sky",
    blocksPublicSlots: appt.status === "pending" || appt.status === "confirmed",
    rawAppointment: appt,
  };
}

export function getItemsForDay(items: UnifiedCalendarItem[], day: Date): UnifiedCalendarItem[] {
  const dayStart = startOfDay(day).getTime();
  const dayEnd = endOfDay(day).getTime();
  return items
    .filter((item) => {
      const s = item.start.getTime();
      const e = item.end.getTime();
      return s <= dayEnd && e >= dayStart;
    })
    .sort((a, b) => {
      if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
      return a.start.getTime() - b.start.getTime();
    });
}

export function isMultiDayItem(item: UnifiedCalendarItem): boolean {
  return !isSameDay(item.start, item.end);
}

export function buildWhatsAppAppointmentUrl(appt: AppointmentRow): string {
  const digits = appt.patient_phone.replace(/\D/g, "");
  const phone = digits.startsWith("34") || digits.length > 9 ? digits : `34${digits}`;
  const d = new Date(`${appt.appointment_date}T12:00:00Z`);
  const dateLabel = Number.isNaN(d.getTime())
    ? appt.appointment_date
    : new Intl.DateTimeFormat("es-ES", {
        weekday: "short",
        day: "2-digit",
        month: "short",
      }).format(d);
  const text = `Hola ${appt.patient_name}, desde CAT Centre confirmamos tu cita de ${appt.therapy_title} el ${dateLabel} a las ${appt.appointment_time} h en Carrer del Roser, 18 (Torroella de Montgrí).`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
