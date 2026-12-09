import { describe, expect, it } from "bun:test";
import { routing } from "@/i18n/routing";
import {
  PLAN_FACTS,
  PLAN_NAMES,
  TIERS,
  availability,
  planFactLines,
  planMessageArgs,
  planSummary,
  tiersWhere,
} from "./plan-facts";
import { FEATURE_CATEGORIES } from "../pricing-features";
import { catalogFiles, catalogStrings, loadCatalog, strictTranslator } from "../testing/catalogs";

/**
 * Plan facts are stated once, in `lib/plans/plan-facts.ts`, mirroring
 * backend/app/core/features.py. Copy that cannot read from it (translated
 * meta descriptions and pricing feature lists) is checked against it here.
 */

// The words each locale uses to say a feature is on every plan.
const EVERY_PLAN: Record<string, RegExp> = {
  en: /\b(?:every|all) plans?\b/i,
  fr: /\btous les plans\b|\bchaque plan\b/i,
  es: /\btodos los planes\b|\bcada plan\b/i,
  pl: /\bwe wszystkich planach\b|\bw ka[zż]dym planie\b|\bka[zż]dy plan\b|\bwszystkie plany\b/i,
};

describe("plan facts", () => {
  it("summarises each plan in plain English", () => {
    expect(planSummary("starter")).toBe(
      "stamps or points, up to 5 levels, automatic birthday gifts, 2 team members (owner + 1), 8 broadcasts per month, single location, 30 days of analytics history, a visits chart and analytics highlights"
    );
    expect(planSummary("growth")).toContain("unlimited broadcasts");
    expect(planSummary("growth")).not.toMatch(/advanced|schedul|multiple locations|geofencing/);
    expect(planSummary("pro")).toContain("unlimited broadcasts");
    expect(planSummary("pro")).toContain("geofencing notifications (coming soon)");
    expect(planSummary("pro")).toContain("scheduled card designs (coming soon)");
  });

  it("names the plans a feature is on", () => {
    expect(availability((f) => f.loyaltyTypes.includes("points"))).toBe("every plan");
    expect(availability((f) => f.levels > 0)).toBe("every plan");
    expect(availability((f) => f.employeeTracking)).toBe("Growth and Pro");
    expect(availability((f) => f.scheduledBroadcasts)).toBe("Pro");
    expect(availability((f) => f.analyticsCharts)).toBe("Growth and Pro");
    expect(availability((f) => f.broadcastsPerMonth !== 0)).toBe("every plan");
    expect(availability((f) => f.broadcastsPerMonth === "unlimited")).toBe("Growth and Pro");
  });

  it("hands translated copy the Starter allowance, the one broadcast number the plans quote", () => {
    expect(planMessageArgs()).toEqual({ starterBroadcasts: PLAN_FACTS.starter.broadcastsPerMonth });
  });
});

describe("feature meta descriptions", () => {
  // A literal quota next to a per-month marker, in any of the four locales.
  const LITERAL_MONTHLY_QUOTA =
    /\b\d+\b[^.;{}]{0,20}?(?:\/\s*month|\/\s*mois|per month|a month|par mois|al mes|w miesiącu)/i;

  for (const locale of routing.locales) {
    const features = loadCatalog(locale, "metadata.json").metadata.features as Record<
      string,
      { title: string; description: string }
    >;

    it(`${locale}: the broadcast quota is the plan-facts argument, not a literal`, () => {
      expect(features["campagnes-promotionnelles"].description).toContain("{starterBroadcasts}");
      for (const [slug, { description }] of Object.entries(features)) {
        expect({ slug, quota: description.match(LITERAL_MONTHLY_QUOTA)?.[0] }).toEqual({
          slug,
          quota: undefined,
        });
      }
    });

    it(`${locale}: every feature description formats with the plan-facts arguments`, () => {
      const t = strictTranslator(locale, loadCatalog(locale, "metadata.json"), "metadata.features");
      for (const slug of Object.keys(features)) {
        const text = t(`${slug}.description` as never, planMessageArgs());
        expect(text).not.toContain("{");
      }
      expect(t("campagnes-promotionnelles.description" as never, planMessageArgs())).toContain(
        String(PLAN_FACTS.starter.broadcastsPerMonth)
      );
    });

    it(`${locale}: no catalog string still asks for a Growth broadcast number`, () => {
      const stale = catalogFiles(locale)
        .flatMap((file) => catalogStrings(loadCatalog(locale, file), `${locale}/${file}::`))
        .filter(({ text }) => text.includes("{growthBroadcasts}"))
        .map(({ where }) => where);
      expect(stale).toEqual([]);
    });
  }
});

describe("feature meta descriptions state the plan facts", () => {
  // The words each locale uses in these descriptions for scheduling and for
  // several locations. A description that carries none of them says nothing.
  const SCHEDULING: Record<string, RegExp> = {
    en: /schedul/i,
    fr: /programmable|programm[ée]e?s?\b|planifi/i,
    es: /programad|programable/i,
    pl: /planowani|zaplan/i,
  };
  const MULTI_LOCATION: Record<string, RegExp> = {
    en: /multi-?location|multiple locations|several locations|more than one location/i,
    fr: /multi-?(?:site|boutique|établissement)|plusieurs (?:sites|boutiques|établissements|adresses)/i,
    es: /multi-?(?:local|ubicación)|varios (?:locales|comercios|establecimientos|puntos)/i,
    pl: /wielu lokalizacj|wiele lokalizacji|wielolokaliz|wiele lokali|wielu lokali/i,
  };

  /**
   * The clauses of `text` that match `claim` and do not sit with the plans that
   * have the feature: the clause must name one of them and none of the others.
   */
  function misplacedClaims(text: string, claim: RegExp, plans: readonly (typeof TIERS)[number][]) {
    const wanted = plans.map((tier) => PLAN_NAMES[tier]);
    const unwanted = TIERS.filter((tier) => !plans.includes(tier)).map((tier) => PLAN_NAMES[tier]);
    return text
      .split(/[.;,]\s+/)
      .filter((clause) => claim.test(clause))
      .filter(
        (clause) =>
          !wanted.some((name) => clause.includes(name)) || unwanted.some((name) => clause.includes(name))
      );
  }

  it.each([
    ["Unlimited and scheduled on Pro", SCHEDULING.en, false],
    ["Scheduled broadcasts on Growth and Pro", SCHEDULING.en, true],
    ["Schedule your promotions in advance", SCHEDULING.en, true],
    ["Illimitées et programmables sur Pro", SCHEDULING.fr, false],
    ["Programmables dès Growth", SCHEDULING.fr, true],
    ["Multiple locations on Growth", MULTI_LOCATION.en, true],
    ["Multiple locations on Pro", MULTI_LOCATION.en, false],
  ])("a clause reading %p is misplaced: %p", (text, claim, misplaced) => {
    expect(misplacedClaims(text, claim, ["pro"]).length > 0).toBe(misplaced);
  });

  for (const locale of routing.locales) {
    const features = loadCatalog(locale, "metadata.json").metadata.features as Record<
      string,
      { title: string; description: string }
    >;
    const soon = new RegExp(loadCatalog(locale, "pricing.json").pricingPage.comparison.soon, "i");

    it(`${locale}: geofencing is described as coming soon while the plan facts say so`, () => {
      expect(PLAN_FACTS.pro.geofencing).toBe("coming_soon");
      expect(soon.test(features.geolocalisation.description)).toBe(true);
    });

    it(`${locale}: the Analytics meta description never sells all of Analytics as on every plan and names the plans with the full charts`, () => {
      expect(features.analytiques.description).not.toMatch(EVERY_PLAN[locale]);
      for (const plan of tiersWhere((facts) => facts.analyticsCharts)) {
        expect(features.analytiques.description).toContain(PLAN_NAMES[plan]);
      }
    });

    it(`${locale}: scheduling is sold with the plans that have it, never with the others`, () => {
      const plans = tiersWhere((facts) => facts.scheduledBroadcasts);
      for (const [slug, { description }] of Object.entries(features)) {
        expect({ slug, misplaced: misplacedClaims(description, SCHEDULING[locale], plans) }).toEqual({
          slug,
          misplaced: [],
        });
      }
    });

    it(`${locale}: several locations are never claimed below the plans that have them`, () => {
      const plans = tiersWhere((facts) => facts.multipleLocations);
      for (const [slug, { description }] of Object.entries(features)) {
        expect({ slug, misplaced: misplacedClaims(description, MULTI_LOCATION[locale], plans) }).toEqual({
          slug,
          misplaced: [],
        });
      }
    });
  }
});

describe("pricing page feature lists", () => {
  // Locked vocabulary per locale (see the stampeo-copywriting skill). The cards
  // sell advanced segmentation as writing to a chosen group ("Target customers who…").
  const VOCAB: Record<
    string,
    {
      broadcast: RegExp;
      unlimited: RegExp;
      segmentation: RegExp;
      stamps: RegExp;
      points: RegExp;
      nearby: RegExp;
      cardStyle: RegExp;
      schedule: RegExp;
      team: RegExp;
      youAndOne: RegExp;
      noLimit: RegExp;
      locations: RegExp;
      locationStats: RegExp;
      notifications: RegExp;
    }
  > = {
    en: {
      broadcast: /broadcast/i,
      unlimited: /unlimited/i,
      segmentation: /segmentation|\btarget/i,
      stamps: /stamps/i,
      points: /points/i,
      nearby: /nearby/i,
      cardStyle: /card styles?/i,
      schedule: /schedul/i,
      team: /\bteam\b/i,
      youAndOne: /\byou and one\b/i,
      noLimit: /unlimited|no limit/i,
      locations: /\blocations?\b/i,
      locationStats: /stats/i,
      notifications: /notifications/i,
    },
    fr: {
      broadcast: /diffusion/i,
      unlimited: /illimit/i,
      segmentation: /segmentation|\bcibl/i,
      stamps: /tampons/i,
      points: /points/i,
      nearby: /proximité/i,
      cardStyle: /modèles? de carte|styles? de carte/i,
      schedule: /programm|planifi/i,
      team: /équipe|employé/i,
      youAndOne: /\bvous et un\b/i,
      noLimit: /illimit|sans limite/i,
      locations: /établissements?/i,
      locationStats: /chiffres|statistiques/i,
      notifications: /notifications/i,
    },
    es: {
      broadcast: /difusi/i,
      unlimited: /ilimitad/i,
      segmentation: /segmentaci|\bsolo a\b/i,
      stamps: /sellos/i,
      points: /puntos/i,
      nearby: /cerca/i,
      cardStyle: /estilos? de tarjeta/i,
      schedule: /program/i,
      team: /equipo/i,
      youAndOne: /\btú y una?\b/i,
      noLimit: /ilimitad|sin límite/i,
      locations: /\blocales\b/i,
      locationStats: /cifras|estadísticas/i,
      notifications: /notificaciones/i,
    },
    pl: {
      broadcast: /rozsył/i,
      unlimited: /bez limitu/i,
      segmentation: /segmentacj|\btylko do\b/i,
      stamps: /pieczątk/i,
      points: /punkt/i,
      nearby: /pobliżu/i,
      cardStyle: /wz[oó]r\w* karty/i,
      schedule: /zaplan|planow/i,
      team: /zesp[oó]ł/i,
      youAndOne: /\bty i jedn/i,
      noLimit: /bez limitu|nieograniczon/i,
      locations: /\blokal/i,
      locationStats: /statystyk/i,
      notifications: /powiadomieni/i,
    },
  };

  // The pricing page cards (`pricingPage`) and the landing pricing section
  // (`pricing`) each carry their own copy of the tier lists.
  for (const locale of routing.locales) {
    const messages = loadCatalog(locale, "pricing.json");
    const page = messages.pricingPage;
    const vocab = VOCAB[locale];

    for (const section of ["pricingPage", "pricing"] as const) {
      const features = (tier: string) => messages[section][tier].features as string[];

      it(`${locale} ${section}: a card that names stamps offers points with them`, () => {
        for (const tier of TIERS) {
          const stampsOnly = features(tier).filter((item) => vocab.stamps.test(item) && !vocab.points.test(item));
          expect({ tier, stampsOnly }).toEqual({ tier, stampsOnly: [] });
        }
      });

      // The bullets that quote a plan's broadcast allowance (the scheduling bullet is about timing, not volume).
      const allowance = (tier: string) =>
        features(tier).filter((item) => vocab.broadcast.test(item) && !vocab.schedule.test(item));

      it(`${locale} ${section}: Starter lists its monthly broadcasts and Growth lists unlimited ones`, () => {
        const starter = allowance("starter");
        expect(starter).toHaveLength(1);
        expect(starter[0].match(/\d+/g)).toEqual([String(PLAN_FACTS.starter.broadcastsPerMonth)]);
        const growth = allowance("growth");
        expect(growth).toHaveLength(1);
        expect(growth[0]).toMatch(vocab.unlimited);
        expect(growth[0]).not.toMatch(/\d/);
      });

      it(`${locale} ${section}: Pro sells advanced segmentation and scheduling, not unlimited broadcasts`, () => {
        expect(features("pro").some((item) => vocab.broadcast.test(item) && vocab.unlimited.test(item))).toBe(false);
        expect(features("pro").filter((item) => vocab.segmentation.test(item))).toHaveLength(1);
        expect(features("pro").filter((item) => vocab.broadcast.test(item) && vocab.schedule.test(item))).toHaveLength(1);
        for (const tier of ["starter", "growth"]) {
          expect(features(tier).some((item) => vocab.segmentation.test(item))).toBe(false);
        }
      });

      it(`${locale} ${section}: no card line sells something coming soon`, () => {
        const soon = new RegExp(page.comparison.soon, "i");
        const later = TIERS.flatMap((tier) => features(tier).filter((item) => soon.test(item)).map((item) => `${tier}: ${item}`));
        expect(later).toEqual([]);
      });

      it(`${locale} ${section}: geofencing is sold only on a plan where it is live`, () => {
        for (const tier of TIERS) {
          const nearby = PLAN_FACTS[tier].geofencing === true ? [] : features(tier).filter((item) => vocab.nearby.test(item));
          expect({ tier, nearby }).toEqual({ tier, nearby: [] });
        }
      });

      it(`${locale} ${section}: Starter's team is you and one more and Growth's has no limit, as the plan facts say`, () => {
        const team = (tier: string) => features(tier).filter((item) => vocab.team.test(item));
        const starter = team("starter");
        expect(starter).toHaveLength(1);
        // The owner plus the one person the line names.
        expect(vocab.youAndOne.test(starter[0]) ? 2 : Number.NaN).toBe(PLAN_FACTS.starter.teamMembers as number);
        expect(starter[0]).not.toMatch(vocab.noLimit);
        const growth = team("growth");
        expect(growth).toHaveLength(1);
        expect(vocab.noLimit.test(growth[0]) ? "unlimited" : "limited").toBe(PLAN_FACTS.growth.teamMembers);
      });

      it(`${locale} ${section}: several locations and their stats are sold on the plan that has them, and only there`, () => {
        for (const tier of TIERS) {
          const lines = features(tier).filter((item) => vocab.locations.test(item));
          const sold = { locations: lines.length === 1, stats: lines.some((item) => vocab.locationStats.test(item)) };
          expect({ tier, ...sold }).toEqual({
            tier,
            locations: PLAN_FACTS[tier].multipleLocations,
            stats: PLAN_FACTS[tier].locationAnalytics,
          });
        }
      });

      it(`${locale} ${section}: custom notifications are sold from the first plan with custom milestones, never below it`, () => {
        const first = tiersWhere((facts) => facts.milestoneNotifications !== 0)[0];
        const sold = TIERS.filter((tier) => features(tier).some((item) => vocab.notifications.test(item)));
        expect(sold).toContain(first);
        expect(sold.filter((tier) => PLAN_FACTS[tier].milestoneNotifications === 0)).toEqual([]);
        // The table has Starter on the ready-made texts and that plan on its own words.
        const row = page.comparison.rows.stampMilestoneReward;
        expect(row[first]).not.toBe(row.starter);
      });

      it(`${locale} ${section}: scheduling card styles reads as coming soon on Pro`, () => {
        const claims = (tier: string) =>
          features(tier).filter((item) => vocab.cardStyle.test(item) && vocab.schedule.test(item));
        expect([...claims("starter"), ...claims("growth")]).toEqual([]);
        for (const item of claims("pro")) {
          expect(item).toMatch(new RegExp(page.comparison.soon, "i"));
        }
      });
    }

    it(`${locale}: the comparison table agrees on loyalty types, points included`, () => {
      // Same loyalty types on every plan, so the row cannot differ between plans.
      const row = page.comparison.rows.loyaltyType;
      expect(new Set(TIERS.map((tier) => row[tier])).size).toBe(1);
      expect(row.starter).toMatch(vocab.points);
    });

    it(`${locale}: the comparison table gives Starter its monthly broadcasts, Growth and Pro unlimited ones`, () => {
      const row = page.comparison.rows.broadcastNotifications;
      expect(row.starter.match(/\d+/g)).toEqual([String(PLAN_FACTS.starter.broadcastsPerMonth)]);
      for (const tier of ["growth", "pro"] as const) {
        expect({ tier, cell: row[tier] }).toEqual({ tier, cell: expect.stringMatching(vocab.unlimited) });
      }
    });

    it(`${locale}: the comparison table gives Starter the same basic segmentation as Growth, and Pro the advanced one`, () => {
      const row = page.comparison.rows.segmentation;
      expect(row.starter).toBe(row.growth);
      expect(row.pro).not.toBe(row.growth);
      expect(row.starter).not.toMatch(/^[—-]$/);
    });
  }

  it("the comparison table marks scheduled card changes as coming soon on Pro", () => {
    const row = FEATURE_CATEGORIES.flatMap((category) => category.rows).find(
      (r) => r.key === "scheduledChanges"
    );
    expect(row).toEqual({ key: "scheduledChanges", starter: "cross", growth: "cross", pro: "soon" });
  });

  it("the comparison table marks geofencing as coming soon on Pro, as the plan facts do", () => {
    const row = FEATURE_CATEGORIES.flatMap((category) => category.rows).find((r) => r.key === "geofencing");
    expect(PLAN_FACTS.pro.geofencing).toBe("coming_soon");
    expect(row?.pro).toBe("soon");
  });

  describe("the notifications rows of the comparison table", () => {
    const row = (key: string) =>
      FEATURE_CATEGORIES.flatMap((category) => category.rows).find((r) => r.key === key)!;

    it("shows broadcasts as a quantity on every plan, as the plan facts have them", () => {
      expect(TIERS.map((tier) => row("broadcastNotifications")[tier])).toEqual(
        TIERS.map((tier) => (PLAN_FACTS[tier].broadcastsPerMonth === 0 ? "cross" : "text"))
      );
    });

    it("shows scheduling on the plans that have it", () => {
      expect(TIERS.map((tier) => row("scheduledSends")[tier])).toEqual(
        TIERS.map((tier) => (PLAN_FACTS[tier].scheduledBroadcasts ? "check" : "cross"))
      );
    });
  });
});

// The words each locale uses for a length of history.
const UNITS: Record<string, { day: RegExp; year: RegExp }> = {
  en: { day: /\bdays?\b/i, year: /\byears?\b/i },
  fr: { day: /\bjours?\b/i, year: /\ban\b/i },
  es: { day: /\bdías?\b/i, year: /\baños?\b/i },
  pl: { day: /\b(?:dni|dzień)\b/i, year: /\b(?:rok|lata|lat)\b/i },
};
// How each locale says the Starter cell of the charts row gives the visits, and how the copy names the visits chart.
const VISITS_ONLY: Record<string, RegExp> = {
  en: /visits/i,
  fr: /visites/i,
  es: /visitas/i,
  pl: /wizyty/i,
};
const VISITS_CHART: Record<string, RegExp> = {
  en: /visits chart|charts your visits/i,
  fr: /graphique des visites|visites en graphique/i,
  es: /gráfico de visitas|visitas en un gráfico/i,
  pl: /wykres wizyt|wizyty na wykresie/i,
};
// Any mention of a chart, to check that a Starter card only ever promises the visits chart.
const CHART_WORD: Record<string, RegExp> = {
  en: /\bcharts?\b/i,
  fr: /graphiques?/i,
  es: /gráficos?/i,
  pl: /wykres/i,
};
// The phone list's value cell does not shrink, so the cell text stays short.
const CELL_MAX_CHARS = 18;
const daysIn = (text: string, locale: string) => {
  const amount = Number(text.match(/\d+/)?.[0]);
  if (UNITS[locale].year.test(text)) return amount * 365;
  if (UNITS[locale].day.test(text)) return amount;
  return Number.NaN;
};

describe("pricing page analytics rows", () => {
  const analyticsRows = FEATURE_CATEGORIES.find((category) => category.key === "analytics")!.rows;

  it("the matrix gives Starter 30 days, Growth 90 and Pro a year, with cohorts on Pro only", () => {
    expect(TIERS.map((tier) => PLAN_FACTS[tier].analyticsHistoryDays)).toEqual([30, 90, 365]);
    expect(availability((f) => f.analytics === "advanced")).toBe("Pro");
  });

  it("the Analytics group lists the history, the charts and the monthly cohorts", () => {
    expect(analyticsRows.map((row) => row.key)).toEqual(["analyticsHistory", "analyticsCharts", "monthlyCohorts"]);
  });

  it("the charts row is a tick on Growth and Pro and text on Starter, as the matrix has it", () => {
    const charts = analyticsRows.find((row) => row.key === "analyticsCharts")!;
    expect(TIERS.map((tier) => charts[tier])).toEqual(["text", "check", "check"]);
    expect(TIERS.map((tier) => PLAN_FACTS[tier].analyticsCharts)).toEqual([false, true, true]);
  });

  it("the cohorts row is a tick on Pro only", () => {
    const cohorts = analyticsRows.find((row) => row.key === "monthlyCohorts")!;
    expect(TIERS.map((tier) => cohorts[tier])).toEqual(["cross", "cross", "check"]);
  });

  it("the plan summary quoted in llms.txt and the Offers states each plan's history, and the monthly cohorts on Pro only", () => {
    const history = TIERS.map((tier) => planFactLines(tier).filter((line) => /analytics history/i.test(line)));
    expect(history).toEqual([["30 days of analytics history"], ["90 days of analytics history"], ["1 year of analytics history"]]);
    expect(TIERS.map((tier) => planSummary(tier).includes("monthly cohorts"))).toEqual([false, false, true]);
  });

  it("the plan summary says who gets the charts and that Starter gets the visits chart and the highlights of the rest, never every chart", () => {
    expect(TIERS.map((tier) => planSummary(tier).includes("analytics charts"))).toEqual([false, true, true]);
    expect(TIERS.map((tier) => /every (?:analytics )?chart/i.test(planSummary(tier)))).toEqual([false, false, false]);
    expect(TIERS.map((tier) => planSummary(tier).includes("a visits chart and analytics highlights"))).toEqual([true, false, false]);
    expect(TIERS.map((tier) => /instead of charts/i.test(planSummary(tier)))).toEqual([false, false, false]);
  });

  for (const locale of routing.locales) {
    it(`${locale}: each plan's history reads as the matrix says`, () => {
      const rows = loadCatalog(locale, "pricing.json").pricingPage.comparison.rows;
      for (const tier of TIERS) {
        expect({ tier, days: daysIn(rows.analyticsHistory[tier], locale) }).toEqual({
          tier,
          days: PLAN_FACTS[tier].analyticsHistoryDays,
        });
      }
    });

    it(`${locale}: the charts row tells Starter it gets the visits, in a cell short enough for the phone list`, () => {
      const cell: string = loadCatalog(locale, "pricing.json").pricingPage.comparison.rows.analyticsCharts.starter ?? "";
      expect(cell).toMatch(VISITS_ONLY[locale]);
      expect(cell.length).toBeLessThanOrEqual(CELL_MAX_CHARS);
    });

    it(`${locale}: the three rows are named`, () => {
      const rows = loadCatalog(locale, "pricing.json").pricingPage.comparison.rows;
      expect(rows.analyticsHistory.label).toBeTruthy();
      expect(rows.analyticsCharts.label).toBeTruthy();
      expect(rows.monthlyCohorts.label).toBeTruthy();
    });

    // The history and the charts live in the table; a card that mentions them must agree with it.
    for (const section of ["pricingPage", "pricing"] as const) {
      it(`${locale} ${section}: a Starter line about charts names the visits chart, the one Starter has`, () => {
        const messages = loadCatalog(locale, "pricing.json");
        const charts = (messages[section].starter.features as string[]).filter((item) => CHART_WORD[locale].test(item));
        for (const item of charts) {
          expect(item).toMatch(VISITS_CHART[locale]);
        }
      });

      it(`${locale} ${section}: a card that quotes a history length quotes its plan's`, () => {
        const messages = loadCatalog(locale, "pricing.json");
        for (const tier of TIERS) {
          const quoted = (messages[section][tier].features as string[])
            .map((item) => daysIn(item, locale))
            .filter((days) => !Number.isNaN(days));
          expect({ tier, quoted }).toEqual({ tier, quoted: quoted.map(() => PLAN_FACTS[tier].analyticsHistoryDays) });
        }
      });
    }
  }
});

describe("the landing FAQ and the feature copy state the Analytics plan facts", () => {
  // The words each locale uses for the cohorts, and for a plan that looks further back than Starter.
  const COHORTS: Record<string, string> = {
    en: "monthly cohorts",
    fr: "cohortes mensuelles",
    es: "cohortes mensuales",
    pl: "kohorty miesięczne",
  };
  const LONGER_HISTORY: Record<string, RegExp> = {
    en: /look further back|more history/i,
    fr: /remontent plus loin|plus d'historique/i,
    es: /miran más atrás|más historial/i,
    pl: /sięgają dalej wstecz|dłuższa historia/i,
  };
  // The words each locale uses for the charts a Starter does not get.
  const CHARTS: Record<string, RegExp> = {
    en: /\bas charts\b/i,
    fr: /sous forme de graphiques|graphiques et plus d'historique/i,
    es: /en gráficos|gráficos y más historial/i,
    pl: /na wykresach|wykresy i dłuższa historia/i,
  };
  // Growth does not get every chart (the cohorts are on Pro), so no copy says it does.
  const EVERY_CHART: Record<string, RegExp> = {
    en: /every (?:analytics )?chart|all (?:the )?charts/i,
    fr: /tous les graphiques/i,
    es: /todos los gráficos/i,
    pl: /wszystkie wykresy/i,
  };
  // Copy that tells Starter it gets highlights in place of every chart.
  const HIGHLIGHTS_ONLY: Record<string, RegExp> = {
    en: /highlights instead|Starter shows the highlights|^Analytics highlights|^Charts come with Growth and Pro/i,
    fr: /Starter en donne l'essentiel|à la place des graphiques|^L'essentiel des statistiques|^Les graphiques sont inclus dans Growth et Pro/i,
    es: /Starter ofrece lo esencial|en lugar de gráficos|^Lo esencial de las estadísticas|^Los gráficos vienen con Growth y Pro/i,
    pl: /Starter daje najważniejsze|zamiast wykresów|^Najważniejsze statystyki|^Wykresy są w planach Growth i Pro/i,
  };
  // How each locale says a plan shows the highlights of the busiest times and of how often customers come.
  const HIGHLIGHTS: Record<string, RegExp> = {
    en: /highlights/i,
    fr: /résum\w*|l'essentiel|points clés/i,
    es: /resum\w*|lo esencial/i,
    pl: /podsumowuj\w*|najważniejsze/i,
  };
  // The strings that say what every plan gets on Analytics, picked by key path so a rewrite cannot drop one from the check.
  const PLAN_COPY_PATHS: { file: string; path: string; locales?: string[] }[] = [
    { file: "landing.json", path: "variant.faq.items[5].answer" },
    { file: "landing.json", path: "variant.us.faq.items[6].answer", locales: ["en"] },
    { file: "features.json", path: "features.analytiques.cta.subtitle" },
    { file: "features.json", path: "features.analytiques.custom.proAnalytics.description" },
  ];
  // "(30 days, 90 days or 1 year)" in each locale.
  const HISTORY_LIST = /\((\d+ [^,)]+), (\d+ [^,)]+) (?:or|ou|o|lub) (\d+ [^,)]+)\)/;
  const FILES = ["landing.json", "features.json", "metadata.json"];

  const copy = (locale: string) =>
    FILES.flatMap((file) => catalogStrings(loadCatalog(locale, file), `${locale}/${file}::`));
  /** The string at key path `path` (`a.b[0].c`) in one catalog file, if the catalog has it. */
  const stringAt = (locale: string, file: string, path: string) =>
    catalogStrings(loadCatalog(locale, file)).find(({ where }) => where === path)?.text;
  /** The plans named in the clause of `text` that holds `phrase`. */
  const plansNamedWith = (text: string, phrase: string | RegExp) => {
    const clause = text.split(/[.,;:]/).find((part) => (typeof phrase === "string" ? part.toLowerCase().includes(phrase) : phrase.test(part))) ?? "";
    return TIERS.filter((tier) => new RegExp(`\\b${PLAN_NAMES[tier]}\\b`).test(clause));
  };

  for (const locale of routing.locales) {
    it(`${locale}: the FAQ gives the history lengths of Starter, Growth and Pro as the matrix does`, () => {
      const lists = copy(locale).flatMap(({ text }) => text.match(HISTORY_LIST)?.slice(1) ?? []);
      expect(lists.length).toBeGreaterThan(0);
      for (let i = 0; i < lists.length; i += 3) {
        expect(lists.slice(i, i + 3).map((item) => daysIn(item, locale))).toEqual(TIERS.map((tier) => PLAN_FACTS[tier].analyticsHistoryDays));
      }
    });

    it(`${locale}: every mention of the monthly cohorts names the plans that have them`, () => {
      const mentions = copy(locale).filter(({ text }) => text.toLowerCase().includes(COHORTS[locale]));
      expect(mentions.length).toBeGreaterThan(0);
      for (const { where, text } of mentions) {
        expect({ where, plans: plansNamedWith(text, COHORTS[locale]) }).toEqual({
          where,
          plans: tiersWhere((f) => f.analytics === "advanced"),
        });
      }
    });

    it(`${locale}: no copy says a plan has every chart`, () => {
      const pricing = catalogStrings(loadCatalog(locale, "pricing.json"), `${locale}/pricing.json::`);
      const claims = [...copy(locale), ...pricing].filter(({ text }) => EVERY_CHART[locale].test(text)).map(({ where }) => where);
      expect(claims).toEqual([]);
    });

    for (const { file, path } of PLAN_COPY_PATHS.filter(({ locales }) => !locales || locales.includes(locale))) {
      it(`${locale}/${file}::${path}: the visits chart is on every plan and the rest gets the highlights`, () => {
        const text = stringAt(locale, file, path);
        expect(text).toBeDefined();
        const visits = text!.split(/(?<=[.!?])\s+/).find((sentence) => VISITS_CHART[locale].test(sentence));
        expect(visits).toBeDefined();
        expect(visits).toMatch(EVERY_PLAN[locale]);
        expect(text).toMatch(HIGHLIGHTS[locale]);
        expect(plansNamedWith(text!, HIGHLIGHTS[locale]).filter((tier) => tier !== "starter")).toEqual([]);
      });
    }

    it(`${locale}: the Analytics meta description puts the visits chart on Starter`, () => {
      const text = stringAt(locale, "metadata.json", "metadata.features.analytiques.description");
      expect(text).toBeDefined();
      expect(plansNamedWith(text!, VISITS_CHART[locale])).toContain("starter");
    });

    it(`${locale}: no copy says Starter gets only the highlights`, () => {
      const pricing = catalogStrings(loadCatalog(locale, "pricing.json"), `${locale}/pricing.json::`);
      const claims = [...copy(locale), ...pricing].filter(({ text }) => HIGHLIGHTS_ONLY[locale].test(text)).map(({ where }) => where);
      expect(claims).toEqual([]);
    });

    it(`${locale}: every mention of the charts names the plans that have them`, () => {
      const mentions = copy(locale).filter(({ text }) => CHARTS[locale].test(text));
      expect(mentions.length).toBeGreaterThan(0);
      for (const { where, text } of mentions) {
        expect({ where, plans: plansNamedWith(text, CHARTS[locale]) }).toEqual({
          where,
          plans: tiersWhere((f) => f.analyticsCharts),
        });
      }
    });

    it(`${locale}: every mention of a longer history names the plans that have one`, () => {
      const mentions = copy(locale).filter(({ text }) => LONGER_HISTORY[locale].test(text));
      expect(mentions.length).toBeGreaterThan(0);
      for (const { where, text } of mentions) {
        expect({ where, plans: plansNamedWith(text, LONGER_HISTORY[locale]) }).toEqual({
          where,
          plans: tiersWhere((f) => f.analyticsHistoryDays !== PLAN_FACTS.starter.analyticsHistoryDays),
        });
      }
    });
  }
});

describe("the birthday gift on the pricing page", () => {
  const loyaltyRows = FEATURE_CATEGORIES.find((category) => category.key === "loyalty")!.rows;
  const row = loyaltyRows.find((r) => r.key === "birthdayGift");

  it("is a row of the loyalty group, right after reward expiry", () => {
    const keys = loyaltyRows.map((r) => r.key);
    expect(keys.indexOf("birthdayGift")).toBe(keys.indexOf("rewardExpiry") + 1);
  });

  it("reads as the plan facts say: a tick on every plan, as backend rewards.birthday has it", () => {
    expect(TIERS.map((tier) => row?.[tier])).toEqual(
      TIERS.map((tier) => (PLAN_FACTS[tier].birthdayGift ? "check" : "cross"))
    );
    expect(availability((f) => f.birthdayGift)).toBe("every plan");
  });

  it("is in the plan summary quoted by llms.txt and the Offers, on each plan that has it", () => {
    expect(TIERS.map((tier) => planFactLines(tier).includes("automatic birthday gifts"))).toEqual(
      TIERS.map((tier) => PLAN_FACTS[tier].birthdayGift)
    );
  });

  for (const locale of routing.locales) {
    it(`${locale}: the row is named`, () => {
      expect(loadCatalog(locale, "pricing.json").pricingPage.comparison.rows.birthdayGift?.label).toBeTruthy();
    });
  }
});
