import type { ReactNode } from "react";

/**
 * The store row with one more neighbour's row above the two it brings, fainter, so the listing runs on up the
 * screen and stands as tall as the objects beside it in the row at `md` (the phone's huddle has no room for it, and
 * from `lg` the row is short enough without it).
 * The extra row is tilted and scaled with the store row (the same box and classes), so all three line up.
 */
export function StoreStack({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-0 hidden -rotate-2 md:block lg:hidden">
        <div className="absolute inset-x-1 -top-[100px] flex h-[68px] items-center gap-3 rounded-[20px] bg-white/60 p-3 opacity-40 ring-1 ring-black/[0.04]">
          <span className="size-11 shrink-0 rounded-[11px] bg-black/[0.07]" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-2.5 w-20 rounded-full bg-black/[0.09]" />
            <span className="h-2 w-12 rounded-full bg-black/[0.06]" />
          </span>
          <span className="h-7 w-14 rounded-full bg-black/[0.06]" />
        </div>
      </div>
      {children}
    </div>
  );
}
