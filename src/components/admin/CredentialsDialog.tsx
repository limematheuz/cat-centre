import { useState } from "react";
import { Check, Copy, MessageCircle, KeyRound } from "lucide-react";
import { adminUsersRepository } from "@/repositories/admin-users.repository";
import { formatShortDate } from "@/lib/auth-identifier";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
  const [copied, setCopied] = useState(false);

  if (!credentials) return null;

  const summaryText = [
    `CAT Centre — Acceso ejercicios`,
    `Portal: ${typeof window !== "undefined" ? `${window.location.origin}/portal/` : "https://www.fisioterapiaosteopatia.cat/portal/"}`,
    `Usuario: ${credentials.loginCode}`,
    `Contraseña: ${credentials.password}`,
    credentials.role === "worker" || credentials.role === "admin"
      ? `Tipo: Equipo CAT (sin caducidad)`
      : `Válido hasta: ${formatShortDate(credentials.expiresAt, "es")}`,
  ].join("\n");

  const waUrl = adminUsersRepository.buildWhatsAppCredentialsUrl(credentials);

  async function handleCopy() {
    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Dialog open={Boolean(credentials)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(94vw,480px)]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-sky text-brand">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <DialogTitle>Credenciales generadas</DialogTitle>
              <DialogDescription>{credentials.fullName}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <p className="rounded-xl bg-warn-soft px-3.5 py-2.5 text-xs font-semibold text-warn">
          Copia o envía esta contraseña ahora: por seguridad se guarda cifrada y no volverá a mostrarse.
        </p>

        <div className="space-y-2.5 rounded-2xl border border-border-subtle bg-canvas p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Usuario:</span>
            <code className="font-mono font-bold text-navy break-all text-right">
              {credentials.loginCode}
            </code>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Contraseña:</span>
            <code className="font-mono text-base font-extrabold text-brand select-all">
              {credentials.password}
            </code>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Caducidad:</span>
            <span className="font-semibold text-navy tabular-nums">
              {credentials.role === "worker" || credentials.role === "admin"
                ? "Sin caducidad (fija)"
                : formatShortDate(credentials.expiresAt, "es")}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row pt-1">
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
      </DialogContent>
    </Dialog>
  );
}
