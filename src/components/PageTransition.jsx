import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { isNativeApp } from "@/lib/nativeApp";

// Store app only: a light slide/fade as routes change, so pushes and pops feel native.
// The website renders its pages exactly as before.
export default function PageTransition({ children }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [native, setNative] = useState(false);

  useEffect(() => {
    setNative(isNativeApp());
  }, []);

  if (!native) return children;

  return (
    <div key={pathname} className="page-in flex flex-1 flex-col">
      {children}
    </div>
  );
}