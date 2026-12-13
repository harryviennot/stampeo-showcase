import { describe, expect, it } from "bun:test";
import { parseFrontMatter } from "../../frontmatter";
import { postFiles } from "../../testing/blog-posts";
import { BLOG_LOCALES } from "../locales";
import { checkContentChange, MAX_FILES } from "./check";
import { readFrontMatter } from "./front-matter";
import { fakeReader } from "./test-support";

describe("the content gate on the posts that are live", () => {
  // A bot edits these posts, so a live post the gate refuses would stall every edit of it.
  it.each(BLOG_LOCALES)("lets every %s post through", (locale) => {
    const posts = postFiles(locale).map(({ file, source }) => ({ path: `content/blog/${locale}/${file}`, content: source }));

    for (let i = 0; i < posts.length; i += MAX_FILES) {
      expect(checkContentChange("origin/main", "head-sha", fakeReader(posts.slice(i, i + MAX_FILES)), new Date().toISOString().slice(0, 10))).toEqual([]);
    }
  });

  // The gate checks the body the site renders: both read the header with the same splitter.
  it.each(BLOG_LOCALES)("reads the body of every %s post as the site does", (locale) => {
    for (const { file, source } of postFiles(locale)) {
      const gate = readFrontMatter(source);

      expect({ file, body: "body" in gate ? gate.body : gate.problem }).toEqual({ file, body: parseFrontMatter(source).content });
    }
  });
});
