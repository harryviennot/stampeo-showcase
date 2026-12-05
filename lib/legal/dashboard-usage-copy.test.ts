import { describe, expect, it } from "bun:test";
import { routing } from "@/i18n/routing";
import { paragraphWith, retentionTable, section } from "./policy-test-utils";

/**
 * What the privacy policy says about dashboard usage measurement: recorded per
 * business and never per person, not tied to the audience-measurement consent
 * exemption, off when audience measurement is refused, and kept 13 months. Each
 * case pins one statement in the words each locale uses.
 */

const s32 = (locale: string) => section(locale, /^###\s+3\.2\s/m);
const s34 = (locale: string) => section(locale, /^###\s+3\.4\s/m);
const s51 = (locale: string) => section(locale, /^#+\s+5\.1\s/m);

/** The text a visitor reads: the COUNSEL review markers are hidden MDX comments. */
const visible = (text: string) => text.replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

const WORDING: Record<
  string,
  {
    feature: RegExp;
    perBusiness: RegExp;
    notStored: RegExp;
    basis: RegExp;
    teamMember: RegExp;
    refused: RegExp;
    retention: RegExp;
    exemption: RegExp;
  }
> = {
  en: {
    feature: /Dashboard usage measurement/,
    perBusiness: /recorded for the business and never for a person/,
    notStored: /do not store them/,
    basis: /legitimate interest in improving the Platform \(GDPR Art\. 6\(1\)\(f\)\)/,
    teamMember: /recorded for the business, never for a team member/,
    refused: /does not run when you have refused audience measurement/,
    retention: /13 months, then deleted/,
    exemption: /exempt/i,
  },
  fr: {
    feature: /mesure de l'utilisation du tableau de bord/i,
    perBusiness: /enregistrée pour l'entreprise et jamais pour une personne/,
    notStored: /ne les conservent pas/,
    basis: /intérêt légitime à améliorer la Plateforme \(article 6\.1\.f du RGPD\)/,
    teamMember: /enregistrée pour l'entreprise, jamais pour un membre de l'équipe/,
    refused: /ne fonctionne pas si vous avez refusé la mesure d'audience/,
    retention: /13 mois, puis suppression/,
    exemption: /exemption/i,
  },
  es: {
    feature: /medición del uso del panel/i,
    perBusiness: /registrada para el comercio y nunca para una persona/,
    notStored: /no los almacenan/,
    basis: /interés legítimo en mejorar la Plataforma \(artículo 6\.1\.f del RGPD\)/,
    teamMember: /se registra para el comercio, nunca para un miembro del equipo/,
    refused: /no se realiza si has rechazado la medición de audiencia/,
    retention: /13 meses, después se elimina/,
    exemption: /exenci/i,
  },
  pl: {
    feature: /Pomiar korzystania z panelu/,
    perBusiness: /zapisywany dla firmy, nigdy dla osoby/,
    notStored: /ich nie zapisują/,
    basis: /prawnie uzasadniony interes w ulepszaniu Platformy \(art\. 6 ust\. 1 lit\. f RODO\)/,
    teamMember: /zapisywany dla firmy, nigdy dla członka zespołu/,
    refused: /nie działa, jeśli odrzucisz pomiar ruchu/,
    retention: /13 miesięcy, następnie usuwany/,
    exemption: /zwolnieni/i,
  },
};

describe("privacy policy: dashboard usage measurement", () => {
  it.each(routing.locales)(
    "§3.4 says what is recorded per business, what is not stored, and the legal basis (%s)",
    (locale) => {
      const w = WORDING[locale];
      const bullet = visible(s34(locale))
        .split("\n")
        .find((line) => w.feature.test(line));

      expect(bullet, `${locale} §3.4 has no dashboard usage bullet`).toBeDefined();
      expect(bullet).toMatch(w.perBusiness);
      expect(bullet).toMatch(w.notStored);
      expect(bullet).toMatch(w.basis);
      expect(bullet, `${locale} claims the audience-measurement exemption`).not.toMatch(
        w.exemption,
      );
    },
  );

  it.each(routing.locales)("§3.2 says it is never recorded per team member (%s)", (locale) => {
    expect(visible(s32(locale))).toMatch(WORDING[locale].teamMember);
  });

  it.each(routing.locales)(
    "§5.1 says it does not run when audience measurement is refused, with no exemption claimed (%s)",
    (locale) => {
      const w = WORDING[locale];
      const paragraph = paragraphWith(visible(s51(locale)), w.feature);

      expect(paragraph, `${locale} §5.1 does not mention it`).toMatch(w.refused);
      expect(paragraph, `${locale} §5.1 claims the audience-measurement exemption`).not.toMatch(
        w.exemption,
      );
    },
  );

  it.each(routing.locales)("§8 keeps it 13 months, citing §3.4 (%s)", (locale) => {
    const w = WORDING[locale];
    const row = retentionTable(locale).find((line) => w.feature.test(line));

    expect(row, `${locale} retention table has no dashboard usage row`).toBeDefined();
    expect(row).toContain("§3.4");
    expect(row).toMatch(w.retention);
  });
});
