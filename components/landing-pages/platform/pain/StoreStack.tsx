import type { ReactNode } from "react";
import { GhostRow } from "./AppStoreArt";

/** Adds a third, fainter store row above the app store row at `md` only, so it stands as tall as its neighbours. */
export function StoreStack({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-0 hidden -rotate-2 md:block lg:hidden">
        <GhostRow className="-top-[100px] opacity-40" />
      </div>
      {children}
    </div>
  );
}
