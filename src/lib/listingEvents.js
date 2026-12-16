import { base44 } from "@/api/base44Client";

// Counts a listing view or contact tap for the admin report. Analytics must never
// break the page, so a failed write is ignored.
export function logListingEvent(event) {
  base44.entities.ListingEvent.create(event).catch(() => {});
}