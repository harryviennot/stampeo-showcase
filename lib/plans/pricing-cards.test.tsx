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

/** The yearly sub-label with its three figures filled in: the year's total and saving, and what the plan costs month to month. */
const billedYearly = (template: string, money: (amount: number) => string, { month, year }: { month: number; year: number }) =>
  template.replace("{price}", money(year)).replace("{saving}", money(month * 12 - year)).replace("{monthly}", money(month));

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
      const billed = billedYearly(messages.billedYearlyTotal, money, { month, year });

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
      : [money(year / 12), messages.perMonth, billedYearly(messages.billedYearlyTotal, money, { month, year })].join("|");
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

describe("the yearly card also quotes the month-to-month price", () => {
  /** What a shop would pay while the founding program is open: the founding rates, and list on Pro, which has none. */
  const FOUNDING = { starter: { month: 10, year: 96 }, growth: { month: 20, year: 192 }, pro: { month: 60, year: 576 } } as const;

  /** Every ladder the cards print, in the words of every locale and on both pages that print a plan card; the founding rates are euro ones. */
  const ROWS = catalogLocales().flatMap((locale) =>
    SURFACES.flatMap(({ namespace }) =>
      PLANS.flatMap((plan) => [
        ...(["eur", "usd"] as const).map((currency) => ({ locale, namespace, plan, currency, foundingOpen: false, ...FALLBACK_PRICING[currency].tiers[plan] })),
        { locale, namespace, plan, currency: "eur" as const, foundingOpen: true, ...FOUNDING[plan] },
      ]),
    ),
  ).map((row) => [`${row.locale} ${row.namespace} ${row.currency}${row.foundingOpen ? " founding" : ""} ${row.plan}`, row] as const);

  test.each(ROWS)("%s: the line under the price holds what the plan costs month to month, the year's total and the saving", (_name, { locale, namespace, plan, currency, foundingOpen, month, year }) => {
    const say = strictTranslator(locale, loadCatalog(locale, "pricing.json"), namespace);
    const money = (amount: number) => formatMoney(amount, currency, locale);
    const { subLabel } = cardPriceProps(FALLBACK_PRICING[currency], plan, "year", foundingOpen, locale, say);

    expect(subLabel).toContain(money(month));
    expect(subLabel).toContain(money(year));
    expect(subLabel).toContain(money(month * 12 - year));
  });

  test.each(catalogLocales().flatMap((locale) => SURFACES.map(({ namespace }) => [`${locale} ${namespace}`, locale, namespace] as const)))(
    "%s: the monthly view says only that it is billed monthly",
    (_name, locale, namespace) => {
      const say = strictTranslator(locale, loadCatalog(locale, "pricing.json"), namespace);

      for (const plan of PLANS) {
        expect(cardPriceProps(FALLBACK_PRICING.eur, plan, "month", false, locale, say).subLabel).toBe(messagesOf(locale, namespace).billedMonthly);
      }
    },
  );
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
