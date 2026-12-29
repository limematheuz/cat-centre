import { useState } from "react";
import { ArrowRight, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { Checkbox } from "@/components/ui/checkbox";
import type { UserProfile } from "@/lib/types";
import type { Locale } from "@/data/therapies";

interface Props {
  profile: UserProfile;
  locale: Locale;
  onLocaleChange: (loc: Locale) => void;
  onAccepted: (acceptedAt: string) => void;
  onLogout: () => void;
}

const COPY: Record<
  Locale,
  {
    badge: string;
    title: string;
    body: string;
    bullets: string[];
    checkboxLabel: string;
    privacyLink: string;
    legalLink: string;
    confirmBtn: string;
    savingBtn: string;
    logoutBtn: string;
    errRequired: string;
  }
> = {
  ca: {
    badge: "RGPD (UE 2016/679) · Art. 9 Dades de Salut",
    title: "Abans d'entrar als teus exercicis",
    body: "CAT — Centre d'Assistència Terapèutica (Pere Pallejà Garcia) gestiona aquest portal privat perquè accedeixis amb seguretat a les teves pautes, vídeos i PDFs assignats.",
    bullets: [
      "Accés exclusiu i aïllat al teu compte durant la vigència de 2 mesos.",
      "Dades allotjades a la Unió Europea (regió EU-West París, Supabase).",
      "No cedim ni venem les teves dades a tercers amb fins comercials.",
    ],
    checkboxLabel:
      "He llegit i accepto la Política de Privacitat per accedir a les meves pautes terapèutiques.",
    privacyLink: "Política de Privacitat",
    legalLink: "Avís Legal",
    confirmBtn: "Confirmar i veure els meus exercicis",
    savingBtn: "Guardant acceptació...",
    logoutBtn: "Sortir",
    errRequired: "Marca la casella per acceptar la Política de Privacitat.",
  },
  es: {
    badge: "RGPD (UE 2016/679) · Art. 9 Datos de Salud",
    title: "Antes de entrar a tus ejercicios",
    body: "CAT — Centre d'Assistència Terapèutica (Pere Pallejà Garcia) gestiona este portal privado para que accedas con seguridad a tus pautas, vídeos y PDFs asignados.",
    bullets: [
      "Acceso exclusivo y aislado en tu cuenta durante la vigencia de 2 meses.",
      "Datos alojados en la Unión Europea (región EU-West París, Supabase).",
      "No cedemos ni vendemos tus datos a terceros con fines comerciales.",
    ],
    checkboxLabel:
      "He leído y acepto la Política de Privacidad para acceder a mis pautas terapéuticas.",
    privacyLink: "Política de Privacidad",
    legalLink: "Aviso Legal",
    confirmBtn: "Confirmar y ver mis ejercicios",
    savingBtn: "Guardando aceptación...",
    logoutBtn: "Salir",
    errRequired: "Marca la casilla para aceptar la Política de Privacidad.",
  },
  en: {
    badge: "GDPR (EU 2016/679) · Art. 9 Health Data",
    title: "Before accessing your exercises",
    body: "CAT — Centre d'Assistència Terapèutica (Pere Pallejà Garcia) runs this private portal so you can securely view your assigned routines, videos, and PDF guides.",
    bullets: [
      "Isolated access strictly limited to your account for the 2-month term.",
      "Data hosted in the European Union (EU-West Paris, Supabase).",
      "We never sell or share your personal data for marketing.",
    ],
    checkboxLabel:
      "I have read and accept the Privacy Policy to access my therapeutic exercise program.",
    privacyLink: "Privacy Policy",
    legalLink: "Legal Notice",
    confirmBtn: "Confirm and view my exercises",
    savingBtn: "Saving acceptance...",
    logoutBtn: "Sign out",
    errRequired: "Please check the box to accept the Privacy Policy.",
  },
  fr: {
    badge: "RGPD (UE 2016/679) · Art. 9 Données de Santé",
    title: "Avant d'accéder à vos exercices",
    body: "CAT — Centre d'Assistència Terapèutica (Pere Pallejà Garcia) gère ce portail privé pour vous permettre de consulter vos exercices, vidéos et fiches PDF en sécurité.",
    bullets: [
      "Accès isolé réservé à votre compte pendant la période de 2 mois.",
      "Données hébergées dans l'Union européenne (EU-West Paris, Supabase).",
      "Aucune cession ni vente de vos données à des fins commerciales.",
    ],
    checkboxLabel:
      "J'ai lu et j'accepte la Politique de Confidentialité pour accéder à mes exercices.",
    privacyLink: "Politique de Confidentialité",
    legalLink: "Mentions Légales",
    confirmBtn: "Confirmer et voir mes exercices",
    savingBtn: "Enregistrement...",
    logoutBtn: "Déconnexion",
    errRequired: "Veuillez cocher la case pour accepter la Politique de Confidentialité.",
  },
};

export function PortalPrivacyGate({
  profile,
  locale,
  onLocaleChange,
  onAccepted,
  onLogout,
}: Props) {
  const c = COPY[locale] ?? COPY.ca;
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!checked) {
      setErrorMsg(c.errRequired);
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const ts = await authRepository.acceptPortalPrivacy("1.0");
      onAccepted(ts);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error RGPD.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10">
      <form
        onSubmit={handleConfirm}
        className="w-full max-w-lg rounded-[28px] border border-border-subtle bg-surface p-6 sm:p-9 shadow-[0_24px_70px_rgba(13,59,102,0.1)] space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/brand/cat-isotipo-color.svg"
              alt="CAT Centre"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-sky px-2.5 py-0.5 font-accent text-[10px] font-bold text-brand">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {c.badge}
              </span>
              <p className="mt-1 text-xs font-semibold text-muted">{profile.full_name}</p>
            </div>
          </div>

          <select
            aria-label="Language"
            value={locale}
            onChange={(e) => onLocaleChange(e.target.value as Locale)}
            className="rounded-full border border-border-subtle bg-canvas px-2.5 py-1 text-xs font-bold text-navy uppercase cursor-pointer"
          >
            <option value="ca">CA</option>
            <option value="es">ES</option>
            <option value="en">EN</option>
            <option value="fr">FR</option>
          </select>
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-navy">
            {c.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
        </div>

        <ul className="space-y-2 rounded-2xl border border-border-subtle bg-canvas/75 p-4 text-xs leading-relaxed text-ink">
          {c.bullets.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-canvas p-3.5 cursor-pointer">
          <Checkbox
            checked={checked}
            onCheckedChange={(v) => {
              setChecked(v === true);
              if (errorMsg) setErrorMsg(null);
            }}
            className="mt-0.5"
          />
          <span className="text-xs sm:text-sm leading-snug text-ink">
            {c.checkboxLabel}{" "}
            <a
              href="/politica-privacitat/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand underline underline-offset-2"
            >
              {c.privacyLink}
            </a>{" "}
            ·{" "}
            <a
              href="/avis-legal/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-navy underline underline-offset-2"
            >
              {c.legalLink}
            </a>
          </span>
        </label>

        {errorMsg && (
          <p className="rounded-2xl border border-alert-border bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="cat-btn-primary flex-1 justify-center text-sm disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {c.savingBtn}
              </>
            ) : (
              <>
                {c.confirmBtn}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="cat-btn-danger-soft justify-center text-xs px-4 py-2.5"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {c.logoutBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
