import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BLOG_LOCALES } from "../blog/locales";

const BLOG = join(import.meta.dir, "..", "..", "content", "blog");

/** The posts of a blog language as files: its name, its source and its lines, front matter included. Empty for a language with no blog. */
export function postFiles(locale: string): Array<{ file: string; source: string; lines: string[] }> {
  if (!(BLOG_LOCALES as readonly string[]).includes(locale)) return [];
  return readdirSync(join(BLOG, locale))
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const source = readFileSync(join(BLOG, locale, file), "utf8");
      return { file, source, lines: source.split("\n") };
    });
}
