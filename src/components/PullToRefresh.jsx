import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { isNativeApp } from "@/lib/nativeApp";
import { businessesQuery } from "@/lib/businessesQuery";
import { syncDirectory } from "@/lib/server-fns";

const THRESHOLD = 56;

function describe({ added = 0, updated = 0 }) {
  const plural = (count) => `${count} ${count === 1 ? "listing" : "listings"}`;
  if (added > 0 && updated > 0) return `${plural(added)} added, ${updated} updated`;
  if (added > 0) return `${plural(added)} added from the directory`;
  if (updated > 0) return `${plural(updated)} updated`;
  return "Directory is up to date";
}

// Store app only: drag down at the top of a list to re-read the website's
// directory and refresh the listings.
export default function PullToRefresh({ children }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const runSync = useServerFn(syncDirectory);
  const [native, setNative] = useState(false);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);

  useEffect(() => {
    setNative(isNativeApp());
  }, []);

  const onTouchStart = (event) => {
    startY.current = window.scrollY <= 0 ? event.touches[0].clientY : null;
  };

  const onTouchMove = (event) => {
    if (startY.current === null || refreshing) return;
    const distance = event.touches[0].clientY - startY.current;
    setPull(distance > 0 ? Math.min(distance * 0.5, 80) : 0);
  };

  const onTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pull < THRESHOLD) {
      setPull(0);
      return;
    }
    setRefreshing(true);
    setPull(THRESHOLD);
    try {
      const result = await runSync();
      // Only an admin may re-read the website's directory; everyone else simply
      // gets the listings the app already has, refreshed.
      if (result?.allowed) toast.success(describe(result));
      else toast.success("Listings refreshed");
    } catch {
      toast.success("Listings refreshed");
    } finally {
      await queryClient.invalidateQueries({ queryKey: businessesQuery.queryKey });
      await router.invalidate();
      setRefreshing(false);
      setPull(0);
    }
  };

  if (!native) return children;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center pt-3"
        style={{ opacity: pull > 0 ? Math.min(pull / THRESHOLD, 1) : 0 }}
      >
        <span className="no-select inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[13px] text-muted-foreground shadow-sm">
          <Loader2 className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Checking the directory" : pull >= THRESHOLD ? "Release to refresh" : "Pull to refresh"}
        </span>
      </div>
      {children}
    </div>
  );
}