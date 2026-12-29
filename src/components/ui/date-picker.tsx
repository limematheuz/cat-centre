import { useState } from "react";
import { format } from "date-fns";
import { ca, enGB, es, fr } from "date-fns/locale";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n";

const DATE_LOCALES = { ca, es, en: enGB, fr };

const PLACEHOLDERS: Record<Locale, string> = {
  ca: "Tria una data",
  es: "Elige una fecha",
  en: "Pick a date",
  fr: "Choisir une date",
};

const HINT_NO_SUNDAY: Record<Locale, string> = {
  ca: "Diumenges tancat · Bloqueig automàtic d'hora",
  es: "Domingos cerrado · Bloqueo automático de hora",
  en: "Closed Sundays · Instant slot lock",
  fr: "Fermé dimanche · Créneau bloqué",
};

interface DatePickerProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  locale: Locale;
  className?: string;
}

export function DatePicker({ id, value, onChange, locale, className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            className={cn(
              "flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-left text-base font-sans shadow-xs transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20 cursor-pointer",
              value ? "text-ink" : "text-[#6b7680]",
              value && "pr-10",
              className
            )}
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <CalendarIcon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              {value
                ? format(value, "d MMM yyyy", { locale: DATE_LOCALES[locale] ?? ca })
                : PLACEHOLDERS[locale] ?? PLACEHOLDERS.ca}
            </span>
          </button>
        </PopoverTrigger>
        {value && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => onChange(undefined)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-surface-alt hover:text-navy cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <PopoverContent align="start" className="w-auto p-3.5">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(d) => {
            onChange(d);
            setOpen(false);
          }}
          disabled={[{ before: today }, { dayOfWeek: [0] }]}
          locale={DATE_LOCALES[locale] ?? ca}
          weekStartsOn={1}
        />
        <p className="mt-2 border-t border-border-subtle pt-2 text-center font-accent text-[11px] font-semibold text-muted">
          {HINT_NO_SUNDAY[locale] ?? HINT_NO_SUNDAY.ca}
        </p>
      </PopoverContent>
    </Popover>
  );
}
