/**
 * The price rule for blog posts: a post never types a Stampeo price. Prices
 * change, so a post names the plans (Starter, Growth, Pro) and links the pricing
 * page. Competitor prices are fine when the sentence names the competitor.
 */

export interface PriceFinding {
  /** 1-based line of the post, front matter included. */
  line: number;
  sentence: string;
}

/** A currency symbol next to a digit, or an amount followed by the locale's word for the currency or an ISO code. */
const money = (words: string) =>
  new RegExp(`[$€£]\\s?\\d|\\d\\s?[$€£]|\\d\\s?(?:${words}|USD|EUR|GBP)\\b|\\b(?:USD|EUR|GBP)\\s?\\d`);
const STAMPEO = /\bStampeo\b/;
/** The plan names stay English in every locale. */
const PLAN = /\b(?:Starter|Growth|Pro)\b/;
const OTHER_VENDOR = /\b(?:Loopy|Stamp Me|Square|Toast|Clover|Fivestars|Belly|Antavo|PassKit|WinStamp|Loyverse)\b/;
const OPENS_ON_VENDOR = new RegExp(`^[\\s\\-]*\\*\\*\\[?${OTHER_VENDOR.source}`);

const WORDING: Record<string, { money: RegExp; ownedPlan: RegExp; ours: RegExp }> = {
  en: {
    money: money("euros?|dollars?|pounds?"),
    ownedPlan: /\b(?:its|their)\s+(?:Starter|Growth|Pro)\b|['’]s\s+(?:Starter|Growth|Pro)\b/,
    ours: /\bour\s+(?:[\w-]+\s+){0,2}(?:plans?|pricing|prices?|tiers?|subscriptions?)\b/i,
  },
  fr: {
    money: money("euros?|dollars?|livres sterling"),
    ownedPlan: /\b(?:son|sa|ses|leurs?)\s+(?:(?:plan|offre|formule|forfait|abonnement)\s+)?(?:Starter|Growth|Pro)\b/,
    ours: /\b(?:notre|nos)\s+(?:[\p{L}'’-]+\s+){0,2}(?:plans?|tarifs?|prix|formules?|abonnements?|offres?)\b/iu,
  },
  es: {
    money: money("euros?|d[oó]lares|libras"),
    ownedPlan: /\b(?:su|sus)\s+(?:(?:plan|oferta|tarifa|nivel)\s+)?(?:Starter|Growth|Pro)\b/,
    ours: /\bnuestr[oa]s?\s+(?:[\p{L}'’-]+\s+){0,2}(?:planes|plan|precios?|tarifas?|ofertas?)\b/iu,
  },
};

const SENTENCE_END = /(?<=[.!?]["”’»)\]]*)\s+/;
const LEAD_IN = /^(?:\p{Lu}[\p{L}\p{N}'’-]*\s?){1,3}\.$/u;

function sentencesOf(text: string): string[] {
  const parts = text
    .split(SENTENCE_END)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 1 && LEAD_IN.test(parts[0]) ? [`${parts[0]} ${parts[1]}`, ...parts.slice(2)] : parts;
}

/** Every sentence of a post that types a Stampeo price, in the post's own words. */
export function stampeoPrices(locale: string, lines: string[]): PriceFinding[] {
  const wording = WORDING[locale];
  if (!wording) throw new Error(`blog-prices has no wording for the locale "${locale}"`);
  return lines.flatMap((raw, index) => {
    const vendorLine = OPENS_ON_VENDOR.test(raw);
    const text = raw.replace(/\*/g, "");
    return sentencesOf(text)
      .filter(
        (sentence) =>
          wording.money.test(sentence) &&
          (STAMPEO.test(sentence) ||
            wording.ours.test(sentence) ||
            (PLAN.test(sentence) &&
              !vendorLine &&
              !OTHER_VENDOR.test(sentence) &&
              !wording.ownedPlan.test(sentence)))
      )
      .map((sentence) => ({ line: index + 1, sentence }));
  });
}

/** Sentences that type an amount for a reason the rule cannot see, per post, with the reason. */
export const ACCEPTED_PRICES: Record<string, { sentences: string[]; why: string }> = {};

/** The findings of a post that no ACCEPTED_PRICES entry covers, as `post:line: sentence`. */
export function priceProblems(post: string, lines: string[]): string[] {
  const locale = post.split("/")[0];
  const accepted = ACCEPTED_PRICES[post]?.sentences ?? [];
  return stampeoPrices(locale, lines)
    .filter(({ sentence }) => !accepted.includes(sentence))
    .map(({ line, sentence }) => `${post}:${line}: ${sentence.slice(0, 140)}`);
}
