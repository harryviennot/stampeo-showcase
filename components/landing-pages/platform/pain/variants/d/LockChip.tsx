import { ChipFrame } from "./Chip";

/** The same dull, dim wallpaper as the full lock screen: nothing on it is lit. */
const WALLPAPER = "linear-gradient(180deg, #43474f 0%, #2f3238 52%, #1f2227 100%)";

/** The top of a lock screen with nothing on it: the island, the time, and an empty dashed slot where a notification would be. */
export function LockChip() {
  return (
    <ChipFrame tilt={-2} className="relative w-[1.5em]">
      <span className="absolute inset-0" style={{ background: WALLPAPER }} />
      <span className="absolute top-[0.07em] left-1/2 h-[0.08em] w-[0.3em] -translate-x-1/2 rounded-full bg-black" />
      <span className="absolute inset-x-0 top-[0.2em] text-center">
        <span className="block text-[0.38em] leading-none tracking-tight text-white/90" style={{ fontWeight: 200 }}>
          9:41
        </span>
      </span>
      <span className="absolute inset-x-[0.12em] top-[0.68em] h-[0.5em] rounded-[0.1em] border border-dashed border-white/30 bg-white/[0.04]" />
    </ChipFrame>
  );
}
