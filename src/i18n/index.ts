import type { Locale } from "@/data/therapies";

export type { Locale };

export const LOCALES: Locale[] = ["ca", "es", "en", "fr"];

export const LOCALE_META: Record<
  Locale,
  { code: Locale; label: string; shortLabel: string; hreflang: string; path: string }
> = {
  ca: { code: "ca", label: "Català", shortLabel: "CA", hreflang: "ca-ES", path: "/" },
  es: { code: "es", label: "Español", shortLabel: "ES", hreflang: "es-ES", path: "/es/" },
  en: { code: "en", label: "English", shortLabel: "EN", hreflang: "en-US", path: "/en/" },
  fr: { code: "fr", label: "Français", shortLabel: "FR", hreflang: "fr-FR", path: "/fr/" },
};

export interface Dictionary {
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  nav: {
    skipToContent: string;
    therapies: string;
    portalBanner: string;
    team: string;
    reviews: string;
    faq: string;
    patientArea: string;
    book: string;
  };
  hero: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    titleEnd: string;
    subtitle: string;
    ctaPrimary: string;
    ctaPortal: string;
    ctaTour: string;
    statYears: string;
    statYearsLabel: string;
    statTherapies: string;
    statTherapiesLabel: string;
    statZones: string;
    statZonesLabel: string;
    quickTitle: string;
    quickTherapyLabel: string;
    quickCta: string;
  };
  therapies: {
    eyebrow: string;
    title: string;
    subtitle: string;
    moreInfo: string;
    allView: string;
  };
  digitalPortal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    features: { title: string; desc: string }[];
    zonesLabel: string;
    zones: string[];
    levelsLabel: string;
    cta: string;
    ctaNote: string;
  };
  process: {
    eyebrow: string;
    title: string;
    steps: { number: string; title: string; desc: string }[];
  };
  clinic: {
    eyebrow: string;
    title: string;
    subtitle: string;
    teamCaption: string;
    techTitle: string;
    techDesc: string;
    tourTitle: string;
    tourDesc: string;
    tourCta: string;
    locationTitle: string;
    scheduleLabel: string;
    weekdaysLabel: string;
    saturdayLabel: string;
    mapsCta: string;
  };
  reviews: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addBtn: string;
    modalTitle: string;
    nameLabel: string;
    therapyLabel: string;
    ratingLabel: string;
    commentLabel: string;
    submitBtn: string;
    cancelBtn: string;
    successMsg: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: { q: string; a: string }[];
  };
  appointment: {
    eyebrow: string;
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    therapyLabel: string;
    dateLabel: string;
    slotLabel: string;
    slots: string[];
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    notesLabel: string;
    privacyText: string;
    nextBtn: string;
    backBtn: string;
    submitBtn: string;
    sendingBtn: string;
    successTitle: string;
    successDesc: string;
    whatsappFallback: string;
    directTitle: string;
    directSubtitle: string;
    callMobile: string;
    callLandline: string;
    whatsappBtn: string;
    resetBtn: string;
  };
  footer: {
    tagline: string;
    therapiesTitle: string;
    contactTitle: string;
    scheduleTitle: string;
    portalLink: string;
    adminLink: string;
    legalNotice: string;
    privacyPolicy: string;
    rights: string;
  };
  dock: {
    therapies: string;
    portal: string;
    call: string;
    book: string;
  };
  therapyPage: {
    backHome: string;
    benefitsTitle: string;
    techniquesTitle: string;
    bookThis: string;
    otherTherapies: string;
  };
}

import { ca } from "./locales/ca";
import { es } from "./locales/es";
import { en } from "./locales/en";
import { fr } from "./locales/fr";

const DICTIONARIES: Record<Locale, Dictionary> = { ca, es, en, fr };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.ca;
}
