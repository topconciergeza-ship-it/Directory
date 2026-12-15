// True only inside the iOS/Android store app, never on the website.
// A store-app launch arrives with base44_native=1 in the first URL; in-app links
// drop it, so read it once at load and remember it.
let launchedNative = false;

if (typeof window !== "undefined") {
  launchedNative = /[?&]base44_native=1/.test(window.location.search);
}

export function isNativeApp() {
  if (typeof window === "undefined") return false;
  return Boolean(window.base44App) || launchedNative;
}