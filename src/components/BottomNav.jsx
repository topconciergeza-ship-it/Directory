import { useEffect } from "react";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Store, LayoutGrid, Heart, User } from "lucide-react";
import { selectTab, tabTarget, trackLocation, useTabs } from "@/lib/tabStacks";

const items = [
  { to: "/", label: "Directory", icon: Store, exact: true },
  { to: "/categories", label: "Categories", icon: LayoutGrid, exact: false },
  { to: "/saved", label: "Saved", icon: Heart, exact: false },
  { to: "/account", label: "Account", icon: User, exact: false },
];

// The floating bar floats exactly 8px above the bottom edge; any safe-area inset
// beyond those 8px stays inside the bar as padding, never on a wrapper.
const floatingPadding = "max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px))";

export default function BottomNav({ native = false }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { active } = useTabs();

  // Store app only: remember where each tab was left.
  useEffect(() => {
    if (native) trackLocation(pathname);
  }, [native, pathname]);

  const openTab = (tab) => {
    const target = tabTarget(tab);
    selectTab(tab);
    if (target === pathname) window.scrollTo({ top: 0, behavior: "smooth" });
    else router.navigate({ href: target });
  };

  if (native) {
    // Store app: edge-to-edge system-style tab bar.
    return (
      <nav className="no-select safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card/95 text-muted-foreground backdrop-blur-xl">
        <div className="grid grid-cols-4">
          {items.map(({ to, label, icon: Icon }) => {
            const current = active === to;
            return (
              <button
                key={to}
                onClick={() => openTab(to)}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 text-[14px] font-medium tracking-wide ${
                  current ? "text-primary" : ""
                }`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <nav
      style={{ paddingBottom: floatingPadding }}
      className="no-select fixed inset-x-0 bottom-2 z-40 mx-3 grid grid-cols-4 gap-1 rounded-[22px] border border-border/80 bg-card/90 px-1.5 pt-1.5 shadow-[0_10px_40px_rgba(40,30,20,0.14)] backdrop-blur-xl"
    >
      {items.map(({ to, label, icon: Icon, exact }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact }}
          onClick={() => {
            if (pathname === to) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-[16px] text-[14px] font-medium tracking-wide text-muted-foreground transition-colors"
          activeProps={{ className: "bg-primary text-primary-foreground" }}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
          {label}
        </Link>
      ))}
    </nav>
  );
}