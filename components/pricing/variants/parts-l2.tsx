"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PriceText } from "@/components/market/PriceText";
import { MarketLink } from "@/components/market/MarketLink";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { InkArrow, InkNote } from "@/components/ui/InkAnnotation";
import { ArrowRightIcon, CheckIcon, InfoIcon } from "@/components/icons";
import { getDiscountedPrice, type FeatureItem, type PricingTierCardProps } from "@/components/pricing/PricingTierCard";
import { formatMoney } from "@/lib/pricing";
import { useCtaTracking } from "@/hooks/use-cta-tracking";
import type { PricingCardView } from "./types";

/** Layout pieces shared by layouts C and E: the card's price, CTA, feature list and notes, split out of the card. */

/** The headline price, the yearly line under it, and the struck-through list price while a discount runs. */
export function PlanPrice({
  card,
  center = false,
  compact = false,
}: Readonly<{ card: PricingCardView; center?: boolean; compact?: boolean }>) {
  const locale = useLocale();
  const { price, discount, currency, perMonthLabel, forLifeLabel, subLabel } = card;
  const discounted = discount ? getDiscountedPrice(price, discount) : undefined;
  const showDiscount = discounted !== undefined && discounted < price;
  const align = center ? "items-center text-center" : "items-start";

  return (
    <div className={`flex flex-col gap-1 ${align}`}>
      {showDiscount && (
        <PriceText className="text-base font-semibold text-[var(--muted-foreground)] line-through">
          {formatMoney(price, currency, locale)}
        </PriceText>
      )}
      <div className={`flex flex-wrap items-baseline gap-x-1 ${center ? "justify-center" : ""}`}>
        <PriceText className={`${compact ? "text-2xl" : "text-4xl"} font-bold tracking-tight`}>
          {formatMoney(showDiscount ? discounted : price, currency, locale)}
        </PriceText>
        <span
          className={`${compact ? "text-xs" : "text-base"} font-semibold text-[var(--muted-foreground)]`}
        >
          {showDiscount ? (forLifeLabel ?? perMonthLabel) : perMonthLabel}
        </span>
      </div>
      {subLabel && (
        <PriceText
          as="p"
          className={`${compact ? "text-[11px] leading-snug" : "text-sm"} font-medium text-[var(--muted-foreground)]`}
        >
          {subLabel}
        </PriceText>
      )}
    </div>
  );
}

/** The signup link; only the recommended plan's is filled. It reports the click like the card's does. */
export function PlanCta({ card, compact = false }: Readonly<{ card: PricingCardView; compact?: boolean }>) {
  const handleClick = useCtaTracking(card.trackAs, card.ctaHref);
  const size = compact ? "h-10 px-2 text-[13px]" : "h-12 px-6 text-[15px]";
  const tone = card.highlighted
    ? "bg-[var(--accent)] text-white shadow-md shadow-[var(--accent)]/25 hover:brightness-105"
    : "border-2 border-[var(--foreground)]/20 text-[var(--foreground)] hover:border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-white";
  return (
    <Link
      href={card.ctaHref}
      onClick={handleClick}
      className={`flex w-full cursor-pointer items-center justify-center rounded-full font-semibold transition-all ${size} ${tone}`}
    >
      <span>{card.cta}</span>
    </Link>
  );
}

/** The small line under the CTA ("14-day free trial · No card required"). */
export function PlanTrial({
  card,
  center = false,
  compact = false,
}: Readonly<{ card: PricingCardView; center?: boolean; compact?: boolean }>) {
  if (!card.ctaSubtext) return null;
  return (
    <PriceText
      as="p"
      className={`${compact ? "text-[11px] leading-snug" : "text-xs"} text-[var(--muted-foreground)] ${center ? "text-center" : ""}`}
    >
      {card.ctaSubtext}
    </PriceText>
  );
}

function PlanFeature({ feature, highlighted }: Readonly<{ feature: FeatureItem; highlighted?: boolean }>) {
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
                className="inline-flex text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              >
                <InfoIcon className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-sm leading-relaxed">{tooltip}</TooltipContent>
          </Tooltip>
        )}
      </span>
    </li>
  );
}

/** The plan's features under their small uppercase label; `twoColumns` splits them from `lg` up. */
export function PlanFeatures({
  card,
  twoColumns = false,
}: Readonly<{ card: PricingCardView; twoColumns?: boolean }>) {
  return (
    <div className="flex flex-col gap-4">
      {card.featuresLabel && (
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted-foreground)]">
          {card.featuresLabel}
        </p>
      )}
      <ul className={`grid gap-x-8 gap-y-3 ${twoColumns ? "lg:grid-cols-2" : ""}`}>
        {card.features.map((feature, i) => (
          <PlanFeature key={i} feature={feature} highlighted={card.highlighted} />
        ))}
      </ul>
    </div>
  );
}

/** The "Best value" pill; the parent positions it on an edge. */
export function PlanBadge({ label, className = "" }: Readonly<{ label: string; className?: string }>) {
  return (
    <div
      className={`whitespace-nowrap rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-white shadow-lg ${className}`}
    >
      {label}
    </div>
  );
}

/** The handwritten "we'd start here" with its arrow; the parent positions it above the recommended plan. */
export function PlanNote({ label, className = "" }: Readonly<{ label: string; className?: string }>) {
  return (
    <div className={`pointer-events-none flex flex-col items-start whitespace-nowrap ${className}`}>
      <InkNote rotate={3}>{label}</InkNote>
      <InkArrow variant="downLeft" className="ml-1 mt-0.5 w-6" delay={0.4} />
    </div>
  );
}

/** The link to the full comparison; `href` is already the market's path. */
export function PlanCompareLink({ label, href, market = "int" }: NonNullable<PricingTierCardProps["compare"]>) {
  const className =
    "group inline-flex min-h-11 items-center text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent)]";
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
