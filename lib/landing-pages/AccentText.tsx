import { splitAccent } from "./accent";

/** `text` with its `accent` words drawn in the accent colour; `ownLine` starts them on a line of their own. */
export function AccentText({ text, accent, ownLine = false }: Readonly<{ text: string; accent: string; ownLine?: boolean }>) {
  const { before, accent: words, after } = splitAccent(text, accent);

  return (
    <>
      {before}
      <span className={ownLine ? "block text-[var(--accent)]" : "text-[var(--accent)]"}>{words}</span>
      {after}
    </>
  );
}
