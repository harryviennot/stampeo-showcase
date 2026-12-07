/** Where a content branch (the blog bot's pull requests) may change files. */
const BLOG_ROOT = "content/blog/";

/** A changed path, with its old and new file modes when `git diff --raw` gave them. */
export interface Change {
  path: string;
  oldMode?: string;
  newMode?: string;
}

/** A regular file, and the mode git reports for a side that does not exist. */
const REGULAR_FILE = "100644";
const ABSENT = "000000";

/**
 * A path under `content/blog/` with something after it and no `.` or `..`
 * segment, so `content/blog/../lib/x.ts` cannot climb out. Git's own output
 * never holds such a segment, a backslash or a leading slash: a path that does
 * is not in scope.
 */
function inBlog(path: string): boolean {
  if (!path.startsWith(BLOG_ROOT) || path.length === BLOG_ROOT.length || path.includes("\\")) return false;
  return path.split("/").every((segment) => segment !== "." && segment !== "..");
}

/** The paths of a change that fall outside `content/blog/`, in the order given. */
export function outOfScope(paths: string[]): string[] {
  return paths.filter((path) => !inBlog(path));
}

/** `:100644 120000 <sha> <sha> A<TAB>path`, as `git diff --raw --no-renames` prints it. */
const RAW_LINE = /^:(\d{6}) (\d{6}) \S+ \S+ [A-Z]\d*\t(.+)$/;

/** The changes in a diff, one per line: `git diff --raw` records, or plain paths when no modes are known. */
export function parseChanges(lines: string[]): Change[] {
  return lines
    .filter((line) => line !== "")
    .map((line) => {
      const raw = RAW_LINE.exec(line);
      return raw ? { path: raw[3], oldMode: raw[1], newMode: raw[2] } : { path: line };
    });
}

/** The mode of a side that is neither absent nor a regular file: a symlink, an executable or a submodule. */
function oddMode(change: Change): string | undefined {
  return [change.oldMode, change.newMode].find((mode) => mode !== undefined && mode !== ABSENT && mode !== REGULAR_FILE);
}

/**
 * What stops a diff from being content only, one entry per offending change: a
 * path outside `content/blog/`, or a file in it that is not a regular file (a
 * symlink could point a post at any file in the repository).
 */
export function violations(lines: string[]): string[] {
  return parseChanges(lines).flatMap((change) => {
    if (outOfScope([change.path]).length > 0) return [change.path];
    const mode = oddMode(change);
    return mode ? [`${change.path} (mode ${mode}, not a regular file)`] : [];
  });
}
