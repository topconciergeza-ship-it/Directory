// Store listings for the native app. The Android package name below must match
// the one used when the Google Play build is made; Play locks it forever.
const PACKAGE_NAME = "com.base6b20fee98ee32ebc07b1011e.app";
const IOS_APP_URL = "";
const APP_NAME = "Top Concierge";

const ANDROID_APP_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`;

export function currentPlatform() {
  if (typeof navigator === "undefined") return "ios";
  return /android/i.test(navigator.userAgent || "") ? "android" : "ios";
}

// Opens the store's own review form when the listing is known, else a search.
export function storeReviewUrl(platform) {
  if (platform === "android") return ANDROID_APP_URL;
  if (IOS_APP_URL) {
    const join = IOS_APP_URL.includes("?") ? "&" : "?";
    return `${IOS_APP_URL}${join}action=write-review`;
  }
  return `https://apps.apple.com/search?term=${encodeURIComponent(APP_NAME)}`;
}

export function storeName(platform) {
  return platform === "android" ? "Google Play" : "the App Store";
}