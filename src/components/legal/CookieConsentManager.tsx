import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Check,
  ChevronDown,
  Cookie,
  Film,
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  CONSENT_OPEN_EVENT,
  openCookiePreferences,
  readCookieConsent,
  saveCookieConsent,
  type ConsentCategory,
  type CookieConsentState,
} from "@/lib/cookie-consent";
import type { Locale } from "@/i18n";

interface Props {
  locale: Locale;
}

interface CookieItemDetail {
  name: string;
  provider: string;
  purpose: string;
  duration: string;
}

interface CategoryCopy {
  id: ConsentCategory;
  title: string;
  shortLabel: string;
  description: string;
  alwaysOn?: boolean;
  items: CookieItemDetail[];
}

interface CopyPack {
  badge: string;
  title: string;
  intro: string;
  acceptAll: string;
  rejectAll: string;
  customize: string;
  saveSelection: string;
  rejectOptional: string;
  alwaysActive: string;
  blockedByDefault: string;
  viewDetails: string;
  hideDetails: string;
  colName: string;
  colProvider: string;
  colPurpose: string;
  colDuration: string;
  modalTitle: string;
  modalSub: string;
  lastUpdated: string;
  legalCookies: string;
  legalPrivacy: string;
  legalNotice: string;
  closeLabel: string;
  categories: CategoryCopy[];
}

const COPY: Record<Locale, CopyPack> = {
  ca: {
    badge: "Privacitat · RGPD / AEPD",
    title: "Tu controles les teves cookies",
    intro:
      "Usem emmagatzematge tècnic imprescindible perquè el web i el portal privat funcionin. Les categories opcionals estan bloquejades fins que tu ho autoritzis.",
    acceptAll: "Acceptar totes",
    rejectAll: "Rebutjar totes",
    customize: "Personalitzar",
    saveSelection: "Guardar selecció",
    rejectOptional: "Rebutjar opcionals",
    alwaysActive: "Sempre actives",
    blockedByDefault: "Bloquejada per defecte",
    viewDetails: "Veure detall tècnic",
    hideDetails: "Amagar detall tècnic",
    colName: "Clau / Cookie",
    colProvider: "Proveïdor",
    colPurpose: "Finalitat",
    colDuration: "Durada",
    modalTitle: "Centre de Privacitat i Cookies",
    modalSub:
      "Conforme a la Guia de Cookies AEPD 2024, LSSI-CE Art. 22.2 i RGPD (UE 2016/679). Pots modificar o revocar el consentiment en qualsevol moment.",
    lastUpdated: "Última decisió guardada:",
    legalCookies: "Política de Cookies",
    legalPrivacy: "Privacitat",
    legalNotice: "Avís Legal",
    closeLabel: "Tancar panell",
    categories: [
      {
        id: "necessary",
        title: "Tècniques i estrictament necessàries",
        shortLabel: "Necessàries",
        description:
          "Imprescindibles per a la seguretat, la sessió xifrada del portal privat d'exercicis i el registre de la teva decisió de privacitat. Exemptes segons l'Art. 22.2 LSSI-CE.",
        alwaysOn: true,
        items: [
          {
            name: "cat_cookie_consent_v1",
            provider: "CAT Centre",
            purpose: "Guarda les teves preferències de consentiment RGPD.",
            duration: "12 mesos",
          },
          {
            name: "cat_consent",
            provider: "CAT Centre",
            purpose: "Indicador tècnic de l'estat de consentiment.",
            duration: "12 mesos",
          },
          {
            name: "sb-*-auth-token",
            provider: "Supabase (UE París)",
            purpose: "Sessió segura exclusiva quan accedeixes a /portal/ o /admin/.",
            duration: "Sessió",
          },
          {
            name: "cat_reviews_daily_v2",
            provider: "CAT Centre",
            purpose: "Memòria cau diària (1 cop/dia) de ressenyes verificades.",
            duration: "24 hores",
          },
        ],
      },
      {
        id: "preferences",
        title: "Preferències i funcionalitat",
        shortLabel: "Preferències",
        description:
          "Permeten recordar la teva elecció d'idioma (CA/ES/EN/FR) i ajustos visuals per oferir una experiència més àgil en visites posteriors.",
        items: [
          {
            name: "cat_ui_locale",
            provider: "CAT Centre",
            purpose: "Recorda l'idioma seleccionat a la navegació pública.",
            duration: "6 mesos",
          },
        ],
      },
      {
        id: "analytics",
        title: "Analítica i estadístiques",
        shortLabel: "Analítica",
        description:
          "Mesura agregada i anònima de visites i rendiment del web per millorar el servei. Actualment no s'executa cap script analític sense el teu permís exprés.",
        items: [
          {
            name: "_ga / _ga_*",
            provider: "Analítica opcional",
            purpose: "Mètriques anònimes d'ús (bloquejat mentre estigui desactivat).",
            duration: "Fins a 13 mesos",
          },
        ],
      },
      {
        id: "externalMedia",
        title: "Contingut extern interactiu",
        shortLabel: "360° / Vídeo",
        description:
          "Habilita contingut de tercers com el Tour Virtual 360° (Matterport), vídeos explicatius incrustats (YouTube/Vimeo) i mapes interactius (Google Maps).",
        items: [
          {
            name: "matterport / youtube / maps",
            provider: "Tercers externs",
            purpose: "Càrrega interactiva sota demanda de tours, vídeos i mapes.",
            duration: "Segons proveïdor",
          },
        ],
      },
    ],
  },
  es: {
    badge: "Privacidad · RGPD / AEPD",
    title: "Tú controlas tus cookies",
    intro:
      "Usamos almacenamiento técnico imprescindible para que la web y el portal privado funcionen. Las categorías opcionales permanecen bloqueadas hasta que lo autorices.",
    acceptAll: "Aceptar todas",
    rejectAll: "Rechazar todas",
    customize: "Configurar",
    saveSelection: "Guardar selección",
    rejectOptional: "Rechazar opcionales",
    alwaysActive: "Siempre activas",
    blockedByDefault: "Bloqueada por defecto",
    viewDetails: "Ver detalle técnico",
    hideDetails: "Ocultar detalle técnico",
    colName: "Clave / Cookie",
    colProvider: "Proveedor",
    colPurpose: "Finalidad",
    colDuration: "Duración",
    modalTitle: "Centro de Privacidad y Cookies",
    modalSub:
      "Conforme a la Guía de Cookies AEPD 2024, LSSI-CE Art. 22.2 y RGPD (UE 2016/679). Puedes cambiar o retirar tu consentimiento en cualquier momento.",
    lastUpdated: "Última decisión guardada:",
    legalCookies: "Política de Cookies",
    legalPrivacy: "Privacidad",
    legalNotice: "Aviso Legal",
    closeLabel: "Cerrar panel",
    categories: [
      {
        id: "necessary",
        title: "Técnicas y estrictamente necesarias",
        shortLabel: "Necesarias",
        description:
          "Imprescindibles para la seguridad, la sesión cifrada del portal privado de ejercicios y el registro de tu consentimiento. Exentas según Art. 22.2 LSSI-CE.",
        alwaysOn: true,
        items: [
          {
            name: "cat_cookie_consent_v1",
            provider: "CAT Centre",
            purpose: "Guarda tus preferencias de consentimiento RGPD.",
            duration: "12 meses",
          },
          {
            name: "cat_consent",
            provider: "CAT Centre",
            purpose: "Indicador técnico del estado de consentimiento.",
            duration: "12 meses",
          },
          {
            name: "sb-*-auth-token",
            provider: "Supabase (UE París)",
            purpose: "Sesión segura exclusiva al entrar en /portal/ o /admin/.",
            duration: "Sesión",
          },
          {
            name: "cat_reviews_daily_v2",
            provider: "CAT Centre",
            purpose: "Caché diaria (1 vez/día) de reseñas verificadas.",
            duration: "24 horas",
          },
        ],
      },
      {
        id: "preferences",
        title: "Preferencias y funcionalidad",
        shortLabel: "Preferencias",
        description:
          "Permiten recordar tu elección de idioma (CA/ES/EN/FR) y ajustes visuales para agilizar futuras visitas.",
        items: [
          {
            name: "cat_ui_locale",
            provider: "CAT Centre",
            purpose: "Recuerda el idioma seleccionado en la navegación pública.",
            duration: "6 meses",
          },
        ],
      },
      {
        id: "analytics",
        title: "Analítica y estadísticas",
        shortLabel: "Analítica",
        description:
          "Medición agregada y anónima de visitas y rendimiento para mejorar el servicio clínico. No se carga ningún script analítico sin tu permiso expreso.",
        items: [
          {
            name: "_ga / _ga_*",
            provider: "Analítica opcional",
            purpose: "Métricas anónimas de uso (bloqueado mientras esté desactivado).",
            duration: "Hasta 13 meses",
          },
        ],
      },
      {
        id: "externalMedia",
        title: "Contenido externo interactivo",
        shortLabel: "360° / Vídeo",
        description:
          "Habilita contenido de terceros como el Tour Virtual 360° (Matterport), vídeos explicativos incrustados (YouTube/Vimeo) y mapas interactivos (Google Maps).",
        items: [
          {
            name: "matterport / youtube / maps",
            provider: "Terceros externos",
            purpose: "Carga interactiva bajo demanda de tours, vídeos y mapas.",
            duration: "Según proveedor",
          },
        ],
      },
    ],
  },
  en: {
    badge: "Privacy · GDPR / AEPD",
    title: "You control your cookies",
    intro:
      "We only use strictly necessary technical storage so the website and private portal work securely. Optional categories remain blocked until you allow them.",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    customize: "Customize",
    saveSelection: "Save selection",
    rejectOptional: "Reject optional",
    alwaysActive: "Always active",
    blockedByDefault: "Blocked by default",
    viewDetails: "View technical details",
    hideDetails: "Hide technical details",
    colName: "Key / Cookie",
    colProvider: "Provider",
    colPurpose: "Purpose",
    colDuration: "Duration",
    modalTitle: "Privacy & Cookie Center",
    modalSub:
      "Aligned with the AEPD 2024 Cookie Guide, LSSI-CE Art. 22.2, and GDPR (EU 2016/679). You may update or withdraw consent anytime.",
    lastUpdated: "Last saved decision:",
    legalCookies: "Cookie Policy",
    legalPrivacy: "Privacy",
    legalNotice: "Legal Notice",
    closeLabel: "Close panel",
    categories: [
      {
        id: "necessary",
        title: "Technical & strictly necessary",
        shortLabel: "Necessary",
        description:
          "Essential for security, encrypted login sessions in the private patient portal, and storing your privacy decision.",
        alwaysOn: true,
        items: [
          {
            name: "cat_cookie_consent_v1",
            provider: "CAT Centre",
            purpose: "Stores your GDPR consent preferences.",
            duration: "12 months",
          },
          {
            name: "cat_consent",
            provider: "CAT Centre",
            purpose: "Technical flag indicating consent status.",
            duration: "12 months",
          },
          {
            name: "sb-*-auth-token",
            provider: "Supabase (EU Paris)",
            purpose: "Encrypted session used only inside /portal/ or /admin/.",
            duration: "Session",
          },
          {
            name: "cat_reviews_daily_v2",
            provider: "CAT Centre",
            purpose: "Daily (1x/day) cache for verified clinic reviews.",
            duration: "24 hours",
          },
        ],
      },
      {
        id: "preferences",
        title: "Preferences & functionality",
        shortLabel: "Preferences",
        description: "Remembers your preferred language (CA/ES/EN/FR) and interface choices.",
        items: [
          {
            name: "cat_ui_locale",
            provider: "CAT Centre",
            purpose: "Remembers selected public language.",
            duration: "6 months",
          },
        ],
      },
      {
        id: "analytics",
        title: "Analytics & statistics",
        shortLabel: "Analytics",
        description:
          "Anonymous aggregate measurement of traffic and performance. Blocked until you explicitly opt in.",
        items: [
          {
            name: "_ga / _ga_*",
            provider: "Optional analytics",
            purpose: "Anonymous usage metrics (blocked when off).",
            duration: "Up to 13 months",
          },
        ],
      },
      {
        id: "externalMedia",
        title: "Interactive external media",
        shortLabel: "360° / Video",
        description:
          "Enables third-party embeds such as the 360° Virtual Tour (Matterport), videos (YouTube/Vimeo), and Google Maps.",
        items: [
          {
            name: "matterport / youtube / maps",
            provider: "External third parties",
            purpose: "On-demand interactive tour, video, and map embeds.",
            duration: "Per provider",
          },
        ],
      },
    ],
  },
  fr: {
    badge: "Confidentialité · RGPD / AEPD",
    title: "Vous contrôlez vos cookies",
    intro:
      "Nous utilisons uniquement le stockage technique indispensable au site et au portail privé. Les catégories optionnelles restent bloquées sans votre accord.",
    acceptAll: "Tout accepter",
    rejectAll: "Tout refuser",
    customize: "Personnaliser",
    saveSelection: "Enregistrer",
    rejectOptional: "Refuser optionnels",
    alwaysActive: "Toujours actives",
    blockedByDefault: "Bloquée par défaut",
    viewDetails: "Voir le détail technique",
    hideDetails: "Masquer le détail",
    colName: "Clé / Cookie",
    colProvider: "Fournisseur",
    colPurpose: "Finalité",
    colDuration: "Durée",
    modalTitle: "Centre de Confidentialité et Cookies",
    modalSub:
      "Conforme au Guide AEPD 2024, LSSI-CE Art. 22.2 et RGPD (UE 2016/679). Vous pouvez modifier ou retirer votre accord à tout moment.",
    lastUpdated: "Dernière décision enregistrée :",
    legalCookies: "Politique de Cookies",
    legalPrivacy: "Confidentialité",
    legalNotice: "Mentions Légales",
    closeLabel: "Fermer le panneau",
    categories: [
      {
        id: "necessary",
        title: "Techniques et strictement nécessaires",
        shortLabel: "Nécessaires",
        description:
          "Indispensables à la sécurité, à la session chiffrée du portail patients et à la sauvegarde de votre choix RGPD.",
        alwaysOn: true,
        items: [
          {
            name: "cat_cookie_consent_v1",
            provider: "CAT Centre",
            purpose: "Enregistre vos préférences RGPD.",
            duration: "12 mois",
          },
          {
            name: "cat_consent",
            provider: "CAT Centre",
            purpose: "Indicateur technique de statut du consentement.",
            duration: "12 mois",
          },
          {
            name: "sb-*-auth-token",
            provider: "Supabase (UE Paris)",
            purpose: "Session chiffrée uniquement sur /portal/ ou /admin/.",
            duration: "Session",
          },
          {
            name: "cat_reviews_daily_v2",
            provider: "CAT Centre",
            purpose: "Cache quotidien (1x/jour) des avis vérifiés.",
            duration: "24 heures",
          },
        ],
      },
      {
        id: "preferences",
        title: "Préférences et fonctionnalité",
        shortLabel: "Préférences",
        description: "Mémorise votre langue préférée (CA/ES/EN/FR) et vos réglages visuels.",
        items: [
          {
            name: "cat_ui_locale",
            provider: "CAT Centre",
            purpose: "Mémorise la langue choisie.",
            duration: "6 mois",
          },
        ],
      },
      {
        id: "analytics",
        title: "Analytique et statistiques",
        shortLabel: "Analytique",
        description:
          "Mesure anonyme et agrégée d'audience. Bloquée tant que vous ne l'activez pas explicitement.",
        items: [
          {
            name: "_ga / _ga_*",
            provider: "Analytique optionnelle",
            purpose: "Statistiques anonymes (bloqué si désactivé).",
            duration: "Jusqu'à 13 mois",
          },
        ],
      },
      {
        id: "externalMedia",
        title: "Contenus externes interactifs",
        shortLabel: "360° / Vidéo",
        description:
          "Active la visite virtuelle 360° (Matterport), les vidéos intégrées (YouTube/Vimeo) et Google Maps.",
        items: [
          {
            name: "matterport / youtube / maps",
            provider: "Tiers externes",
            purpose: "Chargement à la demande des contenus intégrés.",
            duration: "Selon fournisseur",
          },
        ],
      },
    ],
  },
};

const CATEGORY_ICONS: Record<ConsentCategory, typeof ShieldCheck> = {
  necessary: LockKeyhole,
  preferences: SlidersHorizontal,
  analytics: BarChart3,
  externalMedia: Film,
};

export function CookieConsentManager({ locale }: Props) {
  const c = COPY[locale] ?? COPY.ca;
  const [hydrated, setHydrated] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [savedState, setSavedState] = useState<CookieConsentState | null>(null);
  const [draft, setDraft] = useState({
    preferences: false,
    analytics: false,
    externalMedia: false,
  });
  const [expandedDetail, setExpandedDetail] = useState<ConsentCategory | null>(null);
  const modalBackdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHydrated(true);
    const existing = readCookieConsent();
    if (existing) {
      setSavedState(existing);
      setDraft({
        preferences: existing.preferences,
        analytics: existing.analytics,
        externalMedia: existing.externalMedia,
      });
      setShowBanner(false);
    } else {
      setShowBanner(true);
    }

    window.openCatCookieSettings = openCookiePreferences;

    const handleOpen = () => {
      const latest = readCookieConsent();
      if (latest) {
        setSavedState(latest);
        setDraft({
          preferences: latest.preferences,
          analytics: latest.analytics,
          externalMedia: latest.externalMedia,
        });
      }
      setShowBanner(false);
      setShowModal(true);
    };

    const handleDelegatedClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-open-cookies]")) {
        event.preventDefault();
        handleOpen();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && showModal) {
        setShowModal(false);
        if (!readCookieConsent()) setShowBanner(true);
      }
    };

    window.addEventListener(CONSENT_OPEN_EVENT, handleOpen);
    document.addEventListener("click", handleDelegatedClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, handleOpen);
      document.removeEventListener("click", handleDelegatedClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showModal]);

  useEffect(() => {
    if (!showModal) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    const prevPos = body.style.position;
    const prevTop = body.style.top;
    const prevWidth = body.style.width;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    const block = (e: Event) => e.preventDefault();
    const bd = modalBackdropRef.current;
    bd?.addEventListener("wheel", block, { passive: false });
    bd?.addEventListener("touchmove", block, { passive: false });

    return () => {
      bd?.removeEventListener("wheel", block);
      bd?.removeEventListener("touchmove", block);
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      body.style.position = prevPos;
      body.style.top = prevTop;
      body.style.width = prevWidth;
      window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [showModal]);

  function applyDecision(next: {
    preferences: boolean;
    analytics: boolean;
    externalMedia: boolean;
  }) {
    const persisted = saveCookieConsent(next);
    setSavedState(persisted);
    setDraft({
      preferences: persisted.preferences,
      analytics: persisted.analytics,
      externalMedia: persisted.externalMedia,
    });
    setShowBanner(false);
    setShowModal(false);
  }

  function handleAcceptAll() {
    applyDecision({ preferences: true, analytics: true, externalMedia: true });
  }

  function handleRejectAll() {
    applyDecision({ preferences: false, analytics: false, externalMedia: false });
  }

  function handleSaveDraft() {
    applyDecision(draft);
  }

  function toggleCategory(id: ConsentCategory) {
    if (id === "necessary") return;
    setDraft((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (!hydrated) return null;

  return (
    <>
      {/* Layer 1: Floating Warm-Organic Privacy Capsule (AEPD symmetrical actions) */}
      {showBanner && !showModal && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label={c.title}
          className="fixed bottom-4 left-4 right-4 z-50 sm:left-6 sm:right-auto sm:w-[460px] rounded-[28px] border border-border-subtle bg-surface/96 p-5 sm:p-6 text-ink shadow-[0_24px_70px_rgba(13,59,102,0.22)] backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand">
                <Cookie className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <span className="inline-flex items-center gap-1 font-accent text-[10px] font-bold uppercase tracking-wider text-brand">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {c.badge}
                </span>
                <h2 className="font-display text-lg font-extrabold leading-snug text-navy">
                  {c.title}
                </h2>
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-muted">
            {c.intro}
          </p>

          {/* Compact 4-category status chips */}
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {c.categories.map((cat) => {
              const active = Boolean(cat.alwaysOn);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setShowBanner(false);
                    setShowModal(true);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-accent text-[10px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-brand-sky text-navy"
                      : "border border-border-subtle bg-canvas text-muted hover:border-brand hover:text-navy"
                  }`}
                >
                  {active && <Check className="h-3 w-3 text-brand" aria-hidden="true" />}
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>

          {/* AEPD 2024 Mandatory Symmetrical Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleRejectAll}
              className="inline-flex h-11 items-center justify-center rounded-full border-2 border-navy bg-canvas px-4 font-display text-xs sm:text-sm font-bold text-navy transition-colors hover:bg-surface-alt cursor-pointer"
            >
              {c.rejectAll}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="inline-flex h-11 items-center justify-center rounded-full border-2 border-brand bg-brand px-4 font-display text-xs sm:text-sm font-bold text-surface transition-colors hover:bg-brand-hover hover:border-brand-hover cursor-pointer"
            >
              {c.acceptAll}
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
            <button
              type="button"
              onClick={() => {
                setShowBanner(false);
                setShowModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3.5 py-1.5 font-accent text-xs font-bold text-navy transition-colors hover:bg-brand-sky cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {c.customize}
            </button>

            <div className="flex items-center gap-3 text-[11px] font-semibold text-muted">
              <a href="/politica-cookies/" className="hover:text-brand underline underline-offset-2">
                {c.legalCookies}
              </a>
              <a href="/politica-privacitat/" className="hover:text-brand underline underline-offset-2">
                {c.legalPrivacy}
              </a>
            </div>
          </div>
        </aside>
      )}

      {/* Layer 2: Full Granular Privacy & Cookie Matrix Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-cookie-modal-title"
        >
          <div
            ref={modalBackdropRef}
            className="absolute inset-0 bg-navy/60 backdrop-blur-sm touch-none"
            onClick={() => {
              setShowModal(false);
              if (!readCookieConsent()) setShowBanner(true);
            }}
          />

          <div className="relative flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[30px] sm:rounded-[32px] border border-border-subtle bg-surface text-ink shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-canvas/80 px-5 py-4 sm:px-7 sm:py-5">
              <div className="flex items-start gap-3">
                <img
                  src="/brand/cat-isotipo-color.svg"
                  alt=""
                  width={36}
                  height={36}
                  aria-hidden="true"
                  className="mt-0.5 h-9 w-9 shrink-0"
                />
                <div>
                  <span className="inline-flex items-center gap-1 font-accent text-[10px] font-bold uppercase tracking-wider text-brand">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {c.badge}
                  </span>
                  <h2
                    id="cat-cookie-modal-title"
                    className="font-display text-xl sm:text-2xl font-extrabold text-navy leading-tight"
                  >
                    {c.modalTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{c.modalSub}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label={c.closeLabel}
                onClick={() => {
                  setShowModal(false);
                  if (!readCookieConsent()) setShowBanner(true);
                }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface text-navy hover:bg-surface-alt cursor-pointer"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Categories */}
            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7 sm:py-5">
              {savedState?.updatedAt && (
                <div className="rounded-2xl border border-brand/25 bg-brand-sky/55 px-4 py-2 text-xs font-semibold text-navy">
                  {c.lastUpdated}{" "}
                  <span className="font-accent font-bold tabular-nums">
                    {new Date(savedState.updatedAt).toLocaleString(locale)}
                  </span>
                </div>
              )}

              {c.categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const isOn = cat.id === "necessary" || cat.alwaysOn || draft[cat.id];
                const detailsOpen = expandedDetail === cat.id;

                return (
                  <div
                    key={cat.id}
                    className="rounded-3xl border border-border-subtle bg-canvas/70 p-4 sm:p-5 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-brand-sky text-brand">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-sm sm:text-base font-extrabold text-navy">
                              {cat.title}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-accent text-[10px] font-bold ${
                                isOn
                                  ? "bg-brand-sky text-navy"
                                  : "bg-surface-alt text-muted"
                              }`}
                            >
                              {cat.alwaysOn ? c.alwaysActive : isOn ? "ON" : c.blockedByDefault}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {cat.description}
                          </p>
                        </div>
                      </div>

                      {/* Accessible Rounded Toggle Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        aria-label={cat.title}
                        disabled={cat.alwaysOn}
                        onClick={() => toggleCategory(cat.id)}
                        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                          isOn ? "bg-brand" : "bg-navy/25"
                        } ${cat.alwaysOn ? "cursor-not-allowed opacity-85" : "cursor-pointer"}`}
                      >
                        <span
                          className={`inline-block h-6 w-6 rounded-full bg-surface shadow-sm transition-transform duration-200 ${
                            isOn ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Technical Inventory Accordion */}
                    <div className="mt-3 pt-2.5 border-t border-border-subtle/80">
                      <button
                        type="button"
                        onClick={() => setExpandedDetail(detailsOpen ? null : cat.id)}
                        className="inline-flex items-center gap-1.5 font-accent text-[11px] font-bold text-navy hover:text-brand cursor-pointer"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            detailsOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                        {detailsOpen ? c.hideDetails : c.viewDetails} ({cat.items.length})
                      </button>

                      {detailsOpen && (
                        <div className="mt-2.5 overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
                          <table className="w-full text-left text-[11px]">
                            <thead className="bg-surface-alt/70 text-navy">
                              <tr>
                                <th className="px-3 py-2 font-accent font-bold">{c.colName}</th>
                                <th className="px-3 py-2 font-accent font-bold">{c.colProvider}</th>
                                <th className="px-3 py-2 font-accent font-bold">{c.colPurpose}</th>
                                <th className="px-3 py-2 font-accent font-bold whitespace-nowrap">{c.colDuration}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-subtle text-muted">
                              {cat.items.map((item) => (
                                <tr key={item.name}>
                                  <td className="px-3 py-2 font-mono text-[10px] font-semibold text-navy">
                                    {item.name}
                                  </td>
                                  <td className="px-3 py-2 whitespace-nowrap">{item.provider}</td>
                                  <td className="px-3 py-2">{item.purpose}</td>
                                  <td className="px-3 py-2 whitespace-nowrap">{item.duration}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center gap-4 px-1 pt-1 text-xs font-semibold text-muted">
                <a href="/politica-cookies/" className="hover:text-brand underline underline-offset-2">
                  {c.legalCookies}
                </a>
                <a href="/politica-privacitat/" className="hover:text-brand underline underline-offset-2">
                  {c.legalPrivacy}
                </a>
                <a href="/avis-legal/" className="hover:text-brand underline underline-offset-2">
                  {c.legalNotice}
                </a>
              </div>
            </div>

            {/* Modal Footer Actions (symmetrical AEPD controls) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-t border-border-subtle bg-canvas/85 px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={handleRejectAll}
                className="inline-flex h-11 items-center justify-center rounded-full border-2 border-navy bg-surface px-4 font-display text-xs sm:text-sm font-bold text-navy hover:bg-surface-alt cursor-pointer"
              >
                {c.rejectOptional}
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex h-11 items-center justify-center rounded-full border-2 border-navy bg-navy px-4 font-display text-xs sm:text-sm font-bold text-surface hover:bg-navy-soft cursor-pointer"
              >
                {c.saveSelection}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="inline-flex h-11 items-center justify-center rounded-full border-2 border-brand bg-brand px-4 font-display text-xs sm:text-sm font-bold text-surface hover:bg-brand-hover hover:border-brand-hover cursor-pointer"
              >
                {c.acceptAll}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
