import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BLOG_LOCALES } from "../locales";
import { checkContentChange, MAX_FILES } from "./check";
import { parseFrontMatter } from "../../frontmatter";
import { readFrontMatter } from "./front-matter";
import { fakeReader } from "./test-support";

const BLOG = join(import.meta.dir, "../../../content/blog");

describe("the content gate on the posts that are live", () => {
  // A bot edits these posts, so a live post the gate refuses would stall every edit of it.
  it.each(BLOG_LOCALES)("lets every %s post through", (locale) => {
    const posts = readdirSync(join(BLOG, locale)).map((file) => ({
      path: `content/blog/${locale}/${file}`,
      content: readFileSync(join(BLOG, locale, file), "utf8"),
    }));

    for (let i = 0; i < posts.length; i += MAX_FILES) {
      expect(checkContentChange("origin/main", "FETCH_HEAD", fakeReader(posts.slice(i, i + MAX_FILES)))).toEqual([]);
    }
  });

  // The gate checks the body the site renders: both read the header with the same splitter.
  it.each(BLOG_LOCALES)("reads the body of every %s post as the site does", (locale) => {
    for (const file of readdirSync(join(BLOG, locale))) {
      const source = readFileSync(join(BLOG, locale, file), "utf8");
      const gate = readFrontMatter(source);

      expect({ file, body: "body" in gate ? gate.body : gate.problem }).toEqual({ file, body: parseFrontMatter(source).content });
    }
  });
});
