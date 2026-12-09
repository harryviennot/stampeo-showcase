import yaml from "js-yaml";

export type FrontMatter = { data: Record<string, unknown>; body: string; bodyLine: number } | { problem: string };

/**
 * Splits a post into its YAML header and its body. The first line must be
 * exactly `---`: gray-matter reads anything after it as a language to evaluate,
 * so the gate never calls it. js-yaml's default schema builds plain data only.
 * `bodyLine` is the file line the body starts on.
 */
export function readFrontMatter(source: string): FrontMatter {
  const lines = source.split("\n");
  if (lines[0] !== "---") return { problem: "the first line must be exactly ---" };
  const close = lines.indexOf("---", 1);
  if (close === -1) return { problem: "there is no closing --- line" };

  let data: unknown;
  try {
    data = yaml.load(lines.slice(1, close).join("\n"));
  } catch (error) {
    return { problem: `not valid YAML (${(error as Error).message.split("\n")[0]})` };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { problem: "the header must be a YAML mapping of keys to values" };
  }
  return { data: data as Record<string, unknown>, body: lines.slice(close + 1).join("\n"), bodyLine: close + 2 };
}
