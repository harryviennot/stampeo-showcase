import { describe, expect, it } from "bun:test";
import { BOT_LOGIN, triage, type PullRequest } from "./triage";

const REPO = "stampeo/showcase";
const pr = (overrides: Partial<PullRequest>): PullRequest => ({
  author: BOT_LOGIN,
  base: "main",
  headRef: "content/a-post",
  headRepo: REPO,
  baseRepo: REPO,
  ...overrides,
});

describe("triage", () => {
  it.each([
    ["to main", { base: "main", headRef: "fix/a-bug" }],
    ["to dev", { base: "dev", headRef: "feat/a-feature" }],
    ["from a fork's main to dev", { base: "dev", headRef: "main", headRepo: "someone/showcase" }],
    ["from a branch whose name only contains content/", { base: "main", headRef: "feat/content/a-post" }],
  ])("passes anyone else's pull request %s without reading it", (_case, overrides) => {
    expect(triage(pr({ author: "harryviennot", ...overrides }))).toEqual({
      action: "pass",
      message: "not a bot PR: nothing to check",
    });
  });

  it("checks the bot's content pull request to main", () => {
    expect(triage(pr({}))).toEqual({ action: "check" });
  });

  // A pull request from a content/* branch is the bot's whoever opened it, from this repository or from a fork.
  it.each([
    ["a person's", { author: "harryviennot" }],
    ["a fork's", { author: "someone", headRepo: "someone/showcase" }],
    ["another app's", { author: "other-bot[bot]" }],
  ])("checks %s pull request from a content branch to main", (_case, overrides) => {
    expect(triage(pr(overrides))).toEqual({ action: "check" });
  });

  it.each(["Content/a-post", "CONTENT/a-post"])("checks a pull request from %s, as GitHub's startsWith ignores case", (headRef) => {
    expect(triage(pr({ author: "harryviennot", headRef }))).toEqual({ action: "check" });
  });

  it("refuses a person's pull request from a content branch to dev", () => {
    expect(triage(pr({ author: "harryviennot", base: "dev" }))).toEqual({
      action: "fail",
      problem: expect.stringContaining("must target main"),
    });
  });

  it.each([
    ["a content branch to dev", { base: "dev" }],
    ["a content branch to another content branch", { base: "content/other" }],
    ["a content branch to a release branch", { base: "release/sta-1" }],
    ["a fork's main to dev: the head repository is not this one", { base: "dev", headRef: "main", headRepo: "someone/showcase" }],
    ["dev to dev", { base: "dev", headRef: "dev" }],
    ["a branch named like main to dev", { base: "dev", headRef: "main-copy" }],
    ["main to a content branch", { base: "content/other", headRef: "main" }],
  ])("refuses the bot's %s", (_case, overrides) => {
    const verdict = triage(pr(overrides));

    expect(verdict).toEqual({ action: "fail", problem: expect.stringContaining("must target main") });
  });

  it("lets the bot's back-merge of main into dev through, whatever the case of the repository name", () => {
    const backMerge = { base: "dev", headRef: "main", headRepo: "Stampeo/Showcase" };

    expect(triage(pr(backMerge))).toEqual({ action: "pass", message: "back-merge of main into dev: nothing to check" });
  });
});
