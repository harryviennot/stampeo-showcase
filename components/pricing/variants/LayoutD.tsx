import { CurrentLayout } from "./CurrentLayout";
import type { PricingCardView } from "./types";

/** Pricing layout D: not built yet, so it shows the current cards. */
export function LayoutD({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return <CurrentLayout cards={cards} />;
}
