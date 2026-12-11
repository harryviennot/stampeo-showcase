import { parseFrontMatter } from "../../frontmatter";

export type FrontMatter = { data: Record<string, unknown>; body: string; bodyLine: number } | { problem: string };

/**
 * Splits a post with the splitter the site uses, so the gate checks exactly the
 * body that is rendered. The header must be a YAML mapping; `bodyLine` is the
 * file line the body starts on.
 */
export function readFrontMatter(source: string): FrontMatter {
  if (source.startsWith("\uFEFF")) return { problem: "the file starts with a byte order mark" };

  let parsed: ReturnType<typeof parseFrontMatter>;
  try {
    parsed = parseFrontMatter(source);
  } catch (error) {
    return { problem: (error as Error).message.split("\n")[0] };
  }
  if (!parsed.matter.trim() || typeof parsed.data !== "object" || parsed.data === null || Array.isArray(parsed.data)) {
    return { problem: "the header must be a YAML mapping of keys to values" };
  }
  const bodyLine = source.slice(0, source.length - parsed.content.length).split("\n").length;
  return { data: parsed.data, body: parsed.content, bodyLine };
}
