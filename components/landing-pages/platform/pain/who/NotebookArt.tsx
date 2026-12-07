import { Paper } from "./notebook/Paper";
import { BALLPOINT, COIL_RISE, SHEET } from "./notebook/sheet";
import { Spiral } from "./notebook/Spiral";

const HAND = { fontFamily: "var(--font-annotation), cursive", color: BALLPOINT } as const;

/** Each written line a little off: its tilt, its nudge from the margin and its size, as a hand writes. */
const WOBBLE = [
  { rotate: -0.8, x: 2, size: 19 },
  { rotate: 0.5, x: 5, size: 18.5 },
  { rotate: -1.2, x: 1, size: 19.5 },
] as const;

/** A note that pauses on "…" goes on to the next ruled line after it, as an afterthought. */
function afterPause(line: string): readonly [string, string | null] {
  const at = line.indexOf("…");
  if (at < 0 || at === line.length - 1) return [line, null];
  return [line.slice(0, at + 1), line.slice(at + 1).trim()];
}

/**
 * The top-bound spiral pad by the till, its page headed `title` and three notes on regulars written in blue
 * ballpoint: who they are by their habits, never by name, and the last one unsure whether she still comes.
 */
export function NotebookArt({ title, lines }: Readonly<{ title: string; lines: readonly string[] }>) {
  return (
    <div
      className="rotate-[-2deg] lg:scale-[1.22]"
      style={{ filter: "drop-shadow(0 1px 1px rgba(40, 34, 20, 0.14)) drop-shadow(0 12px 14px rgba(40, 34, 20, 0.18))" }}
    >
      <div className="relative" style={{ width: SHEET.width, paddingTop: COIL_RISE }}>
        <div className="absolute inset-0 top-[7px] translate-x-[2.5px] translate-y-[3px] rounded-[2px] bg-[#ece9df]" />
        <div className="absolute inset-0 top-[7px] translate-x-[1.2px] translate-y-[1.5px] rounded-[2px] bg-[#f5f3ec]" />
        <div className="relative overflow-hidden rounded-[2px] bg-[#fdfcf7]" style={{ height: SHEET.height }}>
          <Paper />
          <div
            className="relative pr-2"
            style={{ paddingTop: SHEET.header, paddingLeft: SHEET.margin + 6, lineHeight: `${SHEET.pitch}px` }}
          >
            <p className="relative top-[6px] w-fit origin-left -rotate-[1.5deg] text-[24px] font-bold" style={HAND}>
              {title}
              <svg
                viewBox="0 0 100 6"
                preserveAspectRatio="none"
                className="absolute -bottom-[1px] left-0 h-[6px] w-full overflow-visible"
                aria-hidden
              >
                <path d="M1 3.6 C24 2.4 56 4.4 99 2.2" stroke={BALLPOINT} strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </p>
            {lines.map((line, index) => {
              const { rotate, x, size } = WOBBLE[index % WOBBLE.length];
              const [note, afterthought] = afterPause(line);
              return (
                <p
                  key={line}
                  className="relative top-[7px] origin-left font-medium"
                  style={{ ...HAND, fontSize: size, transform: `translateX(${x}px) rotate(${rotate}deg)` }}
                >
                  {note}
                  {afterthought && (
                    <span className="block origin-left translate-x-[22px] -rotate-[1.6deg] text-[20.5px]">{afterthought}</span>
                  )}
                </p>
              );
            })}
          </div>
        </div>
        <Spiral />
      </div>
    </div>
  );
}
