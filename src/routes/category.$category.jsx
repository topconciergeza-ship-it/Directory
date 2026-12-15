import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { sortAlphabetically } from "@/lib/directory";
import { listBusinesses } from "@/lib/server-fns";
import ListingRow from "@/components/ListingRow";

export const Route = createFileRoute("/category/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} in Durbanville | Business Directory` },
      { name: "description", content: `Recommended ${params.category.toLowerCase()} businesses in Durbanville.` },
    ],
  }),
  loader: () => listBusinesses(),
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const businesses = Route.useLoaderData();
  const matches = useMemo(
    () => sortAlphabetically(businesses.filter((b) => b.category === category)),
    [businesses, category]
  );

  return (
    <div className="pb-6">
      <header className="px-5 pt-8">
        <Link to="/categories" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Categories
        </Link>
        <h1 className="mt-4 font-display text-[30px] leading-tight tracking-tight">{category}</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {matches.length} {matches.length === 1 ? "business" : "businesses"} listed
        </p>
      </header>

      <div className="mt-6 space-y-2 px-5">
        {matches.map((b) => (
          <ListingRow key={b.slug} business={b} />
        ))}
        {matches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            No businesses in this category yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}