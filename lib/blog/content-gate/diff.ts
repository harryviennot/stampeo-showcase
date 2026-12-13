/** One change of `git diff --raw -z --no-renames`: the status letter, both file modes, and its path (two for a rename or a copy). */
export interface Change {
  status: string;
  oldMode: string;
  newMode: string;
  paths: string[];
}

/** `:100644 100644 <sha> <sha> M`: the header of a record, the NUL-separated path or paths follow. */
const HEADER = /^:(\d{6}) (\d{6}) [0-9a-f]+ [0-9a-f]+ ([A-Z])\d*$/;

/**
 * Reads the output of `git -c core.quotePath=false diff --raw -z --no-renames`.
 * With `-z` a path is never quoted and may hold any byte but NUL, so one is read
 * exactly as written. `--no-renames` should leave no rename or copy; the record
 * is still read whole, so a rule can refuse it.
 */
export function parseRawDiff(output: string): Change[] {
  const tokens = output.split("\0");
  if (tokens.at(-1) === "") tokens.pop();

  const changes: Change[] = [];
  for (let i = 0; i < tokens.length; ) {
    const header = HEADER.exec(tokens[i]);
    if (!header) throw new Error(`unreadable record in the diff: ${JSON.stringify(tokens[i])}`);
    const [, oldMode, newMode, status] = header;
    const paths = tokens.slice(i + 1, i + 1 + (status === "R" || status === "C" ? 2 : 1));
    if (paths.length === 0 || paths.some((path) => path === "")) {
      throw new Error(`a record of the diff has no path: ${JSON.stringify(tokens[i])}`);
    }
    changes.push({ status, oldMode, newMode, paths });
    i += 1 + paths.length;
  }
  return changes;
}
