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

const CATEGORY: Record<string, string> = { en: "Guides", fr: "Guides", es: "Guías" };

/** A post of a locale that passes every rule. */
export const goodPost = (locale = "en", extra = "") => `---
title: "A post"
description: "What it covers."
publishedAt: "2026-08-03"
updatedAt: "2026-12-01"
author: "Harry Viennot"
category: "${CATEGORY[locale]}"
tags: ["loyalty", "cards"]
faqs:
  - question: "Is it flat?"
    answer: "Yes, on every plan."
${extra}---

Some text with a [link](/en/blog/other-post) and a [source](https://example.org/study).

<InfoBox type="tip" title="A tip">
Body text.
</InfoBox>

{/* TODO: link the cost post */}
`;

export const GOOD_POST = goodPost();

const localeOf = (path: string) => path.split("/")[2];

/** A reader over an in-memory change list, as the CLI's git reader would report it. `before` is the file at the base. */
export function fakeReader(changes: Array<FakeChange & { before?: string }>): GitReader {
  const head = new Map(changes.map((change) => [change.path, change.content ?? goodPost(localeOf(change.path))]));
  const base = new Map(changes.map((change) => [change.path, change.before ?? change.content ?? goodPost(localeOf(change.path))]));
  return {
    diffRaw: () =>
      changes
        .map(({ path, status = "M", oldMode, newMode }) =>
          rawRecord(status, oldMode ?? (status === "A" ? "000000" : "100644"), newMode ?? (status === "D" ? "000000" : "100644"), path)
        )
        .join(""),
    readFile: (ref, path) => {
      const content = (ref === "origin/main" ? base : head).get(path);
      if (content === undefined) throw new Error(`no such file: ${path}`);
      return typeof content === "string" ? new TextEncoder().encode(content) : content;
    },
  };
}
