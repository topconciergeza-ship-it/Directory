import { Image } from "@/components/ui/image";
import { initials } from "@/lib/directory";

export default function Thumb({ business, className = "" }) {
  if (business.image) {
    return (
      <Image
        src={business.image}
        alt={business.name}
        fittingType="fill"
        className={`shrink-0 overflow-hidden bg-secondary object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden bg-secondary font-display text-base tracking-wide text-foreground/50 ${className}`}
    >
      {initials(business.name)}
    </div>
  );
}