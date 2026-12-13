import { describe, expect, it } from "bun:test";
import { parseRawDiff } from "./diff";
import { rawRecord } from "./test-support";

describe("parseRawDiff", () => {
  it("reads the status, both modes and the path of each record", () => {
    const output = rawRecord("M", "100644", "100644", "content/blog/en/a.mdx") + rawRecord("A", "000000", "120000", "content/blog/fr/b.mdx");

    expect(parseRawDiff(output)).toEqual([
      { status: "M", oldMode: "100644", newMode: "100644", paths: ["content/blog/en/a.mdx"] },
      { status: "A", oldMode: "000000", newMode: "120000", paths: ["content/blog/fr/b.mdx"] },
    ]);
  });

  it("keeps a path with spaces, accents or a newline exactly as written", () => {
    const paths = ["content/blog/fr/un café.mdx", "content/blog/en/a\nb.mdx"];

    expect(parseRawDiff(paths.map((path) => rawRecord("A", "000000", "100644", path)).join("")).map((c) => c.paths[0])).toEqual(paths);
  });

  it("keeps both paths of a rename or a copy, so a rule can refuse it", () => {
    const output = rawRecord("R100", "100644", "100644", "lib/old.ts", "content/blog/en/new.mdx");

    expect(parseRawDiff(output)).toEqual([
      { status: "R", oldMode: "100644", newMode: "100644", paths: ["lib/old.ts", "content/blog/en/new.mdx"] },
    ]);
  });

  it("reads an empty diff as no change", () => {
    expect(parseRawDiff("")).toEqual([]);
  });

  it.each([
    ["a record with no header", "content/blog/en/a.mdx\0"],
    ["a header cut short", ":100644 100644 abc M\0content/blog/en/a.mdx\0"],
    ["a record with no path", ":100644 100644 " + "1".repeat(40) + " " + "2".repeat(40) + " M\0"],
  ])("refuses %s", (_case, output) => {
    expect(() => parseRawDiff(output)).toThrow();
  });
});
