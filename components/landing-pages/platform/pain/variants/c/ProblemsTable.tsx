import { CheckIcon } from "@/components/icons";
import type { PainTile } from "@/lib/landing-pages/copy/types";

/** The rules between cells: stacked on a phone, two by two from `md`, four across from `lg`. */
const EDGES = [
  "",
  "border-t md:border-t-0 md:border-l",
  "border-t md:border-l-0 lg:border-t-0 lg:border-l",
  "border-t md:border-l lg:border-t-0",
] as const;

/** A cell's title: bold and tight, smaller than a three-column cell's so four fit across. */
const TITLE = "text-[1.3125rem] leading-[1.2] font-bold tracking-[-0.015em] text-balance text-[var(--foreground)]";

/**
 * The frosted table of the four problems, pulled up over the objects standing behind it. Each cell holds the
 * problem and its sentence, then what Stampeo does about it in a quiet line; the cells share their rows, so the
 * titles, the sentences and the answers each start on one line across the table.
 */
export function ProblemsTable({ tiles }: Readonly<{ tiles: readonly PainTile[] }>) {
  return (
    <ul className="relative -mt-10 grid overflow-hidden rounded-2xl border border-[var(--border)] bg-white/80 backdrop-blur-xl md:-mt-14 md:grid-cols-2 lg:-mt-20 lg:grid-cols-4 xl:-mt-[88px]">
      {tiles.map((tile, index) => (
        <li
          key={tile.title}
          className={`row-span-3 grid grid-rows-subgrid border-[var(--border)] p-6 xl:p-8 ${EDGES[index] ?? ""}`}
        >
          <h3 className={TITLE}>{tile.title}</h3>
          <p className="mt-3 text-base text-pretty text-[var(--muted-foreground)]">{tile.body}</p>
          <p className="mt-6 flex items-start gap-2.5 text-[15px] leading-[1.45] font-medium text-pretty text-[var(--foreground)]">
            <CheckIcon size={16} weight="bold" className="mt-[3px] shrink-0 text-[var(--accent)]" aria-hidden />
            {tile.fix}
          </p>
        </li>
      ))}
    </ul>
  );
}
