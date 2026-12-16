import { Link } from "@tanstack/react-router";
import Thumb from "@/components/Thumb";

// One ranked list of listings for a single metric.
export default function InsightRanking({ title, icon: Icon, rows = [], unit, emptyLabel }) {
  return (
    <section className="mt-7">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-[13px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{title}</h2>
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-border/70 bg-card p-4 text-[14px] text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ol className="mt-3 overflow-hidden rounded-2xl border border-border/70 bg-card">
          {rows.map((row, index) => (
            <li key={row.slug} className="border-b border-border/60 last:border-b-0">
              <Link
                to="/listing/$slug"
                params={{ slug: row.slug }}
                className="no-select flex items-center gap-3 px-3.5 py-3 transition active:bg-secondary/60"
              >
                <span className="w-4 shrink-0 text-center text-[13px] tabular-nums text-muted-foreground">{index + 1}</span>
                <Thumb business={row} className="h-10 w-10 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-foreground">{row.name}</p>
                  {row.category ? <p className="truncate text-[13px] text-muted-foreground">{row.category}</p> : null}
                </div>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-[17px] leading-none text-foreground">{row.count}</span>
                  <span className="mt-1 block text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{unit}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}