import { useEffect } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Phone, Mail, Globe, MapPin, Star, Heart } from "lucide-react";
import { useSaved } from "@/hooks/useSaved";
import { businessesQuery } from "@/lib/businessesQuery";
import { telHref, mapsUrl, googleReviewUrl } from "@/lib/directory";
import Thumb from "@/components/Thumb";
import ShareButton from "@/components/ShareButton";
import GoogleReviews from "@/components/GoogleReviews";
import { trackEvent } from "@/lib/analytics";
import { logListingEvent } from "@/lib/listingEvents";

export const Route = createFileRoute("/listing/$slug")({
  head: ({ params, loaderData }) => {
    const business = (loaderData ?? []).find((b) => b.slug === params?.slug);
    const title = business
      ? `${business.name} · ${business.category} | Business Directory`
      : "Business Directory";
    const description = business?.description
      ? business.description.replace(/\s+/g, " ").slice(0, 155)
      : "Contact details, area and services for this Durbanville business.";
    return { meta: [{ title }, { name: "description", content: description }] };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQuery),
  component: ListingPage,
});

function ListingPage() {
  const { slug } = Route.useParams();
  const { data: businesses } = useSuspenseQuery(businessesQuery);
  const { isSaved, toggle } = useSaved();
  const router = useRouter();

  const business = businesses.find((b) => b.slug === slug);

  // Which listings attract the most attention.
  useEffect(() => {
    if (!business) return;
    logListingEvent({ type: "view", slug: business.slug });
    trackEvent("listing_view", {
      listing_slug: business.slug,
      listing_name: business.name,
      listing_category: business.category,
      listing_area: business.area || "",
    });
  }, [business?.slug]);

  // History back, falling back to the directory when there is nothing to pop.
  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/" });
  };

  if (!business) {
    return (
      <div className="px-5 pt-16 text-center">
        <p className="font-display text-2xl">Business not found</p>
        <Link to="/" className="mt-4 inline-block text-sm text-primary underline">
          Back to the directory
        </Link>
      </div>
    );
  }

  const phoneHref = telHref(business.phone);
  const saved = isSaved(business.slug);
  const actions = [
    phoneHref && { label: "Call", icon: Phone, href: phoneHref, primary: true },
    business.email && { label: "Email", icon: Mail, href: `mailto:${business.email}` },
    business.website && { label: "Website", icon: Globe, href: business.website },
    { label: "Map", icon: MapPin, href: mapsUrl(business) },
  ].filter(Boolean);

  return (
    <div>
      <div className="relative h-[250px] w-full overflow-hidden">
        <Thumb business={business} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/10" />
        <button
          onClick={goBack}
          aria-label="Back"
          className="no-select absolute left-4 top-5 grid h-11 w-11 place-items-center rounded-full bg-background/90 text-foreground backdrop-blur"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="absolute right-4 top-5 flex items-center gap-2">
          {business.featured ? (
            <span className="rounded-full bg-background/90 px-2.5 py-1 text-[13px] font-semibold uppercase tracking-[0.12em] backdrop-blur">
              Featured
            </span>
          ) : null}
          <ShareButton name={business.name} slug={business.slug} />
          <button
            onClick={() => toggle(business.slug)}
            aria-label={saved ? "Remove from saved" : "Save business"}
            className="no-select grid h-11 w-11 place-items-center rounded-full bg-background/90 backdrop-blur"
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-destructive text-destructive" : "text-foreground"}`} />
          </button>
        </div>
      </div>

      <div className="relative -mt-6 rounded-t-[26px] bg-background px-5 pb-8 pt-6">
        <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-primary">{business.category}</p>
        <h1 className="mt-2 font-display text-[28px] leading-[1.1] tracking-tight text-foreground">
          {business.name}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted-foreground">
          {business.area ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {business.area}
            </span>
          ) : null}
          {business.google_rating ? (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {business.google_rating.toFixed(1)} ·{" "}
              {business.google_review_count} Google reviews
            </span>
          ) : business.rating ? (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {business.rating} ·{" "}
              {business.recommendations} recommendations
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {actions.map(({ label, icon: Icon, href, primary }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              onClick={() => {
                logListingEvent({ type: "contact", slug: business.slug, method: label.toLowerCase() });
                trackEvent("listing_contact", {
                  listing_name: business.name,
                  listing_category: business.category,
                  method: label.toLowerCase(),
                });
              }}
              className={`no-select flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[14px] font-medium transition active:scale-[0.98] ${
                primary
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </a>
          ))}
        </div>

        <a
          href={googleReviewUrl(business)}
          target="_blank"
          rel="noreferrer"
          className="no-select mt-2.5 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-border bg-card px-3 py-3 text-[14px] font-medium text-foreground transition active:scale-[0.98]"
        >
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" /> Rate on Google
        </a>

        {business.phoneAlt ? (
          <a
            href={telHref(business.phoneAlt)}
            className="no-select mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-border bg-card px-3 py-3 text-[14px] font-medium text-foreground"
          >
            <Phone className="h-4 w-4" /> Also call {business.phoneAlt}
          </a>
        ) : null}

        <div className="mt-7">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.18em] text-muted-foreground">About</h2>
          <p className="mt-2.5 whitespace-pre-line text-[14px] leading-[1.7] text-foreground/85">
            {business.description || "Contact the business directly for more information."}
          </p>
        </div>

        <GoogleReviews business={business} />

        <div className="mt-7 space-y-2 rounded-2xl border border-border/70 bg-card p-4 text-[14px]">
          {business.phone ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Phone</span>
              <a href={phoneHref} className="font-medium text-foreground">
                {business.phone}
              </a>
            </div>
          ) : null}
          {business.email ? (
            <div className="flex items-center justify-between gap-3">
              <span className="shrink-0 text-muted-foreground">Email</span>
              <a href={`mailto:${business.email}`} className="truncate font-medium text-foreground">
                {business.email}
              </a>
            </div>
          ) : null}
          {business.area ? (
            <div className="flex items-center justify-between gap-3">
              <span className="shrink-0 text-muted-foreground">Area</span>
              <span className="text-right font-medium text-foreground">{business.area}</span>
            </div>
          ) : null}
        </div>

        <p className="mt-6 text-center text-[13px] uppercase tracking-[0.18em] text-muted-foreground/70">
          Listed by Top Concierge
        </p>
      </div>
    </div>
  );
}