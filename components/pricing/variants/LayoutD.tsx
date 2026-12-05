import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  PlanCompare,
  PlanCta,
  PlanFeatures,
  PlanPrice,
  PlanTrialLine,
} from "./parts-l1";
import type { PricingCardView } from "./types";

// Warm glow from the top edge over the cream surface, behind the featured card's orange frame.
const FEATURED_SURFACE =
  "[background:radial-gradient(70%_90%_at_20%_0%,rgb(249_115_22/0.16),transparent_70%),linear-gradient(180deg,rgb(249_115_22/0.05),transparent_70%),var(--cream)]";

/** The recommended plan as one wide card: the offer on the left, what it includes on the right. */
function FeaturedCard({ card }: Readonly<{ card: PricingCardView }>) {
  return (
    <div
      className={`grid grid-cols-1 gap-8 rounded-3xl border-2 border-[var(--accent)] p-7 shadow-[0_24px_48px_-24px_rgb(249_115_22/0.5)] lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-12 lg:p-10 ${FEATURED_SURFACE}`}
    >
      <div className="flex flex-col">
        {card.badgeLabel && (
          <span className="mb-4 w-fit rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-white shadow-md shadow-[var(--accent)]/25">
            {card.badgeLabel}
          </span>
        )}
        <h3 className="text-h3">{card.name}</h3>
        <p className="mt-2 text-sm font-medium leading-5 text-[var(--muted-foreground)]">{card.tagline}</p>
        <div className="mt-4">
          <PlanPrice card={card} tone="paper" size="lg" />
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <PlanCta card={card} kind="keycap" />
          <PlanTrialLine card={card} tone="paper" />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-5 border-t border-[var(--accent)]/25 pt-7 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
        <PlanFeatures card={card} tone="paper" columns accentChecks />
        <PlanCompare card={card} tone="paper" />
      </div>
    </div>
  );
}

/**
 * A plan that is not the recommended one: smaller price, outline CTA, compact
 * list. From `lg` its five zones are rows of the pair's grid, so the two cards
 * line up whatever the tagline's length.
 */
function QuietCard({ card }: Readonly<{ card: PricingCardView }>) {
  return (
    <div className="flex flex-col rounded-3xl border border-[var(--border)] bg-white p-6 lg:row-span-5 lg:grid lg:grid-rows-subgrid lg:p-7">
      <div>
        <h3 className="text-h3">{card.name}</h3>
        <p className="mt-2 text-sm font-medium leading-5 text-[var(--muted-foreground)]">{card.tagline}</p>
      </div>
      <div className="mt-3">
        <PlanPrice card={card} tone="paper" size="sm" />
      </div>
      <div className="mt-5 flex flex-col gap-2">
        <PlanCta card={card} kind="outline" height="h-11 text-sm" />
        <PlanTrialLine card={card} tone="paper" />
      </div>
      <PlanFeatures card={card} tone="paper" compact className="mt-6" />
      <PlanCompare card={card} tone="paper" className="mt-4 border-t border-[var(--border)] pt-1.5" />
    </div>
  );
}

/** Pricing layout D: Growth as one wide card on top, Starter and Pro as two quiet cards under it. */
export function LayoutD({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  const featured = cards.find((card) => card.highlighted) ?? cards[0];
  const others = cards.filter((card) => card !== featured);

  return (
    // lg:-mt-14 takes back the headroom the toggle keeps for the margin note, which this layout has no use for.
    <ScrollReveal delay={200} className="mx-auto flex max-w-md flex-col gap-6 lg:-mt-14 lg:max-w-5xl lg:gap-8">
      <FeaturedCard card={featured} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_1fr_auto] lg:gap-x-8 lg:gap-y-0">
        {others.map((card) => (
          <QuietCard key={card.id} card={card} />
        ))}
      </div>
    </ScrollReveal>
  );
}
