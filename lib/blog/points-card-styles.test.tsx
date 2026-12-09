import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PointsCardStyles } from "@/components/blog/mdx/PointsCardStyles";
import { POINTS_CARD_STYLE_VARIANTS, type PointsCardStyleItem, type PointsCardStyleVariant } from "@/components/blog/mdx/points-card-style-variants";
import { renderEn } from "../testing/render-en";
import { BLOG_LOCALES } from "./locales";

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("PointsCardStyles", () => {
  test.each(Object.keys(POINTS_CARD_STYLE_VARIANTS) as PointsCardStyleVariant[])("%s renders every item's label and caption", (variant) => {
    const html = renderEn(<PointsCardStyles variant={variant} />);
    const items: readonly PointsCardStyleItem[] = POINTS_CARD_STYLE_VARIANTS[variant];

    for (const { label, caption } of items) {
      expect(html).toContain(escapeHtml(label));
      expect(html).toContain(escapeHtml(caption ?? ""));
    }
    expect(html.match(/<figure/g)).toHaveLength(items.length);
  });

  test.each(["nope", "constructor", "__proto__", "toString"])("the variant %s fails the build instead of rendering nothing", (variant) => {
    expect(() => renderEn(<PointsCardStyles variant={variant as PointsCardStyleVariant} />)).toThrow();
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
      expect({ file, known: variant !== undefined && Object.hasOwn(POINTS_CARD_STYLE_VARIANTS, variant) }).toEqual({ file, known: true });
      expect(attributes).not.toContain("items");
    }
  });
});
