import { Share2 } from "lucide-react";
import { toast } from "sonner";

// Shares the current listing through the phone's share sheet, or copies the
// link when the browser has no share sheet.
export default function ShareButton({ name, slug, className = "" }) {
  const share = async () => {
    const url = `${window.location.origin}/listing/${slug}`;
    const data = { title: name, text: `${name} on the Top Concierge directory`, url };

    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied, ready to send");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  return (
    <button
      onClick={share}
      aria-label={`Share ${name}`}
      className={`no-select grid h-11 w-11 place-items-center rounded-full bg-background/90 text-foreground backdrop-blur ${className}`}
    >
      <Share2 className="h-4 w-4" />
    </button>
  );
}