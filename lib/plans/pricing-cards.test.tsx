/**
 * The three plan cards on the homepage and on /pricing: what a visitor is promised
 * whichever page and market they land on. The homepage block and the pricing page
 * render the same card, so the same things hold on both.
 */

import { describe, expect, test } from "bun:test";
import { trackedBy } from "../testing/cta-recorder";
import { catalogLocales, loadCatalog, strictTranslator } from "../testing/catalogs";
import { renderIn, textOf } from "../testing/render-en";
import { cardPriceProps } from "../pricing-card-props";
import { FALLBACK_PRICING, formatMoney, type BillingInterval } from "../pricing";
import type { Market } from "../markets";

const { PricingSection } = await import("@/components/sections/PricingSection");
const { PricingPageContent } = await import("@/components/pricing/PricingPageContent");
const { PricingTierCard } = await import("@/components/pricing/PricingTierCard");

const PLANS = ["starter", "growth", "pro"] as const;
const MARKETS: Market[] = ["int", "us", "uk"];

/** Where each surface's words live in `messages/<locale>/pricing.json`. */
const SURFACES = [
  { name: "homepage", namespace: "pricing", render: (locale: string, market: Market) => renderIn(locale, <PricingSection market={market} />, { market }) },
  { name: "/pricing", namespace: "pricingPage", render: (locale: string, market: Market) => renderIn(locale, <PricingPageContent market={market} />, { market }) },
] as const;

const CASES = SURFACES.flatMap((surface) => MARKETS.map((market) => [`${surface.name} ${market}`, surface, market] as const));

const messagesOf = (locale: string, namespace: string) => loadCatalog(locale, "pricing.json")[namespace];

/** The cards of a rendered page, in order: the plan each is for and its markup, which ends with its feature list. */
function cardsOf(html: string) {
  return html
    .split('data-plan="')
    .slice(1)
    .map((card) => ({ plan: card.slice(0, card.indexOf('"')), html: card.slice(0, card.indexOf("</ul>")) }));
}

describe("Growth is the recommended plan, and only Growth", () => {
  test.each(CASES)("%s: the plans come cheapest first and Growth alone carries the badge", (_name, surface, market) => {
    const html = surface.render("en", market);
    const cards = cardsOf(html);
    const badge = messagesOf("en", surface.namespace).bestValue;

    expect(cards.map(({ plan }) => plan)).toEqual(["pricing_starter", "pricing_growth", "pricing_pro"]);
    expect(textOf(html).split(badge)).toHaveLength(2);
    expect(textOf(cards[1].html)).toContain(badge);
  });

  test.each(CASES)("%s: every card's button leads to the sign-up and is reported under its own plan", (_name, surface, market) => {
    const html = surface.render("en", market);
    const clicks = trackedBy(() => surface.render("en", market)).filter(({ trackAs }) => /^pricing_(?:starter|growth|pro)$/.test(trackAs));

    expect(clicks).toEqual(PLANS.map((plan) => ({ trackAs: `pricing_${plan}`, href: "/onboarding" })));
    for (const card of cardsOf(html)) {
      expect([...card.html.matchAll(/href="([^"]*\/onboarding)"/g)].map(([, href]) => href)).toEqual(["/en/onboarding"]);
    }
  });
});

describe("the full comparison", () => {
  test.each([
    ["en", "int", "/en/pricing#compare"],
    ["es", "int", "/es/pricing#compare"],
    ["en", "us", "/us/pricing#compare"],
    ["en", "uk", "/uk/pricing#compare"],
  ] as const)("the homepage links once to the comparison of its own market, under the cards: %s %s", (locale, market, href) => {
    const html = renderIn(locale, <PricingSection market={market} />, { market });

    expect([...html.matchAll(/href="([^"]*#compare)"/g)].map(([, found]) => found)).toEqual([href]);
  });

  test.each(MARKETS)("/pricing holds the comparison the homepage points to: %s", (market) => {
    expect(renderIn("fr", <PricingPageContent market={market} />, { market })).toContain('id="compare"');
  });
});

describe("the prices the cards print", () => {
  /** Each market is billed in one currency: the euro pages in EUR, the US page in USD. */
  const BILLED = [
    ["en", "int", "eur"],
    ["fr", "int", "eur"],
    ["en", "us", "usd"],
    ["en", "uk", "eur"],
  ] as const;

  const SURFACE_CASES = SURFACES.flatMap((surface) => BILLED.map(([locale, market, currency]) => [`${surface.name} ${locale} ${market}`, surface, locale, market, currency] as const));

  test.each(SURFACE_CASES)("%s: each card leads with its yearly plan's per-month price and spells out the year's total and saving", (_name, surface, locale, market, currency) => {
    const messages = messagesOf(locale, surface.namespace);
    const cards = cardsOf(surface.render(locale, market));
    const money = (amount: number) => formatMoney(amount, currency, locale);

    PLANS.forEach((plan, at) => {
      const { month, year } = FALLBACK_PRICING[currency].tiers[plan];
      const billed = messages.billedYearlyTotal.replace("{price}", money(year)).replace("{saving}", money(month * 12 - year));

      expect(textOf(cards[at].html)).toContain([money(year / 12), messages.perMonth, billed].join("|"));
    });
  });

  const INTERVAL_CASES = (["month", "year"] as const).flatMap((interval) =>
    SURFACES.flatMap((surface) => BILLED.map(([locale, market, currency]) => [`${interval} ${surface.name} ${locale} ${market}`, interval, surface, locale, market, currency] as const)),
  );

  /** What a card prints for a cadence: the price per month, then the line under it. */
  const printed = (interval: BillingInterval, plan: (typeof PLANS)[number], currency: "eur" | "usd", locale: string, messages: Record<string, string>) => {
    const { month, year } = FALLBACK_PRICING[currency].tiers[plan];
    const money = (amount: number) => formatMoney(amount, currency, locale);

    return interval === "month"
      ? [money(month), messages.perMonth, messages.billedMonthly].join("|")
      : [money(year / 12), messages.perMonth, messages.billedYearlyTotal.replace("{price}", money(year)).replace("{saving}", money(month * 12 - year))].join("|");
  };

  test.each(INTERVAL_CASES)("%s: switching the cadence puts that cadence's price and its line on the card", (_name, interval, surface, locale, market, currency) => {
    const messages = messagesOf(locale, surface.namespace);
    const say = strictTranslator(locale, loadCatalog(locale, "pricing.json"), surface.namespace);

    for (const plan of PLANS) {
      const card = (
        <PricingTierCard
          name={plan}
          tagline=""
          features={[]}
          cta="Start"
          ctaHref="/onboarding"
          trackAs={`pricing_${plan}`}
          {...cardPriceProps(FALLBACK_PRICING[currency], plan, interval, false, locale, say)}
        />
      );

      expect(textOf(renderIn(locale, card, { market }))).toContain(printed(interval, plan, currency, locale, messages));
    }
  });
});

describe("what the cards hold", () => {
  test.each(catalogLocales().flatMap((locale) => SURFACES.map(({ namespace }) => [`${locale} ${namespace}`, locale, namespace] as const)))(
    "%s: Starter lists 6 lines, Growth 7 and Pro 6",
    (_name, locale, namespace) => {
      const messages = messagesOf(locale, namespace);

      expect(PLANS.map((plan) => messages[plan].features.length)).toEqual([6, 7, 6]);
    },
  );
});
