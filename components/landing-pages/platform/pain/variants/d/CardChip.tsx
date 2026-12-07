import { CafeCard, CardDefs } from "../../card-faces";
import { ChipFrame } from "./Chip";

/** The part of the café's card in view: its first two boxes stamped in pale violet, the third stamp just in frame. */
const CROP = "14 92 146 84";

/** A close crop of the café's paper loyalty card, drawn from the same face as the full card so it stays sharp. */
export function CardChip({ name, tagline, free }: Readonly<{ name: string; tagline: string; free: string }>) {
  return (
    <ChipFrame tilt={-4} className="w-[1.74em] bg-[#fdfcf8]">
      <svg viewBox={CROP} className="block h-full w-full" aria-hidden>
        <CardDefs />
        <CafeCard name={name} tagline={tagline} free={free} />
      </svg>
    </ChipFrame>
  );
}
