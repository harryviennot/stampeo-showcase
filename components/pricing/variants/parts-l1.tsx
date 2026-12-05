"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MarketLink } from "@/components/market/MarketLink";
import { PriceText } from "@/components/market/PriceText";
import { CTAButton } from "@/components/ui/CTAButton";
import { InkArrow, InkNote } from "@/components/ui/InkAnnotation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowRightIcon, CheckIcon, InfoIcon } from "@/components/icons";
import { getDiscountedPrice, type FeatureItem } from "@/components/pricing/PricingTierCard";
import { useCtaTracking } from "@/hooks/use-cta-tracking";
import { formatMoney } from "@/lib/pricing";
import type { PricingCardView } from "./types";

/** What a card surface needs from its text: `paper` on light, `sand` on the sand band, `ink` on the dark card, `orange` on the accent band. */
export type Tone = "paper" | "sand" | "ink" | "orange";

const TONES: Record<Tone, { text: string; muted: string; strike: string; check: string; info: string; rule: string; hover: string }> = {
  paper: {
    text: "text-[var(--foreground)]",
    muted: "text-[var(--muted-foreground)]",
    strike: "text-[var(--muted-foreground)]",
    check: "text-[var(--muted-foreground)]",
    info: "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
    rule: "border-[var(--border)]",
    hover: "hover:text-[var(--accent)]",
  },
  sand: {
    text: "text-[var(--foreground)]",
    muted: "text-[var(--near-black)]/70",
    strike: "text-[var(--near-black)]/55",
    check: "text-[var(--muted-foreground)]",
    info: "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
    rule: "border-[var(--border)]",
    hover: "hover:text-[var(--accent)]",
  },
  ink: {
    text: "text-[var(--cream)]",
    muted: "text-[var(--cream)]/65",
    strike: "text-[var(--cream)]/50",
    check: "text-[var(--accent)]",
    info: "text-[var(--cream)]/60 hover:text-[var(--cream)]",
    rule: "border-white/15",
    hover: "hover:text-[var(--accent)]",
  },
  orange: {
    text: "text-white",
    muted: "text-white",
    strike: "text-white/80",
    check: "text-white",
    info: "text-white/80 hover:text-white",
    rule: "border-white/30",
    hover: "hover:text-white",
  },
};

const PRICE_SIZES = { sm: "text-3xl", md: "text-4xl", lg: "text-5xl" } as const;

/** Price, the yearly line and, while a founding discount runs, the struck-through list price. */
export function PlanPrice({
  card,
  tone,
  size = "md",
}: Readonly<{ card: PricingCardView; tone: Tone; size?: keyof typeof PRICE_SIZES }>) {
  const locale = useLocale();
  const { price, discount, currency, perMonthLabel, forLifeLabel, subLabel } = card;
  const discounted = discount ? getDiscountedPrice(price, discount) : undefined;
  const showDiscount = discounted !== undefined && discounted < price;
  const t = TONES[tone];
  const amountClass = `${PRICE_SIZES[size]} font-bold tracking-tight`;

  return (
    <div className="flex flex-col gap-1">
      {showDiscount ? (
        <>
          <PriceText className={`text-base font-semibold line-through ${t.strike}`}>
            {formatMoney(price, currency, locale)}
          </PriceText>
          <div className="flex items-baseline gap-1">
            <PriceText className={amountClass}>{formatMoney(discounted, currency, locale)}</PriceText>
            <span className={`text-base font-semibold ${t.muted}`}>{forLifeLabel ?? perMonthLabel}</span>
          </div>
        </>
      ) : (
        <div className="flex items-baseline gap-1">
          <PriceText className={amountClass}>{formatMoney(price, currency, locale)}</PriceText>
          <span className={`text-base font-semibold ${t.muted}`}>{perMonthLabel}</span>
        </div>
      )}
      {subLabel && (
        <PriceText as="p" className={`text-sm font-medium ${t.muted}`}>
          {subLabel}
        </PriceText>
      )}
    </div>
  );
}

function FeatureRow({
  feature,
  tone,
  compact,
  accentChecks,
}: Readonly<{ feature: FeatureItem; tone: Tone; compact?: boolean; accentChecks?: boolean }>) {
  const text = typeof feature === "string" ? feature : feature.text;
  const tooltip = typeof feature === "string" ? undefined : feature.tooltip;
  const t = TONES[tone];

  return (
    <li className={`flex items-start gap-2.5 leading-snug text-pretty ${compact ? "text-sm" : "text-[15px]"}`}>
      <CheckIcon
        weight="bold"
        className={`mt-[3px] h-4 w-4 shrink-0 ${accentChecks ? "text-[var(--accent)]" : t.check}`}
      />
      <span className="flex items-center gap-1.5">
        {text}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="Info" className={`inline-flex transition-colors ${t.info}`}>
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

/** The small uppercase label and the feature list under it; `columns` splits the list in two from `xl`. */
export function PlanFeatures({
  card,
  tone,
  compact,
  columns,
  accentChecks,
  className = "",
}: Readonly<{
  card: PricingCardView;
  tone: Tone;
  compact?: boolean;
  columns?: boolean;
  accentChecks?: boolean;
  className?: string;
}>) {
  const t = TONES[tone];
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {card.featuresLabel && (
        <p className={`text-xs font-bold uppercase tracking-widest ${t.muted}`}>{card.featuresLabel}</p>
      )}
      <ul
        className={
          columns
            ? "grid grid-cols-1 gap-x-8 gap-y-2.5 xl:grid-cols-2 xl:gap-y-4"
            : `flex flex-col ${compact ? "gap-2" : "gap-2.5"}`
        }
      >
        {card.features.map((feature, i) => (
          <FeatureRow key={i} feature={feature} tone={tone} compact={compact} accentChecks={accentChecks} />
        ))}
      </ul>
    </div>
  );
}

/** The link to the full comparison; a `#id` href stays on the page, anything else is market-aware. */
export function PlanCompare({ card, tone, className = "" }: Readonly<{ card: PricingCardView; tone: Tone; className?: string }>) {
  const { compare } = card;
  if (!compare) return null;
  const t = TONES[tone];
  const linkClass = `group inline-flex min-h-11 items-center text-sm font-semibold transition-colors ${t.text} ${t.hover}`;
  const content = (
    <span>
      {compare.label}
      <ArrowRightIcon
        weight="bold"
        className="ml-1.5 inline h-3.5 w-3.5 align-[-1px] transition-transform group-hover:translate-x-0.5"
      />
    </span>
  );

  return (
    <div className={className}>
      {compare.href.startsWith("#") ? (
        <a href={compare.href} className={linkClass}>
          {content}
        </a>
      ) : (
        <MarketLink market={compare.market ?? "int"} href={compare.href} className={linkClass}>
          {content}
        </MarketLink>
      )}
    </div>
  );
}

/** The trial line under a CTA. */
export function PlanTrialLine({ card, tone }: Readonly<{ card: PricingCardView; tone: Tone }>) {
  if (!card.ctaSubtext) return null;
  return (
    <PriceText as="p" className={`text-center text-xs ${TONES[tone].muted}`}>
      {card.ctaSubtext}
    </PriceText>
  );
}

export type CtaKind = "keycap" | "keycap-on-ink" | "ink" | "outline";

// A cream ledge and frame so the keycap still reads on the dark card; important because the keycap's own rule is unlayered.
const KEYCAP_ON_INK =
  "border-[var(--cream)]! shadow-[0_3px_0_var(--cream)]! hover:shadow-[0_4px_0_var(--cream)]! active:shadow-[0_0_0_var(--cream)]!";

function OutlineCta({ card, className }: Readonly<{ card: PricingCardView; className: string }>) {
  const onClick = useCtaTracking(card.trackAs, card.ctaHref);
  return (
    <Link
      href={card.ctaHref}
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center justify-center rounded-full border-2 border-[var(--foreground)]/25 px-6 font-semibold text-[var(--foreground)] transition-all hover:border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-white ${className}`}
    >
      <span>{card.cta}</span>
    </Link>
  );
}

function InkCta({ card, className }: Readonly<{ card: PricingCardView; className: string }>) {
  const onClick = useCtaTracking(card.trackAs, card.ctaHref);
  return (
    <Link
      href={card.ctaHref}
      onClick={onClick}
      className={`keycap mb-[3px] flex w-full cursor-pointer items-center justify-center rounded-full bg-[var(--near-black)] px-6 font-semibold text-white ${className}`}
    >
      <span>{card.cta}</span>
    </Link>
  );
}

/**
 * The card's CTA. `keycap` is the site's orange keycap (CTAButton, which sends
 * the click); `ink` is the same button in ink; `outline` is the quiet one.
 */
export function PlanCta({
  card,
  kind,
  height = "h-12 text-[15px]",
}: Readonly<{ card: PricingCardView; kind: CtaKind; height?: string }>) {
  if (kind === "outline") return <OutlineCta card={card} className={height} />;
  if (kind === "ink") return <InkCta card={card} className={height} />;
  return (
    <CTAButton
      label={card.cta}
      href={card.ctaHref}
      trackAs={card.trackAs}
      size="md"
      showArrow={false}
      keycap
      className={`mb-[3px] w-full ${kind === "keycap-on-ink" ? KEYCAP_ON_INK : ""}`}
    />
  );
}

/** The margin note over the recommended card; its arrow ends just above the badge on the top edge. */
export function PlanNote({ label }: Readonly<{ label: string }>) {
  return (
    <div className="pointer-events-none absolute bottom-full right-0 mb-5 flex flex-col items-start">
      <InkNote rotate={3}>{label}</InkNote>
      <InkArrow variant="downLeft" className="ml-1 mt-0.5 w-6" delay={0.4} />
    </div>
  );
}
