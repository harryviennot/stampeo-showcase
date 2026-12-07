import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { routing } from "@/i18n/routing";
import { BENCHMARK, sourceLine } from "./benchmark";
import { BLOG_LOCALES } from "../blog/locales";
import { PLAN_FACTS, PLAN_NAMES, planMessageArgs, tiersWhere } from "./plan-facts";
import { FEATURE_CATEGORIES } from "../pricing-features";
import { catalogFiles, catalogStrings, loadCatalog, strictTranslator } from "../testing/catalogs";
import { CARD_NEEDED, MONTH_TRIAL, type ClaimLocale } from "../testing/copy-claims";

/**
 * Product claims the product does not back, kept out of every blog post and
 * every message catalog, in each locale's own words:
 * - a card to start the trial: the free trial starts without one;
 * - a month-long trial: the trial is the same short length in every market;
 * - offline scanning: the scanner needs a connection, and the pricing table
 *   marks offline scanning as coming soon;
 * - scheduled card styles: not in the dashboard yet, so only ever "coming soon";
 * - broadcast open rates: we have no figure we can source;
 * - broadcasts that need the customer's email: they reach every installed
 *   card, and the email only lets a customer recover the card alone;
 * - a notification when a customer walks past the shop: wallet passes carry
 *   no locations. Checked on the landing only, because the geolocation
 *   feature page and some posts still describe it as live.
 */

const ROOT = join(import.meta.dir, "..", "..");
const BLOG = join(ROOT, "content", "blog");

interface Passage {
  where: string;
  text: string;
}

/** Every message string, as `locale/file::path`. */
function messagePassages(locale: string): Passage[] {
  return catalogFiles(locale).flatMap((file) =>
    catalogStrings(loadCatalog(locale, file), `${locale}/${file}::`),
  );
}

/** Every post of a locale with its lines, frontmatter included. */
function postFiles(locale: string): Array<{ file: string; lines: string[] }> {
  if (!(BLOG_LOCALES as readonly string[]).includes(locale)) return [];
  return readdirSync(join(BLOG, locale))
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => ({ file, lines: readFileSync(join(BLOG, locale, file), "utf8").split("\n") }));
}

/** Every line of every post, as `locale/slug.mdx:line`. */
function postPassages(locale: string): Passage[] {
  return postFiles(locale).flatMap(({ file, lines }) =>
    lines.map((text, i) => ({ where: `${locale}/${file}:${i + 1}`, text }))
  );
}

/**
 * Strings that name a feature which is not live yet, where the label alone
 * carries no "soon": the pricing table rows, whose cells come from
 * `lib/pricing-features.ts` (checked below).
 */
const ROADMAP = [
  /\/pricing\.json::pricingPage\.comparison\.rows\.(?:offlineScanning|scheduledChanges)\.label$/,
];

interface Wording {
  cardNeeded: RegExp;
  offlineScan: RegExp;
  scheduledStyle: RegExp;
  openRate: RegExp;
  broadcastNeedsEmail: RegExp;
  locationNotify: RegExp;
}

/** A scan word and an offline phrase close together, or a named offline mode. */
const offlineScan = (scan: string, offline: string, mode: string) =>
  new RegExp(`(?:${scan})[\\s\\S]{0,60}?(?:${offline})|(?:${offline})[\\s\\S]{0,60}?(?:${scan})|${mode}`, "i");

/**
 * A missing email followed by "you can't send" a campaign, or an email
 * followed by "you can send" one: either way the email is made the key to
 * broadcasts.
 */
const broadcastNeedsEmail = (missing: string, cannotSend: string, email: string, canSend: string, campaign: string) =>
  new RegExp(
    `(?:${missing})[^.]{0,160}(?:${cannotSend})[^.]{0,40}(?:${campaign})|(?:${email})[\\s\\S]{0,160}(?:${canSend})[^.]{0,40}(?:${campaign})`,
    "i"
  );

/** A percentage next to the locale's word for an open rate, or a "read N× more than email" multiplier. */
const openRate = (term: string, email: string) =>
  new RegExp(
    `\\d\\s?%[^.]{0,30}(?:${term})|(?:${term})[^.]{0,30}\\d\\s?%|\\d\\s?(?:×|x\\b|times|fois|veces)[^.]{0,30}(?:${email})`,
    "i"
  );

const WORDING: Record<string, Wording> = {
  en: {
    cardNeeded: CARD_NEEDED.en,
    offlineScan: offlineScan(
      "scan",
      "offline|without (?:an? )?(?:internet|wi-?fi|connection|signal|network)",
      "offline mode"
    ),
    scheduledStyle:
      /schedul\w*[^.]{0,40}(?:card styles?|designs?)\b|\b(?:card styles?|designs?)\b[^.]{0,40}schedul/i,
    openRate: openRate("open rate", "e-?mails?"),
    broadcastNeedsEmail: broadcastNeedsEmail(
      "without (?:an? |their )?e-?mail|no e-?mail|anonymous cards?",
      "\\b(?:can't|cannot|can not|won't be able to|never)\\b[^.]{0,30}\\bsend",
      "e-?mail",
      "\\byou can (?:also )?send\\b",
      "broadcast|campaign|promotion"
    ),
    locationNotify: /\bwalks?\s+(?:past|by)\b/i,
  },
  fr: {
    cardNeeded: CARD_NEEDED.fr,
    offlineScan: offlineScan(
      "scan",
      "hors[- ]ligne|sans (?:connexion|réseau|internet|wi-?fi)",
      "mode hors[- ]ligne"
    ),
    scheduledStyle:
      /(?:programm(?:ez|er|é|ation)|planifi)[^.]{0,40}(?:modèles? de carte|styles? de carte|design)|(?:modèles? de carte|styles? de carte|design)[^.]{0,40}(?:programm(?:ez|er|é|ation)|planifi)/i,
    openRate: openRate("d['’]ouverture", "e-?mails?"),
    broadcastNeedsEmail: broadcastNeedsEmail(
      "sans (?:son |leur |l['’])?e-?mail|carte anonyme",
      "(?:ne pourrez|ne pouvez|impossible)[^.]{0,30}envoyer",
      "e-?mail",
      "\\bvous pourrez (?:aussi )?(?:lui |leur )?envoyer\\b",
      "campagne|diffusion"
    ),
    locationNotify: /\bpass(?:e|ent)\s+(?:devant\b|à côté)/i,
  },
  es: {
    cardNeeded: CARD_NEEDED.es,
    offlineScan: offlineScan(
      "escane|escáner",
      "sin conexión|no hay(?:a)? conexión|sin (?:internet|cobertura|red|wi-?fi)\\b",
      "modo sin conexión"
    ),
    scheduledStyle:
      /(?:programar|programad[oa]s?|programación|programa tus)[^.]{0,40}estilos? de tarjeta|estilos? de tarjeta[^.]{0,40}(?:programad|con antelación)/i,
    openRate: openRate("apertura", "correos?|e-?mails?"),
    broadcastNeedsEmail: broadcastNeedsEmail(
      "sin (?:su |el )?(?:correo|e-?mail)|tarjeta anónima",
      "(?:no podrás|no puedes|nunca podrás)[^.]{0,30}enviar",
      "correo|e-?mail",
      "\\bpodrás (?:también )?(?:le |les )?enviar\\b",
      "campaña|difusi|promoci"
    ),
    locationNotify: /\bpasan?\s+(?:por delante|al lado)\b/i,
  },
  pl: {
    cardNeeded: CARD_NEEDED.pl,
    offlineScan: offlineScan(
      "skan",
      "bez (?:połączenia|internetu|zasięgu|sieci|wi-?fi)",
      "tryb bez połączenia|tryb offline"
    ),
    scheduledStyle: /(?:zaplan|planow)\w*[^.]{0,40}wz[oó]r\w* karty|wz[oó]r\w* karty[^.]{0,40}(?:zaplan|planow)/i,
    openRate: openRate("otwarć|otwieraln", "e-?mail"),
    broadcastNeedsEmail: broadcastNeedsEmail(
      "bez (?:adresu )?e-?maila?|anonimow\\w* kart\\w*",
      "nie (?:możesz|będziesz m[oó]g\\w*|wyślesz)",
      "e-?mail\\w*",
      "\\bmożesz (?:też )?wysyłać\\b",
      "kampani|rozsył|promoc"
    ),
    locationNotify: /\bprzechodz(?:i|ą)\s+obok\b/i,
  },
};

describe("product claims", () => {
  for (const locale of routing.locales) {
    const wording = WORDING[locale];
    const soon = new RegExp(loadCatalog(locale, "pricing.json").pricingPage.comparison.soon, "i");
    const passages = [...messagePassages(locale), ...postPassages(locale)];
    const offenders = (claim: RegExp, unlessSoon = false) =>
      passages
        .filter(({ text }) => claim.test(text))
        .filter(({ where, text }) => !(unlessSoon && (soon.test(text) || ROADMAP.some((r) => r.test(where)))))
        .map(({ where, text }) => `${where}: ${text.match(claim)?.[0]}`);

    it(`${locale}: never says a card is needed to start the free trial`, () => {
      expect(offenders(wording.cardNeeded)).toEqual([]);
    });

    it(`${locale}: never writes the free trial as a month`, () => {
      expect(offenders(MONTH_TRIAL[locale as ClaimLocale])).toEqual([]);
    });

    it(`${locale}: never says the scanner works offline`, () => {
      expect(offenders(wording.offlineScan, true)).toEqual([]);
    });

    it(`${locale}: sells scheduled card styles only as coming soon`, () => {
      expect(offenders(wording.scheduledStyle, true)).toEqual([]);
    });

    it(`${locale}: quotes no broadcast open rate`, () => {
      expect(offenders(wording.openRate)).toEqual([]);
    });

    it(`${locale}: never makes the customer's email the key to broadcasts`, () => {
      expect(offenders(wording.broadcastNeedsEmail)).toEqual([]);
    });

    it(`${locale}: the landing promises no notification when a customer walks by`, () => {
      const landing = passages.filter(({ where }) => where.includes("/landing.json::"));
      const claims = landing.filter(({ text }) => wording.locationNotify.test(text));
      expect(claims.map(({ where, text }) => `${where}: ${text}`)).toEqual([]);
    });
  }

  it("the pricing table marks offline scanning as coming soon on every plan", () => {
    const row = FEATURE_CATEGORIES.flatMap((category) => category.rows).find(
      (r) => r.key === "offlineScanning"
    );
    expect(row).toEqual({ key: "offlineScanning", starter: "soon", growth: "soon", pro: "soon" });
  });
});

describe("pricing table basket boosters", () => {
  // The backend applies at most 6 basket-booster levels on Pro (MAX_TIERS in
  // backend/app/services/programs/basket_boost.py), so the Pro cell is never "unlimited".
  const PRO_LEVELS = 6;
  const UNLIMITED: Record<string, RegExp> = {
    en: /unlimited/i,
    fr: /illimit/i,
    es: /ilimitad/i,
    pl: /bez limitu|nieograniczon/i,
  };

  for (const locale of routing.locales) {
    it(`${locale}: Pro basket boosters are capped at ${PRO_LEVELS} levels, not unlimited`, () => {
      const { pro } = loadCatalog(locale, "pricing.json").pricingPage.comparison.rows.basketBoost;

      expect(pro).not.toMatch(UNLIMITED[locale]);
      expect(pro).toContain(String(PRO_LEVELS));
    });
  }
});

describe("product claim wording", () => {
  it.each([
    ["en", "cardNeeded", "We ask for a card to start the trial, and nothing is charged before it ends."],
    ["en", "cardNeeded", "Every new business gets a free trial: a card is required to start it."],
    ["fr", "cardNeeded", "Votre carte bancaire est demandée pour démarrer l'essai."],
    ["fr", "cardNeeded", "Nous demandons votre carte pour démarrer l'essai."],
    ["es", "cardNeeded", "Te pedimos una tarjeta para empezar la prueba."],
    ["pl", "cardNeeded", "Do startu prosimy o kartę płatniczą."],
    ["en", "offlineScan", "One thing worth knowing: the scanner works offline."],
    ["en", "offlineScan", "One scan, one stamp. Even without internet."],
    ["fr", "offlineScan", "Le scanner fonctionne sans connexion internet"],
    ["es", "offlineScan", "Escaneo sin conexión incluido en todos los planes"],
    ["pl", "offlineScan", "Jeden skan, jedna pieczątka. Nawet bez internetu."],
    ["en", "scheduledStyle", "Schedule broadcasts and card styles in advance"],
    ["fr", "scheduledStyle", "Programmez vos diffusions et vos styles de carte à l'avance"],
    ["fr", "scheduledStyle", "Programmez vos modèles de carte à l'avance"],
    ["es", "scheduledStyle", "Programa tus difusiones y tus estilos de tarjeta con antelación"],
    ["pl", "scheduledStyle", "Zaplanuj rozsyłki i wzory karty z wyprzedzeniem"],
    ["en", "openRate", "Reach every customer, 85% open rate."],
    ["fr", "openRate", "~85 % de taux d'ouverture"],
    ["en", "openRate", "get read 5 to 10× more than email"],
    ["fr", "openRate", "sont lus 5 à 10× plus que les emails"],
    ["es", "openRate", "se leen de 5 a 10 veces más que los correos"],
    ["pl", "openRate", "są czytane 5 do 10× częściej niż e-maile"],
    [
      "fr",
      "broadcastNeedsEmail",
      "Sans e-mail, votre client ne peut pas récupérer sa carte seul et vous ne pourrez jamais lui envoyer de campagne promotionnelle.",
    ],
    [
      "fr",
      "broadcastNeedsEmail",
      "Mais une carte anonyme, c'est un client qui ne peut pas récupérer sa carte tout seul s'il change de téléphone, et à qui vous ne pourrez jamais envoyer une campagne.",
    ],
    [
      "en",
      "broadcastNeedsEmail",
      "- **Email only.** The sensible default. Recovery becomes something the customer does themselves, and you can send promotional broadcasts to their card later.",
    ],
    ["en", "broadcastNeedsEmail", "Without an email you can never send them a campaign."],
    ["es", "broadcastNeedsEmail", "Sin correo, no podrás enviarle ninguna campaña."],
    ["pl", "broadcastNeedsEmail", "Bez e-maila nie wyślesz mu żadnej kampanii."],
    ["en", "locationNotify", "A notification when he walks past the shop"],
    ["en", "locationNotify", "Remind them you exist when they walk by."],
    ["fr", "locationNotify", "Une notification quand il passe devant la boutique"],
    ["fr", "locationNotify", "Rappelez-leur que vous existez quand ils passent à côté."],
    ["es", "locationNotify", "Un aviso cuando pasa por delante de la barbería"],
    ["es", "locationNotify", "Recuérdales que existes cuando pasan al lado."],
    ["pl", "locationNotify", "Powiadomienie, kiedy przechodzi obok salonu"],
    ["pl", "locationNotify", "Przypomnij o sobie, kiedy przechodzą obok."],
  ] as const)("%s %s flags %p", (locale, claim, text) => {
    expect(WORDING[locale][claim].test(text)).toBe(true);
  });

  it.each([
    ["en", "cardNeeded", "No app to download, no card to lose."],
    ["en", "cardNeeded", "No card required to start. After 14 days, choose a plan and add your payment card."],
    ["fr", "cardNeeded", "La carte se range dans Apple Wallet, à côté de sa carte bancaire."],
    ["fr", "cardNeeded", "Sans carte bancaire pour démarrer, vous ajoutez la vôtre au moment de choisir un plan."],
    ["es", "cardNeeded", "Empiezas sin tarjeta bancaria y la añades cuando eliges un plan."],
    ["pl", "cardNeeded", "Zaczynasz bez karty płatniczej, a kartę dodajesz, gdy wybierzesz plan."],
    ["fr", "offlineScan", "La carte reste accessible hors ligne. Le QR code s'affiche même sans réseau."],
    ["es", "offlineScan", "La tarjeta se ve sin cobertura y el código se muestra igual."],
    ["en", "scheduledStyle", "Unlimited saved card styles"],
    ["es", "scheduledStyle", "Tu programa de fidelidad, con tu estilo de tarjeta."],
    ["pl", "openRate", "wiadomość wyjdzie dokładnie wtedy, kiedy pasuje do godzin otwarcia"],
    ["en", "broadcastNeedsEmail", "Broadcasts reach every installed card, no email needed."],
    ["en", "broadcastNeedsEmail", "Without an email, they can't recover the card on their own; broadcasts still reach it."],
    [
      "fr",
      "broadcastNeedsEmail",
      "Sans e-mail, il ne peut pas récupérer sa carte seul, mais vos campagnes l'atteignent quand même.",
    ],
    ["fr", "broadcastNeedsEmail", "Vos campagnes atteignent toutes les cartes installées, avec ou sans e-mail."],
    ["es", "broadcastNeedsEmail", "Tus campañas llegan a todas las tarjetas instaladas, con o sin correo."],
    ["en", "locationNotify", "Card added in one scan, no app to download"],
    ["en", "locationNotify", "Walk-ins welcome"],
    ["fr", "locationNotify", "Carte ajoutée en un scan, aucune appli à télécharger"],
    ["fr", "locationNotify", "Passez à la caisse"],
  ] as const)("%s %s leaves %p alone", (locale, claim, text) => {
    expect(WORDING[locale][claim].test(text)).toBe(false);
  });
});

describe("broadcasts feature page", () => {
  const allowed = new Set<number>(Object.values(BENCHMARK).map((figure) => figure.value));

  for (const locale of routing.locales) {
    const features = loadCatalog(locale, "features.json");
    const page = features.features["campagnes-promotionnelles"];
    const strings = messagePassages(locale).filter(({ where }) =>
      where.includes("features.json::features.campagnes-promotionnelles.")
    );

    it(`${locale}: the hero quotes the Starter quota from the plan facts`, () => {
      expect(page.hero.subtitle).toMatch(/\{starterBroadcasts[,}]/);
      const t = strictTranslator(locale, features, "features.campagnes-promotionnelles");
      const subtitle = t("hero.subtitle" as never, planMessageArgs());
      expect(subtitle).toMatch(new RegExp(`\\b${PLAN_FACTS.starter.broadcastsPerMonth}\\b`));
      expect(subtitle).not.toContain("{");
    });

    it(`${locale}: the hero badges every plan that has broadcasts`, () => {
      const badged = tiersWhere((facts) => facts.broadcastsPerMonth !== 0);
      for (const tier of badged) {
        expect({ tier, pill: page.hero[`pill${PLAN_NAMES[tier]}`] }).toEqual({ tier, pill: PLAN_NAMES[tier] });
      }
    });

    it(`${locale}: every stat is a sourced Stampeo figure or a plain fact`, () => {
      const stats = page.statBand.stats as { value: string; label: string; caption: string }[];
      for (const stat of stats) {
        const percent = stat.value.match(/(\d+)\s?%/);
        if (!percent) continue;
        expect({ value: stat.value, sourced: allowed.has(Number(percent[1])) }).toEqual({
          value: stat.value,
          sourced: true,
        });
        expect(stat.caption).toContain(sourceLine(locale));
      }
    });

    it(`${locale}: names no third-party source and no SMS price`, () => {
      const cited = strings.filter(({ text }) => /^(?:sources?|fuentes|źródła)\s?:/i.test(text));
      const smsPrice = strings.filter(({ text }) => /\b0[.,]0\d/.test(text));
      expect([...cited, ...smsPrice]).toEqual([]);
    });
  }
});

describe("blog percentages", () => {
  const FIGURE = /\d+(?:[.,]\d+)?\s?%/g;
  /** "3,5 %" and "3.5%" are the same figure. */
  const figuresIn = (text: string) => [...text.matchAll(FIGURE)].map((m) => m[0].replace(/\s/g, "").replace(",", "."));

  const LINK = /\]\(/;
  /** A parenthesis opening on a capital, or on "study"/"étude"/"source" and a capital: "(CodeBroker)", "(Stampeo data, …)". */
  const NAMED_SOURCE = /\((?:(?:étude|study|estudio|source|fuente)\s)?[A-ZÀ-Ý][^)]*\)/;
  /** The studies and publishers the posts name in prose ("According to CodeBroker, 43% …"). */
  const PUBLISHER =
    /\b(?:CodeBroker|Bain|Appfigures|Pushwoosh|StatCounter|Mastercard|Nunes|Dr[eè]ze|Fishbach|Antavo|Bond (?:Brand )?Loyalty|ARCEP|We Are Testers|UK Finance|Treatwell)\b/;
  /** A reward or discount offered as an example ("20% off your next cut"), which is an offer and not a statistic. */
  const OFFER_EXAMPLE =
    /\d\s?%\s*(?:off\b|de remise|de descuento)|[-–−]\s?\d+\s?%|discount rate|taux de remise|tasa de descuento/i;

  /**
   * Figures that stay unsourced on their line, per post: the author's own
   * pricing guidance, arithmetic on a sourced figure, a hypothetical shop,
   * a published commission rate. Anything else needs a source.
   */
  const ACCEPTED: Record<string, { figures: string[]; why: string }> = {
    "en/points-based-loyalty-program.mdx": {
      figures: ["2%", "3%", "7%"],
      why: "the author's guideline for pricing a points reward",
    },
    "fr/programme-fidelite-a-points.mdx": {
      figures: ["1.5%", "2%", "5%", "9%", "10%", "35%"],
      why: "the author's pricing guideline and worked examples",
    },
    "en/best-loyalty-card-system-small-business.mdx": {
      figures: ["97%"],
      why: "the complement of the 3% app-retention figure sourced to Pushwoosh in the same section",
    },
    "fr/digitaliser-carte-fidelite-papier.mdx": {
      figures: ["9%"],
      why: "the complement of the 91% smartphone ownership figure sourced to ARCEP in the same post",
    },
    "fr/carte-fidelite-sans-application.mdx": {
      figures: ["30%"],
      why: "the App Store's published commission range",
    },
    "fr/points-ou-tampons.mdx": { figures: ["80%"], why: "a hypothetical shop whose sales fall in a narrow range" },
    "fr/carte-fidelite-cafe.mdx": { figures: ["70%"], why: "a hypothetical café whose orders are mostly espresso" },
    "fr/google-wallet-carte-fidelite.mdx": { figures: ["100%"], why: "\"not 100%\" is a manner of speaking" },
    "es/google-wallet-tarjeta-fidelidad.mdx": {
      figures: ["22%", "22.22%", "24.93%", "3.28%", "5.40%", "100%"],
      why: "the brand share table, introduced by its StatCounter source one line above",
    },
  };

  /** The lines of one post whose percentages carry no source, with the figures that lack one. */
  function unsourcedPercentages(locale: string, lines: string[], accepted: readonly string[] = []) {
    const carriesSource = (text: string) =>
      LINK.test(text) || NAMED_SOURCE.test(text) || PUBLISHER.test(text) || text.includes(sourceLine(locale));
    // A figure repeated from a sourced line of the same post is as sourced as its first mention.
    const sourced = new Set(lines.filter(carriesSource).flatMap(figuresIn));
    return lines.flatMap((text, i) => {
      if (carriesSource(text) || OFFER_EXAMPLE.test(text)) return [];
      const open = figuresIn(text).filter((figure) => !sourced.has(figure) && !accepted.includes(figure));
      return open.length > 0 ? [{ line: i + 1, figures: open, text: text.trim().slice(0, 100) }] : [];
    });
  }

  for (const locale of BLOG_LOCALES) {
    it(`${locale}: every percentage in a post is sourced`, () => {
      const offenders = postFiles(locale).flatMap(({ file, lines }) =>
        unsourcedPercentages(locale, lines, ACCEPTED[`${locale}/${file}`]?.figures).map(
          ({ line, figures, text }) => `${locale}/${file}:${line} ${figures.join(", ")} in "${text}"`
        )
      );
      expect(offenders).toEqual([]);
    });
  }

  it("every accepted figure is still one that would otherwise be flagged", () => {
    const stale = Object.entries(ACCEPTED).flatMap(([post, { figures }]) => {
      const [locale, file] = post.split("/");
      const lines = postFiles(locale).find((p) => p.file === file)?.lines ?? [];
      const flagged = new Set(unsourcedPercentages(locale, lines).flatMap((offender) => offender.figures));
      return figures.filter((figure) => !flagged.has(figure)).map((figure) => `${post}: ${figure}`);
    });
    expect(stale).toEqual([]);
  });

  describe.each([
    ["en", "According to CodeBroker, 43% of consumers say the card is the problem.", true],
    ["en", "Retention up 5% can lift profit 25-95% ([Bain](https://example.org/study)).", true],
    ["en", "57% of adults used a wallet (UK Finance 2025).", true],
    ["en", "A \"20% off your next cut\" reward works for a salon.", true],
    ["fr", "66 % des smartphones sont Android (StatCounter, janvier 2026).", true],
    ["fr", "Pour un café où 70 % des commandes sont un expresso.", false],
    ["en", "Nine in ten shops see a 40% lift in repeat visits.", false],
    ["es", "El 85 % de los clientes vuelve en un mes.", false],
  ] as const)("a %s line", (locale, text, passes) => {
    it(`${passes ? "passes" : "is flagged"}: ${text}`, () => {
      expect(unsourcedPercentages(locale, [text]).length === 0).toBe(passes);
    });
  });

  it("a figure repeated from a sourced line of the same post is sourced", () => {
    const lines = ["According to Pushwoosh, only 3% still use the app.", "Remember: 3% is all that is left."];

    expect(unsourcedPercentages("en", lines)).toEqual([]);
    expect(unsourcedPercentages("en", lines.slice(1))).toHaveLength(1);
  });

  it("the Stampeo data line counts as a source, in the reader's language", () => {
    for (const locale of ["en", "fr", "es"]) {
      expect(unsourcedPercentages(locale, [`88% add the card (${sourceLine(locale)})`])).toEqual([]);
    }
  });
});

describe("blog prices", () => {
  /** A currency symbol next to a digit, or an amount followed by the locale's word for the currency or an ISO code. */
  const money = (words: string) =>
    new RegExp(`[$€£]\\s?\\d|\\d\\s?[$€£]|\\d\\s?(?:${words}|USD|EUR|GBP)\\b|\\b(?:USD|EUR|GBP)\\s?\\d`);
  const STAMPEO = /\bStampeo\b/;
  /** The plan names stay English in every locale. */
  const PLAN = /\b(?:Starter|Growth|Pro)\b/;
  /**
   * Starter, Growth and Pro are also what other vendors call their tiers
   * ("Loopy Loyalty lists its Starter plan at $25 a month", "Stamp Me. $79/month
   * Pro"). A bare plan name counts as Stampeo's only when the sentence names no
   * other vendor, makes no "its / their" claim on the plan, and the line does not
   * open on another vendor in bold, as the posts' vendor-by-vendor lists do
   * ("**[Stamp Me](/us/vs/stamp-me)** sits next to this category. … $79/month
   * Pro."). A sentence that says "Stampeo" counts whatever
   * else it names, and so does one that mixes a competitor's price with Stampeo's:
   * split it in two. A vendor this list does not know is flagged too: write its
   * plan as "its Starter plan", or say "entry plan".
   */
  const OTHER_VENDOR = /\b(?:Loopy|Stamp Me|Square|Toast|Clover|Fivestars|Belly|Antavo|PassKit|WinStamp|Loyverse)\b/;
  const OPENS_ON_VENDOR = new RegExp(`^[\\s\\-]*\\*\\*\\[?${OTHER_VENDOR.source}`);

  /** `ours`: the posts speak as Stampeo, so "our plans" is Stampeo's even when the sentence never says the name. */
  const PRICE_WORDING: Record<string, { money: RegExp; ownedPlan: RegExp; ours: RegExp }> = {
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

  /** A sentence ends at ". ", "! " or "? ", closing quotes and brackets included. */
  const SENTENCE_END = /(?<=[.!?]["”’»)\]]*)\s+/;
  /** A lead-in label: one to three capitalized words and a period ("Stamp Me.", "Stampeo."). */
  const LEAD_IN = /^(?:\p{Lu}[\p{L}\p{N}'’-]*\s?){1,3}\.$/u;

  /**
   * The sentences of one line, bold markers dropped. A lead-in label
   * ("**Stamp Me.**", "**Stampeo.**") stays with the sentence it introduces.
   */
  function sentencesOf(line: string): string[] {
    const parts = line
      .split(SENTENCE_END)
      .map((part) => part.trim())
      .filter(Boolean);
    return parts.length > 1 && LEAD_IN.test(parts[0]) ? [`${parts[0]} ${parts[1]}`, ...parts.slice(2)] : parts;
  }

  /** The sentences of one line that type a price for Stampeo or one of its plans. */
  function stampeoPrices(locale: string, line: string): string[] {
    const { money, ownedPlan, ours } = PRICE_WORDING[locale];
    const vendorLine = OPENS_ON_VENDOR.test(line);
    const text = line.replace(/\*/g, "");
    return sentencesOf(text).filter(
      (sentence) =>
        money.test(sentence) &&
        (STAMPEO.test(sentence) ||
          ours.test(sentence) ||
          (PLAN.test(sentence) && !vendorLine && !OTHER_VENDOR.test(sentence) && !ownedPlan.test(sentence)))
    );
  }

  for (const locale of Object.keys(PRICE_WORDING)) {
    it(`${locale}: never types a Stampeo price (name the plans and link the pricing page)`, () => {
      const offenders = postFiles(locale).flatMap(({ file, lines }) =>
        lines.flatMap((text, i) =>
          stampeoPrices(locale, text).map((sentence) => `${locale}/${file}:${i + 1}: ${sentence.slice(0, 140)}`)
        )
      );
      expect(offenders).toEqual([]);
    });
  }

  it.each([
    ["en", "**Stampeo.** Three tiers — Starter €20/month, Growth €40/month, Pro €60/month. Flat pricing, no per-visit fees."],
    ["en", "Stampeo. Three tiers — Starter €20/month"],
    ["en", "Stampeo plans are flat, on every Stampeo plan, from €20 a month."],
    ["en", "On every Stampeo plan, from €20 a month."],
    ["en", "After that it's €20/month on Starter, with no per-customer or per-visit fees."],
    ["en", "€20/month on Starter"],
    ["en", "The Growth plan is $40 a month and adds custom notification text."],
    ["en", "Stampeo starts at 20 euros a month."],
    ["en", "Starter, Growth and Pro start at £20, £40 and £60."],
    ["en", "Pro is priced at 60 USD, billed monthly."],
    ["en", "Loopy Loyalty starts at $25 a month. On Starter it's €20."],
    ["en", "answer: \"Stampeo charges $20 a month after a 14-day free trial.\""],
    ["fr", "14 jours gratuits, sans carte bancaire, puis 20 €/mois sur le plan Starter, sans engagement."],
    ["fr", "Chez Stampeo, on travaille en direct avec les commerces : gratuitement pendant 14 jours, puis 20 €/mois sur le plan Starter."],
    ["fr", "Stampeo démarre à 20 € par mois."],
    ["fr", "Chez Stampeo, comptez 20 euros par mois."],
    ["fr", "Le plan Growth est à 40 € au mois, avec des messages personnalisés."],
    ["fr", "Trois formules : Starter 20 €, Growth 40 € et Pro 60 €."],
    ["fr", "Stampeo, c'est 20\u202f€/mois."],
    ["en", "Our plans start at $20 a month."],
    ["fr", "Dans nos plans, le prix démarre à 20 € par mois."],
    ["es", "En [nuestros planes](/es/pricing) el precio arranca en 20 € al mes, con una prueba gratis de 14 días."],
    ["es", "Sobre el precio, en Stampeo el plan Starter son 20 € al mes, con una prueba gratis de 14 días."],
    ["es", "**Stampeo.** Tres planes: Starter 20 € al mes, Growth 40 € y Pro 60 €. Precio plano, sin comisión por cliente."],
    ["es", "Después son 20 €/mes en Starter, sin comisiones por cliente ni por visita."],
    ["es", "Después son 20 €/mes en Starter, sin compromiso."],
    ["es", "Más allá de eso, calcula entre 20 y 60 € al mes por un plan completo, sin comisiones por cliente en Stampeo."],
    ["es", "Las plataformas de wallet se mueven entre 20 y 95 € al mes según plan; Stampeo empieza en 20 €."],
    ["es", "Stampeo cuesta 20 euros al mes."],
    ["es", "El plan Pro sale por 60 € al mes."],
  ])("%s: flags a Stampeo price in %p", (locale, text) => {
    expect(stampeoPrices(locale, text)).not.toEqual([]);
  });

  it.each([
    // A competitor's tiers are named after the competitor: a lead-in label, a line that opens on the vendor, or "its".
    ["en", "**Stamp Me.** $49/month Lite, $79/month Pro, $199/month Elite. Single location included."],
    ["en", "Stamp Me. $49/month Lite, $79/month Pro, $199/month Elite."],
    ["en", "**[Stamp Me](/us/vs/stamp-me)** sits next to this category. It keeps its card in an app. $49/month Lite, $79/month Pro (published prices)."],
    ["en", "Loopy Loyalty lists its Starter plan at $25 a month"],
    ["en", "[Loopy Loyalty](/us/vs/loopy-loyalty) lists its Starter plan at $25 a month, billed monthly."],
    ["en", "Square Loyalty's Pro tier is $75 a month."],
    ["fr", "Loopy Loyalty affiche son plan Starter à 25 $ par mois."],
    ["fr", "**Loopy Loyalty.** 25 $ par mois pour un lieu, 69 $ pour trois. Formule Pro à 95 $."],
    ["fr", "Chez Stamp Me, la formule Pro coûte 79 $ par mois."],
    ["es", "Loopy Loyalty muestra su plan Starter a 25 $ al mes."],
    ["es", "**Loopy Loyalty.** Desde 25 $ al mes (un local), 69 $ al mes para tres locales y 95 $ para diez."],
    ["es", "Stamp Me cobra su plan Pro a 79 $ al mes."],
    // No Stampeo and no Stampeo plan name.
    ["en", "Avery lists 500 cards at $55"],
    ["en", "Paper costs $30–50 for a print run, and £30 in the UK."],
    ["en", "A free coffee is worth $5, and 10% off a $3 coffee is 30 cents."],
    ["fr", "Développer une application mobile dédiée peut coûter entre 10 000 et 100 000 €, sans compter la maintenance."],
    ["fr", "Les cartes papier coûtent entre 30 et 80 € par tanda de 500."],
    ["es", "El cartón son entre 30 y 80 € por tanda de 500, repetidos varias veces al año."],
    ["es", "Las apps compartidas arrancan desde unos 6 € al mes con límite de clientes."],
    // Stampeo without a price, or a price in a sentence of its own.
    ["en", "Stampeo gives every new business a 14-day free trial, with no card required."],
    ["en", "Stampeo charges no per-customer or per-visit fees. Loopy Loyalty lists $25 a month."],
    ["en", "Pricing: see the [pricing page](/us/pricing) for what each Starter, Growth and Pro plan costs today."],
    ["en", "Pro adds scheduled broadcasts and one year of analytics history."],
    ["fr", "Stampeo offre 14 jours gratuits, sans carte bancaire, puis un plan Starter, Growth ou Pro sans engagement."],
    ["fr", "Chez Stampeo, aucun frais par client. Les paquets de cartes papier coûtent 50 €."],
    ["fr", "Les prix actuels sont sur la [page des tarifs](/pricing) : Starter, Growth et Pro."],
    ["es", "Stampeo ofrece 14 días gratis, sin tarjeta bancaria, y después eliges Starter, Growth o Pro."],
    ["es", "En Stampeo no hay comisión por cliente. Una tanda de cartón cuesta 50 €."],
    ["es", "Los precios actuales están en la [página de precios](/es/pricing): Starter, Growth y Pro."],
    ["en", "Our plans are flat. Our paper cards cost $50 a batch at the printer."],
    ["fr", "Nos plans sont à prix fixe : voir la [page des tarifs](/pricing). Nos cartes papier coûtent 50 € chez l'imprimeur."],
    ["es", "Nuestros planes tienen precio plano: mira la [página de precios](/es/pricing). Nuestras tarjetas de cartón cuestan 50 €."],
  ])("%s: leaves %p alone", (locale, text) => {
    expect(stampeoPrices(locale, text)).toEqual([]);
  });
});
