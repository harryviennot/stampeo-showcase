import { CurrentLayout } from "./CurrentLayout";
import type { PricingCardView } from "./types";

/** Pricing layout E: not built yet, so it shows the current cards. */
export function LayoutE({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return <CurrentLayout cards={cards} />;
}
