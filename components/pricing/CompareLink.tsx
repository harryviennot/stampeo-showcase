"use client";

import { MarketLink } from "@/components/market/MarketLink";
import { ArrowRightIcon } from "@/components/icons";
import type { Market } from "@/lib/markets";

/** The link to the full comparison of the plans, at the path of the market the page belongs to. */
export function CompareLink({ label, href, market }: Readonly<{ label: string; href: string; market: Market }>) {
  return (
    <MarketLink
      market={market}
      href={href}
      className="group inline-flex min-h-11 items-center text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
    >
      {/* The arrow sits in the text flow so it follows the last word when the label wraps. */}
      <span>
        {label}
        <ArrowRightIcon
          weight="bold"
          className="ml-1.5 inline h-3.5 w-3.5 align-[-1px] transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </MarketLink>
  );
}
