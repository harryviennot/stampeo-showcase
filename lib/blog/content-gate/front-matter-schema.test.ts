import { describe, expect, it } from "bun:test";
import { frontMatterProblems } from "./front-matter-schema";

const VALID = {
  title: "A post",
  description: "What it covers.",
  publishedAt: "2026-08-03",
  author: "Harry Viennot",
  category: "Guides",
  tags: ["loyalty"],
};
const problems = (data: Record<string, unknown>, locale = "en", base?: Record<string, unknown>) =>
  frontMatterProblems(data, locale, base);

describe("frontMatterProblems", () => {
  it.each([
    ["the required keys", {}],
    ["every key", {
      ...VALID, updatedAt: "2026-12-01", coverImage: "/img/a.png", primaryKeyword: "loyalty card",
      secondaryKeywords: ["stamp card"], faqs: [{ question: "Q?", answer: "A." }],
    }],
    ["a category of the locale", { category: "Comparisons" }],
  ])("lets %s through", (_case, extra) => {
    expect(problems({ ...VALID, ...extra })).toEqual([]);
  });

  it("lets a Spanish post use the Spanish categories only", () => {
    expect(problems({ ...VALID, category: "Guías" }, "es")).toEqual([]);
    expect(problems({ ...VALID, category: "Guides" }, "es")).not.toEqual([]);
  });

  it.each([
    ["no title", { title: undefined }],
    ["an empty title", { title: " " }],
    ["a description that is a list", { description: ["a"] }],
    ["no date of publication", { publishedAt: undefined }],
    ["a date written another way", { publishedAt: "3 August 2026" }],
    ["a date that does not exist", { publishedAt: "2026-02-30" }],
    ["an unquoted YAML date", { publishedAt: new Date("2026-08-03") }],
    ["an update date written another way", { updatedAt: "2026-8-3" }],
    ["another author", { author: "Someone Else" }],
    ["a category that is not allowed", { category: "News" }],
    ["tags that are one string", { tags: "loyalty" }],
    ["a tag that is a number", { tags: ["a", 2] }],
    ["faqs that are not a list", { faqs: "Q? A." }],
    ["a faq with no answer", { faqs: [{ question: "Q?" }] }],
    ["a faq with another key", { faqs: [{ question: "Q?", answer: "A.", html: "<b>" }] }],
    ["a cover image on another site", { coverImage: "https://example.org/a.png" }],
    ["a cover image without a leading slash", { coverImage: "img/a.png" }],
    ["a cover image that is a host", { coverImage: "//example.org/a.png" }],
    ["a key the blog does not know", { layout: "wide" }],
    ["a draft flag", { draft: true }],
  ])("refuses %s", (_case, change) => {
    expect(problems({ ...VALID, ...change }).length).toBeGreaterThan(0);
  });

  // The bot never promotes or demotes a post: `featured` stays what the base branch has.
  it.each([
    ["added to a new post", { featured: true }, undefined, false],
    ["added to a post that had none", { featured: true }, {}, false],
    ["dropped from a featured post", {}, { featured: true }, false],
    ["flipped", { featured: false }, { featured: true }, false],
    ["kept on a featured post", { featured: true }, { featured: true }, true],
    ["absent on both sides", {}, {}, true],
  ])("featured: %s", (_case, change, base, ok) => {
    expect(problems({ ...VALID, ...change }, "en", base).length === 0).toBe(ok);
  });
});
