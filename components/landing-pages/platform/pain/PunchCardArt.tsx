import { BakeryCard, BarberCard, CafeCard, CardDefs } from "./card-faces";

/** Where each card sits in the stack: the base position of the front card, then each neighbour's offset and tilt. */
const FRONT = { x: 30, y: 50 };
const NEIGHBOURS = {
  bakery: { dx: -22, dy: -32, tilt: -2.5 },
  barber: { dx: 20, dy: 22, tilt: 2 },
};

/** A card laid at the front's position, moved by `dx`/`dy` and turned about its own centre. */
const laid = ({ dx, dy, tilt }: { dx: number; dy: number; tilt: number }) =>
  `translate(${FRONT.x + dx} ${FRONT.y + dy}) rotate(${tilt} 170 110)`;

/**
 * Paper loyalty cards as a print shop makes them: the café's own in front, white with one ink, three boxes
 * stamped in pale violet, and two other shops' cards (kraft and white) behind it, so it is one among many.
 * `name` is the card's printed title and `free` the word in its last box.
 */
export function PunchCardArt({
  name,
  tagline,
  free,
  bakery,
  barber,
}: Readonly<{ name: string; tagline: string; free: string; bakery: string; barber: string }>) {
  return (
    <svg viewBox="0 0 400 304" fill="none" className="block w-[304px] lg:w-[348px]" aria-hidden>
      <CardDefs />
      <g transform={laid(NEIGHBOURS.bakery)} filter="url(#card-shadow)">
        <BakeryCard name={bakery} />
      </g>
      <g transform={laid(NEIGHBOURS.barber)} filter="url(#card-shadow)">
        <BarberCard name={barber} />
      </g>
      <g transform={`translate(${FRONT.x} ${FRONT.y})`} filter="url(#card-shadow)">
        <CafeCard name={name} tagline={tagline} free={free} />
      </g>
    </svg>
  );
}
