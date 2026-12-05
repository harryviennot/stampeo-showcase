import { PricingTierCard } from "@/components/pricing/PricingTierCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { PricingCardView } from "./types";

/** Three cards side by side from `lg`, stacked cheapest first below it; the recommended one is outlined and raised. */
export function CurrentLayout({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return (
    <ScrollReveal
      delay={200}
      className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-md lg:max-w-none mx-auto"
    >
      {cards.map(({ id, ...card }) => (
        <PricingTierCard key={id} {...card} />
      ))}
    </ScrollReveal>
  );
}
