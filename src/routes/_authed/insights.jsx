import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Eye, MousePointerClick } from "lucide-react";
import { getListingInsights } from "@/lib/server-fns";
import InsightRanking from "@/components/insights/InsightRanking";

const PERIODS = [
  { days: 7, label: "7 days" },
  { days: 28, label: "28 days" },
  { days: 90, label: "90 days" },
];

export const Route = createFileRoute("/_authed/insights")({
  head: () => ({ meta: [{ title: "Listing insights | Top Concierge" }] }),
  component: InsightsPage,
});

function InsightsPage() {
  const { user } = Route.useRouteContext();
  const [days, setDays] = useState(28);
  const fetchInsights = useServerFn(getListingInsights);
  const isAdmin = user?.role === "admin";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["listing-insights", days],
    queryFn: () => fetchInsights({ data: { days } }),
    enabled: isAdmin,
    staleTime: 60_000,
  });

  if (!isAdmin) {
    return (
      <div className="px-5 pt-16 text-center">
        <p className="font-display text-2xl text-foreground">Admins only</p>
        <p className="mt-2 text-[14px] text-muted-foreground">
          Sign in with an admin account to see how the listings are performing.
        </p>
      </div>
    );
  }

  const noActivity = data?.propertyFound && data.viewed.length === 0 && data.clicked.length === 0;

  return (
    <div className="px-5 pb-10 pt-8">
      <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Insights</p>
      <h1 className="mt-4 font-display text-[30px] leading-[1.05] tracking-tight text-foreground">Listing performance</h1>
      <p className="mt-2 text-[14px] leading-[1.6] text-muted-foreground">
        Views and contact taps for every listing, read from Google Analytics.
      </p>

      <div className="mt-5 flex gap-2">
        {PERIODS.map((period) => (
          <button
            key={period.days}
            onClick={() => setDays(period.days)}
            className={`no-select min-h-[44px] flex-1 rounded-2xl border px-3 text-[13px] font-medium transition ${
              days === period.days
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {isLoading ? <p className="mt-8 text-[14px] text-muted-foreground">Reading your analytics…</p> : null}

      {isError ? (
        <p className="mt-6 rounded-2xl border border-border/70 bg-card p-4 text-[14px] text-muted-foreground">
          Could not read Google Analytics right now. Check the connection and try again.
        </p>
      ) : null}

      {data && !data.propertyFound ? (
        <p className="mt-6 rounded-2xl border border-border/70 bg-card p-4 text-[14px] text-muted-foreground">
          No Google Analytics property found for this app's tag yet. Once the tag is collecting data, the report appears here.
        </p>
      ) : null}

      {data?.propertyFound ? (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-border/70 bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Listing views</p>
              <p className="mt-1.5 font-display text-[26px] leading-none text-foreground">
                {data.totals.views.toLocaleString("en-US")}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Contact taps</p>
              <p className="mt-1.5 font-display text-[26px] leading-none text-foreground">
                {data.totals.clicks.toLocaleString("en-US")}
              </p>
            </div>
          </div>

          {noActivity ? (
            <p className="mt-6 rounded-2xl border border-border/70 bg-card p-4 text-[14px] text-muted-foreground">
              No listing activity in this period yet. Open a few listings in the app and they will appear here.
            </p>
          ) : (
            <>
              <InsightRanking
                title="Most viewed"
                icon={Eye}
                rows={data.viewed}
                unit="views"
                emptyLabel="No listing views in this period."
              />
              <InsightRanking
                title="Most contact taps"
                icon={MousePointerClick}
                rows={data.clicked}
                unit="taps"
                emptyLabel="No contact taps in this period."
              />
            </>
          )}
        </>
      ) : null}
    </div>
  );
}