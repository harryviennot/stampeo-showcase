import { describe, expect, test } from "bun:test";
import { serialize } from "next-mdx-remote/serialize";
import { getAllPosts } from "./index";
import { BLOG_LOCALES } from "./locales";
import { blogMdxOptions } from "./mdx-options";

// serialize() is what compileMDX() calls under the hood; the third argument is
// the RSC flag the blog pipeline uses.
const compile = async (source: string) => (await serialize(source, blogMdxOptions, true)).compiledSource;

describe("blogMdxOptions", () => {
  test("keeps plain string attributes", async () => {
    const compiled = await compile(`<InfoBox type="tip" title="Astuce">Texte</InfoBox>\n`);

    expect(compiled).toContain("tip");
    expect(compiled).toContain("Astuce");
  });

  test("keeps a named variant, the only prop PointsCardStyles takes", async () => {
    expect(await compile(`<PointsCardStyles variant="balance-styles-en" />\n`)).toContain("balance-styles-en");
  });

  // A post is data: an expression in it never reaches the compiled page, so it cannot run.
  test.each([
    ["an assignment in the text", `Texte {globalThis.__ran = true}\n`, "__ran"],
    ["a dynamic import in the text", `{import("node:child_process")}\n`, "child_process"],
    ["a call in an attribute", `<InfoBox title={eval("1+1")} />\n`, "eval"],
    ["an environment read in an attribute", `<InfoBox title={process.env.SECRET} />\n`, "SECRET"],
    ["a spread attribute", `<InfoBox {...globalThis.__ran} />\n`, "__ran"],
    ["an object prop", `<PointsCardStyles items={[{ style: "big_point", label: "x" }]} />\n`, "big_point"],
  ])("drops %s", async (_case, source, marker) => {
    expect(await compile(source)).not.toContain(marker);
  });

  test("drops an import and an export", async () => {
    const compiled = await compile(`import fs from "node:fs"\n\nexport const x = 1\n\nTexte\n`);

    expect(compiled).not.toContain("node:fs");
    expect(compiled).not.toContain("const x");
  });

  test("compiles a {/* comment */} to nothing", async () => {
    const compiled = await compile(`Avant {/* TODO: link the cost post */} après.\n\n{/* TODO: a comment on its own */}\n`);

    expect(compiled).not.toContain("TODO");
    expect(compiled).toContain("Avant");
  });

  test.each(BLOG_LOCALES)("every %s post compiles", async (locale) => {
    for (const post of getAllPosts(locale)) {
      expect({ slug: post.slug, compiled: (await compile(post.content)).length > 0 }).toEqual({ slug: post.slug, compiled: true });
    }
  });
});
