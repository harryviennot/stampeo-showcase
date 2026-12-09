import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";

interface Step {
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
  env?: Record<string, string>;
}
interface Workflow {
  on: Record<string, { types?: string[]; branches?: string[] }>;
  permissions?: Record<string, string>;
  jobs: Record<string, { if?: string; steps: Step[] }>;
}

const load = (file: string) => {
  const text = readFileSync(join(import.meta.dir, "../../../.github/workflows", file), "utf8");
  return { text, workflow: yaml.load(text) as Workflow };
};
const checkouts = (workflow: Workflow) =>
  Object.values(workflow.jobs).flatMap((job) => job.steps.filter((step) => step.uses?.startsWith("actions/checkout")));

describe("ci.yml", () => {
  const { workflow } = load("ci.yml");

  it("reads the repository and nothing more", () => {
    expect(workflow.permissions).toEqual({ contents: "read" });
  });

  it("keeps no credentials in the checkout of any job", () => {
    expect(checkouts(workflow).length).toBeGreaterThan(0);
    for (const step of checkouts(workflow)) expect(step.with?.["persist-credentials"]).toBe(false);
  });
});

describe("content-gate.yml", () => {
  const { text, workflow } = load("content-gate.yml");
  const [job] = Object.entries(workflow.jobs);
  const steps = job[1].steps;

  it("runs on pull_request_target for every base branch, again when the pull request is edited", () => {
    expect(Object.keys(workflow.on)).toEqual(["pull_request_target"]);
    expect(workflow.on.pull_request_target.branches).toBeUndefined();
    expect(workflow.on.pull_request_target.types).toEqual(["opened", "synchronize", "reopened", "edited"]);
  });

  it("hands the gate the author, the base, the head branch and both repositories through env", () => {
    const gate = steps.at(-1);

    expect(Object.keys(gate?.env ?? {})).toEqual(["PR_AUTHOR", "PR_BASE", "PR_HEAD_REF", "PR_HEAD_REPO", "PR_BASE_REPO"]);
    for (const flag of ["--author", "--pr-base", "--head-ref", "--head-repo", "--base-repo"]) expect(gate?.run).toContain(flag);
  });

  it("is one job named content-gate that never skips", () => {
    expect(Object.keys(workflow.jobs)).toEqual(["content-gate"]);
    expect(job[1].if).toBeUndefined();
  });

  it("reads the repository and pull requests, nothing more", () => {
    expect(workflow.permissions).toEqual({ contents: "read", "pull-requests": "read" });
  });

  it("checks out the base branch without credentials, and never the pull request's head", () => {
    expect(checkouts(workflow)).toHaveLength(1);
    const [checkout] = checkouts(workflow);
    expect(checkout.with?.["persist-credentials"]).toBe(false);
    expect(checkout.with?.ref).toBeUndefined();
    expect(checkout.with?.repository).toBeUndefined();
  });

  it("fetches the head as data and runs only base-branch code", () => {
    const runs = steps.flatMap((step) => (step.run ? [step.run] : []));

    expect(runs.some((run) => /git fetch .*refs\/pull\/.*\/head/.test(run))).toBe(true);
    expect(runs.some((run) => /bun install --frozen-lockfile/.test(run))).toBe(true);
    expect(runs.at(-1)).toMatch(/^bun scripts\/content-gate\.ts\b/);
    expect(runs.some((run) => /git (checkout|switch|merge|rebase|cherry-pick|apply|pull)\b/.test(run))).toBe(false);
  });

  it("uses no secret and reads pull request fields only through env", () => {
    expect(text).not.toMatch(/secrets\./);
    expect(text).not.toMatch(/\bGITHUB_TOKEN\b/);
    for (const step of steps) expect(step.run ?? "").not.toMatch(/\$\{\{/);
  });
});
