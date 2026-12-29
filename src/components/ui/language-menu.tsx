import { Check, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALE_META, LOCALES, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

interface LanguageMenuProps {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  variant?: "header" | "dark";
  className?: string;
}

export function LanguageMenu({
  locale,
  onLocaleChange,
  variant = "header",
  className,
}: LanguageMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Cambiar idioma"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-accent text-xs font-bold uppercase transition-colors cursor-pointer",
            variant === "header"
              ? "border border-border-subtle bg-canvas text-navy hover:bg-brand-sky"
              : "border border-white/20 bg-white/10 text-white hover:bg-white/20",
            className
          )}
        >
          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{LOCALE_META[locale]?.shortLabel ?? locale.toUpperCase()}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={cn(
          "w-40 rounded-2xl p-1.5",
          variant === "dark" &&
            "border-white/16 bg-[#122c42]/95 text-white shadow-2xl backdrop-blur-2xl"
        )}
      >
        {LOCALES.map((code) => {
          const active = code === locale;
          return (
            <DropdownMenuItem
              key={code}
              onClick={() => onLocaleChange(code)}
              className={cn(
                "justify-between rounded-xl px-3 py-2 font-accent text-xs font-bold",
                variant === "dark"
                  ? active
                    ? "bg-white/18 text-white focus:bg-white/22 focus:text-white"
                    : "text-white/85 focus:bg-white/12 focus:text-white"
                  : active && "bg-brand-sky text-navy"
              )}
            >
              <span>{LOCALE_META[code].label}</span>
              <span className="inline-flex items-center gap-1.5 opacity-80">
                <span>{LOCALE_META[code].shortLabel}</span>
                {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
