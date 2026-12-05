"use client";

import { useTranslations } from "next-intl";
import { CheckIcon } from "@/components/icons";
import { PlanBadge, PlanNote } from "./parts-l2";
import { splitQualifier, type ComparisonCell } from "./e-rows";
import type { PricingCardView } from "./types";

/** A qualifier this short fits under a value in a phone's third of the table; a longer one waits for md. */
const PHONE_QUALIFIER_MAX = 20;

/** One plan's value in one comparison row: a tick, a dash, "Soon", or a short text with its qualifier under it. */
export function ValueCell({ cell, highlighted }: Readonly<{ cell: ComparisonCell; highlighted?: boolean }>) {
  const t = useTranslations("pricingPage");

  if (cell.type === "check") {
    return (
      <CheckIcon
        weight="bold"
        aria-label="✓"
        className={`mx-auto h-5 w-5 ${highlighted ? "text-[var(--accent)]" : "text-[var(--foreground)]"}`}
      />
    );
  }
  if (cell.type === "cross") {
    return (
      <span aria-label="—" className="block text-center text-lg leading-none text-[var(--muted-foreground)]/60">
        —
      </span>
    );
  }
  if (cell.type === "soon") {
    return (
      <span className="mx-auto block w-fit rounded-full bg-[var(--muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
        {t("comparison.soon")}
      </span>
    );
  }

  const { value, qualifier } = splitQualifier(cell.text ?? "");
  return (
    <span className="block text-center text-balance">
      <span className="block text-[13px] font-semibold leading-snug md:text-[15px]">{value}</span>
      {qualifier && (
        <span
          className={`mt-0.5 block text-[11px] leading-snug text-[var(--muted-foreground)] md:text-xs ${qualifier.length > PHONE_QUALIFIER_MAX ? "hidden md:block" : ""}`}
        >
          {qualifier}
        </span>
      )}
    </span>
  );
}

/**
 * The recommended column: orange-tinted from top to bottom and a little taller than the table, with the badge on
 * its top edge. A phone's has no side borders, since the row labels run across it and a line through the text reads as a fault.
 */
const LIT_COLUMN = {
  wide: "rounded-3xl border-2 border-[var(--accent)] shadow-[0_24px_48px_-24px_rgb(249_115_22/0.5)] [background:radial-gradient(90%_20%_at_50%_0%,rgb(249_115_22/0.16),transparent_72%),linear-gradient(rgb(249_115_22/0.07),rgb(249_115_22/0.07)),#fff]",
  phone:
    "rounded-2xl shadow-[0_24px_40px_-24px_rgb(249_115_22/0.5)] [background:radial-gradient(90%_12%_at_50%_0%,rgb(249_115_22/0.2),transparent_72%),linear-gradient(rgb(249_115_22/0.09),rgb(249_115_22/0.09)),#fff]",
} as const;

/**
 * A layer behind the table's rows, one cell per grid column, that lights the recommended plan's column.
 * It uses the same column template as the rows so the two line up whatever the content.
 */
export function ColumnLayer({
  cards,
  template,
  variant,
  lead = false,
}: Readonly<{ cards: PricingCardView[]; template: string; variant: keyof typeof LIT_COLUMN; lead?: boolean }>) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 -bottom-4 -top-4 grid ${template}`}>
      {lead && <div />}
      {cards.map((card) =>
        card.highlighted ? (
          <div key={card.id} className={`relative ${LIT_COLUMN[variant]}`}>
            {card.badgeLabel && (
              <PlanBadge label={card.badgeLabel} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" />
            )}
            {card.annotationLabel && (
              <PlanNote label={card.annotationLabel} className="absolute bottom-full left-1/2 mb-5 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0" />
            )}
          </div>
        ) : (
          <div key={card.id} />
        ),
      )}
    </div>
  );
}
