import { CheckIcon } from "@/components/icons";

/**
 * What every plan includes, above the three cards so each card can list only
 * what sets it apart. One row on a wide desktop, a three-column grid below
 * that (never a lone item on a second row), one aligned column on a phone.
 */
export function PricingIncludedStrip({
  title,
  items,
}: Readonly<{ title: string; items: readonly string[] }>) {
  return (
    <div>
      <p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-[var(--muted-foreground)]">
        {title}
      </p>
      <ul className="mx-auto grid w-fit grid-cols-1 gap-y-2 sm:grid-cols-3 sm:gap-x-8 min-[1360px]:flex min-[1360px]:w-auto min-[1360px]:flex-wrap min-[1360px]:justify-center min-[1360px]:gap-x-5">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm font-medium min-[1360px]:text-[13px]">
            <CheckIcon weight="bold" className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
