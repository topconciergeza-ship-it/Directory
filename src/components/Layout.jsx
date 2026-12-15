import BottomNav from "@/components/BottomNav";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col bg-background pb-28 md:border-x md:border-border/60 md:shadow-[0_0_80px_rgba(40,30,20,0.06)]">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}