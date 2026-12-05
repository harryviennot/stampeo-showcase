"use client";

import { useTranslations } from "next-intl";
import { FEATURE_CATEGORIES, type CellType } from "@/lib/pricing-features";
import type { TierId } from "@/lib/pricing";

/** The /pricing comparison rows shown under the plans, in reading order. */
const ROW_KEYS = [
  "broadcastNotifications",
  "teamMembers",
  "savedTemplates",
  "analyticsHistory",
  "basketBoost",
  "locations",
  "segmentation",
  "scheduledSends",
  "supportLevel",
] as const;

export type ComparisonCell = { type: CellType; text?: string };
export type ComparisonRow = { key: string; label: string; cells: Record<TierId, ComparisonCell> };

const ROWS_BY_KEY = new Map(FEATURE_CATEGORIES.flatMap((category) => category.rows).map((row) => [row.key, row]));

const TIERS: TierId[] = ["starter", "growth", "pro"];

/** Each row's label and per-plan cell, read from the same data and copy as the table on /pricing. */
export function useComparisonRows(): ComparisonRow[] {
  const t = useTranslations("pricingPage");
  return ROW_KEYS.flatMap((key) => {
    const row = ROWS_BY_KEY.get(key);
    if (!row) return [];
    const copy = t.raw(`comparison.rows.${key}`) as Record<string, string>;
    const cells = Object.fromEntries(
      TIERS.map((tier) => [tier, { type: row[tier], text: copy[tier] }]),
    ) as Record<TierId, ComparisonCell>;
    return [{ key, label: copy.label, cells }];
  });
}

/** "Basic (date-based)" becomes the value "Basic" and its qualifier "(date-based)". */
export function splitQualifier(text: string): { value: string; qualifier?: string } {
  const match = /^(.*?)\s*(\(.*\))$/.exec(text);
  return match ? { value: match[1], qualifier: match[2] } : { value: text };
}
