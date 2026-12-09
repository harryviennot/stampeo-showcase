import { describe, expect, it } from "bun:test";
import { ACCEPTED_PRICES, priceProblems, stampeoPrices } from "./blog-prices";

/** A post as its lines: rows with a newline are several lines. */
const flagged = (locale: string, text: string) => stampeoPrices(locale, text.split("\n"));

describe("stampeoPrices", () => {
  it.each([
    // Stampeo, a plan name or "our plans" next to an amount.
    ["en", "**Stampeo.** Three tiers — Starter €20/month, Growth €40/month, Pro €60/month. Flat pricing, no per-visit fees."],
    ["en", "Stampeo. Three tiers — Starter €20/month"],
    ["en", "On every Stampeo plan, from €20 a month."],
    ["en", "Stampeo starts at 20 euros a month."],
    ["en", "€20/month on Starter"],
    ["en", "The Growth plan is $40 a month and adds custom notification text."],
    ["en", "Pro is priced at 60 USD, billed monthly."],
    ["en", "We charge $20 a month. Our plans start at $20 a month."],
    ["en", "answer: \"Stampeo charges $20 a month after a 14-day free trial.\""],
    // A vendor's name does not exempt a bare plan name: only "its / their / 's" does (see the rows that leave it alone).
    ["en", "The Starter plan is $25."],
    ["fr", "Le plan Starter est à 25 $."],
    ["es", "El plan Starter cuesta 25 $."],
    ["en", "Loopy Loyalty starts at $25 a month, while Starter is €20."],
    ["en", "It's Starter at $20."],
    ["en", "Stamp Me. $49/month Lite, $79/month Pro, $199/month Elite."],
    // A sentence that continues the Stampeo one, in the same paragraph or the next.
    ["en", "Stampeo has no per-visit fees. It starts at €20 a month."],
    ["en", "Stampeo has no per-visit fees.\n\n## What it costs\n\nIt starts at €20."],
    // A subject that is only a plan noun, or a recurring price that names nobody.
    ["en", "Plans start at €20 a month."],
    ["en", "Pricing: from $20."],
    ["en", "## What it costs\n\nFrom €20 a month."],
    // A table row about Stampeo, or an amount under a Stampeo column.
    ["en", "| | Loopy | Stampeo |\n|---|---|---|\n| Entry price | $25 | €20 |"],
    ["en", "Feature | Stampeo\n--- | ---\nEntry price | 20 euros"],
    ["en", "| Stampeo | €20 |\n|---|---|\n| Starter | €20 |"],
    ["fr", "14 jours gratuits, sans carte bancaire, puis 20 €/mois sur le plan Starter, sans engagement."],
    ["fr", "Stampeo démarre à 20 € par mois."],
    ["fr", "Chez Stampeo, comptez 20 euros par mois."],
    ["fr", "Trois formules : Starter 20 €, Growth 40 € et Pro 60 €."],
    ["fr", "Stampeo, c'est 20\u202f€/mois."],
    ["fr", "Dans nos plans, le prix démarre à 20 € par mois."],
    ["fr", "Loopy Loyalty affiche 25 $ par mois, alors que Starter est à 20 €."],
    ["fr", "Stampeo n'a pas de frais par visite. Ça démarre à 20 €."],
    ["fr", "Les plans démarrent à 20 € par mois."],
    ["fr", "| | Loopy | Stampeo |\n|---|---|---|\n| Prix d'entrée | 25 $ | 20 € |"],
    ["es", "Sobre el precio, en Stampeo el plan Starter son 20 € al mes, con una prueba gratis de 14 días."],
    ["es", "**Stampeo.** Tres planes: Starter 20 € al mes, Growth 40 € y Pro 60 €. Precio plano, sin comisión por cliente."],
    ["es", "Después son 20 €/mes en Starter, sin comisiones por cliente ni por visita."],
    ["es", "En [nuestros planes](/es/pricing) el precio arranca en 20 € al mes, con una prueba gratis de 14 días."],
    ["es", "Stampeo no cobra por visita. Empieza en 20 € al mes."],
    ["es", "Los planes arrancan en 20 € al mes."],
    ["es", "Loopy Loyalty cobra 25 $ al mes, mientras que Starter cuesta 20 €."],
    ["es", "| | Loopy | Stampeo |\n|---|---|---|\n| Precio de entrada | 25 $ | 20 € |"],
  ])("%s: flags a Stampeo price in %p", (locale, text) => {
    expect(flagged(locale, text)).not.toEqual([]);
  });

  it.each([
    // "its / their / 's" alone decides that a plan is someone else's: no vendor is named in these rows.
    ["en", "Its Starter plan is $25."],
    ["en", "Their Pro tier is $79."],
    ["fr", "Son plan Starter est à 25 $."],
    ["fr", "Leur formule Pro coûte 79 $."],
    ["es", "Su plan Starter cuesta 25 $."],
    ["es", "Sus planes Pro cuestan 79 $."],
    // A vendor's own prices, in the sentence or in the paragraph about it.
    ["en", "Loopy Loyalty lists its Starter plan at $25 a month, billed monthly."],
    ["en", "Square Loyalty's Pro tier is $75 a month."],
    ["en", "**Loopy Loyalty.** Pricing is in transition. The legacy model: $45/month per location, $75/month for more."],
    ["fr", "Loopy Loyalty affiche son plan Starter à 25 $ par mois."],
    ["es", "**Loopy Loyalty.** Desde 25 $ al mes (un local), 69 $ al mes para tres locales y 95 $ para diez."],
    // Amounts that are not prices of a plan.
    ["en", "Avery lists 500 cards at $55"],
    ["en", "Over a year, you might spend £150-300 on printing alone."],
    ["en", "A free coffee is worth $5, and 10% off a $3 coffee is 30 cents."],
    ["en", "Paper cards are cheap. They cost $30 a batch."],
    ["fr", "Développer une application mobile dédiée peut coûter entre 10 000 et 100 000 €, sans compter la maintenance."],
    ["fr", "Une solution complète se paie en abonnement mensuel, au lieu de 10 000 € de développement."],
    ["es", "El cartón son entre 30 y 80 € por tanda de 500, repetidos varias veces al año."],
    // Stampeo without an amount, or an amount in a sentence that names a vendor.
    ["en", "Stampeo gives every new business a 14-day free trial, with no card required."],
    ["en", "Stampeo charges no per-customer or per-visit fees. Loopy Loyalty lists $25 a month."],
    ["en", "Pricing: see the [pricing page](/us/pricing) for what each Starter, Growth and Pro plan costs today."],
    ["en", "Pro adds scheduled broadcasts and one year of analytics history."],
    ["en", "| | Loopy | Stampeo |\n|---|---|---|\n| Free trial | 15 days | 14 days |"],
    ["fr", "Stampeo offre 14 jours gratuits, sans carte bancaire, puis un plan Starter, Growth ou Pro sans engagement."],
    ["fr", "Chez Stampeo, aucun frais par client. Les cartes papier chez Avery coûtent 50 €."],
    ["es", "En Stampeo no hay comisión por cliente. Loopy Loyalty cobra 25 $ al mes."],
    ["es", "Los precios actuales están en la [página de precios](/es/pricing): Starter, Growth y Pro."],
  ])("%s: leaves %p alone", (locale, text) => {
    expect(flagged(locale, text)).toEqual([]);
  });

  it("names the line of each finding", () => {
    expect(flagged("en", "A paragraph.\n\nStampeo starts at $20 a month.")).toEqual([
      { line: 3, sentence: "Stampeo starts at $20 a month." },
    ]);
  });

  it("refuses a locale it has no wording for", () => {
    expect(() => stampeoPrices("de", ["Stampeo kostet 20 €."])).toThrow();
  });
});

describe("priceProblems", () => {
  it("names each unaccepted finding by post and line", () => {
    expect(priceProblems("en/a-post.mdx", ["Intro.", "Stampeo starts at $20 a month."])).toEqual([
      "en/a-post.mdx:2: Stampeo starts at $20 a month.",
    ]);
  });

  it("accepts an accepted sentence only word for word", () => {
    const [post, { sentences }] = Object.entries(ACCEPTED_PRICES)[0];
    const [sentence] = sentences;

    expect(priceProblems(post, [sentence])).toEqual([]);
    expect(priceProblems(post, [`${sentence} Stampeo starts at $20 a month.`])).not.toEqual([]);
    expect(priceProblems(post, [sentence.replace(/\.$/, ", while Starter is $20.")])).not.toEqual([]);
  });

  it("gives every accepted price a reason", () => {
    for (const { why } of Object.values(ACCEPTED_PRICES)) expect(why.length).toBeGreaterThan(10);
  });
});
