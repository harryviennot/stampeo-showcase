import { CurrentLayout } from "./CurrentLayout";
import type { PricingCardView } from "./types";

/** Pricing layout B: not built yet, so it shows the current cards. */
export function LayoutB({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return <CurrentLayout cards={cards} />;
}
