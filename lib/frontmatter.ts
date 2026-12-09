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
export const matterOptions = {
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

/** Opening `---` followed by anything but the end of the line: gray-matter reads that as a language name. */
const LANGUAGE_HEADER = /^---[ \t]*[^\s-]/;

/** Splits a file into its YAML header and its body; a header that names another language throws before gray-matter reads it. */
export function parseFrontMatter(source: string) {
  if (LANGUAGE_HEADER.test(source.replace(/^\uFEFF/, ""))) {
    throw new Error("front matter must be YAML: the opening --- line carries a language name");
  }
  return matter(source, matterOptions);
}
