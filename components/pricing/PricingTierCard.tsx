"use client";

import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { formatMoney } from "@/lib/pricing";
import { PriceText } from "@/components/market/PriceText";
import { CTAButton } from "@/components/ui/CTAButton";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { InkArrow, InkNote } from "@/components/ui/InkAnnotation";
import { CheckIcon, InfoIcon } from "@/components/icons";
import type { CTALocation } from "@/lib/analytics";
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
  /** The tier the page recommends: a dark ink card, raised on desktop, with the only filled CTA of the three cards. */
  highlighted?: boolean;
  /** Pill on the top edge of the highlighted card ("Best value"). */
  badgeLabel?: string;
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


/** What the text of a card needs: `paper` on the light cards, `ink` on the dark recommended one. */
const TONES = {
  paper: {
    muted: "text-[var(--muted-foreground)]",
    strike: "text-[var(--muted-foreground)]",
    check: "text-[var(--muted-foreground)]",
    info: "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
  },
  ink: {
    muted: "text-[var(--cream)]/65",
    strike: "text-[var(--cream)]/50",
    check: "text-[var(--accent)]",
    info: "text-[var(--cream)]/60 hover:text-[var(--cream)]",
  },
} as const;

type Tone = (typeof TONES)[keyof typeof TONES];

function FeatureListItem({ feature, tone }: Readonly<{ feature: FeatureItem; tone: Tone }>) {
  const text = typeof feature === "string" ? feature : feature.text;
  const tooltip = typeof feature === "string" ? undefined : feature.tooltip;

  return (
    <li className="flex items-start gap-2.5 text-[15px] leading-snug text-pretty">
      <CheckIcon weight="bold" className={`mt-[3px] h-4 w-4 shrink-0 ${tone.check}`} />
      <span className="flex items-center gap-1.5">
        {text}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="Info" className={`inline-flex transition-colors ${tone.info}`}>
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

/** The quiet button of the plans that are not recommended. */
function OutlineCta({ label, href, trackAs }: Readonly<{ label: string; href: string; trackAs: CTALocation }>) {
  // Pricing clicks are the highest-intent signal on the site, so the button reports like every other CTA.
  const handleClick = useCtaTracking(trackAs, href);

  return (
    <Link
      href={href}
      onClick={handleClick}
      className="w-full flex cursor-pointer items-center justify-center rounded-full h-12 px-6 border-2 border-[var(--foreground)]/20 text-[var(--foreground)] text-[15px] font-semibold transition-all hover:border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-white"
    >
      <span>{label}</span>
    </Link>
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
  currency,
  trackAs,
  className = "",
}: PricingTierCardProps) {
  const locale = useLocale();
  const discounted = discount ? getDiscountedPrice(price, discount) : undefined;
  const showDiscount = discounted !== undefined && discounted < price;
  const annotated = Boolean(highlighted && annotationLabel);
  const tone = highlighted ? TONES.ink : TONES.paper;

  // The recommended tier is the dark ink card; on desktop it stands 16px
  // taller than its neighbours at both ends (the extra padding keeps its rows
  // level with theirs). The others are white with a hairline.
  const surface = highlighted
    ? "z-10 bg-[var(--near-black)] text-[var(--cream)] shadow-[0_32px_64px_-28px_rgb(25_18_16/0.65)] lg:-mt-4 lg:-mb-4 lg:pt-12 lg:pb-12"
    : "border border-[var(--border)] bg-white";

  // Stacked on mobile the note has no margin to sit in, so the card buys it
  // some: the grid gap alone is not tall enough for the note plus its arrow.
  const headroomClass = annotated ? "mt-16" : "";

  return (
    <div
      data-plan={trackAs}
      className={`relative flex flex-col rounded-3xl p-7 lg:p-8 transition-all duration-300 ${surface} ${headroomClass} ${className}`}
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
          above (mt-16 stacked; on desktop, the 88px each page leaves above the cards). */}
      {annotated && (
        <div className="absolute bottom-full right-0 mb-5 flex flex-col items-start pointer-events-none">
          <InkNote rotate={3}>{annotationLabel}</InkNote>
          <InkArrow variant="downLeft" className="w-6 mt-0.5 ml-1" delay={0.4} />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h3 className="text-h3">{name}</h3>
        {/* Two lines tall on desktop so the price and the CTA line up across cards. */}
        <p className={`text-sm leading-5 font-medium lg:min-h-10 ${tone.muted}`}>{tagline}</p>

        {showDiscount ? (
          <div className="flex flex-col gap-1">
            <PriceText className={`text-base font-semibold line-through ${tone.strike}`}>
              {formatMoney(price, currency, locale)}
            </PriceText>
            <div className="flex items-baseline gap-1">
              <PriceText className="text-4xl font-bold tracking-tight">
                {formatMoney(discounted, currency, locale)}
              </PriceText>
              <span className={`text-base font-semibold ${tone.muted}`}>{forLifeLabel ?? perMonthLabel}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-baseline gap-1">
            <PriceText className="text-4xl font-bold tracking-tight">
              {formatMoney(price, currency, locale)}
            </PriceText>
            <span className={`text-base font-semibold ${tone.muted}`}>{perMonthLabel}</span>
          </div>
        )}

        {subLabel && (
          <PriceText as="p" className={`text-sm font-medium -mt-2 ${tone.muted}`}>
            {subLabel}
          </PriceText>
        )}
      </div>

      {/* The recommended tier's CTA is the only filled one of the cards: a plain orange button on the ink. It keeps the
          keycap's press motion, without its frame or ledge. */}
      <div data-cta={highlighted ? "filled" : "outline"} className="mt-6 flex flex-col gap-2">
        {highlighted ? (
          <CTAButton
            label={cta}
            href={ctaHref}
            trackAs={trackAs}
            size="md"
            showArrow={false}
            keycap
            className="w-full border-transparent! shadow-none! hover:shadow-none! active:shadow-none!"
          />
        ) : (
          <OutlineCta label={cta} href={ctaHref} trackAs={trackAs} />
        )}
        {ctaSubtext && (
          <PriceText as="p" className={`text-xs text-center ${tone.muted}`}>
            {ctaSubtext}
          </PriceText>
        )}
      </div>

      <div className="mt-7 flex flex-1 flex-col gap-4">
        {featuresLabel && (
          <p className={`text-xs font-bold uppercase tracking-widest ${tone.muted}`}>{featuresLabel}</p>
        )}
        <ul className="flex flex-col gap-2.5">
          {features.map((feature, i) => (
            <FeatureListItem key={i} feature={feature} tone={tone} />
          ))}
        </ul>
      </div>
    </div>
  );
}
