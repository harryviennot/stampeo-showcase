import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { PointsCardStyles } from "@/components/blog/mdx/PointsCardStyles";
import { POINTS_CARD_STYLE_VARIANTS, type PointsCardStyleVariant } from "@/components/blog/mdx/points-card-style-variants";
import { BLOG_LOCALES } from "./locales";

/** The items the two posts passed as `items={[…]}` before the data moved into the component. */
const POST_ITEMS = {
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
} as const;

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("PointsCardStyles", () => {
  test("each named variant holds the items the post used to pass", () => {
    expect(POINTS_CARD_STYLE_VARIANTS).toEqual(POST_ITEMS);
  });

  test.each(Object.keys(POST_ITEMS) as PointsCardStyleVariant[])("%s renders every item's label and caption", (variant) => {
    const html = renderToStaticMarkup(<PointsCardStyles variant={variant} />);

    for (const { label, caption } of POST_ITEMS[variant]) {
      expect(html).toContain(escapeHtml(label));
      expect(html).toContain(escapeHtml(caption));
    }
    expect(html.match(/<figure/g)).toHaveLength(POST_ITEMS[variant].length);
  });

  test("an unknown variant fails the build instead of rendering nothing", () => {
    expect(() => renderToStaticMarkup(<PointsCardStyles variant={"nope" as PointsCardStyleVariant} />)).toThrow();
  });

  test("every post names a variant that exists and passes no items", () => {
    const uses = BLOG_LOCALES.flatMap((locale) =>
      readdirSync(join(import.meta.dir, "../../content/blog", locale)).flatMap((file) => {
        const source = readFileSync(join(import.meta.dir, "../../content/blog", locale, file), "utf8");
        return [...source.matchAll(/<PointsCardStyles\b([^>]*)\/>/g)].map(([, attributes]) => ({ file, attributes }));
      })
    );

    expect(uses.length).toBeGreaterThan(0);
    for (const { file, attributes } of uses) {
      const variant = attributes.match(/variant="([^"]+)"/)?.[1];
      expect({ file, known: variant !== undefined && variant in POINTS_CARD_STYLE_VARIANTS }).toEqual({ file, known: true });
      expect(attributes).not.toContain("items");
    }
  });
});
