import { describe, expect, it } from "bun:test";
import { stampeoPrices } from "./blog-prices";

describe("stampeoPrices", () => {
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
    expect(stampeoPrices(locale, [text])).not.toEqual([]);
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
    expect(stampeoPrices(locale, [text])).toEqual([]);
  });
});
