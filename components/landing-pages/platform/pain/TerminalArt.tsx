import type { CSSProperties } from "react";
import { CardGlyph, CheckDisc, ContactlessMark } from "./terminal/glyphs";
import { Keypad } from "./terminal/Keypad";

/** The last four digits of the customer's card: all the terminal tells the shop about them. */
const LAST_FOUR = "4821";

/** The terminal's graphite shell, lit from above, with a hairline edge and a darker underside. */
const SHELL = {
  background: "linear-gradient(180deg, #505257 0%, #3a3c40 38%, #2c2d31 100%)",
  boxShadow:
    "0 0 0 1px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.04), inset 0 -4px 8px rgba(0,0,0,0.32)",
};

/** A soft daylight sheen across the black glass, from the top left. */
const SHEEN = "linear-gradient(128deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 36%, transparent 36.5%)";

/** A pen loop drawn round the four digits, open where the stroke overshoots its start. */
function InkLoop() {
  return (
    <svg
      viewBox="0 0 100 40"
      fill="none"
      preserveAspectRatio="none"
      className="ink-draw pointer-events-none absolute -inset-x-[6px] -inset-y-[7px] h-[calc(100%+14px)] w-[calc(100%+12px)] overflow-visible"
      aria-hidden
    >
      <path
        d="M80 5 C58 -1 16 1 5 14 C-3 25 16 38 52 37 C84 36 99 27 96 16 C94 8 80 3 62 5"
        pathLength={1}
        stroke="var(--near-black)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ "--ink-delay": "0.3s" } as CSSProperties}
      />
    </svg>
  );
}

/**
 * The shop's countertop card terminal just after a sale: on its screen the amount, a green check with `status`,
 * and the only thing it knows about the customer, `card` and four digits, ringed in pen. `amount` is already
 * written in the page's currency.
 */
export function TerminalArt({ status, card, amount }: Readonly<{ status: string; card: string; amount: string }>) {
  return (
    <div
      aria-hidden
      className="-rotate-[3deg] lg:scale-[1.22]"
      style={{ filter: "drop-shadow(0 14px 14px rgba(40, 34, 20, 0.22)) drop-shadow(0 2px 3px rgba(40, 34, 20, 0.2))" }}
    >
      <div className="w-[196px] rounded-[30px] p-[8px] pb-[11px]" style={SHELL}>
        <div className="relative rounded-[22px] bg-[#0c0d0f] px-[9px] pt-[6px] pb-[9px]">
          <div className="flex items-center justify-center gap-[5px] pb-[5px]">
            <ContactlessMark className="h-[11px] w-[10px] text-[#8e9096]" />
            {[0, 1, 2, 3].map((led) => (
              <span key={led} className="size-[4px] rounded-full bg-[#46d17a] shadow-[0_0_4px_rgba(70,209,122,0.9)]" />
            ))}
          </div>

          <div className="rounded-[9px] bg-[linear-gradient(180deg,#f3f3f0,#fbfbf9_30%)] px-2.5 pt-3 pb-2.5 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.3)]">
            <p className="text-[28px] leading-none font-semibold tracking-[-0.02em] text-[#16171a] tabular-nums">{amount}</p>
            <p className="mt-2 flex items-center justify-center gap-[5px] text-[11px] leading-tight font-semibold text-[#1b7f45]">
              <CheckDisc className="size-[13px] shrink-0" />
              <span>{status}</span>
            </p>
            <p className="mt-2.5 flex items-center justify-center gap-[7px] border-t border-[#e6e5e1] pt-2 text-[#16171a]">
              <CardGlyph className="h-[11px] w-[15px] shrink-0 text-[#8a8c92]" />
              <span className="text-[11px] text-[#7b7d83]">{card}</span>
              <span className="relative text-[15px] leading-none font-semibold tracking-[0.02em] whitespace-nowrap tabular-nums">
                {`\u2022\u2022\u2022\u2022\u00a0${LAST_FOUR}`}
                <InkLoop />
              </span>
            </p>
          </div>

          <div className="pointer-events-none absolute inset-0 rounded-[22px]" style={{ background: SHEEN }} />
        </div>

        <div className="mt-[10px]">
          <Keypad />
        </div>
      </div>
    </div>
  );
}
