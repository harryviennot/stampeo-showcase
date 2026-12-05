/**
 * The homepage's questions: what a shop owner reads right before the closing band, and the FAQPage data search
 * engines and answer engines read. The visible answers print the visitor's region; the structured data states the
 * page market's own prices (month to month and yearly) and trial length, with no token left in it.
 */

import { beforeEach, describe, expect, test } from "bun:test";
import { JsonLd } from "@/components/JsonLd";
import { localePath } from "../hreflang";
import { MARKETS, type Market } from "../markets";
import { getPlanCatalog } from "../plan-catalog";
import { formatMoney, monthlyEquivalent } from "../pricing";
import { elementsOf } from "../testing/element-tree";
import { COPIES, lines } from "../testing/landing-copy";
import { sectionOf } from "../testing/preview-page";
import { decodeEntities } from "../testing/render-en";
import { restoreEnvAfterEach } from "../testing/restore-env";
import { inServerLocale, mockEnglishServerTranslations } from "../testing/server-intl";
import { landingCopy } from "./copy/bundle";

await mockEnglishServerTranslations();
const { HomePage } = await import("@/components/landing-pages/pages/HomePage");

/** Every homepage: each language's international one, the US one and the UK one. */
const HOMES = [...COPIES, ["en", "uk"]] as const;

const faqOf = (locale: string, market: Market) => landingCopy(locale, market).platform.PLATFORM.faq;

/** The questions in the copy's order: the doubts a shop owner types, then what it costs, then what follows the trial. */
const QUESTIONS = 10;
const DOUBTS = { selfStamping: 5, promotionWithoutNumbers: 6, smallShop: 7 } as const;

/** The positions of the questions whose answer carries `token`. */
function answersWith(locale: string, market: Market, token: string): number[] {
  return faqOf(locale, market).items.flatMap((item, index) => (item.answer.includes(token) ? [index] : []));
}

/** The one question whose answer carries `token`, by position. */
function answerWith(locale: string, market: Market, token: string): number {
  const found = answersWith(locale, market, token);

  expect(found).toHaveLength(1);
  return found[0];
}

/** What the market's entry plan costs as the page prints it: month to month, and per month when paid yearly. */
async function entryFigures(locale: string, market: Market): Promise<{ monthly: string; yearly: string }> {
  const pricing = await getPlanCatalog(MARKETS[market].currency.code.toLowerCase());
  const { starter } = pricing.tiers;

  return {
    monthly: formatMoney(starter.month, pricing.currency, locale),
    yearly: formatMoney(monthlyEquivalent(starter.year), pricing.currency, locale),
  };
}

/** Markup read as the text it shows, tags dropped with nothing in their place. */
const plain = (html: string) => decodeEntities(html.replace(/<[^>]*>/g, "")).trim();

/** The rows of the rendered FAQ: each question and the answer under it. */
function rowsOf(html: string): Array<{ question: string; answer: string }> {
  return [...html.matchAll(/<details\b[\s\S]*?<\/details>/g)].map(([row]) => {
    const [summary, answer] = row.split("</summary>");

    return { question: plain(summary), answer: plain(answer) };
  });
}

interface FaqPage {
  "@type": string;
  mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
}

/** The FAQPage block the homepage of `market` carries, as a request in `locale` renders it. */
async function faqPage(locale: string, market: Market): Promise<FaqPage> {
  const tree = await inServerLocale(locale, () => HomePage({ market }));
  const blocks = elementsOf(tree, JsonLd)
    .map((block) => block.props.data as FaqPage)
    .filter((data) => data["@type"] === "FAQPage");

  expect(blocks).toHaveLength(1);
  return blocks[0];
}

// The catalog's baked ladder, the same for the page and for the test, whatever the shell's env points at.
restoreEnvAfterEach("NEXT_PUBLIC_API_URL");
beforeEach(() => {
  delete process.env.NEXT_PUBLIC_API_URL;
});

describe.each(COPIES)("the homepage's questions in %s (%s)", (locale, market) => {
  test("ten questions, collapsed, in the copy's order", async () => {
    const html = await sectionOf("platform", "faq", locale, market);
    const { items, title } = faqOf(locale, market);

    expect(items).toHaveLength(QUESTIONS);
    expect(rowsOf(html).map((row) => row.question)).toEqual(items.map((item) => item.question));
    expect(html).not.toMatch(/<details\b[^>]*\bopen\b/);
    expect(plain(html)).toContain(title);
  });

  test("the pricing words of the price answer link to the pricing page of the page's market", async () => {
    const html = await sectionOf("platform", "faq", locale, market);
    const { pricingLink } = faqOf(locale, market);
    const links = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].filter((link) => decodeEntities(link[2]) === pricingLink);

    expect(faqOf(locale, market).items[answerWith(locale, market, "{starterYearlyMonthly}")].answer).toContain(pricingLink);
    expect(links.map((link) => link[1])).toEqual([market === "us" ? "/us/pricing" : localePath(locale, "/pricing")]);
  });

  test("the three doubts shop owners type come before the price and the trial: buyers' doubts first, money last", () => {
    const { items } = faqOf(locale, market);
    const [stamping, promotion, smallShop] = [DOUBTS.selfStamping, DOUBTS.promotionWithoutNumbers, DOUBTS.smallShop].map((at) => items[at].answer);
    const words = [stamping, promotion, smallShop].map((answer) => answer.split(/\s+/).length);

    expect(answerWith(locale, market, "{starterYearlyMonthly}")).toBe(QUESTIONS - 2);
    expect(answersWith(locale, market, "{trialDays}")).toEqual([DOUBTS.smallShop, QUESTIONS - 1]);
    expect(words.filter((count) => count < 30 || count > 70)).toEqual([]);
    expect([stamping, promotion].some((answer) => /\{\w+\}/.test(answer))).toBe(false);
    expect(smallShop).toContain("{starterPrice}");
    expect(smallShop).not.toContain(faqOf(locale, market).pricingLink);
  });

  test("names nothing that is coming later", () => {
    const words = lines(faqOf(locale, market), "").map((line) => line.value);

    expect(words.filter((line) => /\b(?:soon|coming)\b|bientôt|prochainement|\bpronto\b|próximamente|wkrótce|niedługo/i.test(line))).toEqual([]);
  });
});

test("the US questions say punch card and register, as US shop owners do; the international ones never say punch", () => {
  const us = lines(faqOf("en", "us"), "").map((line) => line.value).join(" ");
  const int = lines(faqOf("en", "int"), "").map((line) => line.value).join(" ");

  expect(us).toMatch(/punch card/i);
  expect(us).toMatch(/\bregister\b/);
  expect(int).not.toMatch(/punch/i);
  expect(faqOf("en", "us").items[DOUBTS.smallShop].answer).toMatch(/paper punch cards/i);
  expect(faqOf("en", "int").items[DOUBTS.smallShop].answer).toMatch(/paper cards/i);
});

describe.each(HOMES)("the FAQPage data of the %s homepage (%s)", (locale, market) => {
  test("states the questions and answers the page shows in that market, with every token filled", async () => {
    const data = await faqPage(locale, market);
    const shown = rowsOf(await sectionOf("platform", "faq", locale, market === "uk" ? "int" : market));

    expect(data.mainEntity.map((entity) => ({ question: entity.name, answer: entity.acceptedAnswer.text }))).toEqual(shown);
    expect(data.mainEntity).toHaveLength(QUESTIONS);
    expect(JSON.stringify(data)).not.toMatch(/\{\w+\}/);
  });

  test("the price answer quotes both prices of the market's currency, month to month and per month when paid yearly, and the small-shop answer the first", async () => {
    const { currency } = MARKETS[market];
    const { monthly, yearly } = await entryFigures(locale, market);
    const price = answerWith(locale, market, "{starterYearlyMonthly}");
    const data = await faqPage(locale, market);
    const shown = rowsOf(await sectionOf("platform", "faq", locale, market === "uk" ? "int" : market));
    const answers = (at: number) => [data.mainEntity[at].acceptedAnswer.text, shown[at].answer];

    for (const answer of answers(price)) expect([answer.includes(monthly), answer.includes(yearly)]).toEqual([true, true]);
    for (const answer of answers(DOUBTS.smallShop)) expect(answer).toContain(monthly);
    expect(monthly).not.toBe(yearly);
    expect(JSON.stringify(data)).toContain(currency.symbol);
    expect(JSON.stringify(data)).not.toContain(currency.symbol === "$" ? "€" : "$");
  });

  test("gives the market's trial length wherever it is told, and no other count of days", async () => {
    const { monthly, yearly } = await entryFigures(locale, market);
    const data = await faqPage(locale, market);
    const told = answersWith(locale, market, "{trialDays}");

    expect(told).toHaveLength(2);
    for (const at of told) {
      const answer = data.mainEntity[at].acceptedAnswer.text.replaceAll(monthly, "").replaceAll(yearly, "");

      expect(answer.match(/\d+/g)).toEqual([String(MARKETS[market].trialDays)]);
    }
  });
});
