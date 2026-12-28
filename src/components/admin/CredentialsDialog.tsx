import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, X, KeyRound } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { formatShortDate } from "@/lib/auth-identifier";

export interface IssuedCredentials {
  fullName: string;
  loginCode: string;
  password: string;
  phone: string | null;
  role: "patient" | "worker" | "admin";
  expiresAt: string | null;
}

interface Props {
  credentials: IssuedCredentials | null;
  onClose: () => void;
}

export function CredentialsDialog({ credentials, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (credentials) {
      setCopied(false);
      ref.current?.showModal();
    } else if (ref.current?.open) {
      ref.current.close();
    }
  }, [credentials]);

  if (!credentials) return null;

  const summaryText = [
    `CAT Centre — Acceso ejercicios`,
    `Portal: ${typeof window !== "undefined" ? `${window.location.origin}/portal/` : "https://www.fisioterapiaosteopatia.cat/portal/"}`,
    `Usuario: ${credentials.loginCode}`,
    `Contraseña: ${credentials.password}`,
    credentials.role === "worker"
      ? `Tipo: Trabajador (sin caducidad)`
      : `Válido hasta: ${formatShortDate(credentials.expiresAt, "es")}`,
  ].join("\n");

  const waUrl = adminUsersRepository.buildWhatsAppCredentialsUrl(credentials);

  async function handleCopy() {
    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <dialog ref={ref} aria-labelledby="creds-dialog-title" onClose={onClose}>
      <div className="w-[min(94vw,480px)] rounded-3xl border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-sky text-brand">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id="creds-dialog-title" className="font-display text-lg font-bold text-navy">
                Credenciales generadas
              </h1>
              <p className="text-xs text-muted">{credentials.fullName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted hover:bg-stone cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 rounded-xl bg-warn-soft px-3.5 py-2.5 text-xs font-semibold text-warn">
          Copia o envía esta contraseña ahora: por seguridad se guarda cifrada y no volverá a mostrarse.
        </p>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-border-subtle bg-stone/60 p-4 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-muted">Usuario:</span>
            <code className="font-mono font-bold text-navy">{credentials.loginCode}</code>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted">Contraseña:</span>
            <code className="font-mono text-base font-extrabold text-brand select-all">
              {credentials.password}
            </code>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-muted">Caducidad:</span>
            <span className="font-semibold text-navy tabular-nums">
              {credentials.role === "worker"
                ? "Sin caducidad (fija)"
                : formatShortDate(credentials.expiresAt, "es")}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button type="button" onClick={handleCopy} className="cat-btn-secondary flex-1 text-sm">
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "¡Copiado!" : "Copiar datos"}
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cat-btn-primary bg-[#1d7a47] hover:bg-[#166037] flex-1 text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Enviar WhatsApp
          </a>
        </div>
      </div>
    </dialog>
  );
}
