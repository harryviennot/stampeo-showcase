/**
 * Checks a content bot's pull request: `.github/workflows/content-gate.yml` runs
 * this from the base branch, with the head fetched as data.
 *
 *   bun scripts/content-gate.ts --base-ref origin/main --pr-base main --head <sha> --author <login> \
 *     --head-ref <branch> --head-repo <owner/name> --base-repo <owner/name>
 */

import { checkContentChange, type GitReader } from "../lib/blog/content-gate/check";
import { triage } from "../lib/blog/content-gate/triage";

const FLAGS = ["--base-ref", "--pr-base", "--head", "--author", "--head-ref", "--head-repo", "--base-repo"] as const;

function readFlags(argv: string[]): Record<(typeof FLAGS)[number], string> {
  const values = Object.fromEntries(FLAGS.map((flag) => [flag, argv[argv.indexOf(flag) + 1]]));
  const missing = FLAGS.filter((flag) => !argv.includes(flag) || values[flag] === undefined);
  if (missing.length > 0) throw new Error(`missing ${missing.join(", ")}`);
  return values as Record<(typeof FLAGS)[number], string>;
}

function git(args: string[]): Uint8Array {
  const result = Bun.spawnSync(["git", ...args]);
  if (result.exitCode !== 0) throw new Error(`git ${args.join(" ")} failed: ${result.stderr.toString().trim()}`);
  return result.stdout;
}

const gitReader: GitReader = {
  diffRaw: (base, head) =>
    git(["-c", "core.quotePath=false", "diff", "--raw", "-z", "--no-renames", `${base}...${head}`]).toString(),
  readFile: (ref, path) => git(["cat-file", "blob", `${ref}:${path}`]),
};

/** A problem as one printable line: paths come from the pull request and may hold control characters. */
const printable = (text: string) => text.replace(/[\u0000-\u001f\u007f]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);

function main(argv: string[]): number {
  const flags = readFlags(argv);
  const verdict = triage({
    author: flags["--author"],
    base: flags["--pr-base"],
    headRef: flags["--head-ref"],
    headRepo: flags["--head-repo"],
    baseRepo: flags["--base-repo"],
  });
  if (verdict.action === "pass") {
    console.log(verdict.message);
    return 0;
  }

  const problems =
    verdict.action === "fail" ? [verdict.problem] : checkContentChange(flags["--base-ref"], flags["--head"], gitReader, new Date().toISOString().slice(0, 10));

  if (problems.length > 0) {
    const lines = problems.map(printable);
    for (const line of lines) console.error(`::error::${line}`);
    console.error(`${lines.length} problem(s) stop this pull request from merging:\n${lines.map((line) => `- ${line}`).join("\n")}`);
    return 1;
  }
  console.log("content gate passed");
  return 0;
}

if (import.meta.main) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    console.error(`::error::${printable(`content gate could not run: ${(error as Error).message}`)}`);
    process.exit(1);
  }
}
