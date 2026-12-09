import type { GitReader } from "./check";

/** One record of `git diff --raw -z --no-renames`: header, NUL, path, NUL. */
export const rawRecord = (status: string, oldMode: string, newMode: string, ...paths: string[]) =>
  `:${oldMode} ${newMode} ${"1".repeat(40)} ${"2".repeat(40)} ${status}\0${paths.join("\0")}\0`;

export interface FakeChange {
  path: string;
  status?: string;
  oldMode?: string;
  newMode?: string;
  /** The file at the head: a string, or bytes for a file that is not text. */
  content?: string | Uint8Array;
}

/** A post that passes every rule. */
export const GOOD_POST = `---
title: "A post"
description: "What it covers."
faqs:
  - question: "Is it flat?"
    answer: "Yes, on every plan."
---

Some text with a [link](/en/blog/other-post) and a [source](https://example.org/study).

<InfoBox type="tip" title="A tip">
Body text.
</InfoBox>

{/* TODO: link the cost post */}
`;

/** A reader over an in-memory change list, as the CLI's git reader would report it. */
export function fakeReader(changes: FakeChange[]): GitReader {
  const files = new Map(changes.map((change) => [change.path, change.content ?? GOOD_POST]));
  return {
    diffRaw: () =>
      changes
        .map(({ path, status = "M", oldMode, newMode }) =>
          rawRecord(status, oldMode ?? (status === "A" ? "000000" : "100644"), newMode ?? (status === "D" ? "000000" : "100644"), path)
        )
        .join(""),
    readFile: (_ref, path) => {
      const content = files.get(path);
      if (content === undefined) throw new Error(`no such file: ${path}`);
      return typeof content === "string" ? new TextEncoder().encode(content) : content;
    },
  };
}
