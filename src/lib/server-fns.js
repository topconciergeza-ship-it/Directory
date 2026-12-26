import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { fetchDirectoryListings, listingFields, normalizeName, slugify } from "@/lib/directorySync.server";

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

// Pull to refresh: re-read the website's directory and bring the app in step.
// New listings are added and changed details updated; nothing is deleted.
// Admin-only: it writes the catalogue with the service role, so a signed-in
// admin must ask for it. Everyone else only gets their cached listings refreshed.
export const syncDirectory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
  if (context.user?.role !== "admin") return { allowed: false };

  const listings = await fetchDirectoryListings();
  // Writes go through the service role: the admin pulling to refresh may hold a
  // narrower role on the records, and every value written comes from the directory.
  const client = context.getBase44().asServiceRole;
  const page = await client.entities.Business.list({ limit: 500 });
  const existing = page.items || [];

  const bySource = new Map();
  const byName = new Map();
  for (const business of existing) {
    if (business.source_id) bySource.set(business.source_id, business);
    if (business.name) byName.set(normalizeName(business.name), business);
  }

  const takenSlugs = new Set(existing.map((business) => business.slug).filter(Boolean));
  const claimed = new Set();
  const creates = [];
  const updates = [];

  for (const listing of listings) {
    const fields = listingFields(listing);
    const match = bySource.get(listing.id) || byName.get(normalizeName(listing.name));

    // A business entered twice on the website stays a single listing here.
    if (match && claimed.has(match.id)) continue;

    if (match) {
      claimed.add(match.id);
      const patch = {};
      if (match.source_id !== listing.id) patch.source_id = listing.id;
      for (const [key, value] of Object.entries(fields)) {
        const current = key === "featured" ? Boolean(match.featured) : match[key] || "";
        if (current !== value) patch[key] = value;
      }
      if (Object.keys(patch).length > 0) updates.push({ id: match.id, ...patch });
      continue;
    }

    const base = slugify(fields.name || listing.name);
    let slug = base;
    let suffix = 2;
    while (takenSlugs.has(slug)) slug = `${base}-${suffix++}`;
    takenSlugs.add(slug);
    creates.push({ ...fields, slug, category: fields.category || "Local Services", source_id: listing.id });
  }

  if (creates.length > 0) await client.entities.Business.bulkCreate(creates);
  if (updates.length > 0) await client.entities.Business.bulkUpdate(updates);

  return { allowed: true, added: creates.length, updated: updates.length, listed: listings.length };
});