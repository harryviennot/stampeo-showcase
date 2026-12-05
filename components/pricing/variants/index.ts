"use client";

import { useSyncExternalStore } from "react";
import { CurrentLayout } from "./CurrentLayout";
import { LayoutA } from "./LayoutA";
import type { PricingLayout } from "./types";

/** The pricing layouts under review: `?pricing=a` shows Growth in ink, no letter shows the current cards. */
export const PRICING_LAYOUTS = {
  current: CurrentLayout,
  a: LayoutA,
} satisfies Record<string, PricingLayout>;

export type PricingLayoutKey = keyof typeof PRICING_LAYOUTS;

/** The address never changes under the page, so there is nothing to subscribe to. */
const still = () => () => {};

/** The layout the address asks for with `?pricing=<letter>`, read in the browser; the server always renders the current one. */
export function usePricingLayout(): PricingLayoutKey {
  return useSyncExternalStore(
    still,
    () => {
      const asked = new URLSearchParams(window.location.search).get("pricing");
      return asked && asked in PRICING_LAYOUTS ? (asked as PricingLayoutKey) : "current";
    },
    () => "current",
  );
}
