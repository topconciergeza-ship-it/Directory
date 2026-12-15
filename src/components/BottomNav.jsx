import { Link } from "@tanstack/react-router";
import { Store, LayoutGrid, Heart } from "lucide-react";

const items = [
  { to: "/", label: "Directory", icon: Store, exact: true },
  { to: "/categories", label: "Categories", icon: LayoutGrid, exact: false },
  { to: "/saved", label: "Saved", icon: Heart, exact: false },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[520px] -translate-x-1/2 safe-bottom">
      <div className="mx-3 mb-3 grid grid-cols-3 gap-1 rounded-[22px] border border-border/80 bg-card/90 p-1.5 shadow-[0_10px_40px_rgba(40,30,20,0.14)] backdrop-blur-xl">
        {items.map(({ to, label, icon: Icon, exact }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact }}
            className="flex flex-col items-center gap-1 rounded-[16px] py-2 text-[10px] font-medium tracking-wide text-muted-foreground transition-colors"
            activeProps={{ className: "bg-primary text-primary-foreground" }}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}