import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import { es } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
} from "lucide-react";
import { appointmentRepository } from "@/repositories/appointment.repository";
import { calendarRepository } from "@/repositories/calendar.repository";
import type {
  AppointmentRow,
  CalendarEventRow,
  UnifiedCalendarItem,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import { CalendarDndContext } from "./CalendarDndContext";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";
import { DayView } from "./DayView";
import { AgendaView } from "./AgendaView";
import { EventDrawer } from "./EventDrawer";
import {
  type CalendarView,
  mapAppointmentToItem,
  mapEventToItem,
} from "./calendar-utils";

import type { IssuedCredentials } from "@/components/admin/CredentialsDialog";

interface EventCalendarAppProps {
  currentUserId?: string;
  canDeleteAppointments?: boolean;
  onPendingCountChange?: (pendingCount: number) => void;
  onPatientConverted?: (creds: IssuedCredentials | null, patientId: string, fullName: string) => void;
}

const VIEW_LABELS: Record<CalendarView, string> = {
  month: "Mes",
  week: "Semana",
  day: "Día",
  agenda: "Agenda",
};

export function EventCalendarApp({
  currentUserId,
  canDeleteAppointments = false,
  onPendingCountChange,
  onPatientConverted,
}: EventCalendarAppProps) {
  const { notify } = useToast();
  const [view, setView] = useState<CalendarView>("month");
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [sourceFilter, setSourceFilter] = useState<"all" | "appointments" | "events">("all");
  const [events, setEvents] = useState<CalendarEventRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UnifiedCalendarItem | null>(null);
  const [draftDate, setDraftDate] = useState<Date>(() => new Date());
  const [draftHour, setDraftHour] = useState<number | undefined>(9);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [evRows, apptRows] = await Promise.all([
        calendarRepository.listEvents(),
        appointmentRepository.listStaffAppointments(),
      ]);
      setEvents(evRows);
      setAppointments(apptRows);
      onPendingCountChange?.(apptRows.filter((a) => a.status === "pending").length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando el calendario.");
    } finally {
      setLoading(false);
    }
  }, [onPendingCountChange]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Keyboard shortcuts: M / W / D / A (disabled while typing inside inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "m") setView("month");
      else if (key === "w") setView("week");
      else if (key === "d") setView("day");
      else if (key === "a") setView("agenda");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const allItems = useMemo<UnifiedCalendarItem[]>(() => {
    const evItems = sourceFilter === "appointments" ? [] : events.map(mapEventToItem);
    const apItems = sourceFilter === "events" ? [] : appointments.map(mapAppointmentToItem);
    return [...evItems, ...apItems];
  }, [events, appointments, sourceFilter]);

  function navigate(dir: -1 | 1) {
    setCurrentDate((prev) => {
      if (view === "month") return dir === 1 ? addMonths(prev, 1) : subMonths(prev, 1);
      if (view === "week" || view === "agenda") return dir === 1 ? addWeeks(prev, 1) : subWeeks(prev, 1);
      return dir === 1 ? addDays(prev, 1) : subDays(prev, 1);
    });
  }

  const periodTitle = useMemo(() => {
    if (view === "month") return format(currentDate, "MMMM yyyy", { locale: es });
    if (view === "day") return format(currentDate, "d MMM yyyy", { locale: es });
    const ws = startOfWeek(currentDate, { weekStartsOn: 1 });
    const we = endOfWeek(currentDate, { weekStartsOn: 1 });
    if (ws.getMonth() === we.getMonth()) {
      return format(ws, "MMMM yyyy", { locale: es });
    }
    return `${format(ws, "MMM", { locale: es })} – ${format(we, "MMM yyyy", { locale: es })}`;
  }, [currentDate, view]);

  function openCreate(date: Date, hour?: number) {
    setEditingItem(null);
    setDraftDate(date);
    setDraftHour(hour);
    setDrawerOpen(true);
  }

  function openEdit(item: UnifiedCalendarItem) {
    setEditingItem(item);
    setDraftDate(item.start);
    setDraftHour(item.start.getHours());
    setDrawerOpen(true);
  }

  async function handleReschedule(item: UnifiedCalendarItem, targetDate: Date, targetHour?: number) {
    setError(null);
    try {
      if (item.source === "event" && item.rawEvent) {
        const durationMs = item.end.getTime() - item.start.getTime();
        const nextStart = new Date(
          targetDate.getFullYear(),
          targetDate.getMonth(),
          targetDate.getDate(),
          targetHour !== undefined ? targetHour : item.start.getHours(),
          targetHour !== undefined ? 0 : item.start.getMinutes(),
          0,
          0
        );
        const nextEnd = new Date(nextStart.getTime() + Math.max(durationMs, 0));
        await calendarRepository.updateEvent(item.rawEvent.id, {
          start_at: nextStart.toISOString(),
          end_at: nextEnd.toISOString(),
        });
      } else if (item.source === "appointment" && item.rawAppointment) {
        if (targetDate.getDay() === 0) {
          setError("El centro permanece cerrado los domingos.");
          return;
        }
        const slots = appointmentRepository.getSlotsForDate(targetDate);
        const desiredTime =
          targetHour !== undefined
            ? `${String(targetHour).padStart(2, "0")}:00`
            : item.rawAppointment.appointment_time;
        if (!slots.includes(desiredTime)) {
          setError(`La franja ${desiredTime} h no está dentro del horario clínico ese día.`);
          return;
        }
        const res = await appointmentRepository.updateStaffAppointment(item.rawAppointment.id, {
          appointment_date: appointmentRepository.toIsoDate(targetDate),
          appointment_time: desiredTime,
          handled_by: currentUserId ?? null,
        });
        if (!res.ok) {
          setError(res.error ?? "No se pudo reprogramar la cita.");
          return;
        }
      }
      await loadAll();
      notify({
        title: item.source === "event" ? "Evento reprogramado" : "Cita reprogramada",
        description: item.title,
        tone: "success",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al reprogramar.");
    }
  }

  return (
    <div className={`cat-calendar flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xs ${view === "month" ? "" : view === "week" ? "cat-week-panel" : "h-[calc(100dvh-6.25rem)] min-h-[600px]"}`}>
      {/* Toolbar (matches shadcnuikit.com/dashboard/apps/calendar) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            aria-label="Ir a hoy"
            onClick={() => setCurrentDate(new Date())}
            className="rounded-xl"
          >
            <CalendarIcon className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">Hoy</span>
          </Button>
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate(-1)}
              aria-label="Anterior"
              className="rounded-lg"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate(1)}
              aria-label="Siguiente"
              className="rounded-lg"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <h2 className="ml-1 font-display text-base font-extrabold capitalize text-navy sm:text-xl">
            {periodTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Source Filter Pills */}
          <div className="hidden md:flex items-center gap-1 rounded-full bg-surface-alt p-1">
            {[
              { id: "all" as const, label: "Todo" },
              { id: "appointments" as const, label: `Citas (${appointments.length})` },
              { id: "events" as const, label: `Eventos (${events.length})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSourceFilter(f.id)}
                className={`rounded-full px-3 py-1 font-accent text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
                  sourceFilter === f.id
                    ? "bg-navy text-surface shadow-xs"
                    : "text-navy hover:bg-surface/70"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={loadAll}
            aria-label="Actualizar calendario"
            className="rounded-lg"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          </Button>

          {/* View Switcher Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="rounded-xl gap-1.5">
                <span>{VIEW_LABELS[view]}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {(["month", "week", "day", "agenda"] as CalendarView[]).map((v) => (
                <DropdownMenuItem key={v} onClick={() => setView(v)}>
                  <span>{VIEW_LABELS[v]}</span>
                  <DropdownMenuShortcut>{v[0].toUpperCase()}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            aria-label="Nuevo evento"
            onClick={() => openCreate(currentDate, 9)}
            className="rounded-xl"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Nuevo evento</span>
          </Button>
        </div>
      </div>

      {/* Mobile Zero-Scroll 3-Column Source Filter Bar */}
      <div className="grid grid-cols-3 gap-1 border-b border-border-subtle bg-canvas/70 p-2 md:hidden">
        {[
          { id: "all" as const, label: "Todo" },
          { id: "appointments" as const, label: `Citas (${appointments.length})` },
          { id: "events" as const, label: `Eventos (${events.length})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setSourceFilter(f.id)}
            className={`rounded-xl py-2 font-accent text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
              sourceFilter === f.id
                ? "bg-navy text-surface shadow-xs"
                : "bg-surface text-navy border border-border-subtle"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="border-b border-alert-border bg-alert-soft px-4 py-2 text-xs font-semibold text-alert">
          {error}
        </div>
      )}

      {/* Calendar Views wrapped in DndContext */}
      <CalendarDndContext items={allItems} onReschedule={handleReschedule}>
        {view === "month" && (
          <MonthView
            currentDate={currentDate}
            items={allItems}
            onSelectDate={(d) => openCreate(d, 9)}
            onSelectItem={openEdit}
          />
        )}
        {view === "week" && (
          <WeekView
            onSelectDay={(day) => {
              setCurrentDate(day);
              setView("day");
            }}
            currentDate={currentDate}
            items={allItems}
            onSelectSlot={openCreate}
            onSelectItem={openEdit}
          />
        )}
        {view === "day" && (
          <DayView
            currentDate={currentDate}
            items={allItems}
            onSelectSlot={openCreate}
            onSelectItem={openEdit}
          />
        )}
        {view === "agenda" && (
          <AgendaView
            currentDate={currentDate}
            items={allItems}
            onSelectItem={openEdit}
          />
        )}
      </CalendarDndContext>

      <EventDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingItem={editingItem}
        initialDate={draftDate}
        initialHour={draftHour}
        currentUserId={currentUserId}
        canDeleteAppointments={canDeleteAppointments}
        onSaved={loadAll}
        onPatientConverted={onPatientConverted}
      />
    </div>
  );
}
