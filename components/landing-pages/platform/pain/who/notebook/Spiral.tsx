import { COIL_RISE, SHEET } from "./sheet";

/** The coils along the top, one every 13.6px, the first and last clear of the corners. */
const COILS = Array.from({ length: 15 }, (_, index) => 11 + index * 13.6);
/** Where the holes sit below the sheet's top edge. */
const HOLE_Y = COIL_RISE + 7;

/**
 * The pad's wire binding seen from above: a punched hole for each coil and the wire coming out of it, bending
 * over the top edge of the sheet and back out of sight.
 */
export function Spiral() {
  return (
    <svg
      viewBox={`0 0 ${SHEET.width} ${HOLE_Y + 6}`}
      width={SHEET.width}
      height={HOLE_Y + 6}
      fill="none"
      className="absolute top-0 left-0"
      aria-hidden
    >
      <defs>
        <linearGradient id="nb-wire" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d6168" />
          <stop offset="0.45" stopColor="#d9dce1" />
          <stop offset="0.6" stopColor="#f4f5f7" />
          <stop offset="1" stopColor="#6e737b" />
        </linearGradient>
      </defs>
      {COILS.map((x) => (
        <g key={x}>
          <rect x={x - 2.3} y={HOLE_Y - 3} width="4.6" height="6" rx="2" fill="#2c2a26" fillOpacity="0.62" />
          <path
            d={`M${x + 1.4} ${HOLE_Y + 1.6} C${x + 1.6} ${COIL_RISE - 2}, ${x + 3.6} ${1.2}, ${x + 5.6} ${2.6}`}
            stroke="#1c1a17"
            strokeOpacity="0.22"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={`M${x} ${HOLE_Y + 0.6} C${x} ${COIL_RISE - 3}, ${x + 2.2} ${0.4}, ${x + 4.4} ${1.6}`}
            stroke="url(#nb-wire)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
