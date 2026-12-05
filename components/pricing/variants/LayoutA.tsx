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

/** The recommended card is dark ink, taller than its neighbours on desktop; the other two are light with a hairline. */
function InkCard({ card }: Readonly<{ card: PricingCardView }>) {
  const ink = Boolean(card.highlighted);
  const tone: Tone = ink ? "ink" : "paper";
  const annotated = ink && card.annotationLabel;

  const surface = ink
    ? "z-10 bg-[var(--near-black)] text-[var(--cream)] shadow-[0_32px_64px_-28px_rgb(25_18_16/0.65)] lg:-mt-4 lg:-mb-4 lg:pt-12 lg:pb-12"
    : "border border-[var(--border)] bg-white";

  return (
    <div className={`relative flex flex-col rounded-3xl p-7 lg:p-8 ${surface} ${annotated ? "mt-16" : ""}`}>
      {ink && card.badgeLabel && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="whitespace-nowrap rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-bold text-white shadow-lg">
            {card.badgeLabel}
          </div>
        </div>
      )}
      {annotated && <PlanNote label={card.annotationLabel!} />}

      <div className="flex flex-col gap-3">
        <h3 className="text-h3">{card.name}</h3>
        {/* Two lines tall on desktop so the price and the CTA line up across cards. */}
        <p className={`text-sm font-medium leading-5 lg:min-h-10 ${ink ? "text-[var(--cream)]/65" : "text-[var(--muted-foreground)]"}`}>
          {card.tagline}
        </p>
        <PlanPrice card={card} tone={tone} />
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <PlanCta card={card} kind={ink ? "keycap-on-ink" : "outline"} />
        <PlanTrialLine card={card} tone={tone} />
      </div>

      <PlanFeatures card={card} tone={tone} className="mt-7 flex-1" />

      <PlanCompare
        card={card}
        tone={tone}
        className={`mt-5 border-t pt-1.5 ${ink ? "border-white/15" : "border-[var(--border)]"}`}
      />
    </div>
  );
}

/** Pricing layout A: Growth in ink with the orange keycap, Starter and Pro quiet and light. */
export function LayoutA({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return (
    <ScrollReveal
      delay={200}
      className="mx-auto grid max-w-md grid-cols-1 items-stretch gap-6 lg:max-w-none lg:grid-cols-3 lg:gap-8"
    >
      {cards.map((card) => (
        <InkCard key={card.id} card={card} />
      ))}
    </ScrollReveal>
  );
}
