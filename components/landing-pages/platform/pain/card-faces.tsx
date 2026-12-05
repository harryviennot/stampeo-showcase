/** The faces of the paper cards in the stack, drawn in one SVG (85 x 55 mm at 4 units to the millimetre). */

export const CARD = { width: 340, height: 220, radius: 7 } as const;

const SANS = { fontFamily: "var(--font-geist-sans), system-ui, sans-serif" };
const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };

/** The café's printed ink: the brown of its own logo. */
const BROWN = "#3a2416";
/** The ink of the shop's rubber stamp, gone pale: a blue that leans violet. */
const STAMP = "#4a4aa6";

/** The boxes of the card: two rows of five, 44 units square. */
const BOX = 44;
const COLS = Array.from({ length: 5 }, (_, col) => 22 + col * 63);
const ROWS = [98, 150];
const BOXES = ROWS.flatMap((y, row) => COLS.map((x, col) => ({ x, y, number: row * 5 + col + 1 })));

/** The first three boxes carry the café's stamp, each a little crooked and off its box. */
const STAMPS = [
  { box: 0, dx: 1.5, dy: -2, angle: -8 },
  { box: 1, dx: -2, dy: 1.5, angle: 6 },
  { box: 2, dx: 0.5, dy: 2.5, angle: -3 },
];

/** Filters shared by the faces: paper grain, a card's shadow, the logo in one ink and the stamp's uneven ink. */
export function CardDefs() {
  return (
    <defs>
      <filter id="card-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="5" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.14" />
        </feComponentTransfer>
      </filter>
      <filter id="card-shadow" x="-10%" y="-10%" width="120%" height="125%">
        <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#46300c" floodOpacity="0.2" />
      </filter>
      <filter id="ink-brown" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0.227  0 0 0 0 0.141  0 0 0 0 0.086  0 0 0 1 0" />
      </filter>
      <filter id="ink-stamp" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0.29  0 0 0 0 0.29  0 0 0 0 0.651  0 0 0 1 0" />
      </filter>
      <filter id="stamp-ink" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="fine" />
        <feDisplacementMap in="SourceGraphic" in2="fine" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11" result="blotch" />
        <feColorMatrix in="blotch" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.1" result="coverage" />
        <feComposite in="rough" in2="coverage" operator="in" />
      </filter>
    </defs>
  );
}

/** A card's stock: its colour, a faint grain and a hairline edge. */
function Stock({ fill, edge, grain = 0.6 }: Readonly<{ fill: string; edge: string; grain?: number }>) {
  const { width, height, radius } = CARD;
  return (
    <>
      <rect width={width} height={height} rx={radius} fill={fill} />
      <rect width={width} height={height} rx={radius} filter="url(#card-grain)" opacity={grain} />
      <rect x="0.5" y="0.5" width={width - 1} height={height - 1} rx={radius} stroke={edge} fill="none" />
    </>
  );
}

/** A to-go cup in outline: a lid, a sleeve and a body that narrows to the foot. */
function CupOutline({ x, y }: Readonly<{ x: number; y: number }>) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={BROWN} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d="M-8 -11 H8 V-8 H-8 Z" />
      <path d="M-7 -8 L-5.6 11 H5.6 L7 -8" />
      <path d="M-6.4 -2 H6.4 V4 H-6.1" strokeOpacity="0.7" />
    </g>
  );
}

/** The front card: the café's own, as a small shop has it printed in one ink, with three boxes stamped. */
export function CafeCard({ name, tagline, free }: Readonly<{ name: string; tagline: string; free: string }>) {
  const { width } = CARD;
  return (
    <>
      <Stock fill="#fdfcf8" edge="#e1ddd1" />
      <image href="/themes/cafe/logo.png" x={(width - 120) / 2} y="8" width="120" height="40" filter="url(#ink-brown)" />
      <text
        x={width / 2}
        y="66"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="2.4"
        fill={BROWN}
        style={SANS}
      >
        {name.toUpperCase()}
      </text>
      <text x={width / 2} y="84" textAnchor="middle" fontSize="13" fontStyle="italic" fill={BROWN} fillOpacity="0.85" style={SERIF}>
        {tagline}
      </text>

      {BOXES.map(({ x, y, number }) => (
        <g key={number}>
          <rect x={x} y={y} width={BOX} height={BOX} rx="3" stroke={BROWN} strokeOpacity="0.55" strokeWidth="1.1" fill="none" />
          <text x={x + 5} y={y + 11} fontSize="7.5" fill={BROWN} fillOpacity="0.5" style={SANS}>
            {number}
          </text>
        </g>
      ))}

      <CupOutline x={BOXES[9].x + BOX / 2} y={BOXES[9].y + 22} />
      <text
        x={BOXES[9].x + BOX / 2}
        y={BOXES[9].y + BOX - 5}
        textAnchor="middle"
        fontSize="6.5"
        fontWeight="700"
        letterSpacing="1"
        fill={BROWN}
        style={SANS}
      >
        {free.toUpperCase()}
      </text>

      {STAMPS.map(({ box, dx, dy, angle }) => (
        <g
          key={box}
          transform={`translate(${BOXES[box].x + BOX / 2 + dx} ${BOXES[box].y + BOX / 2 + dy}) rotate(${angle})`}
          filter="url(#stamp-ink)"
          opacity="0.9"
        >
          <circle r="17" fill="none" stroke={STAMP} strokeWidth="1.7" />
          <circle r="14" fill="none" stroke={STAMP} strokeWidth="0.8" />
          <image href="/themes/cafe/logo.png" x="-12" y="-4" width="24" height="8" filter="url(#ink-stamp)" />
        </g>
      ))}
    </>
  );
}

/** A kraft card behind the café's: black print on brown stock, the shop's name along the top. */
export function BakeryCard({ name }: Readonly<{ name: string }>) {
  const { width, height } = CARD;
  return (
    <>
      <Stock fill="#c8a673" edge="#b08d5a" grain={1} />
      <text x="26" y="24" fontSize="12.5" fontWeight="700" letterSpacing="3.4" fill="#2b2016" style={SERIF}>
        {name.toUpperCase()}
      </text>
      <rect x="22" y="98" width={width - 44} height={height - 130} rx="3" stroke="#2b2016" strokeOpacity="0.35" fill="none" />
    </>
  );
}

/** A white card behind the café's: navy print inside a double rule, the shop's name set wide. */
export function BarberCard({ name }: Readonly<{ name: string }>) {
  const { width, height } = CARD;
  return (
    <>
      <Stock fill="#f1f3f5" edge="#d4d9de" />
      <rect x="7" y="7" width={width - 14} height={height - 14} rx="4" stroke="#1f2f4a" strokeOpacity="0.55" fill="none" />
      <rect x="10.5" y="10.5" width={width - 21} height={height - 21} rx="3" stroke="#1f2f4a" strokeOpacity="0.3" fill="none" />
      <text x={width - 24} y={height - 12} textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="5" fill="#1f2f4a" style={SANS}>
        {name.toUpperCase()}
      </text>
    </>
  );
}
