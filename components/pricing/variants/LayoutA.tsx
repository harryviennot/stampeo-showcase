import { CurrentLayout } from "./CurrentLayout";
import type { PricingCardView } from "./types";

/** Pricing layout A: not built yet, so it shows the current cards. */
export function LayoutA({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return <CurrentLayout cards={cards} />;
}
