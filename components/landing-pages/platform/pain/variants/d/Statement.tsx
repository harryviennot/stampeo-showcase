import { Fragment, type ReactNode } from "react";
import { ChipSlot } from "./Chip";

/** When the first chip rises after the sentence appears, and the gap before each next one. */
const FIRST_CHIP_MS = 250;
const CHIP_STEP_MS = 140;

/** Where a reason's glued end starts: its last word, or its last two for the closing one so it never ends alone. */
function tailStart(sentence: string, closing: boolean): number {
  const last = sentence.lastIndexOf(" ");
  return (closing ? sentence.lastIndexOf(" ", last - 1) : last) + 1;
}

/**
 * The four reasons as one display sentence, each followed by its object. The chip is glued to the reason's last
 * word, so a line never starts with a picture. The sentence fades in on scroll and its chips rise in after it.
 */
export function Statement({ sentences, objects }: Readonly<{ sentences: string[]; objects: ReactNode[] }>) {
  return (
    <p
      data-sr
      className="scroll-reveal group mx-auto max-w-[1040px] text-center text-[clamp(1.75rem,1.45rem+2.25vw,3.25rem)] leading-[1.18] font-bold tracking-[-0.025em] text-balance text-[var(--foreground)]"
    >
      {sentences.map((sentence, index) => {
        const cut = tailStart(sentence, index === sentences.length - 1);
        return (
          <Fragment key={sentence}>
            {sentence.slice(0, cut)}
            <span className="whitespace-nowrap">
              {sentence.slice(cut)}
              <ChipSlot delay={FIRST_CHIP_MS + index * CHIP_STEP_MS}>{objects[index]}</ChipSlot>
            </span>
            {index < sentences.length - 1 && " "}
          </Fragment>
        );
      })}
    </p>
  );
}
