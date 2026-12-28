import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Plus, Star, X } from "lucide-react";
import { VERIFIED_REVIEWS, type SeedReview } from "@/data/reviews";
import { reviewsRepository } from "@/repositories/reviews.repository";
import type { Dictionary } from "@/i18n";

interface Props {
  dict: Dictionary;
}

export function TestimonialsAndFaqSection({ dict }: Props) {
  const [reviews, setReviews] = useState<SeedReview[]>(VERIFIED_REVIEWS);
  const [idx, setIdx] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [authorName, setAuthorName] = useState("");
  const [therapyTag, setTherapyTag] = useState("Fisioteràpia");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    reviewsRepository.listApproved().then((rows) => {
      if (rows.length > 0) setReviews(rows);
    });
  }, []);

  const current = reviews[idx % reviews.length];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || !quote.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await reviewsRepository.submitWebReview({
      author_name: authorName,
      therapy_tag: therapyTag,
      rating,
      quote,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Error enviant la ressenya.");
      return;
    }
    setSubmitted(true);
    setAuthorName("");
    setQuote("");
  }

  return (
    <section id="ressenyes" className="bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10 space-y-20">
        {/* Healex Split Testimonial Card */}
        <div>
          <div className="mx-auto max-w-xl text-center">
            <span className="cat-eyebrow-pill">
              <img src="/brand/cat-isotipo-color.svg" alt="" width={16} height={16} aria-hidden="true" className="h-4 w-4" />
              {dict.reviews.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              {dict.reviews.title}
            </h2>
          </div>

          <div className="mt-10 overflow-hidden rounded-[32px] border border-border-subtle bg-surface shadow-[0_20px_56px_rgba(13,59,102,0.07)] grid lg:grid-cols-[0.38fr_0.62fr]">
            {/* Left Rating Panel */}
            <div className="relative flex flex-col justify-between overflow-hidden bg-navy p-8 text-white">
              <img
                src="/images/clinica-tecnologia.webp"
                alt="CAT Centre Torroella de Montgrí"
                width={960}
                height={640}
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
              />
              <div className="relative z-10">
                <p className="font-accent text-xs font-bold uppercase tracking-wider text-[#8CE9DF]">
                  Torroella de Montgrí
                </p>
                <p className="mt-2 font-display text-5xl font-extrabold tabular-nums">5.0</p>
                <div className="mt-2 flex items-center gap-0.5" role="img" aria-label="5 de 5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-amber text-amber" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-2 text-xs text-white/75">{dict.reviews.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  dialogRef.current?.showModal();
                }}
                className="relative z-10 mt-8 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/14 border border-white/30 px-4 py-2 font-display text-xs font-bold text-white hover:bg-white/24 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {dict.reviews.addBtn}
              </button>
            </div>

            {/* Right Active Quote */}
            <div className="flex flex-col justify-between p-8 sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-1" role="img" aria-label={`${current.rating} / 5`}>
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber text-amber" aria-hidden="true" />
                  ))}
                </div>
                <span className="font-display text-6xl leading-none text-brand-bright/30 select-none" aria-hidden="true">
                  ”
                </span>
              </div>

              <blockquote className="my-6 font-display text-xl sm:text-2xl font-bold leading-snug text-navy">
                “{current.quote}”
              </blockquote>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-border-subtle">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-sky font-display text-sm font-extrabold text-brand">
                    {current.author_name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-navy">{current.author_name}</p>
                    <p className="font-accent text-xs font-bold text-brand">{current.therapy_tag}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Anterior"
                    onClick={() => setIdx((i) => (i === 0 ? reviews.length - 1 : i - 1))}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-hover cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Següent"
                    onClick={() => setIdx((i) => (i + 1) % reviews.length)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-alt text-navy hover:bg-brand-sky cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Exclusive FAQ Accordion (0-JS <details>) */}
        <div id="faq" className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="cat-eyebrow-pill">{dict.faq.eyebrow}</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              {dict.faq.title}
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {dict.faq.items.map((item, i) => (
              <details
                key={item.q}
                name="cat-faq"
                open={i === 0}
                className="cat-faq-item overflow-hidden rounded-2xl border border-border-subtle bg-surface"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 font-display text-base font-bold text-navy hover:bg-brand-sky/40">
                  <h3>{item.q}</h3>
                  <ChevronDown className="cat-faq-chevron h-5 w-5 shrink-0 text-brand transition-transform duration-200" aria-hidden="true" />
                </summary>
                <div className="px-6 pb-5 text-sm leading-relaxed text-muted">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* Add Review Native Modal */}
      <dialog ref={dialogRef} aria-labelledby="review-modal-title">
        <div className="w-[min(92vw,480px)] rounded-3xl border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <h2 id="review-modal-title" className="font-display text-xl font-bold text-navy">
              {dict.reviews.modalTitle}
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={dict.reviews.cancelBtn}
              className="rounded-full p-1.5 text-muted hover:bg-surface-alt cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {submitted ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-ok-soft p-5 text-sm font-semibold text-ok">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{dict.reviews.successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="rev-name" className="cat-label">{dict.reviews.nameLabel}</label>
                <input id="rev-name" type="text" required value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="cat-input" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-therapy" className="cat-label">{dict.reviews.therapyLabel}</label>
                  <select id="rev-therapy" value={therapyTag} onChange={(e) => setTherapyTag(e.target.value)} className="cat-input">
                    <option>Fisioteràpia</option>
                    <option>Osteopatia</option>
                    <option>RPG</option>
                    <option>PNIE</option>
                    <option>Acupuntura</option>
                    <option>Hipopressius</option>
                    <option>Podologia</option>
                    <option>Entrenador Personal</option>
                    <option>Homeopatia</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rev-rating" className="cat-label">{dict.reviews.ratingLabel}</label>
                  <select id="rev-rating" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="cat-input">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} ★</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="rev-quote" className="cat-label">{dict.reviews.commentLabel}</label>
                <textarea id="rev-quote" rows={4} required value={quote} onChange={(e) => setQuote(e.target.value)} className="cat-input" />
              </div>
              {errorMsg && (
                <p className="rounded-xl bg-alert-soft px-3 py-2 text-xs font-semibold text-alert">{errorMsg}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => dialogRef.current?.close()} className="cat-btn-tertiary text-sm">{dict.reviews.cancelBtn}</button>
                <button type="submit" disabled={submitting} className="cat-btn-primary text-sm">{dict.reviews.submitBtn}</button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </section>
  );
}
