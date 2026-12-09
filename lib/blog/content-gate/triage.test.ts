import { describe, expect, it } from "bun:test";
import { BOT_LOGIN } from "./check";
import { triage, type PullRequest } from "./triage";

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
    ["to main", { base: "main" }],
    ["to dev", { base: "dev" }],
    ["to a content branch", { base: "content/a-post" }],
    ["from a fork's main to dev", { base: "dev", headRef: "main", headRepo: "someone/showcase" }],
  ])("passes anyone else's pull request %s without reading it", (_case, overrides) => {
    expect(triage(pr({ author: "harryviennot", ...overrides }))).toEqual({
      action: "pass",
      message: "not a bot PR: nothing to check",
    });
  });

  it("checks the bot's content pull request to main", () => {
    expect(triage(pr({}))).toEqual({ action: "check" });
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
