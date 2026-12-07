import { GRAIN, SHEET } from "./sheet";

/** The ruled lines, one at the foot of each band of `pitch` under the header band. */
const RULES = Array.from({ length: 8 }, (_, index) => SHEET.header + (index + 1) * SHEET.pitch - 1);

/** A coffee cup set down on the pad, twice: faint rings, the coffee dried darker at their rims. */
function CoffeeRing() {
  return (
    <svg viewBox="0 0 96 96" width="96" height="96" fill="none" className="absolute -right-[30px] -bottom-[34px]" aria-hidden>
      <defs>
        <radialGradient id="nb-coffee-rim">
          <stop offset="0" stopColor="#8f5d2c" stopOpacity="0.025" />
          <stop offset="0.8" stopColor="#8f5d2c" stopOpacity="0.05" />
          <stop offset="0.93" stopColor="#8a5626" stopOpacity="0.16" />
          <stop offset="0.975" stopColor="#7a4a1f" stopOpacity="0.3" />
          <stop offset="1" stopColor="#7a4a1f" stopOpacity="0" />
        </radialGradient>
        <filter id="nb-coffee" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
      </defs>
      <g filter="url(#nb-coffee)">
        <circle cx="48" cy="48" r="31" fill="url(#nb-coffee-rim)" />
        <circle cx="41" cy="53" r="31" fill="url(#nb-coffee-rim)" opacity="0.45" />
      </g>
    </svg>
  );
}

/** The sheet itself: its stock and grain, the tear-off perforation under the binding, the ruling and the margin. */
export function Paper() {
  return (
    <>
      <div className="absolute inset-0" style={{ backgroundImage: GRAIN }} />
      <div className="absolute inset-x-0 top-[17px] border-t border-dotted border-black/[0.13]" />
      {RULES.map((top) => (
        <div key={top} className="absolute inset-x-0 h-px bg-[rgba(88,132,196,0.42)]" style={{ top }} />
      ))}
      <div className="absolute top-[18px] bottom-0 w-px bg-[#e08a8a]/70" style={{ left: SHEET.margin }} />
      <CoffeeRing />
    </>
  );
}
