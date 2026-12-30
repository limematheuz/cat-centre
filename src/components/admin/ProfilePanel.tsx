import { ReadingSize } from "../portal/PortalDetails";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleUserRound,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserPen,
} from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import { formatSeniority, formatShortDate, getRemainingDays } from "@/lib/auth-identifier";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import type { UserProfile } from "@/lib/types";
import type { Locale } from "@/data/therapies";

interface Props {
  profile: UserProfile;
  locale?: Locale;
  onProfileUpdated?: (profile: UserProfile) => void;
}

const ROLE_LABELS: Record<UserProfile["role"], string> = {
  admin: "Administrador",
  worker: "Trabajador / Fisioterapeuta",
  patient: "Paciente",
};

const PATIENT_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    nameLabel: string;
    saveName: string;
    saving: string;
    saved: string;
    accessTitle: string;
    codeLabel: string;
    validLabel: string;
    rgpdLabel: string;
    managedNotice: string;
  }
> = {
  ca: {
    title: "El meu perfil",
    subtitle: "Pots actualitzar el teu nom visible quan ho necessitis.",
    nameLabel: "Nom complet",
    saveName: "Guardar nom",
    saving: "Guardant...",
    saved: "Nom actualitzat correctament.",
    accessTitle: "Dades d'accés (només lectura)",
    codeLabel: "Usuari d'accés",
    validLabel: "Vigència",
    rgpdLabel: "Consentiment RGPD",
    managedNotice:
      "Per seguretat clínica, el codi d'accés i la contrasenya els gestiona i renova CAT Centre cada 2 mesos.",
  },
  es: {
    title: "Mi perfil",
    subtitle: "Puedes actualizar tu nombre visible cuando lo necesites.",
    nameLabel: "Nombre completo",
    saveName: "Guardar nombre",
    saving: "Guardando...",
    saved: "Nombre actualizado correctamente.",
    accessTitle: "Datos de acceso (solo lectura)",
    codeLabel: "Usuario de acceso",
    validLabel: "Vigencia",
    rgpdLabel: "Consentimiento RGPD",
    managedNotice:
      "Por seguridad clínica, el código de acceso y la contraseña los gestiona y renueva CAT Centre cada 2 meses.",
  },
  en: {
    title: "My profile",
    subtitle: "You can update your display name whenever you need.",
    nameLabel: "Full name",
    saveName: "Save name",
    saving: "Saving...",
    saved: "Name updated successfully.",
    accessTitle: "Access details (read-only)",
    codeLabel: "Access username",
    validLabel: "Valid until",
    rgpdLabel: "GDPR consent",
    managedNotice:
      "For clinical security, your access username and password are managed and renewed every 2 months by CAT Centre.",
  },
  fr: {
    title: "Mon profil",
    subtitle: "Vous pouvez modifier votre nom affiché à tout moment.",
    nameLabel: "Nom complet",
    saveName: "Enregistrer le nom",
    saving: "Enregistrement...",
    saved: "Nom mis à jour avec succès.",
    accessTitle: "Données d'accès (lecture seule)",
    codeLabel: "Identifiant d'accès",
    validLabel: "Validité",
    rgpdLabel: "Consentement RGPD",
    managedNotice:
      "Pour votre sécurité, votre identifiant et mot de passe sont gérés et renouvelés tous les 2 mois par CAT Centre.",
  },
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProfilePanel({ profile, locale = "es", onProfileUpdated }: Props) {
  const { notify } = useToast();
  const isPatient = profile.role === "patient";
  const pCopy = PATIENT_COPY[locale] ?? PATIENT_COPY.es;

  // Profile fields
  const [fullName, setFullName] = useState(profile.full_name);
  const [authEmail, setAuthEmail] = useState(profile.auth_email);
  const [contactEmail, setContactEmail] = useState(profile.contact_email ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Password fields (staff only)
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile.full_name);
    setAuthEmail(profile.auth_email);
    setContactEmail(profile.contact_email ?? "");
    setPhone(profile.phone ?? "");
  }, [profile]);

  async function handleSaveProfile(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);

    const payload = isPatient
      ? { fullName: fullName.trim() }
      : {
          fullName: fullName.trim(),
          authEmail: authEmail.trim().toLowerCase(),
          contactEmail: contactEmail.trim() || null,
          phone: phone.trim() || null,
        };

    const res = await authRepository.updateSelfProfile(payload);
    setSavingProfile(false);

    if (!res.ok || !res.profile) {
      setProfileErr(res.error ?? "No se pudieron guardar los cambios.");
      return;
    }

    onProfileUpdated?.(res.profile);
    const okText = isPatient
      ? pCopy.saved
      : res.emailChanged
      ? "Datos y correo de acceso actualizados correctamente."
      : "Datos del perfil actualizados correctamente.";
    setProfileMsg(okText);
    notify({ title: okText, tone: "success" });
  }

  async function handleChangePassword(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPatient) return;

    if (newPassword.length < 8) {
      setPwErr("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("Las contraseñas no coinciden.");
      return;
    }

    setSavingPw(true);
    setPwErr(null);
    setPwMsg(null);
    const res = await authRepository.updateSelfPassword(newPassword);
    setSavingPw(false);

    if (!res.ok) {
      setPwErr(res.error ?? "No se pudo actualizar la contraseña.");
      return;
    }
    setNewPassword("");
    setConfirmPassword("");
    setPwMsg("Contraseña actualizada correctamente.");
    notify({ title: "Contraseña actualizada correctamente.", tone: "success" });
  }

  const remainingDays = isPatient ? getRemainingDays(profile.expires_at) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header Summary Card */}
      <div className="cat-card p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14 border-2 border-brand-sky-deep">
            <AvatarFallback className="text-lg">
              {getInitials(profile.full_name) || <CircleUserRound className="h-7 w-7" />}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-extrabold text-navy">
                {profile.full_name}
              </h2>
              <Badge variant={profile.role === "admin" ? "navy" : profile.role === "worker" ? "sky" : "ok"}>
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {ROLE_LABELS[profile.role]}
              </Badge>
            </div>
            <p className="font-mono text-xs text-brand">
              {profile.login_code}
              {!isPatient && profile.auth_email !== profile.login_code ? ` · ${profile.auth_email}` : ""}
            </p>
            <p className="text-xs text-muted">
              Alta: {formatSeniority(profile.first_enrolled_at, locale)}
            </p>
          </div>
        </div>
      </div>

      <ReadingSize locale={locale}/>
      {/* Form 1: Personal Data (Patient: name only | Staff: name, login email, contact email, phone) */}
      <form onSubmit={handleSaveProfile} className="cat-card p-6 space-y-4">
        <div className="flex items-center gap-2 font-display text-base font-extrabold text-navy">
          <UserPen className="h-5 w-5 text-brand" aria-hidden="true" />
          {isPatient ? pCopy.title : "Datos personales y correo de acceso"}
        </div>
        {isPatient && <p className="text-xs text-muted">{pCopy.subtitle}</p>}

        <div className={isPatient ? "space-y-1.5" : "grid gap-4 sm:grid-cols-2"}>
          <div className="space-y-1.5">
            <Label htmlFor="prof-fullname">{isPatient ? pCopy.nameLabel : "Nombre completo *"}</Label>
            <Input
              id="prof-fullname"
              required
              minLength={2}
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          {!isPatient && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="prof-phone">Teléfono</Label>
                <Input
                  id="prof-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+34 600 00 00 00"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prof-authemail" className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Correo de acceso (login) *
                </Label>
                <p id="prof-authemail-hint" className="text-xs text-muted">
                  Este correo identifica tu inicio de sesión. El cambio se aplica al instante sin confirmación extra.
                </p>
                <Input
                  id="prof-authemail"
                  type="email"
                  required
                  autoComplete="email"
                  aria-describedby="prof-authemail-hint"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prof-contactemail">Correo de contacto (opcional)</Label>
                <Input
                  id="prof-contactemail"
                  type="email"
                  placeholder="ejemplo@catcentre.cat"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        {profileMsg && (
          <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-3.5 py-2.5 text-xs font-semibold text-ok">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {profileMsg}
          </p>
        )}
        {profileErr && (
          <p className="rounded-xl bg-alert-soft px-3.5 py-2.5 text-xs font-semibold text-alert">
            {profileErr}
          </p>
        )}

        <Button type="submit" disabled={savingProfile} size="sm">
          {savingProfile ? (isPatient ? pCopy.saving : "Guardando...") : isPatient ? pCopy.saveName : "Guardar cambios"}
        </Button>
      </form>

      {/* Patient read-only access summary */}
      {isPatient ? (
        <div className="cat-card p-6 space-y-4">
          <div className="flex items-center gap-2 font-display text-base font-extrabold text-navy">
            <Lock className="h-5 w-5 text-brand" aria-hidden="true" />
            {pCopy.accessTitle}
          </div>
          <dl className="grid gap-3 sm:grid-cols-3 text-sm">
            <div className="rounded-2xl bg-canvas p-3.5 border border-border-subtle">
              <dt className="text-[11px] font-bold uppercase text-muted">{pCopy.codeLabel}</dt>
              <dd className="mt-1 font-mono font-bold text-navy">{profile.login_code}</dd>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5 border border-border-subtle">
              <dt className="text-[11px] font-bold uppercase text-muted">{pCopy.validLabel}</dt>
              <dd className="mt-1 font-bold text-navy tabular-nums">
                {profile.expires_at ? formatShortDate(profile.expires_at, locale) : "—"}
                {remainingDays !== null ? ` (${remainingDays}d)` : ""}
              </dd>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5 border border-border-subtle">
              <dt className="text-[11px] font-bold uppercase text-muted">{pCopy.rgpdLabel}</dt>
              <dd className="mt-1 font-bold text-ok">
                {profile.privacy_accepted_at
                  ? `✓ ${formatShortDate(profile.privacy_accepted_at, locale)}`
                  : "—"}
              </dd>
            </div>
          </dl>
          <p className="rounded-xl border border-brand-sky-deep bg-brand-sky/60 px-4 py-3 text-xs font-semibold text-navy">
            {pCopy.managedNotice}
          </p>
        </div>
      ) : (
        /* Form 2: Password change for Admin & Worker only */
        <form onSubmit={handleChangePassword} className="cat-card p-6 space-y-4">
          <div className="flex items-center gap-2 font-display text-base font-extrabold text-navy">
            <KeyRound className="h-5 w-5 text-brand" aria-hidden="true" />
            Seguridad y contraseña
          </div>
          <p id="pw-rules-hint" className="text-xs text-muted">
            Mínimo 8 caracteres. Recomendado combinar mayúsculas, minúsculas y números.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prof-new-pw">Nueva contraseña</Label>
              <Input
                id="prof-new-pw"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
                aria-describedby="pw-rules-hint"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-confirm-pw">Confirmar nueva contraseña</Label>
              <Input
                id="prof-confirm-pw"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          {pwMsg && (
            <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-3.5 py-2.5 text-xs font-semibold text-ok">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pwMsg}
            </p>
          )}
          {pwErr && (
            <p className="rounded-xl bg-alert-soft px-3.5 py-2.5 text-xs font-semibold text-alert">
              {pwErr}
            </p>
          )}

          <Button type="submit" disabled={savingPw} variant="navy" size="sm">
            {savingPw ? "Actualizando..." : "Actualizar contraseña"}
          </Button>
        </form>
      )}
    </div>
  );
}
