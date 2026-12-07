/** A customer's avatar with no photo and no initials: a plain fill and the outline of a head and shoulders. */
export function FacelessAvatar({ fill, figure, size }: Readonly<{ fill: string; figure: string; size: number }>) {
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-full ring-[2.5px] ring-white"
      style={{ width: size, height: size, background: fill }}
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full" aria-hidden>
        <circle cx="20" cy="16" r="7.2" fill={figure} />
        <ellipse cx="20" cy="38.5" rx="13.5" ry="11" fill={figure} />
      </svg>
    </span>
  );
}
