import { Link } from "@tanstack/react-router";
import Thumb from "@/components/Thumb";

export default function FeaturedCard({ business }) {
  return (
    <Link
      to="/listing/$slug"
      params={{ slug: business.slug }}
      className="w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-border/70 bg-card transition active:scale-[0.99]"
    >
      <div className="relative aspect-[4/3] w-full">
        <Thumb business={business} className="h-full w-full" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-background/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground backdrop-blur">
          Featured
        </span>
      </div>
      <div className="p-3.5">
        <p className="truncate text-[14px] font-medium leading-snug text-foreground">{business.name}</p>
        <p className="mt-1 truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {business.category}
        </p>
      </div>
    </Link>
  );
}