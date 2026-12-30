import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Star,
  X,
} from "lucide-react";
import { VERIFIED_REVIEWS, type SeedReview } from "@/data/reviews";
import { BUSINESS } from "@/data/business";
import { reviewsRepository } from "@/repositories/reviews.repository";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary, Locale } from "@/i18n";

interface Props {
  dict: Dictionary;
  locale?: Locale;
}

const EXTRA_LABELS: Record<
  Locale,
  {
    googleWrite: string;
    prev: string;
    next: string;
    verifiedGoogle: string;
    verifiedWeb: string;
    publishedLive: string;
  }
> = {
  ca: {
    googleWrite: "Publicar a Google",
    prev: "Desplaçar enrere",
    next: "Desplaçar endavant",
    verifiedGoogle: "Ressenya verificada Google",
    verifiedWeb: "Ressenya pacient web",
    publishedLive: "Gràcies! La teva ressenya ja apareix a la web.",
  },
  es: {
    googleWrite: "Publicar en Google",
    prev: "Desplazar atrás",
    next: "Desplazar adelante",
    verifiedGoogle: "Reseña verificada Google",
    verifiedWeb: "Reseña paciente web",
    publishedLive: "¡Gracias! Tu reseña ya aparece en la web.",
  },
  en: {
    googleWrite: "Review on Google",
    prev: "Scroll back",
    next: "Scroll forward",
    verifiedGoogle: "Verified Google review",
    verifiedWeb: "Patient web review",
    publishedLive: "Thank you! Your review is now live on the website.",
  },
  fr: {
    googleWrite: "Publier sur Google",
    prev: "Précédent",
    next: "Suivant",
    verifiedGoogle: "Avis vérifié Google",
    verifiedWeb: "Avis patient web",
    publishedLive: "Merci ! Votre avis apparaît déjà sur le site.",
  },
};

function GoogleBadge() {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden="true" className="h-4 w-4 shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

const AVATAR_TONES = [
  "bg-brand-sky text-brand-hover",
  "bg-[#e8eff7] text-navy",
  "bg-[#fff2e4] text-[#b85600]",
  "bg-[#e3f4ec] text-ok",
];

function ReviewCard({
  review,
  index,
  googleLabel,
  webLabel,
}: {
  review: SeedReview & { author_avatar_url?: string | null; google_maps_uri?: string | null };
  index: number;
  googleLabel: string;
  webLabel: string;
}) {
  const tone = AVATAR_TONES[index % AVATAR_TONES.length];
  return (
    <article className="flex w-[285px] sm:w-[360px] shrink-0 flex-col justify-between rounded-[28px] border border-border-subtle bg-surface p-5 sm:p-6 shadow-[0_8px_28px_rgba(13,59,102,0.05)] transition-shadow hover:shadow-[0_14px_34px_rgba(13,59,102,0.1)]">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5" role="img" aria-label={`${review.rating} / 5`}>
            {Array.from({ length: review.rating }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amber text-amber" aria-hidden="true" />
            ))}
          </div>
          {review.source === "google" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 font-accent text-[10px] font-bold text-navy" title={googleLabel}>
              <GoogleBadge />
              Google
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-sky px-2.5 py-1 font-accent text-[10px] font-bold text-brand-hover" title={webLabel}>
              CAT Web
            </span>
          )}
        </div>

        <blockquote className="mt-4 text-sm sm:text-[15px] leading-relaxed text-ink">
          “{review.quote}”
        </blockquote>
      </div>

      <div className="mt-5 flex items-center gap-3 pt-4 border-t border-border-subtle/80">
        {review.author_avatar_url ? (
          <img
            src={review.author_avatar_url}
            alt={review.author_name}
            width={40}
            height={40}
            loading="lazy"
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold ${tone}`}>
            {review.author_name.slice(0, 2).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-extrabold text-navy">
            {review.author_name}
          </p>
          <p className="truncate font-accent text-[11px] font-bold text-brand">
            {review.therapy_tag}
          </p>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsAndFaqSection({ dict, locale = "ca" }: Props) {
  const el = EXTRA_LABELS[locale] ?? EXTRA_LABELS.ca;
  const [reviews, setReviews] = useState<(SeedReview & { author_avatar_url?: string | null; google_maps_uri?: string | null })[]>(VERIFIED_REVIEWS);

  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [authorName, setAuthorName] = useState("");
  const [therapyTag, setTherapyTag] = useState("Fisioteràpia");
  const [rating, setRating] = useState("5");
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refreshReviews(force = false) {
    const res = await reviewsRepository.loadDailyReviews(force);
    if (res.reviews.length > 0) setReviews(res.reviews);
  }

  useEffect(() => {
    // Load at most once every 24h (client localStorage cache + server 24h cooldown)
    refreshReviews(false);
  }, []);

  function nudgeMarquee(dir: "left" | "right") {
    const delta = dir === "left" ? -360 : 360;
    row1Ref.current?.scrollBy({ left: delta, behavior: "smooth" });
    row2Ref.current?.scrollBy({ left: -delta, behavior: "smooth" });
  }

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!authorName.trim() || !quote.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await reviewsRepository.submitWebReview({
      author_name: authorName,
      therapy_tag: therapyTag,
      rating: Number(rating),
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
    await refreshReviews(true);
  }

  // Build two distinct seamless loops (at least 6 items each so wide monitors stay full)
  const ensureList = (list: typeof reviews) => {
    let out = [...list];
    while (out.length < 6) out = [...out, ...list];
    return out;
  };
  const baseAll = ensureList(reviews);
  const evens = reviews.filter((_, i) => i % 2 === 0);
  const odds = reviews.filter((_, i) => i % 2 === 1);
  const firstHalf = ensureList(evens.length >= 2 ? evens : baseAll);
  const secondHalf = ensureList(odds.length >= 2 ? odds : [...baseAll].reverse());

  const row1Loop = [...firstHalf, ...firstHalf];
  const row2Loop = [...secondHalf, ...secondHalf];

  return (
    <section id="ressenyes" className="bg-canvas py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        {/* Clean Header (eyebrow badge & rating pill removed per feedback) */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              {dict.reviews.title}
            </h2>
            <p className="mt-2.5 text-base text-muted">{dict.reviews.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={BUSINESS.googleWriteReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cat-btn-tertiary text-xs"
            >
              <GoogleBadge />
              {el.googleWrite}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                dialogRef.current?.showModal();
              }}
              className="cat-btn-primary text-xs"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {dict.reviews.addBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Double Counter-Directional Animated Marquee (pauses on hover, no Pause button) */}
      <div className="cat-marquee-container relative mt-10 sm:mt-12">
        <button
          type="button"
          onClick={() => nudgeMarquee("left")}
          aria-label={el.prev}
          className="absolute left-2 sm:left-6 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-border-subtle bg-surface/95 text-navy shadow-[0_12px_30px_rgba(13,59,102,0.18)] backdrop-blur-md hover:bg-brand hover:text-surface hover:border-brand transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => nudgeMarquee("right")}
          aria-label={el.next}
          className="absolute right-2 sm:right-6 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-border-subtle bg-surface/95 text-navy shadow-[0_12px_30px_rgba(13,59,102,0.18)] backdrop-blur-md hover:bg-brand hover:text-surface hover:border-brand transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>

        <div className="cat-marquee-mask space-y-5">
          {/* Row 1: Smooth Drift LEFT */}
          <div ref={row1Ref} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="cat-marquee-track cat-marquee-left py-1">
              {row1Loop.map((rev, i) => (
                <ReviewCard
                  key={`r1-${rev.id}-${i}`}
                  review={rev}
                  index={i}
                  googleLabel={el.verifiedGoogle}
                  webLabel={el.verifiedWeb}
                />
              ))}
            </div>
          </div>

          {/* Row 2: Smooth Drift RIGHT */}
          <div ref={row2Ref} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="cat-marquee-track cat-marquee-right py-1">
              {row2Loop.map((rev, i) => (
                <ReviewCard
                  key={`r2-${rev.id}-${i}`}
                  review={rev}
                  index={i + 2}
                  googleLabel={el.verifiedGoogle}
                  webLabel={el.verifiedWeb}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Clean Exclusive FAQ Accordion (0-JS <details>) */}
      <div id="faq" className="mx-auto mt-20 sm:mt-24 max-w-4xl px-4 sm:px-8 lg:px-10">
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
              className="cat-faq-item overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-xs"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 font-display text-sm sm:text-base font-bold text-navy hover:bg-brand-sky/40 transition-colors">
                <h3>{item.q}</h3>
                <ChevronDown className="cat-faq-chevron h-5 w-5 shrink-0 text-brand transition-transform duration-200" aria-hidden="true" />
              </summary>
              <div className="px-5 sm:px-6 pb-5 text-sm leading-relaxed text-muted">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Add Review Native Modal with shadcn/ui Controls */}
      <dialog ref={dialogRef} aria-labelledby="review-modal-title">
        <div className="w-[min(92vw,480px)] rounded-[32px] border border-border-subtle bg-surface p-6 sm:p-7 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <h2 id="review-modal-title" className="font-display text-xl font-extrabold text-navy">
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
            <div className="mt-6 space-y-4 rounded-3xl bg-ok-soft p-5 text-sm font-semibold text-ok">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{el.publishedLive}</p>
              </div>
              <a
                href={BUSINESS.googleWriteReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cat-btn-tertiary w-full text-xs"
              >
                <GoogleBadge />
                {el.googleWrite}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="rev-name">{dict.reviews.nameLabel}</Label>
                <Input
                  id="rev-name"
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rev-therapy">{dict.reviews.therapyLabel}</Label>
                  <Select value={therapyTag} onValueChange={setTherapyTag}>
                    <SelectTrigger id="rev-therapy">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Fisioteràpia", "Osteopatia", "RPG", "PNIE", "Acupuntura", "Hipopressius", "Podologia", "Entrenador Personal", "Homeopatia"].map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rev-rating">{dict.reviews.ratingLabel}</Label>
                  <Select value={rating} onValueChange={setRating}>
                    <SelectTrigger id="rev-rating">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["5", "4", "3", "2", "1"].map((n) => (
                        <SelectItem key={n} value={n}>{n} ★</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rev-quote">{dict.reviews.commentLabel}</Label>
                <Textarea
                  id="rev-quote"
                  rows={4}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                />
              </div>
              {errorMsg && (
                <p className="rounded-2xl bg-alert-soft px-3.5 py-2 text-xs font-semibold text-alert">
                  {errorMsg}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => dialogRef.current?.close()} className="cat-btn-tertiary text-sm">
                  {dict.reviews.cancelBtn}
                </button>
                <button type="submit" disabled={submitting} className="cat-btn-primary text-sm">
                  {submitting ? "..." : dict.reviews.submitBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </section>
  );
}
