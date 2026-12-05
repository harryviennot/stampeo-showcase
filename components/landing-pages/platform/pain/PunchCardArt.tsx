import { InkNote } from "@/components/ui/InkAnnotation";

/** Where the ten circles sit on the card, in two rows of five. */
const SLOTS = Array.from({ length: 10 }, (_, index) => ({
  cx: 52 + (index % 5) * 54,
  cy: index < 5 ? 100 : 156,
}));

/** The first three are inked, each a little off its circle and crooked, as a hand stamps. */
const STAMPS = [
  { slot: 0, dx: 2, dy: -3, angle: -9, opacity: 0.88 },
  { slot: 1, dx: -3, dy: 2, angle: 13, opacity: 0.7 },
  { slot: 2, dx: 1, dy: 3, angle: -4, opacity: 0.82 },
];

/** A card's cut corner, where the folded flap lies. */
const CARD = "M12 0 H262 L320 58 V186 Q320 198 308 198 H12 Q0 198 0 186 V12 Q0 0 12 0 Z";

/**
 * A paper punch card gone soft at the edges: cream stock with ten printed circles, three inked stamps, a
 * dog-eared corner, a crease and a coffee ring. It leans on the page; `note` is a line scribbled beside it.
 */
export function PunchCardArt({ note }: Readonly<{ note: string }>) {
  return (
    <div className="relative">
      <div className="w-[272px] -rotate-[5deg] sm:w-[288px]" style={{ filter: "drop-shadow(0 14px 16px rgba(70, 48, 12, 0.22))" }}>
        <svg viewBox="0 0 320 198" fill="none" className="block w-full" aria-hidden>
          <defs>
            <linearGradient id="pain-card-stock" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6efdc" />
              <stop offset="1" stopColor="#e9dec2" />
            </linearGradient>
            <filter id="pain-card-ink" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" />
            </filter>
          </defs>

          <path d={CARD} fill="url(#pain-card-stock)" stroke="#d8c9a4" strokeWidth="1.5" />
          {/* The dog-ear: the corner folded onto the face, with its own small shadow. */}
          <path d="M262 0 L320 58 L262 58 Z" fill="#dacca6" />
          <path d="M262 58 H320" stroke="#b9a87f" strokeOpacity="0.5" strokeWidth="1.5" />
          <path d="M262 0 V58" stroke="#b9a87f" strokeOpacity="0.5" strokeWidth="1.5" />
          <path d="M268 62 H322 L322 70 H268 Z" fill="#6b5320" fillOpacity="0.06" />

          {/* Printed name and line, as grey bars. */}
          <rect x="24" y="22" width="104" height="10" rx="5" fill="#cbbd9a" />
          <rect x="24" y="40" width="64" height="6" rx="3" fill="#dccfb0" />

          {SLOTS.map(({ cx, cy }) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="20" stroke="#b6a77f" strokeWidth="2" />
          ))}

          {STAMPS.map(({ slot, dx, dy, angle, opacity }) => (
            <g
              key={slot}
              transform={`translate(${SLOTS[slot].cx + dx} ${SLOTS[slot].cy + dy}) rotate(${angle})`}
              stroke="#b8503a"
              strokeOpacity={opacity}
              strokeLinecap="round"
              filter="url(#pain-card-ink)"
            >
              <circle r="17" strokeWidth="2.6" />
              <circle r="12.5" strokeWidth="1.2" />
              {[0, 60, 120].map((turn) => (
                <path key={turn} d="M0 -7.5 V7.5" strokeWidth="2.6" transform={`rotate(${turn})`} />
              ))}
            </g>
          ))}

          {/* The crease across the card. */}
          <path d="M0 122 C84 114 196 130 320 118" stroke="#6b5320" strokeOpacity="0.04" strokeWidth="2" />
          <path d="M0 124.5 C84 116.5 196 132.5 320 120.5" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" />

          {/* The coffee ring: a broken ring, a thinner second pass and a faint stain inside. */}
          <g transform="rotate(18 238 150)">
            <circle cx="238" cy="150" r="34" fill="#8a5a2b" fillOpacity="0.05" />
            <circle cx="238" cy="150" r="34" stroke="#8a5a2b" strokeOpacity="0.26" strokeWidth="5" strokeDasharray="168 46" />
            <circle cx="239" cy="151" r="32" stroke="#8a5a2b" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="120 80" />
            <circle cx="278" cy="132" r="3" fill="#8a5a2b" fillOpacity="0.2" />
          </g>
        </svg>
      </div>
      <InkNote className="absolute right-0 -bottom-7" rotate={-5}>
        {note}
      </InkNote>
    </div>
  );
}
