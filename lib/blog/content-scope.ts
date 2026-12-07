/** Where a content branch (the blog bot's pull requests) may change files. */
const BLOG_ROOT = "content/blog/";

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
