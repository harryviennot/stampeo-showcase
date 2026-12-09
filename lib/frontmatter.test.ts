import { afterEach, describe, expect, it } from "bun:test";
import matter from "gray-matter";
import { matterOptions, parseFrontMatter } from "./frontmatter";

declare global {
  var __frontMatterRan: boolean | undefined;
}

afterEach(() => {
  delete globalThis.__frontMatterRan;
});

describe("parseFrontMatter", () => {
  it("parses a file's YAML header and leaves the body", () => {
    const { data, content } = parseFrontMatter("---\ntitle: A title\ndraft: true\ntags:\n  - one\n---\n\nBody.\n");

    expect(data).toEqual({ title: "A title", draft: true, tags: ["one"] });
    expect(content.trim()).toBe("Body.");
  });

  it("reads a file with no header as all body", () => {
    expect(parseFrontMatter("Just a body.\n")).toMatchObject({ data: {}, content: "Just a body.\n" });
  });

  it("rejects YAML that is not valid", () => {
    expect(() => parseFrontMatter("---\ntitle: [unclosed\n---\n")).toThrow();
  });

  // A header that names another language would be evaluated: it must throw first.
  it.each(["js", "javascript", "json", "coffee", "cson", "toml", "constructor"])(
    "refuses a ---%s header and never runs its code",
    (language) => {
      const source = `---${language}\n(globalThis.__frontMatterRan = true, { title: "x" })\n---\n\nBody.\n`;

      expect(() => parseFrontMatter(source)).toThrow(/YAML/);
      expect(globalThis.__frontMatterRan).toBeUndefined();
    }
  );

  it("refuses a language header after a byte order mark", () => {
    expect(() => parseFrontMatter("\uFEFF---js\n(globalThis.__frontMatterRan = true, {})\n---\n")).toThrow(/YAML/);
    expect(globalThis.__frontMatterRan).toBeUndefined();
  });
});

describe("matterOptions", () => {
  it("make gray-matter itself refuse the JavaScript and JSON engines", () => {
    for (const language of ["js", "javascript", "json"]) {
      expect(() => matter(`---${language}\n(globalThis.__frontMatterRan = true, {})\n---\n`, matterOptions)).toThrow();
    }
    expect(globalThis.__frontMatterRan).toBeUndefined();
  });
});
