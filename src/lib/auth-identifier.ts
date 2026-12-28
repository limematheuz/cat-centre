import type { Locale } from "@/data/therapies";

export const INTERNAL_EMAIL_DOMAIN = "pacients.catcentre.local";

export function toAuthEmail(identifier: string): string {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return "";
  if (clean.includes("@")) return clean;
  const slug = clean
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
  return `${slug}@${INTERNAL_EMAIL_DOMAIN}`;
}

export function getRemainingDays(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

export function formatSeniority(firstEnrolledAt: string, locale: Locale = "es"): string {
  const start = new Date(firstEnrolledAt).getTime();
  const now = Date.now();
  const days = Math.max(0, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);

  if (locale === "ca") {
    if (years >= 1) {
      const remM = months % 12;
      return remM > 0 ? `${years} a. i ${remM} m.` : `${years} ${years === 1 ? "any" : "anys"}`;
    }
    if (months >= 1) return `${months} ${months === 1 ? "mes" : "mesos"}`;
    return `${days} ${days === 1 ? "dia" : "dies"}`;
  }
  if (locale === "en") {
    if (years >= 1) return `${years}y ${months % 12}m`;
    if (months >= 1) return `${months} mo`;
    return `${days} d`;
  }
  if (locale === "fr") {
    if (years >= 1) return `${years} an${years > 1 ? "s" : ""} ${months % 12} m.`;
    if (months >= 1) return `${months} mois`;
    return `${days} j.`;
  }
  if (years >= 1) {
    const remM = months % 12;
    return remM > 0 ? `${years} a. y ${remM} m.` : `${years} ${years === 1 ? "año" : "años"}`;
  }
  if (months >= 1) return `${months} ${months === 1 ? "mes" : "meses"}`;
  return `${days} ${days === 1 ? "día" : "días"}`;
}

export function formatShortDate(iso: string | null, locale: Locale = "ca"): string {
  if (!iso) return "—";
  const map: Record<Locale, string> = {
    ca: "ca-ES",
    es: "es-ES",
    en: "en-GB",
    fr: "fr-FR",
  };
  return new Intl.DateTimeFormat(map[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function generateClientPassword(): string {
  const digits = "23456789";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const upper = "ABCDEFGHJKMNPQRSTUVWXYZ";
  const pick = (pool: string, count: number) => {
    const arr = new Uint32Array(count);
    crypto.getRandomValues(arr);
    return Array.from(arr, (n) => pool[n % pool.length]).join("");
  };
  return `Cat-${pick(digits, 4)}-${pick(upper, 1)}${pick(lower, 3)}`;
}

export function localizeField<T extends Record<string, any>>(
  item: T,
  baseKey: string,
  locale: Locale
): string {
  const val = item[`${baseKey}_${locale}`];
  if (typeof val === "string" && val.trim().length > 0) return val;
  const fallbackCa = item[`${baseKey}_ca`];
  if (typeof fallbackCa === "string" && fallbackCa.trim().length > 0) return fallbackCa;
  const fallbackEs = item[`${baseKey}_es`];
  if (typeof fallbackEs === "string" && fallbackEs.trim().length > 0) return fallbackEs;
  return "";
}
