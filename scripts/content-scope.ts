/**
 * CI gate for `content/*` branches: reads the change list on stdin, one record
 * per line (`git diff --raw --no-renames origin/<base>...HEAD`, or plain paths),
 * prints each change that is outside `content/blog/` or not a regular file, and
 * exits 1 if there is any.
 */

import { parseChanges, violations } from "../lib/blog/content-scope";

async function main(): Promise<number> {
  const lines = (await Bun.stdin.text()).split(/\r?\n/).filter((line) => line !== "");
  const offenders = violations(lines);
  for (const offender of offenders) {
    console.error(`::error::${offender}: a content branch may only change regular files under content/blog/`);
  }
  if (offenders.length > 0) {
    console.error(`${offenders.length} change(s) a content branch may not make:\n${offenders.join("\n")}`);
    return 1;
  }
  console.log(`${parseChanges(lines).length} change(s), all regular files under content/blog/`);
  return 0;
}

if (import.meta.main) process.exit(await main());
