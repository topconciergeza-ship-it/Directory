import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// Public directory listings: the visitor-scoped client reads them under the
// entity's open read rule, so no elevated access is needed.
export const listBusinesses = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Business.list({ sort: "name", limit: 200 });
  return page.items || [];
});

// Self-service account deletion: a signed-in visitor may delete only their own
// user record, so the call runs as them, never as the service role.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    await context.getBase44().entities.User.delete(context.user.id);
    return { deleted: true };
  });

// Which listings get looked at and which get acted on, counted in the app itself.
export const getListingInsights = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ days: z.number().int().min(1).max(365) }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") return { allowed: false };

    const client = context.getBase44();
    const since = new Date(Date.now() - data.days * 86400000).toISOString();

    const [viewRows, clickRows, page] = await Promise.all([
      client.entities.ListingEvent.aggregate({
        query: { type: "view", created_date: { $gte: since } },
        groupBy: "slug",
      }),
      client.entities.ListingEvent.aggregate({
        query: { type: "contact", created_date: { $gte: since } },
        groupBy: "slug",
      }),
      client.entities.Business.list({ sort: "name", limit: 200 }),
    ]);

    const bySlug = new Map((page.items || []).map((business) => [business.slug, business]));
    const decorate = (rows = []) =>
      rows
        .filter((row) => row.slug)
        .sort((a, b) => (b.count || 0) - (a.count || 0))
        .slice(0, 20)
        .map((row) => {
          const business = bySlug.get(row.slug);
          return {
            slug: row.slug,
            count: row.count || 0,
            name: business?.name || row.slug.replace(/-/g, " "),
            category: business?.category || "",
            image: business?.image || "",
          };
        });

    return {
      allowed: true,
      days: data.days,
      viewed: decorate(viewRows.rows),
      clicked: decorate(clickRows.rows),
      totals: {
        views: viewRows.rows.reduce((sum, row) => sum + (row.count || 0), 0),
        clicks: clickRows.rows.reduce((sum, row) => sum + (row.count || 0), 0),
      },
    };
  });