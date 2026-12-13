import { COMPETITOR_FACTS } from "../compare/facts";

/**
 * The price rule for blog posts: a post never types a Stampeo price, because
 * prices change. It names the plans (Starter, Growth, Pro) and links the pricing
 * page; a competitor's prices are fine when the clause that holds them names it.
 *
 * The rule fails closed, clause by clause (a clause ends at a comma, a semicolon,
 * a colon, or a word such as "while" or "than"). A clause with an amount is a
 * Stampeo price when it says Stampeo, "we", "us" or "ours", names a plan nobody
 * owns ("its Starter plan" is someone else's), or opens a sentence on a plan noun
 * ("Plans start at …"). In a paragraph that speaks as Stampeo (it says Stampeo,
 * "we", "our", "here", or it follows such a heading or sentence) every other
 * clause with an amount must name a competitor or a source itself. Elsewhere a
 * recurring amount must have a competitor named in its clause or before it in the
 * paragraph. A table row about Stampeo, or an amount under a Stampeo column, is one too.
 * Platforms such as Apple Wallet make nothing someone else's.
 */

export interface PriceFinding {
  /** 1-based line of the post, front matter included. */
  line: number;
  sentence: string;
}

interface Wording {
  /** A currency symbol next to a digit, or an amount followed by a currency word or ISO code. */
  money: RegExp;
  /** A clause that speaks as Stampeo without saying the name: "we", "us", "our", "ours" and their French and Spanish forms. */
  ours: RegExp;
  /** The paragraph speaks as Stampeo without saying the name: "here", "ici", "aquí". */
  here: RegExp;
  /** Where a sentence changes subject: punctuation, or a word like "while" or "than". */
  clauseBreak: RegExp;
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
    ours: /\b(?:[Ww]e|[Oo]urs?|us)\b/,
    here: /\b[Hh]ere\b/,
    clauseBreak: /\s*[,;:]\s+|(?:^|\s+)(?:while|whereas|but|unlike|than)\s+/i,
    ownedPlan: /\b(?:[Ii]ts|[Tt]heir)\s+(?:Starter|Growth|Pro)\b|\b(?!(?:It|That|Here|There|What|Who|He|She|Let)['’]s)\p{Lu}[\p{L}\p{N}]*['’]s\s+(?:Starter|Growth|Pro)\b/gu,
    planSubject: /^(?:the\s+)?(?:plans?|tiers?|pricing|prices?|subscriptions?)\b/i,
    recurring: recurring("euros?|dollars?|pounds?", String.raw`\b(?:a|every|each) (?:month|year)\b|\/\s?(?:mo|month|yr|year)\b|\bper (?:month|year|location)\b|\b(?:monthly|yearly|annual)\b`),
  },
  fr: {
    money: money("euros?|dollars?|livres sterling"),
    ours: /\b(?:[Nn]otre|[Nn]os|[Nn]ous)\b|(?<!\p{L})[Nn]ôtres?(?!\p{L})/u,
    here: /\b[Ii]ci\b/,
    clauseBreak: /\s*[,;:]\s+|(?:^|\s+)(?:alors que|tandis que|contrairement à|mais|que)\s+/i,
    ownedPlan: /\b(?:[Ss]on|[Ss]a|[Ss]es|[Ll]eurs?)\s+(?:(?:plans?|offres?|formules?|forfaits?|abonnements?)\s+)?(?:Starter|Growth|Pro)\b/g,
    planSubject: /^(?:les?\s+|la\s+)?(?:plans?|tarifs?|prix|formules?|abonnements?|offres?)\b/i,
    recurring: recurring("euros?|dollars?|livres sterling", String.raw`\/\s?(?:mois|an)\b|\bpar (?:mois|an)\b|\bau mois\b|\bchaque (?:mois|année)\b|\btous les mois\b|\b(?:mensuel|annuel)\w*`),
  },
  es: {
    money: money("euros?|d[oó]lares|libras"),
    ours: /\b(?:[Nn]uestr[oa]s?|[Nn]osotr[oa]s)\b/,
    here: /(?<!\p{L})[Aa]quí(?!\p{L})/u,
    clauseBreak: /\s*[,;:]\s+|(?:^|\s+)(?:mientras que|pero|a diferencia de|que)\s+/i,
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
/** A lead-in label: one to three capitalized words or one link, and a period ("Stamp Me.", "[Loopy Loyalty](/us/vs/loopy-loyalty)."). */
const LEAD_IN = /^(?:(?:\p{Lu}[\p{L}\p{N}'’-]*\s?){1,3}|\[[^\]]{1,40}\]\([^)]*\))\.$/u;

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

/** A clause that speaks for Stampeo: the name, "we / us / ours", or a plan name that is nobody's possession. */
function namesStampeo(clause: string, wording: Wording): boolean {
  const text = clause.replace(TARGETS, "]");
  const unowned = text.replace(wording.ownedPlan, " ");
  return STAMPEO.test(text) || wording.ours.test(text) || PLAN.test(unowned);
}

/** Whether a stretch of text speaks as Stampeo: it names Stampeo, says "we", "our", or "here". */
function speaksAsStampeo(text: string, wording: Wording): boolean {
  return namesStampeo(text, wording) || wording.here.test(text.replace(TARGETS, "]"));
}

/** A clause that starts on an amount ("$69 for three") carries on the one before it. */
const STARTS_ON_AMOUNT = /^\s*(?:(?:and|or|et|ou|y|o)\s+)?(?:[$€£]\s?)?\d/i;

/** What the clauses of the paragraph so far have named: a competitor, which a later clause may lean on when the paragraph does not speak as Stampeo. */
interface Paragraph {
  speaking: boolean;
  competitorSeen: boolean;
}

/** Whether a sentence types a Stampeo price, clause by clause. */
function sentenceTypesPrice(sentence: string, wording: Wording, paragraph: Paragraph): boolean {
  if (wording.money.test(sentence) && wording.planSubject.test(sentence)) return true;

  let flagged = false;
  let carried = false;
  sentence.split(wording.clauseBreak).forEach((clause) => {
    const own = THIRD_PARTY.test(clause);
    const named = own || (STARTS_ON_AMOUNT.test(clause) && carried);
    const attributed = named || (!paragraph.speaking && paragraph.competitorSeen);
    if (wording.money.test(clause)) {
      if (namesStampeo(clause, wording)) flagged = true;
      else if (!attributed && (paragraph.speaking || wording.recurring.test(clause))) flagged = true;
    }
    carried = named;
    paragraph.competitorSeen ||= own;
  });
  return flagged;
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

const HEADING = /^\s*#{1,6}\s/;

/** A run of lines that read together: a paragraph, a heading, or one line of the front matter. */
interface Block {
  lines: Array<{ line: number; text: string }>;
  heading: boolean;
}

/** The post's lines as blocks. A table is not one: its rows are read on their own. */
function blocksOf(lines: string[], isTableRow: (index: number) => boolean): Block[] {
  const frontMatterEnd = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  const blocks: Block[] = [];
  let current: Block | undefined;

  lines.forEach((raw, index) => {
    const text = raw.replace(/\*/g, "");
    const alone = (index <= frontMatterEnd && frontMatterEnd > 0) || HEADING.test(text);
    if (text.trim() === "" || isTableRow(index) || alone) current = undefined;
    if (text.trim() === "" || isTableRow(index)) return;
    if (!current) {
      current = { lines: [], heading: HEADING.test(text) };
      blocks.push(current);
    }
    current.lines.push({ line: index + 1, text });
    if (alone) current = undefined;
  });
  return blocks;
}

/** The table rows of a post, and those among them that are about Stampeo or hold an amount under a Stampeo column. */
function tableFindings(lines: string[], wording: Wording): { rows: Set<number>; findings: PriceFinding[] } {
  const rows = new Set<number>();
  const findings: PriceFinding[] = [];
  let stampeoColumns: number[] = [];
  let inTable = false;

  lines.forEach((raw, index) => {
    const text = raw.replace(/\*/g, "");
    const startsTable = text.includes("|") && isSeparator(lines[index + 1]);
    if (!startsTable && !(inTable && text.includes("|"))) {
      inTable = false;
      return;
    }
    rows.add(index);
    const cells = cellsOf(text);
    if (startsTable) {
      inTable = true;
      stampeoColumns = cells.flatMap((cell, column) => (namesStampeo(cell, wording) ? [column] : []));
    } else if (!isSeparator(text)) {
      const underStampeo = stampeoColumns.some((column) => wording.money.test(cells[column] ?? ""));
      const aboutStampeo =
        wording.money.test(text) && (namesStampeo(text, wording) || (wording.recurring.test(text) && !THIRD_PARTY.test(text)));
      if (underStampeo || aboutStampeo) findings.push({ line: index + 1, sentence: text.trim() });
    }
  });
  return { rows, findings };
}

/** Every sentence of a post that types a Stampeo price, in the post's own words. */
export function stampeoPrices(locale: string, postLines: string[]): PriceFinding[] {
  const wording = wordingFor(locale);
  const lines = joinTags(postLines);
  const { rows, findings } = tableFindings(lines, wording);

  // The rest, a block at a time: whether a block speaks as Stampeo decides how strictly its clauses are read.
  let headingSpeaks = false;
  let previousNamedStampeo = false;
  for (const block of blocksOf(lines, (index) => rows.has(index))) {
    const blockText = block.lines.map((l) => l.text).join(" ");
    const speaks: boolean = block.heading ? speaksAsStampeo(blockText, wording) : headingSpeaks || speaksAsStampeo(blockText, wording);
    const paragraph: Paragraph = { speaking: speaks, competitorSeen: false };

    // A heading starts a section without ending the paragraph before it: what came before it still carries.
    const carriedIn: boolean = previousNamedStampeo;
    let first = true;
    for (const { line, text } of block.lines) {
      for (const sentence of sentencesOf(text)) {
        paragraph.speaking = speaks || (first && previousNamedStampeo);
        if (sentenceTypesPrice(sentence, wording, paragraph)) findings.push({ line, sentence });
        previousNamedStampeo = namesStampeo(sentence, wording);
        first = false;
      }
    }
    if (block.heading) {
      headingSpeaks = speaks;
      previousNamedStampeo = carriedIn || speaks;
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}

/**
 * Sentences that type an amount for a reason the rule cannot see, per post. Each
 * entry holds the sentences word for word and why they are not a Stampeo price.
 * The gate reads this file from the base branch, so a bot's pull request cannot add one.
 */
export const ACCEPTED_PRICES: Record<string, { sentences: string[]; why: string }> = {
  "en/apple-wallet-loyalty-card.mdx": {
    sentences: [
      "answer: \"DIY with an Apple Developer account starts at $99/year plus technical work.",
      "Depends. DIY with an Apple Developer account starts at $99/year plus technical work.",
    ],
    why: "Apple's developer program fee for building a pass yourself, which no Stampeo plan includes or replaces",
  },
  "en/best-loyalty-card-system-small-business.mdx": {
    sentences: [
      "$49/month Lite, $79/month Pro, $199/month Elite, one location included and $30/month for each extra one, 30-day free trial (published prices, November 2026).",
      "answer: \"Realistic ranges: paper $30–50 every few months for reprints, POS-integrated $45–250+ per month per location, wallet-native $25–95 per month flat on Loopy Loyalty's plans.",
      "Where wallet-native fits less neatly: if you want loyalty rules that fire automatically off your sales data — say, instantly rewarding anyone who spends over £50 in a single visit — POS-integrated does that natively.",
      "Realistic ranges: paper $30–50 every few months for reprints, POS-integrated $45–250+/month per location, wallet-native $25–95 per month flat on Loopy Loyalty's plans.",
    ],
    why: "the tier list of Stamp Me, whose paragraph opens on its name (Pro is Stamp Me's tier, not Stampeo's); the market's price ranges, built from the competitors' published prices above them; and a £50 example of a rule",
  },
  "en/coffee-shop-loyalty-card.mdx": {
    sentences: [
      "If a wet Tuesday afternoon is dead, you can send a quick notification to your cardholders — \"Flat white and a pastry, $5 until close today.\"",
    ],
    why: "an example broadcast a café could send, not a plan price",
  },
  "en/digital-stamp-card.mdx": {
    sentences: [
      "If what customers spend swings a lot (say $4 one visit and $40 the next), points fit better: customers earn on what they spend and redeem from a reward menu.",
    ],
    why: "an example of how much what customers spend can swing, not a price",
  },
  "en/how-to-create-digital-loyalty-card.mdx": {
    sentences: [
      "10% off a £3 coffee is 30p.",
    ],
    why: "a worked discount example (10% off a £3 coffee), not a plan price",
  },
  "en/points-loyalty-card-wallet.mdx": {
    sentences: [
      "It's the one decision that's expensive to reverse, and it's driven almost entirely by how much your baskets vary — a café where everyone spends £3.40 gets nothing from points, a salon where tickets run £15 to £120 gets a lot.",
      "Add it to your own Apple Wallet or Google Wallet, have someone scan you, spend a notional £20, and watch what lands on your lock screen.",
    ],
    why: "worked examples of tickets in a café and a salon and of a test spend, not plan prices",
  },
  "en/points-vs-stamps-loyalty.mdx": {
    sentences: [
      "In a salon, where you're already keying an $85 payment into a card machine and booking the next appointment, adding a number to a scan costs you nothing.",
    ],
    why: "a worked example of a salon payment, not a plan price",
  },
  "es/mejor-app-fidelizacion-comercios.mdx": {
    sentences: [
      "answer: \"Rangos realistas: el cartón son entre 30 y 80 € por tanda de 500, repetidos varias veces al año.",
      "Las apps compartidas arrancan muy baratas, desde unos 6 € al mes con límite de clientes.",
      "Rangos realistas: el cartón son entre 30 y 80 € por tanda de 500, repetidos varias veces al año.",
    ],
    why: "the market's prices for paper cards and shared apps, from the comparison, not a Stampeo price",
  },
  "fr/apple-wallet-carte-fidelite.mdx": {
    sentences: [
      "- Application mobile : 10 000–100 000 € de développement, téléchargement obligatoire",
    ],
    why: "what developing a mobile app costs, in a list of options, not a plan price",
  },
  "fr/carte-fidelite-boulangerie.mdx": {
    sentences: [
      "Plus flexible : 1 € dépensé = X points, et le client accumule pour choisir sa récompense.",
    ],
    why: "an earn-rate example (1 € spent = X points), not a plan price",
  },
  "fr/carte-fidelite-cafe.mdx": {
    sentences: [
      "Un passage supplémentaire par semaine de 20 réguliers à 5 € de ticket moyen, c'est 400 € par mois.",
    ],
    why: "a worked revenue example for a café, not a plan price",
  },
  "fr/carte-fidelite-restaurant.mdx": {
    sentences: [
      "Soit +7 800 € par an.",
    ],
    why: "a worked revenue example for a restaurant with 150 € more a week, not a plan price",
  },
  "fr/carte-fidelite-sans-application.mdx": {
    sentences: [
      "Développer une application mobile dédiée peut coûter entre 10 000 et 100 000 € — sans compter la maintenance, les mises à jour, et les frais de l'App Store (15 à 30 % des revenus).",
    ],
    why: "what developing a mobile app costs, for comparison, not a plan price",
  },
  "fr/carte-fidelite-wallet.mdx": {
    sentences: [
      "Réponse longue : développer une app coûte entre 10 000 et 100 000 €.",
    ],
    why: "what developing a mobile app costs, for comparison, not a plan price",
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
