import { COMPETITOR_FACTS } from "../compare/facts";

/**
 * The price rule for blog posts: a post never types a Stampeo price, because
 * prices change. It names the plans (Starter, Growth, Pro) and links the pricing
 * page; a competitor's prices are fine when its name is next to them.
 *
 * The rule fails closed. A sentence with an amount is a Stampeo price when it
 * says Stampeo, "we", "us" or "our", names a plan nobody owns ("its Starter plan"
 * is someone else's), opens on a plan noun ("Plans start at …"), or gives a
 * recurring price on a line that names no competitor. A sentence that continues
 * one about Stampeo ("It starts at …") is one too, unless it names a competitor
 * and owns the price ("Loopy lists its Starter plan at …"). So is a table row about
 * Stampeo or an amount under a Stampeo column. Only a competitor or a named
 * source makes a sentence someone else's: platforms such as Apple Wallet do not.
 */

export interface PriceFinding {
  /** 1-based line of the post, front matter included. */
  line: number;
  sentence: string;
}

interface Wording {
  /** A currency symbol next to a digit, or an amount followed by a currency word or ISO code. */
  money: RegExp;
  /** A sentence that speaks as Stampeo without saying the name. */
  ours: RegExp;
  /** A price that is someone's: "its", "their", "Loopy's". */
  possessive: RegExp;
  /** A plan name that belongs to someone else: "its Starter plan", "Loopy's Pro" ("it's" is not a possessor). */
  ownedPlan: RegExp;
  /** A sentence that opens on a plan noun with no owner: "Plans start at …". */
  planSubject: RegExp;
  /** An amount followed, in the same clause, by a period: "$25 a month", "20 €/mois", "al año". */
  recurring: RegExp;
}

const money = (words: string) =>
  new RegExp(`[$€£]\\s?\\d|\\d\\s?[$€£]|\\d\\s?(?:${words}|USD|EUR|GBP)\\b|\\b(?:USD|EUR|GBP)\\s?\\d`);

/** An amount and the recurrence word that follows it within a clause. */
const recurring = (words: string, marker: string) =>
  new RegExp(
    `(?:[$€£]\\s?\\d[\\d.,\\s]*|\\d[\\d.,\\s]*\\s?(?:[$€£]|${words}|USD|EUR|GBP))[^.;:()]{0,25}?(?:${marker})`,
    "i"
  );

const WORDING: Record<string, Wording> = {
  en: {
    money: money("euros?|dollars?|pounds?"),
    ours: /\b(?:[Ww]e|[Oo]ur|us)\b/,
    possessive: /\b(?:[Ii]ts|[Tt]heir)\b|\b(?!(?:It|That|Here|There|What|Who|He|She|Let)['’]s)\p{Lu}[\p{L}\p{N}]*['’]s\b/u,
    ownedPlan: /\b(?:[Ii]ts|[Tt]heir)\s+(?:Starter|Growth|Pro)\b|\b(?!(?:It|That|Here|There|What|Who|He|She|Let)['’]s)\p{Lu}[\p{L}\p{N}]*['’]s\s+(?:Starter|Growth|Pro)\b/gu,
    planSubject: /^(?:the\s+)?(?:plans?|tiers?|pricing|prices?|subscriptions?)\b/i,
    recurring: recurring("euros?|dollars?|pounds?", String.raw`\b(?:a|every|each) (?:month|year)\b|\/\s?(?:mo|month|yr|year)\b|\bper (?:month|year|location)\b|\b(?:monthly|yearly|annual)\b`),
  },
  fr: {
    money: money("euros?|dollars?|livres sterling"),
    ours: /\b(?:[Nn]otre|[Nn]os|[Nn]ous)\b/,
    possessive: /\b(?:[Ss]on|[Ss]a|[Ss]es|[Ll]eurs?)\b/,
    ownedPlan: /\b(?:[Ss]on|[Ss]a|[Ss]es|[Ll]eurs?)\s+(?:(?:plans?|offres?|formules?|forfaits?|abonnements?)\s+)?(?:Starter|Growth|Pro)\b/g,
    planSubject: /^(?:les?\s+|la\s+)?(?:plans?|tarifs?|prix|formules?|abonnements?|offres?)\b/i,
    recurring: recurring("euros?|dollars?|livres sterling", String.raw`\/\s?(?:mois|an)\b|\bpar (?:mois|an)\b|\bau mois\b|\bchaque (?:mois|année)\b|\btous les mois\b|\b(?:mensuel|annuel)\w*`),
  },
  es: {
    money: money("euros?|d[oó]lares|libras"),
    ours: /\b(?:[Nn]uestr[oa]s?|[Nn]osotr[oa]s)\b/,
    possessive: /\b[Ss]us?\b/,
    ownedPlan: /\b[Ss]us?\s+(?:(?:planes|plan|ofertas?|tarifas?|niveles|nivel)\s+)?(?:Starter|Growth|Pro)\b/g,
    planSubject: /^(?:los\s+|las\s+|el\s+|la\s+)?(?:planes|plan|precios?|tarifas?|ofertas?|suscripci[oó]n)\b/i,
    recurring: recurring("euros?|d[oó]lares|libras", String.raw`\b(?:al|cada) (?:mes|año)\b|\btodos los meses\b|\/\s?(?:mes|año)\b|\bpor (?:mes|año)\b|\b(?:mensual|anual)\w*`),
  },
};

const STAMPEO = /\bStampeo\b/;
/** The plan names stay English in every locale. */
const PLAN = /\b(?:Starter|Growth|Pro)\b/;

/** The competitors and sources the posts name next to a price: every competitor with a comparison page, plus a few more. Platforms (Apple, Google) are not on it. */
const THIRD_PARTIES = [
  ...COMPETITOR_FACTS.map((competitor) => competitor.name),
  "Loopy",
  "Square",
  "Toast",
  "Clover",
  "Fivestars",
  "Belly",
  "Antavo",
  "PassKit",
  "Loyverse",
  "Loyapp",
  "Avery",
  "Treatwell",
];
const THIRD_PARTY = new RegExp(
  `\\b(?:${THIRD_PARTIES.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`
);

function wordingFor(locale: string): Wording {
  const wording = WORDING[locale];
  if (!wording) throw new Error(`blog-prices has no wording for the locale "${locale}"`);
  return wording;
}

/** A sentence ends at ". ", "! " or "? ", closing quotes and brackets included. */
const SENTENCE_END = /(?<=[.!?]["”’»)\]]*)\s+/;
/** A lead-in label: one to three capitalized words and a period ("Stamp Me.", "Stampeo."). */
const LEAD_IN = /^(?:\p{Lu}[\p{L}\p{N}'’-]*\s?){1,3}\.$/u;

/** The sentences of one line, with a lead-in label kept with the sentence it introduces. */
function sentencesOf(text: string): string[] {
  const parts = text
    .split(SENTENCE_END)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 1 && LEAD_IN.test(parts[0]) ? [`${parts[0]} ${parts[1]}`, ...parts.slice(2)] : parts;
}

/** Link targets and bare URLs, which hold words ("/us/pricing") that say nothing about who speaks. */
const TARGETS = /\]\([^)]*\)|https?:\/\/\S+/g;

/** A sentence that speaks for Stampeo: the name, "we / us / our", or a plan name that is nobody's possession. */
function namesStampeo(sentence: string, wording: Wording): boolean {
  const text = sentence.replace(TARGETS, "]");
  const unowned = text.replace(wording.ownedPlan, " ");
  return STAMPEO.test(text) || wording.ours.test(text) || PLAN.test(unowned);
}

/**
 * Whether one sentence (or table row) with an amount types a Stampeo price.
 * `line`: the line it sits on, whose competitor names speak for a recurring price
 * in a paragraph about that competitor. `afterStampeo`: the sentence before it was about Stampeo.
 */
function isStampeoPrice(sentence: string, line: string, wording: Wording, afterStampeo: boolean): boolean {
  if (!wording.money.test(sentence)) return false;
  if (namesStampeo(sentence, wording) || wording.planSubject.test(sentence)) return true;
  if (afterStampeo) return !(THIRD_PARTY.test(sentence) && wording.possessive.test(sentence));
  if (THIRD_PARTY.test(sentence)) return false;
  return wording.recurring.test(sentence) && !THIRD_PARTY.test(line);
}

const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const isSeparator = (row: string | undefined) => row !== undefined && row.includes("|") && TABLE_SEPARATOR.test(row);
const cellsOf = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

/** A component's opening tag, to its closing `>`, quotes and braces included. */
const TAG = /<[A-Z][A-Za-z0-9]*(?:"[^"]*"|'[^']*'|\{[^}]*\}|[^>"'{}])*>/g;

/**
 * The lines of a post with each opening tag that spans several lines joined into
 * one, so its attributes read as one piece of text. The tag stays on the line it
 * starts on and the lines after it keep their numbers.
 */
function joinTags(lines: string[]): string[] {
  const joined = lines.join("\n").replace(TAG, (tag) => {
    const breaks = tag.split("\n").length - 1;
    return breaks === 0 ? tag : `${tag.replace(/\s*\n\s*/g, " ")}${"\n".repeat(breaks)}`;
  });
  return joined.split("\n");
}

/** Every sentence of a post that types a Stampeo price, in the post's own words. */
export function stampeoPrices(locale: string, postLines: string[]): PriceFinding[] {
  const wording = wordingFor(locale);
  const lines = joinTags(postLines);
  const findings: PriceFinding[] = [];
  let afterStampeo = false;
  let stampeoColumns: number[] = [];
  let inTable = false;

  lines.forEach((raw, index) => {
    const line = index + 1;
    const text = raw.replace(/\*/g, "");

    const startsTable = text.includes("|") && isSeparator(lines[index + 1]);
    if (startsTable || (inTable && text.includes("|"))) {
      const cells = cellsOf(text);
      if (startsTable) {
        inTable = true;
        stampeoColumns = cells.flatMap((cell, column) => (namesStampeo(cell, wording) ? [column] : []));
      } else if (!isSeparator(text)) {
        const underStampeo = stampeoColumns.some((column) => wording.money.test(cells[column] ?? ""));
        if (underStampeo || isStampeoPrice(text, text, wording, false)) findings.push({ line, sentence: text.trim() });
      }
      return;
    }
    inTable = false;

    const heading = /^\s*#{1,6}\s/.test(text);
    for (const sentence of sentencesOf(text)) {
      if (isStampeoPrice(sentence, text, wording, afterStampeo)) findings.push({ line, sentence });
      // A heading starts a section without ending the paragraph before it.
      afterStampeo = namesStampeo(sentence, wording) || (heading && afterStampeo);
    }
  });
  return findings;
}

/**
 * Sentences that type an amount for a reason the rule cannot see, per post. Each
 * entry holds the sentences word for word and why they are not a Stampeo price.
 * The gate reads this file from the base branch, so a bot's pull request cannot add one.
 */
export const ACCEPTED_PRICES: Record<string, { sentences: string[]; why: string }> = {
  "en/apple-wallet-loyalty-card.mdx": {
    sentences: [
      'answer: "DIY with an Apple Developer account starts at $99/year plus technical work.',
      "Depends. DIY with an Apple Developer account starts at $99/year plus technical work.",
    ],
    why: "Apple's developer program fee for building a pass yourself, which no Stampeo plan includes or replaces",
  },
  "en/best-loyalty-card-system-small-business.mdx": {
    sentences: [
      "$49/month Lite, $79/month Pro, $199/month Elite, one location included and $30/month for each extra one, 30-day free trial (published prices, November 2026).",
    ],
    why: "the tier list of Stamp Me, whose paragraph opens on its name: Pro is Stamp Me's tier, not Stampeo's",
  },
  "fr/carte-fidelite-cafe.mdx": {
    sentences: [
      "Un passage supplémentaire par semaine de 20 réguliers à 5 € de ticket moyen, c'est 400 € par mois.",
    ],
    why: "a worked revenue example for a café, not a plan price",
  },
  "fr/carte-fidelite-restaurant.mdx": {
    sentences: ["Soit +7 800 € par an."],
    why: "a worked revenue example for a restaurant with 150 € more a week, not a plan price",
  },
};

/** The findings of a post that no ACCEPTED_PRICES entry covers, as `content/blog/<post>:<line>: <sentence>`. */
export function priceProblems(post: string, lines: string[]): string[] {
  const locale = post.split("/")[0];
  const accepted = ACCEPTED_PRICES[post]?.sentences ?? [];
  return stampeoPrices(locale, lines)
    .filter(({ sentence }) => !accepted.includes(sentence))
    .map(({ line, sentence }) => `content/blog/${post}:${line}: ${sentence.slice(0, 140)}`);
}
