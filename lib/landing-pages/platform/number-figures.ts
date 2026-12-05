import { PROOF_ITEMS } from "../proof";

/** One figure of the row: its value over its label, and the study it comes from when it is a measurement. */
export interface NumberFigure {
  value: string;
  label: string;
  source?: string;
}

type Catalog = ReadonlyArray<{ value: string; label: string }>;
type Measured = ReadonlyArray<{ value: string; text: string; source?: string }>;

/** A count of the catalog, found by its position. It throws when the catalog has lost it: a page without its figure must fail, not print a hole. */
function counted(catalog: Catalog, figure: keyof typeof PROOF_ITEMS) {
  const item = catalog[PROOF_ITEMS[figure]];
  if (!item) throw new Error(`variant.metrics.items has no ${figure} item`);
  return { value: item.value, label: item.label };
}

/**
 * The row of "By the numbers": the businesses and countries counts of the site's `variant.metrics` catalog (found
 * by their position, the same in every language, so a longer catalog changes nothing), then the page's own measured
 * figures, without the study line they come from (it stays in the copy as the record).
 */
export function numbersRow(catalog: Catalog, measured: Measured): NumberFigure[] {
  return [
    counted(catalog, "businesses"),
    counted(catalog, "countries"),
    ...measured.map(({ value, text }) => ({ value, label: text })),
  ];
}

/**
 * The strip under the hero: the catalog's three counts (businesses, stamps, countries), then the measured figures
 * with the study line each comes from, which the strip prints under the row.
 */
export function proofRow(catalog: Catalog, measured: Measured): NumberFigure[] {
  return [
    counted(catalog, "businesses"),
    counted(catalog, "stamps"),
    counted(catalog, "countries"),
    ...measured.map(({ value, text, source }) => ({ value, label: text, source })),
  ];
}
