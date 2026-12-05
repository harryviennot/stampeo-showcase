import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { CARD_SHADOW } from "../classes";
import { STAGE_HEIGHT } from "./stage";

/**
 * One tile of the problem section: a drawing of the pain on a worn grey stage, the pain in a bold line and a
 * sentence, then what Stampeo does about it under a rule. The drawing is for the eye; the words carry the meaning.
 */
export function PainTile({
  title,
  body,
  fix,
  art,
}: Readonly<{ title: string; body: string; fix: string; art: ReactNode }>) {
  return (
    <div className={`flex w-full flex-col overflow-hidden rounded-[28px] bg-white/80 ring-1 ring-black/[0.06] ${CARD_SHADOW}`}>
      <div
        aria-hidden
        className={`relative flex items-center justify-center overflow-hidden bg-[#ebe8e0] ${STAGE_HEIGHT}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_45%,rgba(255,255,255,0.55),transparent)]" />
        <div className="relative">{art}</div>
      </div>
      <div className="flex flex-1 flex-col p-6 lg:p-8">
        <h3 className="text-[1.375rem] leading-[1.2] font-bold tracking-[-0.015em] text-balance text-[var(--foreground)]">
          {title}
        </h3>
        <p className="mt-2 text-base text-pretty text-[var(--muted-foreground)]">{body}</p>
        <div className="mt-auto">
          <hr className="my-5 border-0 border-t border-[var(--border)] lg:my-6" />
          <p className="flex items-start gap-3 text-base font-medium text-pretty text-[var(--foreground)] lg:min-h-12">
            <span className="mt-px flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
              <CheckIcon size={14} weight="bold" aria-hidden />
            </span>
            {fix}
          </p>
        </div>
      </div>
    </div>
  );
}
