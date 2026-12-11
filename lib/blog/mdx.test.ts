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

  test("keeps a CallToAction that leads to a page of the site", async () => {
    expect(await compile('<CallToAction title="Start" buttonText="Go" href="/onboarding" />\n')).toContain("/onboarding");
  });

  test("keeps a relative image and an https link", async () => {
    const compiled = await compile("![a](/img/a.png) and [b](https://example.org)\n");

    expect(compiled).toContain("/img/a.png");
    expect(compiled).toContain("https://example.org");
  });

  test("keeps a named variant, the only prop PointsCardStyles takes", async () => {
    expect(await compile(`<PointsCardStyles variant="balance-styles-en" />\n`)).toContain("balance-styles-en");
  });

  // Every post goes through the same allowlist the content gate applies: one that fails it does not compile.
  test.each([
    ["a script element", "<script>alert(1)</script>"],
    ["an iframe", '<iframe src="https://example.org" />'],
    ["a form", '<form action="/x"><input /></form>'],
    ["a meta element", '<meta httpEquiv="refresh" content="0;url=https://example.org" />'],
    ["a component that is not on the list", '<ImageWithCaption src="/a.png" />'],
    ["an attribute that is not on the list", '<InfoBox onClick="x">y</InfoBox>'],
    ["an image from another site", "![a](https://example.org/a.png)"],
    ["a javascript: link", "[a](javascript:alert(1))"],
    ["a link whose address is written with a character reference", "[a](https&#58;//evil.example)"],
    ["a CallToAction that leads to another site", '<CallToAction title="a" buttonText="b" href="https://evil.example/x" />'],
    ["an assignment in the text", "Texte {globalThis.__ran = true}"],
    ["a dynamic import in the text", '{import("node:child_process")}'],
    ["a call in an attribute", '<InfoBox title={eval("1+1")} />'],
    ["an object prop", '<PointsCardStyles items={[{ style: "big_point", label: "x" }]} />'],
    ["an import", 'import fs from "node:fs"\n\nTexte'],
  ])("refuses to compile %s", async (_case, source) => {
    await expect(compile(`${source}\n`)).rejects.toThrow();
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
