import { useEffect, useState } from "react";
import { Download, Share, Smartphone, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/data/therapies";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    installBtn: string;
    installed: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    close: string;
  }
> = {
  ca: {
    title: "Instal·la l'App al mòbil",
    subtitle: "Obre els teus exercicis amb 1 sol toc des de la pantalla d'inici.",
    installBtn: "Descarregar App",
    installed: "App instal·lada",
    iosTitle: "Instal·lar a iPhone / iPad",
    iosStep1: "1. Toca la icona Compartir (quadrat amb fletxa cap amunt) a Safari.",
    iosStep2: "2. Baixa i selecciona «Afegeix a la pantalla d'inici».",
    iosStep3: "3. Toca «Afegeix». Ja tindràs la icona de CAT Centre al mòbil.",
    close: "Entès",
  },
  es: {
    title: "Instala la App en tu móvil",
    subtitle: "Abre tus ejercicios con 1 solo toque desde la pantalla de inicio.",
    installBtn: "Descargar App",
    installed: "App instalada",
    iosTitle: "Instalar en iPhone / iPad",
    iosStep1: "1. Pulsa el icono Compartir (cuadrado con flecha hacia arriba) en Safari.",
    iosStep2: "2. Baja y elige «Añadir a pantalla de inicio».",
    iosStep3: "3. Pulsa «Añadir». Tendrás el icono de CAT Centre en tu móvil.",
    close: "Entendido",
  },
  en: {
    title: "Install App on phone",
    subtitle: "Open your exercises in 1 tap right from your home screen.",
    installBtn: "Install App",
    installed: "App installed",
    iosTitle: "Install on iPhone / iPad",
    iosStep1: "1. Tap the Share icon (square with arrow up) in Safari.",
    iosStep2: "2. Scroll down and select 'Add to Home Screen'.",
    iosStep3: "3. Tap 'Add'. CAT Centre will appear on your home screen.",
    close: "Got it",
  },
  fr: {
    title: "Installer l'App sur mobile",
    subtitle: "Ouvrez vos exercices en 1 clic depuis votre écran d'accueil.",
    installBtn: "Installer l'App",
    installed: "App installée",
    iosTitle: "Installer sur iPhone / iPad",
    iosStep1: "1. Touchez Partager (carré avec flèche vers le haut) dans Safari.",
    iosStep2: "2. Sélectionnez « Sur l'écran d'accueil ».",
    iosStep3: "3. Touchez « Ajouter ».",
    close: "Compris",
  },
};

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    setIsInstalled(standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function triggerInstall() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setIosGuideOpen(true);
  }

  return { isInstalled, iosGuideOpen, setIosGuideOpen, triggerInstall };
}

export function PwaInstallBanner({
  locale = "ca",
  compact = false,
  menuItem = false,
  onAfterTrigger,
}: {
  locale?: Locale;
  compact?: boolean;
  menuItem?: boolean;
  onAfterTrigger?: () => void;
}) {
  const c = COPY[locale] ?? COPY.ca;
  const { isInstalled, iosGuideOpen, setIosGuideOpen, triggerInstall } = usePwaInstall();

  if (isInstalled && compact && !menuItem) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs font-bold text-ok">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        {c.installed}
      </div>
    );
  }

  return (
    <>
      {menuItem ? (
        <button
          type="button"
          onClick={() => {
            triggerInstall();
            onAfterTrigger?.();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-white/90 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
        >
          {isInstalled ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5 shrink-0 text-[#B8EAE0]" aria-hidden="true" />
          )}
          <span className="truncate">{isInstalled ? c.installed : c.installBtn}</span>
        </button>
      ) : compact ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerInstall}
          className="w-full justify-start rounded-xl h-11"
        >
          <Download className="h-4 w-4 text-brand" aria-hidden="true" />
          <span>{isInstalled ? c.installed : c.installBtn}</span>
        </Button>
      ) : (
        <div className="cat-bento-glass relative overflow-hidden rounded-3xl p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-surface shadow-sm">
              <Smartphone className="h-6 w-6 text-[#89d6f8]" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-navy">{c.title}</p>
              <p className="text-xs text-muted">{c.subtitle}</p>
            </div>
          </div>
          {isInstalled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-4 py-2 text-xs font-bold text-ok self-start sm:self-center">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {c.installed}
            </span>
          ) : (
            <Button type="button" onClick={triggerInstall} className="shrink-0 h-11 px-5">
              <Download className="h-4 w-4" aria-hidden="true" />
              {c.installBtn}
            </Button>
          )}
        </div>
      )}

      <Dialog open={iosGuideOpen} onOpenChange={setIosGuideOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share className="h-5 w-5 text-brand" aria-hidden="true" />
              {c.iosTitle}
            </DialogTitle>
            <DialogDescription>{c.subtitle}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-sm text-navy">
            <p className="rounded-2xl bg-canvas p-3.5 font-semibold border border-border-subtle">
              {c.iosStep1}
            </p>
            <p className="rounded-2xl bg-canvas p-3.5 font-semibold border border-border-subtle">
              {c.iosStep2}
            </p>
            <p className="rounded-2xl bg-brand-sky p-3.5 font-semibold border border-brand-sky-deep">
              {c.iosStep3}
            </p>
          </div>
          <Button onClick={() => setIosGuideOpen(false)} className="w-full h-11">
            {c.close}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
