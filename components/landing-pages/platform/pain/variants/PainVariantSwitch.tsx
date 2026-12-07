"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

/** The layouts of the problem section under review: `?pain=a`…`d`, or today's without the query. */
export type PainVariantKey = "current" | "a" | "b" | "c" | "d";

function Pick({ variants }: Readonly<{ variants: Record<PainVariantKey, ReactNode> }>) {
  const asked = useSearchParams().get("pain") as PainVariantKey | null;
  return <>{(asked && variants[asked]) ?? variants.current}</>;
}

/** Shows the layout `?pain=` names; every layout is rendered on the server and this only chooses. */
export function PainVariantSwitch({ variants }: Readonly<{ variants: Record<PainVariantKey, ReactNode> }>) {
  return (
    <Suspense fallback={variants.current}>
      <Pick variants={variants} />
    </Suspense>
  );
}
