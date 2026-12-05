"use client";

import { Fragment } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ColumnLayer, ValueCell } from "./e-cells";
import { useComparisonRows, type ComparisonRow } from "./e-rows";
import { PlanCompareLink, PlanCta, PlanPrice, PlanTrial } from "./parts-l2";
import type { PricingCardView } from "./types";

/** A label column and three plan columns from md; three plan columns alone on a phone. */
const WIDE_COLUMNS = "md:grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1.5fr))]";
const PHONE_COLUMNS = "grid-cols-3";

/**
 * The header row has four tracks (name, tagline, price, call to action) and each plan's cell is a subgrid over
 * them, so the prices and the buttons line up whatever length a tagline runs to.
 */
const HEAD_ROWS = "grid-rows-[repeat(4,auto)]";
const HEAD_CELL = "row-span-4 grid grid-rows-subgrid justify-items-center text-center";

/** A phone repeats the plan names after this many rows, so a value is never far from its column's name. */
const PHONE_NAMES_EVERY = 3;

function WideTable({ cards, rows }: Readonly<{ cards: PricingCardView[]; rows: ComparisonRow[] }>) {
  return (
    <div className="relative hidden rounded-3xl border border-[var(--border)] bg-white shadow-sm md:block">
      <ColumnLayer cards={cards} template={WIDE_COLUMNS} variant="wide" lead />
      <div className="relative z-10">
        <div className={`grid ${HEAD_ROWS} ${WIDE_COLUMNS}`}>
          <div className="row-span-4" />
          {cards.map((card) => (
            <div key={card.id} className={`${HEAD_CELL} gap-y-3 px-6 pb-8 pt-10`}>
              <h3 className="text-h3">{card.name}</h3>
              <p className="text-sm font-medium leading-5 text-[var(--muted-foreground)]">{card.tagline}</p>
              <PlanPrice card={card} center />
              <div className="flex w-full flex-col gap-2 self-end pt-3">
                <PlanCta card={card} />
                <PlanTrial card={card} center />
              </div>
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} className={`grid items-center border-t border-[var(--border)]/70 ${WIDE_COLUMNS}`}>
            <p className="py-4 pl-8 pr-4 text-[15px] font-medium">{row.label}</p>
            {cards.map((card) => (
              <div key={card.id} className="px-5 py-4">
                <ValueCell cell={row.cells[card.id]} highlighted={card.highlighted} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function PlanNames({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  return (
    <div className={`grid border-t border-[var(--border)]/70 ${PHONE_COLUMNS}`}>
      {cards.map((card) => (
        <p
          key={card.id}
          className={`py-2.5 text-center text-sm font-bold ${card.highlighted ? "text-[var(--accent)]" : ""}`}
        >
          {card.name}
        </p>
      ))}
    </div>
  );
}

function PhoneTable({ cards, rows }: Readonly<{ cards: PricingCardView[]; rows: ComparisonRow[] }>) {
  return (
    <div className="relative mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-white shadow-sm md:hidden">
      <ColumnLayer cards={cards} template={PHONE_COLUMNS} variant="phone" />
      <div className="relative z-10">
        <div className={`grid ${HEAD_ROWS} ${PHONE_COLUMNS}`}>
          {cards.map((card) => (
            <div key={card.id} className={`${HEAD_CELL} gap-y-2.5 px-1.5 pb-4 pt-7`}>
              <h3 className="text-h3">{card.name}</h3>
              <p className="text-[11px] font-medium leading-snug text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                {card.tagline}
              </p>
              <PlanPrice card={card} center compact />
              <div className="flex w-full flex-col gap-2 self-end pt-1">
                <PlanCta card={card} compact />
                <PlanTrial card={card} center compact />
              </div>
            </div>
          ))}
        </div>
        {rows.map((row, i) => (
          <Fragment key={row.key}>
            {i > 0 && i % PHONE_NAMES_EVERY === 0 && <PlanNames cards={cards} />}
            <div className="border-t border-[var(--border)]/70">
              <p className="px-3.5 pt-3 text-[13px] font-semibold text-[var(--muted-foreground)]">{row.label}</p>
              <div className={`grid items-center ${PHONE_COLUMNS}`}>
                {cards.map((card) => (
                  <div key={card.id} className="px-1.5 py-2.5">
                    <ValueCell cell={row.cells[card.id]} highlighted={card.highlighted} />
                  </div>
                ))}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** Pricing layout E: one table, a column per plan, the recommended plan's column lit; the rows are /pricing's comparison rows. */
export function LayoutE({ cards }: Readonly<{ cards: PricingCardView[] }>) {
  const rows = useComparisonRows();
  const compare = cards.find((card) => card.compare)?.compare;

  return (
    <ScrollReveal delay={200} className="pt-16 lg:pt-0">
      <div className="mx-auto max-w-[1120px]">
        <WideTable cards={cards} rows={rows} />
        <PhoneTable cards={cards} rows={rows} />
        {compare && (
          <div className="mt-10 flex justify-center">
            <PlanCompareLink {...compare} />
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
