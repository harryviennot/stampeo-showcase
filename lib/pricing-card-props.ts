import { formatMoney, yearlyCardView, type BillingInterval, type Pricing, type TierId } from "@/lib/pricing";

/** A catalog translator: a key and its values in, the words out. */
type Say = (key: string, values?: Record<string, string>) => string;

/**
 * The price block of a plan card for one cadence: the per-month figure both
 * cadences lead with, the struck-through list price while a discount runs, and
 * the lines around them. The yearly sub-label gives the year's total, what it
 * saves, and what the plan costs month to month.
 */
export function cardPriceProps(
  pricing: Pricing,
  tier: TierId,
  interval: BillingInterval,
  foundingOpen: boolean,
  locale: string,
  say: Say,
) {
  const view = yearlyCardView(pricing, tier, interval, foundingOpen);

  return {
    currency: pricing.currency,
    price: view.price,
    discount: view.discount,
    perMonthLabel: say("perMonth"),
    forLifeLabel: view.isYearly ? say("perMonth") : say("forLife"),
    subLabel: view.isYearly
      ? say("billedYearlyTotal", {
          price: formatMoney(view.yearlyTotal, pricing.currency, locale),
          saving: formatMoney(view.yearlySaving, pricing.currency, locale),
          monthly: formatMoney(view.monthlyPrice, pricing.currency, locale),
        })
      : say("billedMonthly"),
  };
}
