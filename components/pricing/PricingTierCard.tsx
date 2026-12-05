"use client";

import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { formatMoney } from "@/lib/pricing";
import { PriceText } from "@/components/market/PriceText";
import { MarketLink } from "@/components/market/MarketLink";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { InkArrow, InkNote } from "@/components/ui/InkAnnotation";
import { ArrowRightIcon, CheckIcon, InfoIcon } from "@/components/icons";
import type { CTALocation } from "@/lib/analytics";
import type { Market } from "@/lib/markets";
import { useCtaTracking } from "@/hooks/use-cta-tracking";

export type FeatureItem = string | { text: string; tooltip: string };

/**
 * A pricing discount. Pass a percentage (e.g. `{ percentage: 50 }`) or an
 * explicit target price (e.g. `{ targetPrice: 10 }`). The original price is
 * always rendered with a strike-through; the discounted value becomes the
 * headline price. Pass `undefined` for plain pricing.
 */
export type Discount = { percentage: number } | { targetPrice: number };

export function getDiscountedPrice(price: number, discount: Discount): number {
  if ("targetPrice" in discount) return discount.targetPrice;
  return Math.round(price * (1 - discount.percentage / 100) * 100) / 100;
}

export type PricingTierCardProps = {
  name: string;
  tagline: string;
  features: FeatureItem[];
  /** Optional small uppercase label above the feature list ("Everything included:") */
  featuresLabel?: string;
  price: number;
  /** When set and effective, renders strike-through original + discounted headline */
  discount?: Discount;
  /** Suffix shown next to the headline price when no discount is active */
  perMonthLabel: string;
  /** Suffix used next to the discounted price (e.g. "/month for life"). Falls back to perMonthLabel. */
  forLifeLabel?: string;
  /** Line under the price, e.g. "Billed €192 per year". */
  subLabel?: string;
  cta: string;
  ctaHref: string;
  /** Small line below the CTA — "14-day free trial · Cancel anytime" */
  ctaSubtext?: string;
  /** The tier the page recommends: orange border and tint, filled CTA, raised on desktop. */
  highlighted?: boolean;
  /** Pill on the top edge of the highlighted card ("Best value"). */
  badgeLabel?: string;
  /** Link under the feature list to the full comparison. A `#id` href stays on the page. */
  compare?: { label: string; href: string; market?: Market };
  /** Handwritten margin note above the highlighted card ("we'd start here"). */
  annotationLabel?: string;
  /**
   * ISO currency code for the amounts. Required on purpose: this used to
   * default to a euro sign that no caller ever overrode, so the /us page
   * rendered dollar prices with a euro glyph.
   */
  currency: string;
  /** Where the card sits; sent with the CTA click to PostHog, GA4 and Meta. */
  trackAs: CTALocation;
  /** Lets the page control stacking order (recommended tier first on mobile). */
  className?: string;
};

function FeatureListItem({ feature, highlighted }: { feature: FeatureItem; highlighted?: boolean }) {
  const text = typeof feature === "string" ? feature : feature.text;
  const tooltip = typeof feature === "string" ? undefined : feature.tooltip;

  return (
    <li className="flex items-start gap-2.5 text-[15px] leading-snug text-pretty">
      <CheckIcon
        weight="bold"
        className={`mt-[3px] h-4 w-4 shrink-0 ${highlighted ? "text-[var(--accent)]" : "text-[var(--muted-foreground)]"}`}
      />
      <span className="flex items-center gap-1.5">
        {text}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Info"
                className="inline-flex text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
              >
                <InfoIcon className="w-4 h-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-sm leading-relaxed">{tooltip}</TooltipContent>
          </Tooltip>
        )}
      </span>
    </li>
  );
}

/** Warm glow from the top edge of the recommended card, over the cream surface. */
const HIGHLIGHT_SURFACE =
  "[background:radial-gradient(90%_55%_at_50%_0%,rgb(249_115_22/0.14),transparent_72%),linear-gradient(180deg,rgb(249_115_22/0.05),transparent_65%),var(--cream)]";

/** The link to the full comparison of the plans. */
export function CompareLink({ label, href, market = "int" }: NonNullable<PricingTierCardProps["compare"]>) {
  const className =
    "group inline-flex min-h-11 items-center text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent)]";
  // The arrow sits in the text flow so it follows the last word when the label wraps.
  const content = (
    <span>
      {label}
      <ArrowRightIcon
        weight="bold"
        className="ml-1.5 inline h-3.5 w-3.5 align-[-1px] transition-transform group-hover:translate-x-0.5"
      />
    </span>
  );
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }
  return (
    <MarketLink market={market} href={href} className={className}>
      {content}
    </MarketLink>
  );
}

export function PricingTierCard({
  name,
  tagline,
  features,
  featuresLabel,
  price,
  discount,
  perMonthLabel,
  forLifeLabel,
  subLabel,
  cta,
  ctaHref,
  ctaSubtext,
  highlighted,
  badgeLabel,
  annotationLabel,
  compare,
  currency,
  trackAs,
  className = "",
}: PricingTierCardProps) {
  const locale = useLocale();
  const discounted = discount ? getDiscountedPrice(price, discount) : undefined;
  const showDiscount = discounted !== undefined && discounted < price;
  const annotated = Boolean(highlighted && annotationLabel);

  // Pricing clicks are the highest-intent signal on the site, so the card's
  // own link reports like every other CTA.
  const handleCtaClick = useCtaTracking(trackAs, ctaHref);

  // The recommended tier carries a 2px orange border, a warm tint and a soft
  // glow, and on desktop stands 16px taller than its neighbours at the top
  // (the extra top padding keeps its rows level with theirs). The others keep
  // the house ink ledge.
  const containerClass = highlighted
    ? `border-2 border-solid border-[var(--accent)] shadow-[0_3px_0_var(--accent),0_24px_48px_-20px_rgb(249_115_22/0.5)] ${HIGHLIGHT_SURFACE} z-10 lg:-mt-4 lg:pt-12`
    : "card-stamp bg-[var(--cream)]";

  // Stacked on mobile the note has no margin to sit in, so the card buys it
  // some: the grid gap alone is not tall enough for the note plus its arrow.
  const headroomClass = annotated ? "mt-16" : "";

  return (
    <div
      className={`relative flex flex-col rounded-3xl p-7 lg:p-8 transition-all duration-300 ${containerClass} ${headroomClass} ${className}`}
    >
      {highlighted && badgeLabel && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="bg-[var(--accent)] text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg whitespace-nowrap">
            {badgeLabel}
          </div>
        </div>
      )}

      {/* Margin note above the recommended card, its arrow ending just over the
          badge whatever the badge's width. It hangs in the headroom bought
          above (mt-16 stacked, the toggle's bottom margin on desktop). */}
      {annotated && (
        <div className="absolute bottom-full right-0 mb-5 flex flex-col items-start pointer-events-none">
          <InkNote rotate={3}>{annotationLabel}</InkNote>
          <InkArrow variant="downLeft" className="w-6 mt-0.5 ml-1" delay={0.4} />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h3 className="text-h3">{name}</h3>
        {/* Two lines tall on desktop so the price and the CTA line up across cards. */}
        <p className="text-sm leading-5 text-[var(--muted-foreground)] font-medium lg:min-h-10">{tagline}</p>

        {showDiscount ? (
          <div className="flex flex-col gap-1">
            <PriceText className="text-base font-semibold text-[var(--muted-foreground)] line-through">
              {formatMoney(price, currency, locale)}
            </PriceText>
            <div className="flex items-baseline gap-1">
              <PriceText className="text-4xl font-bold tracking-tight">
                {formatMoney(discounted, currency, locale)}
              </PriceText>
              <span className="text-[var(--muted-foreground)] text-base font-semibold">
                {forLifeLabel ?? perMonthLabel}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-baseline gap-1">
            <PriceText className="text-4xl font-bold tracking-tight">
              {formatMoney(price, currency, locale)}
            </PriceText>
            <span className="text-[var(--muted-foreground)] text-base font-semibold">
              {perMonthLabel}
            </span>
          </div>
        )}

        {subLabel && (
          <PriceText as="p" className="text-sm text-[var(--muted-foreground)] font-medium -mt-2">
            {subLabel}
          </PriceText>
        )}
      </div>

      {/* One filled CTA on the page: the recommended tier's. */}
      <div className="mt-6 flex flex-col gap-2">
        {highlighted ? (
          <Link
            href={ctaHref}
            onClick={handleCtaClick}
            className="w-full flex cursor-pointer items-center justify-center rounded-full h-12 px-6 bg-[var(--accent)] text-white text-[15px] font-semibold shadow-md shadow-[var(--accent)]/25 transition-all hover:brightness-105"
          >
            <span>{cta}</span>
          </Link>
        ) : (
          <Link
            href={ctaHref}
            onClick={handleCtaClick}
            className="w-full flex cursor-pointer items-center justify-center rounded-full h-12 px-6 border-2 border-[var(--foreground)]/20 text-[var(--foreground)] text-[15px] font-semibold transition-all hover:border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-white"
          >
            <span>{cta}</span>
          </Link>
        )}
        {ctaSubtext && (
          <PriceText as="p" className="text-xs text-center text-[var(--muted-foreground)]">
            {ctaSubtext}
          </PriceText>
        )}
      </div>

      <div className="mt-7 flex flex-1 flex-col gap-4">
        {featuresLabel && (
          <p className="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest">
            {featuresLabel}
          </p>
        )}
        <ul className="flex flex-col gap-2.5">
          {features.map((feature, i) => (
            <FeatureListItem key={i} feature={feature} highlighted={highlighted} />
          ))}
        </ul>
      </div>

      {compare && (
        <div className="mt-5 border-t border-[var(--border)] pt-1.5">
          <CompareLink {...compare} />
        </div>
      )}
    </div>
  );
}
