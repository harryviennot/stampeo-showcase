import { describe, expect, it } from "bun:test";
import { outOfScope, parseChanges, violations } from "./content-scope";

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

/** One line of `git diff --raw --no-renames`: old mode, new mode, two object ids, status, a tab, the path. */
const raw = (oldMode: string, newMode: string, status: string, path: string) =>
  `:${oldMode} ${newMode} 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 ${status}\t${path}`;

describe("parseChanges", () => {
  it("reads the modes and the path of a raw line", () => {
    expect(parseChanges([raw("100644", "100755", "M", "content/blog/en/a.mdx")])).toEqual([
      { path: "content/blog/en/a.mdx", oldMode: "100644", newMode: "100755" },
    ]);
  });

  it("keeps a plain path line as a path with no modes", () => {
    expect(parseChanges(["content/blog/en/a.mdx", ""])).toEqual([{ path: "content/blog/en/a.mdx" }]);
  });

  it("keeps a path with spaces whole", () => {
    expect(parseChanges([raw("000000", "100644", "A", "content/blog/en/a post.mdx")])).toEqual([
      { path: "content/blog/en/a post.mdx", oldMode: "000000", newMode: "100644" },
    ]);
  });
});

describe("violations", () => {
  it.each([
    ["a changed post", [raw("100644", "100644", "M", "content/blog/en/a.mdx")]],
    ["a new post", [raw("000000", "100644", "A", "content/blog/fr/b.mdx")]],
    ["a deleted post", [raw("100644", "000000", "D", "content/blog/es/c.mdx")]],
    ["plain paths with no modes", ["content/blog/en/a.mdx", "content/blog/fr/b.mdx"]],
    ["an empty diff", []],
  ])("lets %s through", (_case, lines) => {
    expect(violations(lines)).toEqual([]);
  });

  it.each([
    ["a new symlink", raw("000000", "120000", "A", "content/blog/en/a.mdx"), "120000"],
    ["a post turned into a symlink", raw("100644", "120000", "T", "content/blog/en/a.mdx"), "120000"],
    ["a deleted symlink", raw("120000", "000000", "D", "content/blog/en/a.mdx"), "120000"],
    ["a post made executable", raw("100644", "100755", "M", "content/blog/en/a.mdx"), "100755"],
    ["a new executable", raw("000000", "100755", "A", "content/blog/en/a.mdx"), "100755"],
    ["a submodule", raw("000000", "160000", "A", "content/blog/en/vendor"), "160000"],
  ])("flags %s in the blog", (_case, line, mode) => {
    const found = violations([line]);

    expect(found).toHaveLength(1);
    expect(found[0]).toContain("content/blog/en/");
    expect(found[0]).toContain(mode);
  });

  it("flags a path outside the blog whatever its mode, once, by its path", () => {
    expect(violations([raw("100644", "100644", "M", "lib/x.ts"), raw("000000", "120000", "A", "lib/link.ts")])).toEqual([
      "lib/x.ts",
      "lib/link.ts",
    ]);
  });

  it("names every offender among the changes that are fine", () => {
    const lines = [
      raw("100644", "100644", "M", "content/blog/en/a.mdx"),
      raw("000000", "120000", "A", "content/blog/en/b.mdx"),
      raw("100644", "100644", "M", ".github/workflows/ci.yml"),
    ];

    const found = violations(lines);

    expect(found).toHaveLength(2);
    expect(found[0]).toContain("content/blog/en/b.mdx");
    expect(found[1]).toBe(".github/workflows/ci.yml");
  });
});
