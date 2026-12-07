import type { CSSProperties, ReactNode } from "react";

/**
 * A small framed object set in a line of type: 1em tall so it scales with the text, turned by `tilt` degrees,
 * with a soft shadow. `overlay` is drawn over the frame without being clipped by it (an ink stroke).
 */
export function ChipFrame({
  tilt,
  className = "",
  overlay,
  children,
}: Readonly<{ tilt: number; className?: string; overlay?: ReactNode; children: ReactNode }>) {
  return (
    <span className="relative block h-[1em]" style={{ rotate: `${tilt}deg` }}>
      <span
        className={`block h-full overflow-hidden rounded-[0.16em] shadow-[0_0.02em_0.05em_rgba(25,18,16,0.12),0_0.16em_0.32em_-0.1em_rgba(25,18,16,0.3)] ring-1 ring-black/[0.07] ${className}`}
      >
        {children}
      </span>
      {overlay}
    </span>
  );
}

/**
 * Where a chip sits in the sentence: centred on the line's letters, a word space after the word it
 * follows. It rises in once the sentence is revealed, `delay` ms after it; still for readers who ask for less motion.
 */
export function ChipSlot({ delay, children }: Readonly<{ delay: number; children: ReactNode }>) {
  return (
    <span
      aria-hidden
      className="relative -top-[0.07em] ml-[0.24em] inline-block translate-y-[0.18em] align-middle opacity-0 transition-[opacity,translate] duration-500 ease-out group-[.revealed]:translate-y-0 group-[.revealed]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none"
      style={{ transitionDelay: `${delay}ms` } as CSSProperties}
    >
      {children}
    </span>
  );
}
