import type { PointsStripStyle } from "@/lib/types/design";

/** One column of the grid: a points card in one balance display style, and the copy that names it. */
export interface PointsCardStyleItem {
  style: PointsStripStyle;
  label: string;
  caption?: string;
}

/**
 * The grids a post can ask for by name (`<PointsCardStyles variant="…" />`). The
 * wording lives here, not in the post, because a post carries no expressions: the
 * blog engine is per-language, so each language has its own variant.
 */
export const POINTS_CARD_STYLE_VARIANTS = {
  "balance-styles-en": [
    { style: "big_point", label: "A big number", caption: "A varied menu with no obvious next goal. The balance is the whole message." },
    { style: "circle_progress", label: "A progress ring", caption: "One flagship reward everyone is working towards. Shows how far is left." },
    { style: "progress_icons", label: "A reward track", caption: "Three or four rewards at spaced prices — the whole menu, at a glance." },
    { style: "image_only", label: "Your own image", caption: "When the card has to make your brand land in the phone first." },
  ],
  "balance-styles-fr": [
    { style: "big_point", label: "Grand chiffre", caption: "Un menu à plusieurs paliers espacés. Lisible, sans objectif unique à représenter." },
    { style: "circle_progress", label: "Anneau de progression", caption: "Une récompense d'entrée qui structure le reste. Montre le chemin restant." },
    { style: "progress_icons", label: "Piste de récompenses", caption: "Deux ou trois paliers rapprochés, quand le client doit voir la suite du parcours." },
    { style: "image_only", label: "Votre visuel", caption: "Quand la carte doit d'abord faire exister votre marque dans le téléphone." },
  ],
} as const satisfies Record<string, readonly PointsCardStyleItem[]>;

export type PointsCardStyleVariant = keyof typeof POINTS_CARD_STYLE_VARIANTS;
