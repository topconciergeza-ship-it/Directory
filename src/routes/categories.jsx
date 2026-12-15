import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { buildCategories } from "@/lib/directory";
import { businessesQuery } from "@/lib/businessesQuery";
import PullToRefresh from "@/components/PullToRefresh";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "All Categories | Durbanville Business Directory" },
      { name: "description", content: "Every business category in the Durbanville directory." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQuery),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const categories = useMemo(() => buildCategories(businesses), [businesses]);

  return (
    <PullToRefresh>
      <div className="pb-6">
        <header className="px-5 pt-8">
          <h1 className="font-display text-[30px] leading-tight tracking-tight">Categories</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {categories.length} categories · {businesses.length} businesses
          </p>
        </header>

        <div className="mt-6 grid grid-cols-2 gap-2.5 px-5">
          {categories.map((c) => (
            <Link
              key={c.name}
              to="/category/$category"
              params={{ category: c.name }}
              className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-3.5 transition active:scale-[0.98]"
            >
              <p className="text-[13.5px] font-medium leading-snug text-foreground">{c.name}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[12px] text-muted-foreground">
                  {c.count} {c.count === 1 ? "business" : "businesses"}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PullToRefresh>
  );
}