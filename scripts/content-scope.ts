/**
 * CI gate for `content/*` branches: reads the changed paths on stdin, one per
 * line (`git diff --name-only --no-renames origin/<base>...HEAD`), prints each
 * path outside `content/blog/` and exits 1 if there is any.
 */

import { outOfScope } from "../lib/blog/content-scope";

async function main(): Promise<number> {
  const paths = (await Bun.stdin.text()).split(/\r?\n/).filter((line) => line !== "");
  const offenders = outOfScope(paths);
  for (const path of offenders) {
    console.error(`::error::${path} is outside content/blog/, which is all a content branch may change`);
  }
  if (offenders.length > 0) {
    console.error(`${offenders.length} changed path(s) outside content/blog/:\n${offenders.join("\n")}`);
    return 1;
  }
  console.log(`${paths.length} changed path(s), all under content/blog/`);
  return 0;
}

if (import.meta.main) process.exit(await main());
