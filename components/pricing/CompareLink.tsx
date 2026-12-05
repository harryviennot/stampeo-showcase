"use client";

import { MarketLink } from "@/components/market/MarketLink";
import { ArrowRightIcon } from "@/components/icons";
import type { Market } from "@/lib/markets";

/** The link to the full comparison of the plans; a `#id` href stays on the page, anything else is the market's own path. */
export function CompareLink({
  label,
  href,
  market = "int",
}: Readonly<{ label: string; href: string; market?: Market }>) {
  const className =
    "group inline-flex min-h-11 items-center text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent)]";
  // The arrow sits in the text flow so it follows the last word when the label wraps.
  const content = (
    <span>
      {label}
      <ArrowRightIcon
        weight="bold"
        className="ml-1.5 inline h-3.5 w-3.5 align-[-1px] transition-transform group-hover:translate-x-0.5"
      />
    </span>
  );
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }
  return (
    <MarketLink market={market} href={href} className={className}>
      {content}
    </MarketLink>
  );
}
