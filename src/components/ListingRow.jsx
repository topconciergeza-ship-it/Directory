import { Link } from "@tanstack/react-router";
import { ChevronRight, Star } from "lucide-react";
import Thumb from "@/components/Thumb";

export default function ListingRow({ business }) {
  return (
    <Link
      to="/listing/$slug"
      params={{ slug: business.slug }}
      className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card p-3 transition active:scale-[0.99]"
    >
      <Thumb business={business} className="h-14 w-14 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium leading-snug text-foreground">{business.name}</p>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
          {business.category}
          {business.area ? ` · ${business.area}` : ""}
        </p>
        {business.google_rating ? (
          <p className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {business.google_rating.toFixed(1)} · {business.google_review_count} Google reviews
          </p>
        ) : business.rating ? (
          <p className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {business.rating} · {business.recommendations} recommendations
          </p>
        ) : null}
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />
    </Link>
  );
}