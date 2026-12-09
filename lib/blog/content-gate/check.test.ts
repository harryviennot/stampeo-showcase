import { describe, expect, it } from "bun:test";
import { checkContentChange, MAX_FILES, MAX_FILE_BYTES } from "./check";
import { fakeReader, GOOD_POST, type FakeChange } from "./test-support";

const check = (changes: FakeChange[]) => checkContentChange("origin/main", "FETCH_HEAD", fakeReader(changes));
const POST = "content/blog/en/a-post.mdx";

describe("checkContentChange", () => {
  it.each([
    ["a changed post", [{ path: POST }]],
    ["a new post in each language", ["en", "fr", "es"].map((l) => ({ path: `content/blog/${l}/new-post-2.mdx`, status: "A" }))],
    ["a post whose slug has digits", [{ path: "content/blog/es/10-ideas-de-tarjetas.mdx", status: "A" }]],
    ["the most files it allows", Array.from({ length: MAX_FILES }, (_, i) => ({ path: `content/blog/en/post-${i}.mdx` }))],
    ["a post of the largest size", [{ path: POST, content: GOOD_POST + "x".repeat(MAX_FILE_BYTES - GOOD_POST.length) }]],
  ])("lets %s through", (_case, changes) => {
    expect(check(changes)).toEqual([]);
  });

  it.each([
    ["a deleted post", { path: POST, status: "D" }],
    ["a renamed post", { path: POST, status: "R100" }],
    ["a copied post", { path: POST, status: "C100" }],
    ["a post that changes type", { path: POST, status: "T", newMode: "120000" }],
    ["a symlink for a post", { path: POST, status: "A", newMode: "120000" }],
    ["an executable post", { path: POST, newMode: "100755" }],
    ["a post made executable", { path: POST, oldMode: "100644", newMode: "100755" }],
    ["a file in lib", { path: "lib/blog/index.ts" }],
    ["the gate itself", { path: "lib/blog/content-gate/check.ts" }],
    ["a script", { path: "scripts/content-gate.ts" }],
    ["a workflow", { path: ".github/workflows/content-gate.yml" }],
    ["the bun config", { path: "bunfig.toml" }],
    ["a locale that has no blog", { path: "content/blog/de/a-post.mdx" }],
    ["a folder inside a locale", { path: "content/blog/en/sub/a-post.mdx" }],
    ["a slug with a capital", { path: "content/blog/en/A-Post.mdx" }],
    ["a slug with an underscore", { path: "content/blog/en/a_post.mdx" }],
    ["a slug that starts with a dash", { path: "content/blog/en/-a-post.mdx" }],
    ["a slug with two dashes in a row", { path: "content/blog/en/a--post.mdx" }],
    ["a hidden file", { path: "content/blog/en/.a-post.mdx" }],
    ["a file that is not .mdx", { path: "content/blog/en/a-post.md" }],
    ["a second extension", { path: "content/blog/en/a-post.mdx.js" }],
    ["a path out of the blog", { path: "content/blog/../lib/x.mdx" }],
    ["a sibling folder of the blog", { path: "content/blog-other/en/a-post.mdx" }],
    ["an image", { path: "content/blog/en/a-post.png" }],
  ])("refuses %s", (_case, change) => {
    expect(check([change as FakeChange]).length).toBeGreaterThan(0);
  });

  it("refuses an empty pull request", () => {
    expect(check([])).toEqual(["the pull request changes no file"]);
  });

  it("refuses more files than the limit, and a file over the size limit", () => {
    expect(check(Array.from({ length: MAX_FILES + 1 }, (_, i) => ({ path: `content/blog/en/post-${i}.mdx` })))).toEqual([
      `the pull request changes ${MAX_FILES + 1} files, the limit is ${MAX_FILES}`,
    ]);
    expect(check([{ path: POST, content: GOOD_POST + "x".repeat(MAX_FILE_BYTES) }])).toEqual([
      expect.stringContaining(`${POST}: ${GOOD_POST.length + MAX_FILE_BYTES} bytes`),
    ]);
  });

  it.each([
    ["a header that names a language", "---js\n(globalThis.__ran = true, {})\n---\n\nBody\n", "front matter"],
    ["a header that is not YAML", "---\ntitle: [unclosed\n---\n\nBody\n", "front matter"],
    ["a post with no header", "Just a body.\n", "front matter"],
    ["an iframe", GOOD_POST + "\n<iframe src=\"https://example.org\" />\n", "<iframe>"],
    ["a javascript: link", GOOD_POST + "\n[x](javascript:alert(1))\n", "javascript:"],
    ["a dynamic import", GOOD_POST + '\n{import("node:fs")}\n', "expression"],
    ["a Stampeo price", GOOD_POST + "\nStampeo starts at €20 a month.\n", "en/a-post.mdx:"],
    ["a Stampeo price in a table", GOOD_POST + "\n| | Loopy | Stampeo |\n|---|---|---|\n| Entry | $25 | €20 |\n", "en/a-post.mdx:"],
  ])("refuses a post with %s", (_case, content, mention) => {
    expect(check([{ path: POST, content }]).join("\n")).toContain(mention);
  });

  it("refuses a post that is not text", () => {
    expect(check([{ path: POST, content: new Uint8Array([0xff, 0xfe, 0x00, 0x41]) }])).toEqual([
      expect.stringContaining("not valid UTF-8"),
    ]);
  });

  it("names every problem of every file", () => {
    const problems = check([
      { path: "lib/x.ts" },
      { path: POST, content: "---js\n{}\n---\n" },
      { path: "content/blog/fr/un-post.mdx", content: GOOD_POST + "\n<iframe />\n" },
    ]);

    expect(problems).toHaveLength(3);
  });
});
