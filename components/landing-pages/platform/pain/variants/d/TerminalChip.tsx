import type { CSSProperties } from "react";
import { CheckDisc } from "../../terminal/glyphs";
import { ChipFrame } from "./Chip";

/** The last four digits of the customer's card: all the terminal tells the shop about them. */
const LAST_FOUR = "4821";

/** The terminal's graphite shell, lit from above, as on the full terminal. */
const SHELL = {
  background: "linear-gradient(180deg, #505257 0%, #3a3c40 45%, #2c2d31 100%)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18)",
};

/** A soft daylight sheen across the black glass, from the top left. */
const SHEEN = "linear-gradient(128deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 36%, transparent 36.5%)";

/** The top of the keypad, cut by the chip's edge: three digit keys and the red cancel key. */
const KEYS = ["linear-gradient(180deg,#45474c,#34363a)", "linear-gradient(180deg,#45474c,#34363a)", "linear-gradient(180deg,#45474c,#34363a)", "linear-gradient(180deg,#e0534c,#c23a34)"];

/** The pen loop round the four digits, the same stroke as on the full terminal, drawn in once the sentence is revealed. */
function InkLoop() {
  return (
    <svg
      viewBox="0 0 100 40"
      fill="none"
      preserveAspectRatio="none"
      className="ink-draw pointer-events-none absolute -inset-x-[0.4em] -inset-y-[0.4em] h-[calc(100%+0.8em)] w-[calc(100%+0.8em)] overflow-visible"
      aria-hidden
    >
      <path
        d="M80 5 C58 -1 16 1 5 14 C-3 25 16 38 52 37 C84 36 99 27 96 16 C94 8 80 3 62 5"
        pathLength={1}
        stroke="var(--near-black)"
        strokeWidth="0.15em"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ "--ink-delay": "0.8s" } as CSSProperties}
      />
    </svg>
  );
}

/**
 * A close crop of the shop's card terminal after a sale: the graphite top, the four green lights, and on the screen
 * a green check beside the only thing it knows about the customer, four digits ringed in pen.
 */
export function TerminalChip() {
  return (
    <ChipFrame tilt={3} className="w-[1.84em]">
      <span className="flex h-full flex-col px-[0.07em] pt-[0.06em]" style={SHELL}>
        <span className="relative block rounded-[0.11em] bg-[#0c0d0f] px-[0.05em] pt-[0.035em] pb-[0.05em]">
          <span className="flex h-[0.08em] items-center justify-center gap-[0.035em]">
            {[0, 1, 2, 3].map((led) => (
              <span
                key={led}
                className="size-[0.036em] rounded-full bg-[#46d17a] shadow-[0_0_0.04em_rgba(70,209,122,0.9)]"
              />
            ))}
          </span>
          <span className="mt-[0.03em] flex h-[0.48em] items-center justify-center gap-[0.12em] rounded-[0.06em] bg-[linear-gradient(180deg,#f3f3f0,#fbfbf9_30%)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.3)]">
            <CheckDisc className="size-[0.13em] shrink-0" />
            <span className="relative text-[0.25em] leading-none font-semibold tracking-[0.02em] whitespace-nowrap text-[#16171a] tabular-nums">
              {`\u2022\u2022\u2022\u2022\u00a0${LAST_FOUR}`}
              <InkLoop />
            </span>
          </span>
          <span className="pointer-events-none absolute inset-0 rounded-[0.11em]" style={{ background: SHEEN }} />
        </span>
        <span className="mt-[0.06em] grid grid-cols-4 gap-x-[0.06em] px-[0.03em]">
          {KEYS.map((background, index) => (
            <span
              key={index}
              className="h-[0.2em] rounded-[0.05em] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
              style={{ background }}
            />
          ))}
        </span>
      </span>
    </ChipFrame>
  );
}
