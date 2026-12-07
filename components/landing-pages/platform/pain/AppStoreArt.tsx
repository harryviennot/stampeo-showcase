import type { CSSProperties } from "react";
import { BreadIcon } from "@/components/icons";

/** A neighbouring app's row, only its shape: the store holds one per shop. */
export function GhostRow({ className }: Readonly<{ className: string }>) {
  return (
    <div
      aria-hidden
      className={`absolute inset-x-1 flex h-[68px] items-center gap-3 rounded-[20px] bg-white/60 p-3 ring-1 ring-black/[0.04] ${className}`}
    >
      <span className="size-11 shrink-0 rounded-[11px] bg-black/[0.07]" />
      <span className="flex flex-1 flex-col gap-2">
        <span className="h-2.5 w-24 rounded-full bg-black/[0.09]" />
        <span className="h-2 w-14 rounded-full bg-black/[0.06]" />
      </span>
      <span className="h-7 w-14 rounded-full bg-black/[0.06]" />
    </div>
  );
}

/**
 * One shop's app in a store listing: its icon, its name, a "Get" button, and a single ink stroke through the
 * lot. Two more rows of other shops' apps peek in above and below it.
 */
export function AppStoreArt({ name, subtitle, get }: Readonly<{ name: string; subtitle: string; get: string }>) {
  return (
    <div className="relative w-[304px] -rotate-2 lg:scale-110">
      <GhostRow className="-top-[50px] opacity-70" />
      <GhostRow className="-bottom-[50px] opacity-70" />
      <div className="relative flex items-center gap-3 rounded-[22px] bg-white p-3.5 shadow-[0_14px_26px_-14px_rgba(25,18,16,0.35)] ring-1 ring-black/[0.06]">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#d8d3c6] to-[#b6af9b] text-white/90">
          <BreadIcon size={30} weight="fill" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] leading-5 font-semibold text-[#2b2823]">{name}</span>
          <span className="block truncate text-[13px] leading-5 text-[var(--muted-foreground)]">{subtitle}</span>
        </span>
        <span className="rounded-full bg-[#eceef2] px-3.5 py-1.5 text-[14px] leading-5 font-bold text-[#3b6cf0]">{get}</span>
        <svg
          viewBox="0 0 288 78"
          fill="none"
          preserveAspectRatio="none"
          className="ink-draw pointer-events-none absolute -inset-x-2 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+16px)] overflow-visible"
          aria-hidden
        >
          <path
            d="M2 62 C58 52 104 38 152 40 S238 20 286 12"
            pathLength={1}
            stroke="var(--near-black)"
            strokeWidth="4.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ "--ink-delay": "0.3s" } as CSSProperties}
          />
        </svg>
      </div>
    </div>
  );
}
