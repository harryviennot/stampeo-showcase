/** The torn bottom edge: `TEETH` points down and up across the width, 7px deep. */
const TEETH = 16;
const TEAR = `polygon(0 0, 100% 0, ${Array.from({ length: TEETH + 1 }, (_, index) => {
  const x = 100 - (index * 100) / TEETH;
  return `${x}% ${index % 2 === 0 ? "calc(100% - 7px)" : "100%"}`;
}).join(", ")})`;

const RULE = "my-2 border-0 border-t border-dashed border-[#b9b4a8]";

/** One line of the receipt: a label and its amount, joined by a dotted leader. */
function Line({ label, amount, strong = false }: Readonly<{ label: string; amount: string; strong?: boolean }>) {
  return (
    <p className={`flex items-baseline gap-1.5 ${strong ? "font-bold" : ""}`}>
      <span>{label}</span>
      <span aria-hidden className="mb-[3px] min-w-2 flex-1 border-b border-dotted border-[#b9b4a8]" />
      <span className="whitespace-nowrap">{amount}</span>
    </p>
  );
}

/**
 * A till receipt in its mono type, torn along the bottom: two coffees, the total, and the line that says the
 * shop never learns who the customer was. `amount` is the total already written in the page's currency.
 */
export function ReceiptArt({
  heading,
  item,
  total,
  customer,
  amount,
}: Readonly<{ heading: string; item: string; total: string; customer: string; amount: string }>) {
  return (
    <div className="rotate-[3deg] lg:scale-[1.22]" style={{ filter: "drop-shadow(0 12px 14px rgba(40, 34, 20, 0.2))" }}>
      <div
        className="w-[212px] bg-[#fbfaf6] px-4 pt-4 pb-6 font-mono text-[12px] leading-[1.55] text-[#46423b]"
        style={{ clipPath: TEAR }}
      >
        <p className="text-center text-[11px] font-semibold tracking-[0.18em] text-[#8a857a] uppercase">{heading}</p>
        <hr className={RULE} />
        <Line label={item} amount={amount} />
        <hr className={RULE} />
        <Line label={total} amount={amount} strong />
        <hr className={RULE} />
        <p className="mt-3 font-bold text-[#2b2823]">
          <span className="bg-[linear-gradient(to_top,var(--highlight-yellow)_46%,transparent_46%)] px-0.5">{customer}</span>
        </p>
      </div>
    </div>
  );
}
