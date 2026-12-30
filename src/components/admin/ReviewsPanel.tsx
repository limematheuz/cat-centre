import { useEffect, useState } from "react";
import { Check, RefreshCw, Star, Trash2, X } from "lucide-react";
import { reviewsRepository } from "@/repositories/reviews.repository";
import type { ReviewItem } from "@/lib/types";

export function ReviewsPanel() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setReviews(await reviewsRepository.listAllAdmin());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleGoogleSync() {
    setSyncing(true);
    setSyncNotice(null);
    const res = await reviewsRepository.triggerGoogleSync(true);
    setSyncing(false);
    if (!res.ok) {
      setSyncNotice(`Error sincronizando: ${res.error ?? "desconocido"}`);
      return;
    }
    if (res.configured === false) {
      setSyncNotice(
        "Falta configurar GOOGLE_PLACES_API_KEY en Supabase Edge Function Secrets para importar reseñas automáticamente desde Google Maps."
      );
      return;
    }
    setSyncNotice(`Sincronización completada: ${res.count ?? 0} reseñas de Google actualizadas.`);
    await load();
  }

  async function setStatus(id: string, status: "approved" | "rejected") {
    await reviewsRepository.updateStatus(id, status);
    await load();
  }

  async function remove(id: string) {
    await reviewsRepository.deleteReview(id);
    await load();
  }

  const statusLabel = (s: ReviewItem["status"]) =>
    s === "approved" ? "Aprobada" : s === "rejected" ? "Oculta" : "Pendiente";
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Google Reviews y moderación
          </h2>
          <p className="text-sm text-muted">
            Las reseñas nuevas aparecen en directo en la web. Puedes ocultar o eliminar cualquiera aquí.
          </p>
        </div>
        <button
          type="button"
          disabled={syncing}
          onClick={handleGoogleSync}
          className="cat-btn-primary text-xs shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} aria-hidden="true" />
          {syncing ? "Sincronizando..." : "Sincronizar Google Reviews"}
        </button>
      </div>

      {syncNotice && (
        <p className="rounded-2xl border border-brand-sky-deep bg-brand-sky px-4 py-3 text-xs font-semibold text-navy">
          {syncNotice}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted">Cargando reseñas...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <article key={r.id} className="cat-card p-5 space-y-3">
              <div className="flex items-center gap-3">
                {r.author_avatar_url?.startsWith("https://") ? <img src={r.author_avatar_url} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-12 shrink-0 rounded-full object-cover"/> :
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-sky font-display text-lg font-bold text-navy">{r.author_name.slice(0,1)}</span>}
                <div className="min-w-0 flex-1 break-words">
                  <p className="font-display font-bold text-navy">{r.author_name}</p>
                  <p className="text-xs text-muted">{r.therapy_tag} · {r.source}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    r.status === "approved"
                      ? "bg-ok-soft text-ok"
                      : r.status === "rejected"
                      ? "bg-alert-soft text-alert"
                      : "bg-warn-soft text-warn"
                  }`}
                >
                  {statusLabel(r.status)}
                </span>
              </div>
              <div className="flex items-center gap-0.5 text-amber">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm text-ink">“{r.quote}”</p>
              <div className="flex gap-2 pt-2 border-t border-border-subtle">
                {r.status !== "approved" && (
                  <button type="button" onClick={() => setStatus(r.id, "approved")} className="cat-btn-primary py-1.5 px-3 text-xs">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Mostrar
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button type="button" onClick={() => setStatus(r.id, "rejected")} className="cat-btn-tertiary py-1.5 px-3 text-xs">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Ocultar
                  </button>
                )}
                <button type="button" onClick={() => remove(r.id)} className="rounded-full p-1.5 text-muted hover:bg-alert-soft hover:text-alert cursor-pointer ml-auto" aria-label="Eliminar">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
