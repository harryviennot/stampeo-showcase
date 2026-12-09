import { BOT_LOGIN } from "./check";

export interface PullRequest {
  author: string;
  /** The branch the pull request merges into. */
  base: string;
  headRef: string;
  /** `owner/name` of the repository that holds the head branch, and of the one that holds the base. */
  headRepo: string;
  baseRepo: string;
}

export type Triage = { action: "pass"; message: string } | { action: "check" } | { action: "fail"; problem: string };

/**
 * What the gate does with a pull request before it reads a file: anyone else's
 * passes, the bot's back-merge passes (the head is this repository's own main,
 * never a fork's branch of that name), and every other bot pull request must
 * target main and be checked.
 */
export function triage(pr: PullRequest): Triage {
  if (pr.author !== BOT_LOGIN) return { action: "pass", message: "not a bot PR: nothing to check" };

  const backMerge = pr.base === "dev" && pr.headRef === "main" && pr.headRepo.toLowerCase() === pr.baseRepo.toLowerCase();
  if (backMerge) return { action: "pass", message: "back-merge of main into dev: nothing to check" };

  if (pr.base !== "main") {
    return { action: "fail", problem: `the pull request's base is "${pr.base}", a content pull request must target main` };
  }
  return { action: "check" };
}
