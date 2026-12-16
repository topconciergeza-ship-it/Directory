import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { GA_MEASUREMENT_ID, gtag } from "@/lib/analytics";

// Loads the Google tag once and sends a page_view on every route change.
export default function GoogleAnalytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (!GA_MEASUREMENT_ID || document.getElementById("ga4-tag")) return;
    gtag("js", new Date());
    // Page views are sent by the effect below, on each navigation.
    gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });
    const script = document.createElement("script");
    script.id = "ga4-tag";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}