/**
 * The three plan cards on the homepage and on /pricing: what a visitor is promised
 * whichever page and market they land on. The homepage block and the pricing page
 * render the same card, so the same things hold on both.
 */

import { describe, expect, test } from "bun:test";
import { trackedBy } from "../testing/cta-recorder";
import { catalogLocales, loadCatalog } from "../testing/catalogs";
import { renderIn, textOf } from "../testing/render-en";
import { marketPath, type Market } from "../markets";

const { PricingSection } = await import("@/components/sections/PricingSection");
const { PricingPageContent } = await import("@/components/pricing/PricingPageContent");

const PLANS = ["starter", "growth", "pro"] as const;
const MARKETS: Market[] = ["int", "us", "uk"];

/** Where each surface's words live in `messages/<locale>/pricing.json`. */
const SURFACES = [
  { name: "homepage", namespace: "pricing", render: (locale: string, market: Market) => renderIn(locale, <PricingSection market={market} />, { market }) },
  { name: "/pricing", namespace: "pricingPage", render: (locale: string, market: Market) => renderIn(locale, <PricingPageContent market={market} />, { market }) },
] as const;

const CASES = SURFACES.flatMap((surface) => MARKETS.map((market) => [`${surface.name} ${market}`, surface, market] as const));

const bestValue = (locale: string, namespace: string): string => loadCatalog(locale, "pricing.json")[namespace].bestValue;

/** The cards of a rendered page, in order: the plan each is for, and whether its button is the filled one. */
function cardsOf(html: string) {
  return html
    .split('data-plan="')
    .slice(1)
    .map((card) => ({ plan: card.slice(0, card.indexOf('"')), html: card, filledButton: card.includes('data-cta="filled"') }));
}

describe("Growth is the recommended plan, and only Growth", () => {
  test.each(CASES)("%s: the plans come cheapest first, Growth alone carries the badge and the filled button", (_name, surface, market) => {
    const html = surface.render("en", market);
    const cards = cardsOf(html);
    const badge = bestValue("en", surface.namespace);

    expect(cards.map(({ plan }) => plan)).toEqual(["pricing_starter", "pricing_growth", "pricing_pro"]);
    expect(cards.map(({ filledButton }) => filledButton)).toEqual([false, true, false]);
    expect(textOf(html).split(badge)).toHaveLength(2);
    expect(textOf(cards[1].html)).toContain(badge);
  });

  test.each(CASES)("%s: every button leads to the sign-up and is reported under its own plan", (_name, surface, market) => {
    const clicks = trackedBy(() => surface.render("en", market)).filter(({ trackAs }) => /^pricing_(?:starter|growth|pro)$/.test(trackAs));

    expect(clicks).toEqual(PLANS.map((plan) => ({ trackAs: `pricing_${plan}`, href: "/onboarding" })));
  });
});

describe("the full comparison", () => {
  test.each(MARKETS)("the homepage links to its own market's comparison once, under the cards: %s", (market) => {
    const html = renderIn("fr", <PricingSection market={market} />, { market });
    const links = [...html.matchAll(/href="([^"]*#compare)"/g)].map(([, href]) => href);

    expect(links).toEqual([`${marketPath(market, "/pricing")}#compare`]);
  });

  test.each(MARKETS)("/pricing holds the comparison the homepage points to: %s", (market) => {
    expect(renderIn("fr", <PricingPageContent market={market} />, { market })).toContain('id="compare"');
  });
});

describe("what the cards hold", () => {
  /** The strip that listed what every plan includes, in each language; it is gone, the cards carry what sets them apart. */
  const EVERY_PLAN_STRIP: Record<string, string> = {
    en: "Included in every plan",
    fr: "Inclus dans chaque plan",
    es: "Incluido en todos los planes",
    pl: "W każdym planie",
  };

  test.each(CASES.flatMap(([name, surface, market]) => Object.keys(EVERY_PLAN_STRIP).map((locale) => [`${name} ${locale}`, surface, market, locale] as const)))(
    "%s: no every-plan strip above the cards",
    (_name, surface, market, locale) => {
      expect(textOf(surface.render(locale, market))).not.toContain(EVERY_PLAN_STRIP[locale]);
    },
  );

  test.each(catalogLocales().flatMap((locale) => SURFACES.map(({ namespace }) => [`${locale} ${namespace}`, locale, namespace] as const)))(
    "%s: Starter lists 6 lines, Growth 7 and Pro 6",
    (_name, locale, namespace) => {
      const messages = loadCatalog(locale, "pricing.json")[namespace];

      expect(PLANS.map((plan) => messages[plan].features.length)).toEqual([6, 7, 6]);
    },
  );
});
