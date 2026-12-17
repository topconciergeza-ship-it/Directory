// Reads the live business directory from the Top Concierge website, which serves
// its approved listings as public JSON, so the app can stay in step with it.

const DIRECTORY_URL =
  "https://topconcierge.co.za/api/apps/6a2bb6a23f6d38a05e4cf0e9/entities/Business?limit=500";

export async function fetchDirectoryListings() {
  const response = await fetch(DIRECTORY_URL, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`Directory source answered ${response.status}`);
  const payload = await response.json();
  const rows = Array.isArray(payload) ? payload : payload.items || [];
  return rows.filter((row) => row.name && (!row.status || row.status === "approved"));
}

const text = (value) => (typeof value === "string" ? value.trim() : "");

// The fields the website owns. Local ratings, reviews and Google data stay as
// they are, and an empty value on the site never wipes what the app already has.
export function listingFields(listing) {
  const fields = { featured: Boolean(listing.featured) };
  const copy = {
    name: text(listing.name),
    category: text(listing.category),
    description: text(listing.description),
    phone: text(listing.phone),
    email: text(listing.email) || text(listing.contact_email),
    area: text(listing.address),
    image: text(listing.image),
    website: text(listing.website),
  };
  for (const [key, value] of Object.entries(copy)) if (value) fields[key] = value;
  return fields;
}

export function normalizeName(name) {
  return text(name)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function slugify(name) {
  const slug = text(name)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "listing";
}