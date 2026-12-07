import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import type { PainTile } from "@/lib/landing-pages/copy/types";
import { EYEBROW } from "../../../../shared/LpSection";

/**
 * One problem as a row: its number, the pain in a bold line and a sentence, then Stampeo's answer led by a
 * check. On a phone the number sits over the title with the drawing beside them, and the words run under both.
 * From `lg` the number hangs in a gutter on the title's baseline and the drawing takes the row's right column,
 * centred in the row; any height it adds falls below the words.
 */
export function PainRow({
  number,
  title,
  body,
  fix,
  object,
}: Readonly<PainTile & { number: number; object: ReactNode }>) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-7 lg:grid-cols-[2.75rem_minmax(0,1fr)_auto] lg:grid-rows-[auto_auto_1fr] lg:gap-x-0 lg:pt-6 lg:pb-5">
      <div className="col-start-1 row-start-1 self-center lg:contents">
        <p
          className={`${EYEBROW} text-[var(--muted-foreground)] tabular-nums lg:col-start-1 lg:row-start-1 lg:self-baseline`}
        >
          {String(number).padStart(2, "0")}
        </p>
        <h3 className="mt-1.5 text-[1.25rem] leading-tight font-bold tracking-[-0.015em] text-balance text-[var(--foreground)] lg:col-start-2 lg:row-start-1 lg:mt-0 lg:self-baseline lg:text-[1.5rem]">
          {title}
        </h3>
      </div>
      <div className="col-start-2 row-start-1 flex items-center lg:col-start-3 lg:row-span-3 lg:pl-10">{object}</div>
      <p className="col-span-2 mt-4 text-base text-pretty text-[var(--muted-foreground)] lg:col-span-1 lg:col-start-2 lg:mt-1.5">
        {body}
      </p>
      <p className="col-span-2 mt-3 flex gap-2.5 text-base font-medium text-pretty text-[var(--foreground)] lg:col-span-1 lg:col-start-2 lg:mt-2.5">
        <CheckIcon size={16} weight="bold" className="mt-1 shrink-0 text-[var(--accent)]" aria-hidden />
        <span>{fix}</span>
      </p>
    </div>
  );
}
