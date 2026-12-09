import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { BOT_LOGIN } from "../lib/blog/content-gate/check";
import { GOOD_POST } from "../lib/blog/content-gate/test-support";

const CLI = join(import.meta.dir, "content-gate.ts");
const POST = "content/blog/en/a-post.mdx";
let repo: string;

const git = (...args: string[]) => {
  const run = Bun.spawnSync(["git", "-c", "user.email=t@example.org", "-c", "user.name=t", ...args], { cwd: repo });
  if (run.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${run.stderr}`);
};
const write = (path: string, content: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), content);
};
/** A branch off main with one commit that applies `change`. */
const branch = (name: string, change: () => void) => {
  git("checkout", "-q", "-b", name, "main");
  change();
  git("add", "-A");
  git("commit", "-q", "-m", name);
  git("checkout", "-q", "main");
};
const REPO = "stampeo/showcase";
const run = (head: string, { author = BOT_LOGIN, prBase = "main", headRef = head, headRepo = REPO } = {}) => {
  const result = Bun.spawnSync(
    [
      process.execPath, CLI,
      "--base-ref", "main", "--pr-base", prBase, "--head", head, "--author", author,
      "--head-ref", headRef, "--head-repo", headRepo, "--base-repo", REPO,
    ],
    { cwd: repo }
  );
  return { code: result.exitCode, output: `${result.stdout}${result.stderr}` };
};

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), "content-gate-"));
  git("init", "-q", "-b", "main");
  write(POST, GOOD_POST);
  write("lib/x.ts", "export const x = 1;\n");
  git("add", "-A");
  git("commit", "-q", "-m", "base");

  branch("good-edit", () => write(POST, GOOD_POST + "\nOne more sentence.\n"));
  branch("good-new", () => write("content/blog/fr/un-post.mdx", GOOD_POST));
  branch("js-header", () => write(POST, "---js\n(globalThis.__ran = true, {})\n---\n\nBody\n"));
  branch("iframe", () => write(POST, GOOD_POST + '\n<iframe src="https://example.org" />\n'));
  branch("edits-lib", () => write("lib/x.ts", "export const x = 2;\n"));
  branch("deletes-post", () => unlinkSync(join(repo, POST)));
  branch("price", () => write(POST, GOOD_POST + "\nStampeo starts at €20 a month.\n"));
});
afterAll(() => rmSync(repo, { recursive: true, force: true }));

describe("content-gate CLI", () => {
  it.each(["good-edit", "good-new"])("passes the bot's %s", (head) => {
    const { code, output } = run(head);

    expect(output).toContain("passed");
    expect(code).toBe(0);
  });

  it.each([
    ["js-header", "front matter"],
    ["iframe", "<iframe>"],
    ["edits-lib", "lib/x.ts"],
    ["deletes-post", "status D"],
    ["price", "a-post.mdx:"],
  ])("fails the bot's %s and names why", (head, mention) => {
    const { code, output } = run(head);

    expect(output).toContain(mention);
    expect(code).toBe(1);
  });

  it.each(["dev", "content/other"])("fails a bot pull request to %s, whatever it changes", (prBase) => {
    const { code, output } = run("good-edit", { prBase });

    expect(output).toContain("must target main");
    expect(code).toBe(1);
  });

  it("lets the bot's back-merge of main into dev through without reading it", () => {
    const { code, output } = run("no-such-branch", { prBase: "dev", headRef: "main" });

    expect(output).toContain("back-merge of main into dev: nothing to check");
    expect(code).toBe(0);
  });

  it("fails a fork's pull request from a branch named main to dev", () => {
    const { code, output } = run("js-header", { prBase: "dev", headRef: "main", headRepo: "someone/showcase" });

    expect(output).toContain("must target main");
    expect(code).toBe(1);
  });

  it("passes anyone else's pull request without reading it", () => {
    const { code, output } = run("no-such-branch", { author: "harryviennot" });

    expect(output).toContain("not a bot PR: nothing to check");
    expect(code).toBe(0);
  });

  it("fails when the head cannot be read", () => {
    expect(run("no-such-branch").code).toBe(1);
  });
});
