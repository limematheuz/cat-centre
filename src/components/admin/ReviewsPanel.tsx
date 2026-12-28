import { useEffect, useState } from "react";
import { Check, X, Trash2, Star } from "lucide-react";
import { reviewsRepository } from "@/repositories/reviews.repository";
import type { ReviewItem } from "@/lib/types";

export function ReviewsPanel() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  async function setStatus(id: string, status: "approved" | "rejected") {
    await reviewsRepository.updateStatus(id, status);
    await load();
  }

  async function remove(id: string) {
    await reviewsRepository.deleteReview(id);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-navy">Moderación de reseñas</h2>
        <p className="text-sm text-muted">Aprueba o rechaza las reseñas enviadas desde la web pública.</p>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Cargando reseñas...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <article key={r.id} className="cat-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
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
                  {r.status}
                </span>
              </div>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm text-ink">“{r.quote}”</p>
              <div className="flex gap-2 pt-2 border-t border-stone">
                {r.status !== "approved" && (
                  <button type="button" onClick={() => setStatus(r.id, "approved")} className="cat-btn-primary py-1.5 px-3 text-xs">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Aprobar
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
