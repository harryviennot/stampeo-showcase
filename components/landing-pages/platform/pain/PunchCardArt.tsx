import { CafeCard, CardDefs } from "./card-faces";

/** The card's place in the drawing: the card itself plus a margin for its shadow. */
const VIEW = { x: 22, y: 42, width: 356, height: 236 };
const CARD_AT = { x: 30, y: 50 };

/**
 * The café's paper loyalty card as a print shop makes it: white with one ink, three boxes stamped in pale violet.
 * `name` is the card's printed title and `free` the word in its last box.
 */
export function PunchCardArt({ name, tagline, free }: Readonly<{ name: string; tagline: string; free: string }>) {
  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      fill="none"
      className="block w-[304px] lg:w-[348px]"
      aria-hidden
    >
      <CardDefs />
      <g transform={`translate(${CARD_AT.x} ${CARD_AT.y})`} filter="url(#card-shadow)">
        <CafeCard name={name} tagline={tagline} free={free} />
      </g>
    </svg>
  );
}
