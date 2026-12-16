import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut, TrendingUp } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import DeleteAccountDialog from "@/components/DeleteAccountDialog";

export const Route = createFileRoute("/_authed/account")({
  head: () => ({ meta: [{ title: "Your account | Top Concierge" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();

  const email = user?.email || "";
  const name = user?.full_name || email.split("@")[0] || "Your account";
  const initial = (user?.full_name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="px-5 pt-8">
      <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Account</p>
      <h1 className="mt-4 font-display text-[32px] leading-[1.05] tracking-tight text-foreground">
        Your account
      </h1>

      <div className="mt-6 flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary font-display text-lg text-foreground/70">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium text-foreground">{name}</p>
          {email ? <p className="truncate text-[13px] text-muted-foreground">{email}</p> : null}
        </div>
      </div>

      {user?.role === "admin" ? (
        <Link
          to="/insights"
          className="no-select mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card text-[14px] font-medium text-foreground transition active:scale-[0.99]"
        >
          <TrendingUp className="h-4 w-4" /> Listing insights
        </Link>
      ) : null}

      <button
        onClick={() => logout()}
        className="no-select mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card text-[14px] font-medium text-foreground transition active:scale-[0.99]"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>

      <DeleteAccountDialog />
    </div>
  );
}