/** The GitHub App that writes the blog. */
export const BOT_LOGIN = "stampeo-content-bot[bot]";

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
 * What the gate does with a pull request before it reads a file. The bot's pull
 * requests, and any from a `content/*` branch (any case, like GitHub's startsWith) whoever opens it, must target main
 * and are checked; the bot's back-merge of this repository's main into dev
 * (never a fork's branch of that name) passes; everything else passes untouched.
 */
export function triage(pr: PullRequest): Triage {
  const fromBot = pr.author === BOT_LOGIN;
  if (!fromBot && !pr.headRef.toLowerCase().startsWith("content/")) return { action: "pass", message: "not a bot PR: nothing to check" };

  const backMerge = fromBot && pr.base === "dev" && pr.headRef === "main" && pr.headRepo.toLowerCase() === pr.baseRepo.toLowerCase();
  if (backMerge) return { action: "pass", message: "back-merge of main into dev: nothing to check" };

  if (pr.base !== "main") {
    return { action: "fail", problem: `the pull request's base is "${pr.base}", a content pull request must target main` };
  }
  return { action: "check" };
}
