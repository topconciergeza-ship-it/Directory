export function buildCategories(businesses) {
  const counts = new Map();
  businesses.forEach((b) => {
    counts.set(b.category, (counts.get(b.category) || 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function telHref(phone) {
  if (!phone) return null;
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mapsUrl(business) {
  const query = [business.name, business.area].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// Opens Google's own review form for the business when we know its place id,
// otherwise a Google Maps search for it.
export function googleReviewUrl(business) {
  if (business.google_place_id) {
    return `https://search.google.com/local/writereview?placeid=${business.google_place_id}`;
  }
  return mapsUrl(business);
}

export function initials(name) {
  return name
    .replace(/[^A-Za-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function sortAlphabetically(businesses) {
  return [...businesses].sort((a, b) => a.name.localeCompare(b.name));
}

// Featured listings lead the directory, then everything else by name.
export function sortDirectory(businesses, direction = "asc") {
  const sign = direction === "desc" ? -1 : 1;
  return [...businesses].sort((a, b) => {
    if (!!a.featured !== !!b.featured) return a.featured ? -1 : 1;
    return sign * a.name.localeCompare(b.name);
  });
}