import { BLOG_LOCALES } from "../locales";
import { priceProblems } from "../../plans/blog-prices";
import { parseRawDiff, type Change } from "./diff";
import { readFrontMatter } from "./front-matter";
import { frontMatterProblems } from "./front-matter-schema";
import { mdxProblems } from "./mdx-allowlist";

export const MAX_FILES = 6;
export const MAX_FILE_BYTES = 60 * 1024;

/** `content/blog/<locale>/<kebab-slug>.mdx`: the only path a bot's pull request may touch. */
const POST_PATH = new RegExp(`^content/blog/(${BLOG_LOCALES.join("|")})/([a-z0-9]+(?:-[a-z0-9]+)*)\\.mdx$`);

/** Git access, injected so the gate is a pure function of what the two refs hold. */
export interface GitReader {
  /** The output of `git -c core.quotePath=false diff --raw -z --no-renames <base>...<head>`. */
  diffRaw(base: string, head: string): string;
  /** The bytes of a file at a ref. */
  readFile(ref: string, path: string): Uint8Array;
}

const REGULAR_FILE = "100644";
const ABSENT = "000000";

/** Why a change is not an addition or an edit of a post, or nothing when it is one. */
function changeProblem({ status, oldMode, newMode, paths }: Change): string | undefined {
  const path = paths.at(-1) ?? "";
  if (status !== "A" && status !== "M") return `${paths.join(" -> ")}: a status ${status} change is not allowed, only additions and edits`;
  if (!POST_PATH.test(path)) return `${path}: only content/blog/<${BLOG_LOCALES.join("|")}>/<kebab-slug>.mdx may change`;
  const modes = status === "A" ? [ABSENT, REGULAR_FILE] : [REGULAR_FILE, REGULAR_FILE];
  if (oldMode !== modes[0] || newMode !== modes[1]) return `${path}: file mode ${oldMode} -> ${newMode}, a post is a regular file (${REGULAR_FILE})`;
  return undefined;
}

/** The header of the post at the base, when it has one: `featured` may not move from it. */
function baseHeader(base: string, path: string, reader: GitReader): Record<string, unknown> | undefined {
  try {
    const header = readFrontMatter(new TextDecoder().decode(reader.readFile(base, path)));
    return "data" in header ? header.data : undefined;
  } catch {
    return undefined;
  }
}

/** What is wrong inside one post, as lines that start with the post's path. */
function postProblems(change: Change, base: string, head: string, reader: GitReader, today: string): string[] {
  const path = change.paths[0];
  const bytes = reader.readFile(head, path);
  if (bytes.length > MAX_FILE_BYTES) return [`${path}: ${bytes.length} bytes, the limit is ${MAX_FILE_BYTES}`];

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return [`${path}: not valid UTF-8`];
  }

  const header = readFrontMatter(text);
  if ("problem" in header) return [`${path}: front matter: ${header.problem}`];

  const post = path.replace(/^content\/blog\//, "");
  const locale = post.split("/")[0];
  const previous = change.status === "M" ? baseHeader(base, path, reader) : undefined;
  return [
    ...frontMatterProblems(header.data, locale, previous, today).map((problem) => `${path}: front matter: ${problem}`),
    ...mdxProblems(header.body, header.bodyLine).map((problem) => `${path}: ${problem}`),
    ...priceProblems(post, text.split("\n")),
  ];
}

/** Everything wrong with a bot's pull request, as lines; none means it may merge. `today` is the run date, YYYY-MM-DD. */
export function checkContentChange(base: string, head: string, reader: GitReader, today: string): string[] {
  let changes: Change[];
  try {
    changes = parseRawDiff(reader.diffRaw(base, head));
  } catch (error) {
    return [`the diff cannot be read: ${(error as Error).message}`];
  }
  if (changes.length === 0) return ["the pull request changes no file"];
  if (changes.length > MAX_FILES) return [`the pull request changes ${changes.length} files, the limit is ${MAX_FILES}`];

  return changes.flatMap((change) => {
    const problem = changeProblem(change);
    if (problem) return [problem];
    try {
      return postProblems(change, base, head, reader, today);
    } catch (error) {
      return [`${change.paths[0]}: could not be checked (${(error as Error).message.split("\n")[0]})`];
    }
  });
}
