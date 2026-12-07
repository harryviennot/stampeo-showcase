/** Name, visits, last visit: the dashboard's customer columns, squeezed to the card's width. */
const COLUMNS = "grid grid-cols-[1fr_48px_84px] items-center gap-1.5 px-3.5";

/** Three customers, each with a slightly different grey where their face would be. */
const AVATARS = ["#c9c4ba", "#bfc3c8", "#cdc2bd"];

/** An unknown value: a question mark in the page's muted ink. */
function Unknown({ className = "" }: Readonly<{ className?: string }>) {
  return <span className={`text-[17px] leading-none font-bold text-[var(--muted-foreground)] ${className}`}>?</span>;
}

/** The magnifier in the card's header, where the dashboard's search sits. */
function SearchGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-[13px] text-[#a5a5a5]" aria-hidden>
      <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10.5 10.5 L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The customer list a shop without loyalty data would have: Stampeo's dashboard table headed `title`, its
 * `name`, `visits` and `last` columns, and three rows where every value is a question mark.
 */
export function ClientListArt({ title, name, visits, last }: Readonly<{ title: string; name: string; visits: string; last: string }>) {
  return (
    <div
      aria-hidden
      className="rotate-[2deg] lg:scale-[1.22]"
      style={{ filter: "drop-shadow(0 12px 14px rgba(40, 34, 20, 0.16)) drop-shadow(0 1px 2px rgba(40, 34, 20, 0.12))" }}
    >
      <div className="w-[218px] overflow-hidden rounded-[14px] bg-white ring-1 ring-[#e4e1da]">
        <div className="flex items-center justify-between px-3.5 pt-3.5 pb-3">
          <p className="text-[14px] leading-none font-semibold tracking-[-0.01em] text-[#1a1a1a]">{title}</p>
          <SearchGlyph />
        </div>

        <div className={`${COLUMNS} border-y border-[#f0efeb] bg-[#fcfbf9] py-[7px] text-[8.5px] font-semibold tracking-[0.07em] whitespace-nowrap text-[#8a8a8a] uppercase`}>
          <span>{name}</span>
          <span className="text-center">{visits}</span>
          <span className="text-center">{last}</span>
        </div>

        {AVATARS.map((avatar, row) => (
          <div key={avatar} className={`${COLUMNS} py-[8px] ${row < AVATARS.length - 1 ? "border-b border-[#f0efeb]" : ""}`}>
            <span className="flex items-center gap-2">
              <span
                className="flex size-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
                style={{ background: avatar }}
              >
                ?
              </span>
              <Unknown />
            </span>
            <Unknown className="text-center" />
            <Unknown className="text-center" />
          </div>
        ))}
      </div>
    </div>
  );
}
