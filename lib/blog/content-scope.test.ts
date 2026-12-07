import { describe, expect, it } from "bun:test";
import { outOfScope } from "./content-scope";

/**
 * The blog bot's pull requests may change posts and nothing else: CI feeds the
 * changed paths of a `content/*` branch through `outOfScope` and fails on any
 * path it returns.
 */
describe("outOfScope", () => {
  it.each([
    ["a post in each locale", ["content/blog/en/digital-stamp-card.mdx", "content/blog/fr/carte-fidelite-cafe.mdx", "content/blog/es/google-wallet-tarjeta-fidelidad.mdx"]],
    ["a new locale folder", ["content/blog/de/neuer-beitrag.mdx"]],
    ["a deleted or renamed post", ["content/blog/en/old-slug.mdx", "content/blog/en/new-slug.mdx"]],
    ["an empty diff", []],
  ])("lets %s through", (_case, paths) => {
    expect(outOfScope(paths)).toEqual([]);
  });

  it.each([
    ["a lib file", "lib/plans/product-claims.test.ts"],
    ["a workflow file", ".github/workflows/ci.yml"],
    ["a message catalog", "messages/en/landing.json"],
    ["a folder that only starts like the blog", "content/blog-other/x.mdx"],
    ["a sibling of the blog", "content/legal/terms.mdx"],
    ["the blog folder name as a file", "content/blog"],
    ["the blog folder with nothing after it", "content/blog/"],
    ["a blog folder nested under another", "lib/content/blog/en/x.mdx"],
    ["a traversal out of the blog", "content/blog/../lib/x.ts"],
    ["a traversal that climbs back in", "content/blog/en/../../../lib/x.ts"],
    ["a traversal that stays inside the blog", "content/blog/en/../fr/carte-fidelite-cafe.mdx"],
    ["a current-folder segment", "content/blog/./en/x.mdx"],
    ["an absolute path", "/content/blog/en/x.mdx"],
    ["a backslash path", "content\\blog\\en\\x.mdx"],
    ["an empty entry", ""],
  ])("flags %s", (_case, path) => {
    expect(outOfScope([path])).toEqual([path]);
  });

  it("returns every offender, in order, and none of the posts", () => {
    const paths = [
      "content/blog/en/digital-stamp-card.mdx",
      "lib/blog/index.ts",
      "content/blog/fr/carte-fidelite-cafe.mdx",
      ".github/workflows/ci.yml",
    ];

    expect(outOfScope(paths)).toEqual(["lib/blog/index.ts", ".github/workflows/ci.yml"]);
  });
});
