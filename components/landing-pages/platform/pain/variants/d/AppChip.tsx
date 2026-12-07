import type { CSSProperties } from "react";
import { BreadIcon } from "@/components/icons";
import { ChipFrame } from "./Chip";

/** One ink stroke through the icon, rising over the button, drawn in when the sentence is revealed. */
function Strike() {
  return (
    <svg
      viewBox="0 0 100 40"
      fill="none"
      preserveAspectRatio="none"
      className="ink-draw pointer-events-none absolute -inset-x-[0.1em] top-[0.08em] h-[0.84em] w-[calc(100%+0.2em)] overflow-visible"
      aria-hidden
    >
      <path
        d="M3 35 C18 30 30 24 44 18 S76 8 98 3"
        pathLength={1}
        stroke="var(--near-black)"
        strokeWidth="0.075em"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ "--ink-delay": "0.9s" } as CSSProperties}
      />
    </svg>
  );
}

/** The shop's own app in a store row, only its icon and its "Get" button, struck through in ink. */
export function AppChip({ get }: Readonly<{ get: string }>) {
  return (
    <ChipFrame tilt={3} className="bg-white" overlay={<Strike />}>
      <span className="flex h-full items-center gap-[0.12em] px-[0.13em]">
        <span className="flex size-[0.72em] shrink-0 items-center justify-center rounded-[0.17em] bg-gradient-to-br from-[#d8d3c6] to-[#b6af9b] text-white/90">
          <BreadIcon size="0.42em" weight="fill" aria-hidden />
        </span>
        <span className="rounded-full bg-[#eceef2] px-[0.6em] py-[0.3em] text-[0.19em] leading-none font-bold whitespace-nowrap text-[#3b6cf0]">
          {get}
        </span>
      </span>
    </ChipFrame>
  );
}
