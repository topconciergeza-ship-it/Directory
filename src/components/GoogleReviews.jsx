import { Star, ExternalLink } from "lucide-react";

function StarRow({ value }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3 w-3 ${n <= Math.round(value) ? "fill-amber-500 text-amber-500" : "text-border"}`}
        />
      ))}
    </span>
  );
}

export default function GoogleReviews({ business }) {
  if (!business.google_rating) return null;

  const reviews = (business.google_reviews || []).filter((r) => r.text);
  const count = business.google_review_count || 0;
  const href = business.google_place_id
    ? `https://www.google.com/maps/place/?q=place_id:${business.google_place_id}`
    : null;

  return (
    <section className="mt-7">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Google reviews
        </h2>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="no-select flex items-center gap-1 text-[12px] text-primary"
          >
            See on Google <ExternalLink className="h-3 w-3" />
          </a>
        ) : null}
      </div>

      <div className="mt-2.5 flex items-center gap-3">
        <span className="font-display text-[26px] leading-none text-foreground">
          {Number(business.google_rating).toFixed(1)}
        </span>
        <div>
          <StarRow value={business.google_rating} />
          <p className="mt-1 text-[12px] text-muted-foreground">
            {count} {count === 1 ? "Google review" : "Google reviews"}
          </p>
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="mt-3 space-y-2">
          {reviews.map((review, index) => (
            <article key={index} className="rounded-2xl border border-border/70 bg-card p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13px] font-medium text-foreground">
                  {review.author || "Google review"}
                </p>
                <StarRow value={review.rating || 0} />
              </div>
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground/80">
                {review.text}
              </p>
              {review.reply ? (
                <p className="mt-2 rounded-xl bg-muted/60 p-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground/80">Reply from the owner: </span>
                  {review.reply}
                </p>
              ) : null}
              {review.when ? (
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">{review.when}</p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}