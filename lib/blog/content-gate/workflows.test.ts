import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";

interface Step {
  uses?: string;
  run?: string;
  if?: string;
  with?: Record<string, unknown>;
  env?: Record<string, string>;
}
interface Workflow {
  on: Record<string, { types?: string[]; branches?: string[] }>;
  permissions?: Record<string, string>;
  jobs: Record<string, { if?: string; steps: Step[] }>;
}

const WORKFLOWS = join(import.meta.dir, "../../../.github/workflows");
const load = (file: string) => {
  const text = readFileSync(join(WORKFLOWS, file), "utf8");
  return { text, workflow: yaml.load(text) as Workflow };
};
const steps = (workflow: Workflow) => Object.values(workflow.jobs).flatMap((job) => job.steps);
const checkouts = (workflow: Workflow) => steps(workflow).filter((step) => step.uses?.startsWith("actions/checkout"));

describe.each(readdirSync(WORKFLOWS))("%s", (file) => {
  const { workflow } = load(file);

  it("keeps no credentials in the checkout of any job", () => {
    for (const step of checkouts(workflow)) expect(step.with?.["persist-credentials"]).toBe(false);
  });

  it("runs the Bun setup action pinned by commit", () => {
    for (const step of steps(workflow).filter((s) => s.uses?.startsWith("oven-sh/setup-bun"))) {
      expect(step.uses).toMatch(/^oven-sh\/setup-bun@[0-9a-f]{40}$/);
    }
  });

  it("holds no write permission", () => {
    for (const level of Object.values(workflow.permissions ?? {})) expect(level).not.toBe("write");
    expect(workflow.permissions).toBeDefined();
  });
});

describe("ci.yml", () => {
  const { workflow } = load("ci.yml");

  it("reads the repository and nothing more", () => {
    expect(workflow.permissions).toEqual({ contents: "read" });
  });

  it("does not run Lighthouse, which gets a secret and runs the repository's config, for the content bot or its branches", () => {
    expect(workflow.jobs.lighthouse.if).toContain("!startsWith(github.head_ref, 'content/')");
    expect(workflow.jobs.lighthouse.if).toContain("github.event.pull_request.user.login != 'stampeo-content-bot[bot]'");
  });
});

describe("content-gate.yml", () => {
  const { text, workflow } = load("content-gate.yml");
  const [job] = Object.entries(workflow.jobs);
  const gate = job[1].steps.at(-1);

  it("runs on pull_request_target for every base branch, again when the pull request is edited", () => {
    expect(Object.keys(workflow.on)).toEqual(["pull_request_target"]);
    expect(workflow.on.pull_request_target.branches).toBeUndefined();
    expect(workflow.on.pull_request_target.types).toEqual(["opened", "synchronize", "reopened", "edited"]);
  });

  it("is one job named content-gate that never skips, and no step of it is conditional", () => {
    expect(Object.keys(workflow.jobs)).toEqual(["content-gate"]);
    expect(job[1].if).toBeUndefined();
    for (const step of job[1].steps) expect(step.if).toBeUndefined();
  });

  it("reads the repository and pull requests, nothing more", () => {
    expect(workflow.permissions).toEqual({ contents: "read", "pull-requests": "read" });
  });

  it("checks out the base branch, and never the pull request's head", () => {
    expect(checkouts(workflow)).toHaveLength(1);
    const [checkout] = checkouts(workflow);
    expect(checkout.with?.ref).toBeUndefined();
    expect(checkout.with?.repository).toBeUndefined();
  });

  it("pins every action by commit", () => {
    for (const step of job[1].steps.filter((s) => s.uses)) expect(step.uses).toMatch(/^[\w-]+\/[\w-]+@[0-9a-f]{40}$/);
  });

  it("pins the Bun version, to the one ci.yml and indexnow.yml use", () => {
    const version = (file: string) =>
      steps(load(file).workflow).find((step) => step.uses?.startsWith("oven-sh/setup-bun"))?.with?.["bun-version"];

    expect(version("content-gate.yml")).toMatch(/^\d+\.\d+\.\d+$/);
    expect(version("ci.yml")).toBe(version("content-gate.yml"));
    expect(version("indexnow.yml")).toBe(version("content-gate.yml"));
  });

  it("fetches the head commit by its sha as data, fails if it cannot, and checks that commit", () => {
    const fetch = job[1].steps.find((step) => /git fetch/.test(step.run ?? ""));

    expect(fetch?.env?.PR_HEAD_SHA).toBeDefined();
    expect(fetch?.run).toMatch(/git fetch --no-tags origin "\$PR_HEAD_SHA"/);
    expect(fetch?.run).not.toMatch(/\|\||;\s*true|continue-on-error/);
    expect(gate?.run).toMatch(/^bun scripts\/content-gate\.ts\b/);
    expect(gate?.run).toContain('--head "$PR_HEAD_SHA"');
  });

  it("hands the gate the pull request's fields through env, never inline", () => {
    for (const name of ["PR_AUTHOR", "PR_BASE", "PR_HEAD_REF", "PR_HEAD_REPO", "PR_BASE_REPO", "PR_HEAD_SHA"]) {
      expect(Object.keys({ ...gate?.env, ...job[1].steps.find((s) => /git fetch/.test(s.run ?? ""))?.env })).toContain(name);
    }
    for (const step of job[1].steps) expect(step.run ?? "").not.toMatch(/\$\{\{/);
  });

  it("runs only base-branch code: no secret, no token, no step that takes the head's code", () => {
    expect(text).not.toMatch(/secrets\./);
    expect(text).not.toMatch(/github\.token|GITHUB_TOKEN/);
    for (const step of job[1].steps) {
      expect(step.run ?? "").not.toMatch(/git (checkout|switch|merge|rebase|cherry-pick|apply|pull|worktree)\b/);
    }
    expect(job[1].steps.at(-1)?.run).toMatch(/^bun scripts\/content-gate\.ts\b/);
  });
});
