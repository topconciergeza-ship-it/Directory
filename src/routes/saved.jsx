import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useSaved } from "@/hooks/useSaved";
import { listBusinesses } from "@/lib/server-fns";
import ListingRow from "@/components/ListingRow";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [{ title: "Saved Businesses | Durbanville Directory" }],
  }),
  loader: () => listBusinesses(),
  component: SavedPage,
});

function SavedPage() {
  const businesses = Route.useLoaderData();
  const { slugs } = useSaved();
  const saved = businesses.filter((b) => slugs.includes(b.slug));

  return (
    <div className="pb-6">
      <header className="px-5 pt-8">
        <h1 className="font-display text-[30px] leading-tight tracking-tight">Saved</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {saved.length} {saved.length === 1 ? "business" : "businesses"} kept on this device
        </p>
      </header>

      <div className="mt-6 space-y-2 px-5">
        {saved.map((b) => (
          <ListingRow key={b.slug} business={b} />
        ))}
        {saved.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
            <Heart className="mx-auto h-6 w-6 text-muted-foreground/60" />
            <p className="mt-3 text-sm text-foreground">Nothing saved yet</p>
            <p className="mx-auto mt-1 max-w-[240px] text-xs leading-relaxed text-muted-foreground">
              Tap the heart on a business to keep it here for quick access.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
            >
              Browse the directory
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}