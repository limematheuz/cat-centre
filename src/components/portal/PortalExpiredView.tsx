import { ClockAlert, MessageCircle, Phone, LogOut } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { formatShortDate } from "@/lib/auth-identifier";
import type { UserProfile } from "@/lib/types";
import type { Locale } from "@/data/therapies";
import type { PortalCopy } from "./portal-copy";

interface Props {
  profile: UserProfile;
  locale: Locale;
  copy: PortalCopy;
  onLogout: () => void;
}

export function PortalExpiredView({ profile, locale, copy, onLogout }: Props) {
  const isInactive = !profile.is_active;
  const waText = encodeURIComponent(
    `Hola CAT Centre, sóc ${profile.full_name} (usuari: ${profile.login_code}). El meu accés als exercicis ha caducat i voldria renovar-lo.`
  );

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-alert-border bg-surface p-8 text-center shadow-lg">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-alert-soft text-alert">
          <ClockAlert className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-navy">
          {copy.expiredTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isInactive ? copy.inactiveBody : copy.expiredBody}
        </p>
        {profile.expires_at && !isInactive && (
          <p className="mt-4 inline-flex rounded-full bg-stone px-4 py-1.5 text-xs font-bold text-navy tabular-nums">
            {profile.login_code} · {formatShortDate(profile.expires_at, locale)}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3">
          <a
            href={`${BUSINESS.whatsappUrl}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="cat-btn-primary bg-[#1d7a47] hover:bg-[#166037]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {copy.renewWhatsapp}
          </a>
          <a href={BUSINESS.phoneLandlineHref} className="cat-btn-tertiary">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {copy.renewCall}
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="cat-btn-danger-soft mt-2"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {copy.tryOtherAccount}
          </button>
        </div>
      </div>
    </div>
  );
}
