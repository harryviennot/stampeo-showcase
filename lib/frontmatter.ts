import matter from "gray-matter";
import yaml from "js-yaml";

const refuseLanguage = (name: string) => ({
  parse: () => {
    throw new Error(`front matter must be YAML: the "${name}" engine is disabled`);
  },
  stringify: () => {
    throw new Error("front matter stringify is not supported");
  },
});

// gray-matter ships a js-yaml 3 engine that calls the removed `yaml.safeLoad`; this one runs on js-yaml 4.
// Its `javascript` engine `eval`s a `---js` header, so every other engine it knows is switched off.
const matterOptions = {
  engines: {
    yaml: {
      parse: (input: string) => yaml.load(input) as object,
      stringify: () => {
        throw new Error("YAML stringify is not supported for frontmatter");
      },
    },
    javascript: refuseLanguage("javascript"),
    js: refuseLanguage("js"),
    json: refuseLanguage("json"),
  },
};

/**
 * gray-matter ends a header at the first line that STARTS with `---`, and names
 * the language after the opening dashes. Both fences must be exactly `---`, and
 * no other line of the header may start with it: anything else is refused, so a
 * reader that wants a line of exactly `---` and gray-matter cannot disagree on
 * where the body starts.
 */
function assertFences(source: string) {
  const lines = source.replace(/^\uFEFF/, "").split("\n");
  if (!lines[0].startsWith("---")) return;
  if (lines[0] !== "---") throw new Error("front matter must be YAML: the opening --- line carries more than the dashes");

  const close = lines.findIndex((line, index) => index > 0 && line.startsWith("---"));
  if (close === -1) throw new Error("front matter has no closing --- line");
  if (lines[close] !== "---") {
    throw new Error(`front matter must close with a line of exactly ---, line ${close + 1} starts with --- and holds more`);
  }
}

/** Splits a file into its YAML header (`data`) and what the site renders (`content`). */
export function parseFrontMatter(source: string) {
  assertFences(source);
  return matter(source, matterOptions);
}
