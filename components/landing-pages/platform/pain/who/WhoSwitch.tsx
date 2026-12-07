"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

/** The pictures of "you don't know who comes back" under review: `?who=` names one, the receipt without it. */
export type WhoKey = "receipt" | "terminal" | "list" | "notebook" | "faces";

function Pick({ candidates }: Readonly<{ candidates: Record<WhoKey, ReactNode> }>) {
  const asked = useSearchParams().get("who") as WhoKey | null;
  return <>{(asked && candidates[asked]) ?? candidates.receipt}</>;
}

/** Shows the picture `?who=` names; every candidate is rendered on the server and this only chooses. */
export function WhoSwitch({ candidates }: Readonly<{ candidates: Record<WhoKey, ReactNode> }>) {
  return (
    <Suspense fallback={candidates.receipt}>
      <Pick candidates={candidates} />
    </Suspense>
  );
}
