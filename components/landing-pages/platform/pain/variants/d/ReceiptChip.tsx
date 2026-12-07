import { ChipFrame } from "./Chip";

/** The receipt's torn foot: `TEETH` points down and up across the width, 0.07em deep. */
const TEETH = 12;
const TEAR = `polygon(0 0, 100% 0, ${Array.from({ length: TEETH + 1 }, (_, index) => {
  const x = 100 - (index * 100) / TEETH;
  return `${x}% ${index % 2 === 0 ? "calc(100% - 0.07em)" : "100%"}`;
}).join(", ")})`;

/**
 * The foot of a till receipt on the counter: the total, a dashed rule and the highlighted line saying the shop
 * never learns who paid. `amount` is the total already written in the page's currency.
 */
export function ReceiptChip({
  total,
  customer,
  amount,
}: Readonly<{ total: string; customer: string; amount: string }>) {
  return (
    <ChipFrame tilt={3} className="bg-[#e7e2d6]">
      <span
        className="block h-[0.9em] bg-[#fbfaf6] px-[0.13em] pt-[0.09em] font-mono whitespace-nowrap text-[#46423b]"
        style={{ clipPath: TEAR }}
      >
        <span className="flex items-baseline gap-[0.4em] text-[0.15em] leading-[1.35]">
          <span>{total}</span>
          <span aria-hidden className="min-w-[1em] flex-1 border-b border-dotted border-[#b9b4a8]" />
          <span>{amount}</span>
        </span>
        <span className="my-[0.05em] block border-t border-dashed border-[#b9b4a8]" />
        <span className="block text-[0.2em] leading-[1.35] font-bold text-[#2b2823]">
          <span className="bg-[linear-gradient(to_top,var(--highlight-yellow)_46%,transparent_46%)] px-[0.1em]">
            {customer}
          </span>
        </span>
      </span>
    </ChipFrame>
  );
}
