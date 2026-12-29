import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { authRepository } from "@/repositories/auth.repository";
import type { UserProfile } from "@/lib/types";
import type { Locale } from "@/data/therapies";
import type { PortalCopy } from "./portal-copy";

interface Props {
  copy: PortalCopy;
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
  onSuccess: (profile: UserProfile) => void;
}

const LAST_USER_STORAGE_KEY = "cat_last_login_user";

const DEV_TEST_USERS: Array<{ email: string; role: "Admin" | "Trab." | "Pac." }> = [
  { email: "elena@gmail.com", role: "Admin" },
  { email: "periku@gmail.com", role: "Admin" },
  { email: "trab@gmail.com", role: "Trab." },
  { email: "trab2@gmail.com", role: "Trab." },
  { email: "trab3@gmail.com", role: "Trab." },
  { email: "pac1@gmail.com", role: "Pac." },
  { email: "pac2@gmail.com", role: "Pac." },
  { email: "pac3@gmail.com", role: "Pac." },
];

export function PortalLoginView({ copy, locale, onLocaleChange, onSuccess }: Props) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const devTestPassword = import.meta.env.DEV
    ? (import.meta.env.PUBLIC_DEV_TEST_PASSWORD ?? "")
    : "";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LAST_USER_STORAGE_KEY);
      if (saved) setIdentifier(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  async function performLogin(userEmail: string, userPassword: string) {
    setLoading(true);
    setErrorMsg(null);
    setShowPw(false);
    const { profile, error } = await authRepository.signIn(userEmail, userPassword);
    setLoading(false);
    if (error || !profile) {
      setErrorMsg(error ?? "No s'ha pogut iniciar sessió.");
      return;
    }

    try {
      window.localStorage.setItem(LAST_USER_STORAGE_KEY, userEmail.trim().toLowerCase());
    } catch {
      // Ignore storage errors
    }

    // Hint browser Password Manager to offer saving credentials in SPA login flow
    try {
      const win = window as unknown as {
        PasswordCredential?: new (data: { id: string; password: string }) => Credential;
      };
      if (win.PasswordCredential && navigator.credentials?.store) {
        const cred = new win.PasswordCredential({
          id: userEmail.trim().toLowerCase(),
          password: userPassword,
        });
        await navigator.credentials.store(cred);
      }
    } catch {
      // Browser may decline credential storage in sandboxed contexts
    }

    onSuccess(profile);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await performLogin(identifier, password);
  }

  async function handleDevQuickLogin(email: string) {
    setIdentifier(email);
    if (devTestPassword) {
      setPassword(devTestPassword);
      await performLogin(email, devTestPassword);
    }
  }

  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.05fr_0.95fr] bg-canvas">
      {/* Left visual panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-navy p-12 text-white">
        <img
          src="/images/hero-equip-1600.webp"
          alt="CAT Centre"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28"
          width={1536}
          height={635}
        />
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white p-1.5">
            <img src="/brand/cat-isotipo-color.svg" alt="CAT Centre" width={40} height={40} className="h-full w-full object-contain" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-tight">CAT Centre</p>
            <p className="text-xs text-[#89d6f8]">Àrea Privada · Pacients i Equip</p>
          </div>
        </div>
        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold">
            <ShieldCheck className="h-4 w-4 text-[#89d6f8]" aria-hidden="true" />
            Accés unificat per a pacients, fisioterapeutes i direcció
          </span>
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            {copy.loginTitle}
          </h2>
          <p className="text-sm leading-relaxed text-white/80">{copy.helpBody}</p>
        </div>
        <p className="relative z-10 text-xs text-white/60">
          Torroella de Montgrí · 972 75 70 63 · 638 47 32 39
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between gap-3">
          <a href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {copy.backWeb}
          </a>
          <div className="flex items-center gap-1 rounded-full border border-border-subtle bg-surface p-1">
            {(["ca", "es", "en", "fr"] as Locale[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLocaleChange(l)}
                className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase cursor-pointer ${
                  locale === l ? "bg-navy text-white" : "text-muted hover:text-navy"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-border-subtle p-1">
              <img src="/brand/cat-isotipo-color.svg" alt="CAT Centre" width={36} height={36} className="h-full w-full object-contain" />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-navy leading-tight">CAT Centre</p>
              <p className="text-xs text-brand font-semibold">Pacients i Equip CAT</p>
            </div>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy">
            {copy.loginTitle}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {copy.loginSubtitle}
          </p>

          <form method="post" action="/portal/" autoComplete="on" onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="email" className="cat-label">
                {copy.userLabel}
              </label>
              <input
                id="email"
                name="email"
                type="text"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                required
                placeholder="elena@gmail.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="cat-input"
              />
            </div>

            <div>
              <label htmlFor="current-password" className="cat-label">
                {copy.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="current-password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="cat-input pr-24"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? copy.hidePassword : copy.showPassword}
                  aria-pressed={showPw}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-brand hover:bg-brand-sky cursor-pointer"
                >
                  {showPw ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                  {showPw ? copy.hidePassword : copy.showPassword}
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-alert-border bg-alert-soft px-4 py-3 text-xs font-semibold text-alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="cat-btn-primary w-full py-3.5 text-sm"
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              {loading ? copy.signingIn : copy.signInBtn}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-6 rounded-2xl border border-border-subtle bg-surface p-4 space-y-2.5">
              <p className="font-accent text-[11px] font-bold uppercase tracking-wider text-muted">
                Acceso rápido pruebas (solo localhost)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEV_TEST_USERS.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDevQuickLogin(u.email)}
                    className={`rounded-full border px-2.5 py-1 font-accent text-[11px] font-bold transition-colors cursor-pointer ${
                      u.role === "Admin"
                        ? "border-navy/25 bg-navy/8 text-navy hover:bg-navy hover:text-surface"
                        : u.role === "Trab."
                        ? "border-brand/30 bg-brand-sky text-navy hover:bg-brand hover:text-surface"
                        : "border-border-subtle bg-canvas text-muted hover:bg-surface-alt hover:text-navy"
                    }`}
                  >
                    {u.role}: {u.email}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-brand-sky-deep bg-brand-sky/70 p-4 text-xs leading-relaxed text-navy">
            <p className="font-bold mb-1">{copy.helpTitle}</p>
            <p>{copy.helpBody}</p>
          </div>
        </div>

        <p className="text-center text-xs text-muted">
          CAT Centre © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
