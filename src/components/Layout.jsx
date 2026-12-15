import { useEffect, useState } from "react";
import BottomNav from "@/components/BottomNav";
import { isNativeApp } from "@/lib/nativeApp";

export default function Layout({ children }) {
  // Resolved after mount so the server and the first client render agree.
  const [native, setNative] = useState(false);
  useEffect(() => {
    setNative(isNativeApp());
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div
        className={
          native
            ? "safe-top flex min-h-screen w-full flex-col bg-background pb-24"
            : "mx-auto flex min-h-screen w-full max-w-[520px] flex-col bg-background pb-28 md:border-x md:border-border/60 md:shadow-[0_0_80px_rgba(40,30,20,0.06)]"
        }
      >
        {children}
      </div>
      <BottomNav native={native} />
    </div>
  );
}