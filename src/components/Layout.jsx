import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import { isNativeApp } from "@/lib/nativeApp";

// Reserved space under the content: the bar's own height plus the 8px it floats above.
const NATIVE_BAR = "calc(48px + env(safe-area-inset-bottom, 0px) + 8px)";
const FLOATING_BAR = "calc(58px + max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px)))";

// Auth pages are full-screen: no tab bar and no space reserved for one.
const AUTH_PATHS = ["/login", "/register", "/forgot-password", "/reset-password", "/mfa"];

export default function Layout({ children }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // Resolved after mount so the server and the first client render agree.
  const [native, setNative] = useState(false);
  useEffect(() => {
    const isNative = isNativeApp();
    setNative(isNative);
    // Store-app-only behaviour (overscroll lock, unselectable chrome) hangs off this class.
    document.documentElement.classList.toggle("native-app", isNative);
  }, []);

  if (AUTH_PATHS.includes(pathname)) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div
        style={{ paddingBottom: native ? NATIVE_BAR : FLOATING_BAR }}
        className={
          native
            ? "safe-top flex min-h-screen w-full flex-col overscroll-y-contain bg-background"
            : "safe-top mx-auto flex min-h-screen w-full max-w-[520px] flex-col bg-background md:border-x md:border-border/60 md:shadow-[0_0_80px_rgba(40,30,20,0.06)]"
        }
      >
        <PageTransition>{children}</PageTransition>
      </div>
      <BottomNav native={native} />
    </div>
  );
}