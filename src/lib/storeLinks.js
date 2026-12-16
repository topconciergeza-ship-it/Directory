// Store listings for the native app. Paste the published URLs here once the app
// is live on each store; until then the buttons open a store search by name.
const IOS_APP_URL = "";
const ANDROID_APP_URL = "https://play.google.com/apps/test/com.base6b20fee98ee32ebc07b1011e.app/2";
const APP_NAME = "Top Concierge";

export function currentPlatform() {
  if (typeof navigator === "undefined") return "ios";
  return /android/i.test(navigator.userAgent || "") ? "android" : "ios";
}

// Opens the store's own review form when the listing is known, else a search.
export function storeReviewUrl(platform) {
  if (platform === "android") {
    return (
      ANDROID_APP_URL ||
      `https://play.google.com/store/search?q=${encodeURIComponent(APP_NAME)}&c=apps`
    );
  }
  if (IOS_APP_URL) {
    const join = IOS_APP_URL.includes("?") ? "&" : "?";
    return `${IOS_APP_URL}${join}action=write-review`;
  }
  return `https://apps.apple.com/search?term=${encodeURIComponent(APP_NAME)}`;
}

export function storeName(platform) {
  return platform === "android" ? "Google Play" : "the App Store";
}