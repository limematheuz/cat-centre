export type ConsentCategory = "necessary" | "preferences" | "analytics" | "externalMedia";

export interface CookieConsentState {
  version: "1.0";
  decided: boolean;
  updatedAt: string;
  expiresAt: string;
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  externalMedia: boolean;
}

export const COOKIE_CONSENT_STORAGE_KEY = "cat_cookie_consent_v1";
export const COOKIE_CONSENT_COOKIE_NAME = "cat_consent";
export const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60; // 12 months (AEPD recommended)
export const CONSENT_CHANGED_EVENT = "cat:cookie-consent";
export const CONSENT_OPEN_EVENT = "cat:open-cookie-settings";

declare global {
  interface Window {
    __CAT_CONSENT__?: CookieConsentState;
    openCatCookieSettings?: () => void;
  }
}

function purgeCookie(name: string) {
  if (typeof document === "undefined") return;
  const parts = window.location.hostname.split(".");
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
  if (parts.length >= 2) {
    const rootDomain = `.${parts.slice(-2).join(".")}`;
    document.cookie = `${name}=; Path=/; Domain=${rootDomain}; Max-Age=0; SameSite=Lax`;
  }
}

function purgeAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const cookies = document.cookie.split(";").map((c) => c.trim().split("=")[0]);
  for (const name of cookies) {
    if (!name) continue;
    if (name === "_gid" || name === "_gat" || name.startsWith("_ga") || name.startsWith("_gcl_")) {
      purgeCookie(name);
    }
  }
}

export function readCookieConsent(): CookieConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (parsed.version !== "1.0" || !parsed.expiresAt || !parsed.decided) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      purgeCookie(COOKIE_CONSENT_COOKIE_NAME);
      return null;
    }
    const state: CookieConsentState = {
      version: "1.0",
      decided: true,
      updatedAt: String(parsed.updatedAt ?? new Date().toISOString()),
      expiresAt: String(parsed.expiresAt),
      necessary: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      externalMedia: Boolean(parsed.externalMedia),
    };
    window.__CAT_CONSENT__ = state;
    return state;
  } catch {
    return null;
  }
}

export function saveCookieConsent(
  prefs: Pick<CookieConsentState, "preferences" | "analytics" | "externalMedia">
): CookieConsentState {
  const now = new Date();
  const expires = new Date(now.getTime() + CONSENT_MAX_AGE_SECONDS * 1000);
  const state: CookieConsentState = {
    version: "1.0",
    decided: true,
    updatedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    necessary: true,
    preferences: Boolean(prefs.preferences),
    analytics: Boolean(prefs.analytics),
    externalMedia: Boolean(prefs.externalMedia),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage blocked — keep in-memory state and cookie
    }

    const mode =
      state.preferences && state.analytics && state.externalMedia
        ? "all"
        : !state.preferences && !state.analytics && !state.externalMedia
        ? "essential"
        : "custom";

    document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=${mode}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax`;

    if (!state.analytics) {
      purgeAnalyticsCookies();
    }

    window.__CAT_CONSENT__ = state;
    window.dispatchEvent(new CustomEvent<CookieConsentState>(CONSENT_CHANGED_EVENT, { detail: state }));
  }

  return state;
}

export function hasConsentFor(category: ConsentCategory): boolean {
  if (category === "necessary") return true;
  const state = readCookieConsent();
  return Boolean(state?.[category]);
}

export function openCookiePreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
}
