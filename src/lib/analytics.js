// GA4 measurement ID from the Google Analytics property (Admin > Data streams).
// Google Analytics stays off until this is filled in.
export const GA_MEASUREMENT_ID = "G-BX3CRTL5Q3";

// gtag.js queue: anything pushed before the tag loads is replayed once it does.
export function gtag() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

// Custom event, e.g. trackEvent("listing_view", { listing_name: "..." }).
export function trackEvent(name, params) {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", name, params);
  else gtag("event", name, params);
}