import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { sortAlphabetically } from "@/lib/directory";
import { businessesQuery } from "@/lib/businessesQuery";
import ListingRow from "@/components/ListingRow";

export const Route = createFileRoute("/category/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} in Durbanville | Business Directory` },
      { name: "description", content: `Recommended ${params.category.toLowerCase()} businesses in Durbanville.` },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQuery),
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const router = useRouter();

  const matches = useMemo(
    () => sortAlphabetically(businesses.filter((b) => b.category === category)),
    [businesses, category]
  );

  // History back, falling back to the categories tab when there is nothing to pop.
  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/categories" });
  };

  return (
    <div className="pb-6">
      <header className="px-5 pt-8">
        <button
          onClick={goBack}
          className="no-select -ml-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-[12px] text-muted-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Categories
        </button>
        <h1 className="mt-2 font-display text-[30px] leading-tight tracking-tight">{category}</h1>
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