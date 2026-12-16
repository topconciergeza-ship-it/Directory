import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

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

const GA_ADMIN = "https://analyticsadmin.googleapis.com/v1beta";
const GA_DATA = "https://analyticsdata.googleapis.com/v1beta";

function slugFromPath(path) {
  const clean = (path || "").split(/[?#]/)[0].replace(/\/+$/, "");
  if (!clean.startsWith("/listing/")) return "";
  return decodeURIComponent(clean.slice("/listing/".length));
}

// The GA4 property behind this app's tag, found by its measurement ID, so the
// report follows whichever property the site reports to.
async function findProperty(headers) {
  let pageToken = "";
  do {
    const query = `?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ""}`;
    const res = await fetch(`${GA_ADMIN}/accountSummaries${query}`, { headers });
    if (!res.ok) throw new Error(`Google Analytics ${res.status}`);
    const body = await res.json();
    for (const account of body.accountSummaries || []) {
      for (const summary of account.propertySummaries || []) {
        const id = (summary.property || "").split("/")[1];
        if (!id) continue;
        const streamsRes = await fetch(`${GA_ADMIN}/properties/${id}/dataStreams`, { headers });
        if (!streamsRes.ok) continue;
        const streams = await streamsRes.json();
        const match = (streams.dataStreams || []).some(
          (stream) => stream.webStreamData?.measurementId === GA_MEASUREMENT_ID,
        );
        if (match) return { id, name: summary.displayName || "Google Analytics" };
      }
    }
    pageToken = body.nextPageToken || "";
  } while (pageToken);
  return null;
}

// Listing pages ranked by how many times one event fired on them.
async function topListingPages(headers, propertyId, eventName, days) {
  const res = await fetch(`${GA_DATA}/properties/${propertyId}:runReport`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        andGroup: {
          expressions: [
            { filter: { fieldName: "eventName", stringFilter: { value: eventName, matchType: "EXACT" } } },
            { filter: { fieldName: "pagePath", stringFilter: { value: "/listing/", matchType: "BEGINS_WITH" } } },
          ],
        },
      },
      orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
      limit: 20,
    }),
  });
  if (!res.ok) throw new Error(`Google Analytics ${res.status}`);
  const body = await res.json();
  return (body.rows || [])
    .map((row) => ({
      slug: slugFromPath(row.dimensionValues?.[0]?.value),
      count: Number(row.metricValues?.[0]?.value || 0),
    }))
    .filter((row) => row.slug);
}

// Which listings get looked at and which get acted on, read from GA4.
export const getListingInsights = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ days: z.number().int().min(1).max(365) }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") return { allowed: false };

    const { accessToken } = await context.getBase44().asServiceRole.connectors.getConnection("google_analytics");
    const headers = { Authorization: `Bearer ${accessToken}` };

    const property = await findProperty(headers);
    if (!property) {
      return { allowed: true, propertyFound: false, days: data.days, viewed: [], clicked: [], totals: { views: 0, clicks: 0 } };
    }

    const [viewed, clicked] = await Promise.all([
      topListingPages(headers, property.id, "listing_view", data.days),
      topListingPages(headers, property.id, "listing_contact", data.days),
    ]);

    const page = await context.getBase44().entities.Business.list({ sort: "name", limit: 200 });
    const bySlug = new Map((page.items || []).map((business) => [business.slug, business]));
    const decorate = (rows) =>
      rows.map((row) => {
        const business = bySlug.get(row.slug);
        return {
          slug: row.slug,
          count: row.count,
          name: business?.name || row.slug.replace(/-/g, " "),
          category: business?.category || "",
          image: business?.image || "",
        };
      });

    return {
      allowed: true,
      propertyFound: true,
      propertyName: property.name,
      days: data.days,
      viewed: decorate(viewed),
      clicked: decorate(clicked),
      totals: {
        views: viewed.reduce((sum, row) => sum + row.count, 0),
        clicks: clicked.reduce((sum, row) => sum + row.count, 0),
      },
    };
  });