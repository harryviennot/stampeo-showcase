/** The small marks a card terminal carries: the contactless symbol, the screen's check and a card. */

/** The contactless symbol printed on the glass: four arcs widening to the right. */
export function ContactlessMark({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 16 18" fill="none" className={className} aria-hidden>
      {[3, 6.5, 10, 13.5].map((x, index) => (
        <path
          key={x}
          d={`M${x} ${7.5 - index * 2} Q${x + 2.4 + index * 0.4} 9 ${x} ${10.5 + index * 2}`}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** The screen's green check in its disc. */
export function CheckDisc({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <circle cx="10" cy="10" r="10" fill="#1f9a52" />
      <path d="M5.8 10.4 L8.6 13.1 L14.3 7.2" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A bank card seen from the front: its outline, its chip. */
export function CardGlyph({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 18 13" fill="none" className={className} aria-hidden>
      <rect x="0.75" y="0.75" width="16.5" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <rect x="3.2" y="4" width="4" height="3.2" rx="0.7" fill="currentColor" />
    </svg>
  );
}
