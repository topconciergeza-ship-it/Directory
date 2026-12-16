import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, X, ArrowRight } from "lucide-react";
import { buildCategories, sortAlphabetically, sortDirectory } from "@/lib/directory";
import { businessesQuery } from "@/lib/businessesQuery";
import FeaturedCard from "@/components/FeaturedCard";
import ListingRow from "@/components/ListingRow";
import PullToRefresh from "@/components/PullToRefresh";
import RateAppPrompt from "@/components/RateAppPrompt";

const SORT_OPTIONS = [
  { id: "asc", label: "A–Z" },
  { id: "desc", label: "Z–A" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Business Directory | Top Concierge" },
      {
        name: "description",
        content:
          "Browse recommended local businesses in Durbanville and the northern suburbs. Call, email or find them on the map.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQuery),
  component: HomePage,
});

function HomePage() {
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("asc");

  const categories = useMemo(() => buildCategories(businesses), [businesses]);
  const featured = useMemo(() => businesses.filter((b) => b.featured), [businesses]);
  const alphabetical = useMemo(() => sortAlphabetically(businesses), [businesses]);
  const all = useMemo(() => sortDirectory(businesses, sort), [businesses, sort]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return alphabetical.filter((b) =>
      [b.name, b.category, b.description, b.area].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }, [query, alphabetical]);

  const searching = query.trim().length > 0;

  return (
    <PullToRefresh>
      <div>
        <header className="px-5 pt-8">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Top Concierge
            </p>
            <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[13px] tracking-wide text-muted-foreground">
              {businesses.length} listed
            </span>
          </div>
          <h1 className="mt-4 font-display text-[36px] font-normal leading-[1.02] tracking-tight text-foreground">
            The Business
            <br />
            Directory
          </h1>
          <p className="mt-3 max-w-[330px] text-[14px] leading-relaxed text-muted-foreground">
            Recommended local businesses, vetted and approved. For residents, visitors and business owners.
          </p>
        </header>

        <div className="sticky sticky-safe z-20 mt-5 bg-background/90 px-5 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-1.5">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a business or service"
              aria-label="Search the directory"
              type="search"
              className="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70"
            />
            {searching ? (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="no-select -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {searching ? (
          <section className="px-5 pb-4">
            <p className="mb-3 text-[13px] uppercase tracking-[0.14em] text-muted-foreground">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
            <div className="space-y-2">
              {results.map((b) => (
                <ListingRow key={b.slug} business={b} />
              ))}
            </div>
            {results.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                No businesses match “{query}”. Try a trade, like plumbing or gardens.
              </p>
            ) : null}
          </section>
        ) : (
          <>
            <section className="mt-2">
              <div className="mb-3 flex items-center justify-between px-5">
                <h2 className="text-[13px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Browse by category
                </h2>
                <Link to="/categories" className="flex items-center gap-1 text-[13px] text-primary">
                  All {categories.length} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1">
                {categories.slice(0, 12).map((c) => (
                  <Link
                    key={c.name}
                    to="/category/$category"
                    params={{ category: c.name }}
                    className="no-select flex min-h-[44px] shrink-0 items-center rounded-full border border-border bg-card px-3.5 text-[14px] text-foreground transition active:scale-95"
                  >
                    {c.name}
                    <span className="ml-1.5 text-[13px] text-muted-foreground">{c.count}</span>
                  </Link>
                ))}
              </div>
            </section>

            {featured.length > 0 ? (
              <section className="mt-8">
                <div className="mb-3 flex items-center justify-between px-5">
                  <h2 className="text-[13px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    Featured
                  </h2>
                </div>
                <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1">
                  {featured.map((b) => (
                    <FeaturedCard key={b.slug} business={b} />
                  ))}
                </div>
              </section>
            ) : null}

            <section className="mt-8 px-5">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-[13px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  All businesses
                </h2>
                <div className="no-select flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setSort(option.id)}
                      aria-pressed={sort === option.id}
                      className={
                        sort === option.id
                          ? "flex min-h-[44px] items-center rounded-full bg-primary px-3 text-[13px] text-primary-foreground"
                          : "flex min-h-[44px] items-center rounded-full px-3 text-[13px] text-muted-foreground"
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {all.map((b) => (
                  <ListingRow key={b.slug} business={b} />
                ))}
              </div>
            </section>
          </>
        )}

        <footer className="mt-10 px-5">
          <a
            href="https://topconcierge.co.za/business-directory/list-your-business"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4"
          >
            <div>
              <p className="text-[14px] font-medium text-foreground">Own a local business?</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                Get it listed in the Durbanville directory.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
          </a>
          <RateAppPrompt />
          <p className="mt-6 text-center text-[13px] uppercase tracking-[0.18em] text-muted-foreground/70">
            Curated by Top Concierge
          </p>
        </footer>
      </div>
    </PullToRefresh>
  );
}