import type { PricingTierCardProps } from "@/components/pricing/PricingTierCard";
import type { TierId } from "@/lib/pricing";

/** One plan as every pricing layout receives it: the card's props, plus which plan it is. */
export type PricingCardView = PricingTierCardProps & { id: TierId };

/** A way of laying out the three plans under the billing toggle. */
export type PricingLayout = (props: Readonly<{ cards: PricingCardView[] }>) => React.ReactNode;
