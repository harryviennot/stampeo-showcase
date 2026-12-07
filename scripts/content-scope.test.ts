import { describe, expect, it } from "bun:test";
import { join } from "node:path";

const CLI = join(import.meta.dir, "content-scope.ts");

/** Runs the CLI the way CI does: the changed paths on stdin, the exit code as the verdict. */
function run(stdin: string) {
  const result = Bun.spawnSync([process.execPath, CLI], { stdin: Buffer.from(stdin) });
  return { code: result.exitCode, out: result.stdout.toString(), err: result.stderr.toString() };
}

describe("content-scope CLI", () => {
  it.each([
    ["only posts", "content/blog/en/a.mdx\ncontent/blog/fr/b.mdx\n"],
    ["posts with a trailing blank line", "content/blog/en/a.mdx\n\n"],
    ["nothing changed", ""],
  ])("passes %s", (_case, stdin) => {
    expect(run(stdin).code).toBe(0);
  });

  it("fails and names every path outside the blog", () => {
    const { code, out, err } = run("content/blog/en/a.mdx\nlib/x.ts\n.github/workflows/ci.yml\n");

    expect(code).toBe(1);
    expect(`${out}${err}`).toContain("lib/x.ts");
    expect(`${out}${err}`).toContain(".github/workflows/ci.yml");
    expect(`${out}${err}`).not.toContain("content/blog/en/a.mdx");
  });
});
