"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  PlanBadge,
  PlanCompareLink,
  PlanCta,
  PlanFeatures,
  PlanNote,
  PlanPrice,
  PlanTrial,
} from "./parts-l2";
import type { PricingCardView } from "./types";

/** Quiet rows in a muted cream; the recommended plan's row is white, ringed in orange, and holds the only filled CTA. */
const QUIET_ROW = "border border-[var(--border)] bg-[var(--background-subtle)]";
const BRIGHT_ROW =
  "z-10 mt-14 border-2 border-[var(--accent)] bg-white shadow-[0_24px_48px_-28px_rgb(249_115_22/0.55)]";

function PlanRow({ card, badgeLabel, annotationLabel }: Readonly<{ card: PricingCardView; badgeLabel?: string; annotationLabel?: string }>) {
  const { highlighted } = card;
  return (
    <div
      className={`relative grid rounded-3xl md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${highlighted ? BRIGHT_ROW : QUIET_ROW}`}
    >
      {highlighted && badgeLabel && <PlanBadge label={badgeLabel} className="absolute -top-4 left-7 md:left-9" />}
      {highlighted && annotationLabel && (
        <PlanNote label={annotationLabel} className="absolute bottom-full left-44 mb-3 md:left-52" />
      )}

      {/* Left: the identity and the price, the same width in every row so the prices line up. */}
      <div className="flex flex-col gap-3 p-7 md:p-9">
        <h3 className="text-h3">{card.name}</h3>
        <p className="text-sm font-medium leading-5 text-[var(--muted-foreground)] md:min-h-10">{card.tagline}</p>
        <PlanPrice card={card} />
        <div className="mt-3 flex flex-col gap-2">
          <PlanCta card={card} />
          <PlanTrial card={card} />
        </div>
      </div>

      {/* Right: what the plan adds; a hairline above it on a phone, beside it from md. */}
      <div
        className={`flex flex-col justify-between gap-5 border-t p-7 md:border-l md:border-t-0 md:p-9 md:pl-10 ${highlighted ? "border-[var(--accent)]/25" : "border-[var(--border)]"}`}
      >
        <PlanFeatures card={card} twoColumns />
        {card.compare && (
          <div>
            <PlanCompareLink {...card.compare} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Pricing layout C: one wide row per plan, cheapest first; on a phone each row is a card in the same order. */
export function LayoutC({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return (
    <ScrollReveal
      delay={200}
      className="mx-auto flex max-w-md flex-col gap-5 md:max-w-[1080px] md:gap-6"
    >
      {cards.map((card) => (
        <PlanRow
          key={card.id}
          card={card}
          badgeLabel={card.badgeLabel}
          annotationLabel={card.annotationLabel}
        />
      ))}
    </ScrollReveal>
  );
}
