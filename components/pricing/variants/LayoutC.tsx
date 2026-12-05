import { CurrentLayout } from "./CurrentLayout";
import type { PricingCardView } from "./types";

/** Pricing layout C: not built yet, so it shows the current cards. */
export function LayoutC({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return <CurrentLayout cards={cards} />;
}
