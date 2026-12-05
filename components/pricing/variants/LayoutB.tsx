import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  PlanCompare,
  PlanCta,
  PlanFeatures,
  PlanNote,
  PlanPrice,
  PlanTrialLine,
  type Tone,
} from "./parts-l1";
import type { PricingCardView } from "./types";

// Warm sand for the quiet headers: the site's sand stamp colour thinned into the paper.
const SAND_HEADER = "bg-[color-mix(in_srgb,var(--stamp-sand)_22%,var(--cream))]";

/**
 * One plan as a header band over a white body. From `lg` the four zones (header,
 * CTA, features, compare) are rows of the shared grid, so they line up across
 * the three cards whatever the copy's length.
 */
function BandCard({ card }: Readonly<{ card: PricingCardView }>) {
  const hot = Boolean(card.highlighted);
  const headTone: Tone = hot ? "orange" : "sand";
  const annotated = hot && card.annotationLabel;

  return (
    <div
      className={`relative flex flex-col rounded-3xl border-[1.5px] bg-white lg:row-span-4 lg:grid lg:grid-rows-subgrid ${
        hot
          ? "border-[var(--accent-hover)] shadow-[0_24px_48px_-24px_rgb(249_115_22/0.5)]"
          : "border-[var(--border)]"
      } ${annotated ? "mt-16 lg:mt-0" : ""}`}
    >
      {hot && card.badgeLabel && (
        <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2">
          <div className="whitespace-nowrap rounded-full bg-[var(--near-black)] px-4 py-1.5 text-xs font-bold text-[var(--cream)] shadow-lg">
            {card.badgeLabel}
          </div>
        </div>
      )}
      {annotated && <PlanNote label={card.annotationLabel!} />}

      <div
        className={`flex flex-col gap-3 rounded-t-[1.35rem] px-7 pb-6 pt-8 lg:px-8 ${
          hot ? "bg-[var(--accent-hover)] text-white" : `${SAND_HEADER} text-[var(--foreground)]`
        }`}
      >
        <h3 className="text-h3">{card.name}</h3>
        <p className={`text-sm font-medium leading-5 ${hot ? "text-white" : "text-[var(--near-black)]/70"}`}>
          {card.tagline}
        </p>
        <PlanPrice card={card} tone={headTone} />
      </div>

      <div className="flex flex-col gap-2 px-7 pt-6 lg:px-8">
        <PlanCta card={card} kind={hot ? "ink" : "outline"} />
        <PlanTrialLine card={card} tone="paper" />
      </div>

      <PlanFeatures card={card} tone="paper" accentChecks={hot} className="px-7 pt-7 lg:px-8" />

      <PlanCompare card={card} tone="paper" className="mx-7 mb-3 mt-5 border-t border-[var(--border)] pt-1.5 lg:mx-8" />
    </div>
  );
}

/** Pricing layout B: every plan is a header band over a body, the recommended one in solid orange. */
export function LayoutB({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return (
    <ScrollReveal
      delay={200}
      className="mx-auto grid max-w-md grid-cols-1 gap-6 lg:max-w-none lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr_auto] lg:gap-x-8 lg:gap-y-0"
    >
      {cards.map((card) => (
        <BandCard key={card.id} card={card} />
      ))}
    </ScrollReveal>
  );
}
