import { PROOF_ITEMS } from "../proof";

/** One figure of a row: its value over its label. */
export interface NumberFigure {
  value: string;
  label: string;
}

type Catalog = ReadonlyArray<{ value: string; label: string }>;
type Measured = ReadonlyArray<{ value: string; text: string }>;

/** A count of the catalog, found by its position. It throws when the catalog has lost it: a page without its figure must fail, not print a hole. */
function counted(catalog: Catalog, figure: keyof typeof PROOF_ITEMS): NumberFigure {
  const item = catalog[PROOF_ITEMS[figure]];
  if (!item) throw new Error(`variant.metrics.items has no ${figure} item`);
  return { value: item.value, label: item.label };
}

/** The page's own measured figures as figures; the study line each comes from stays in the copy as the record. */
const measuredFigures = (measured: Measured): NumberFigure[] => measured.map(({ value, text }) => ({ value, label: text }));

/**
 * The row of "By the numbers": the businesses and countries counts of the site's `variant.metrics` catalog (found
 * by their position, the same in every language, so a longer catalog changes nothing), then the page's own measured
 * figures.
 */
export function numbersRow(catalog: Catalog, measured: Measured): NumberFigure[] {
  return [counted(catalog, "businesses"), counted(catalog, "countries"), ...measuredFigures(measured)];
}

/** The strip under the hero: the catalog's three counts (businesses, stamps, countries), then the measured figures. */
export function proofRow(catalog: Catalog, measured: Measured): NumberFigure[] {
  return [counted(catalog, "businesses"), counted(catalog, "stamps"), counted(catalog, "countries"), ...measuredFigures(measured)];
}
