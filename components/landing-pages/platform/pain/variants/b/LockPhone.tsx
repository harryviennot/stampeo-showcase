import type { ReactNode } from "react";
import { BellIcon, CameraIcon } from "@/components/icons";
import { IPhone } from "@/components/ui/IPhone";

/** The phone is drawn 260px wide, about the width of the iPhones in the section after it. */
export const LOCK_PHONE_WIDTH = 260;

/** A dull, dim wallpaper with a little light at the top: nothing on this lock screen is lit. */
const WALLPAPER =
  "radial-gradient(130% 55% at 50% -5%, rgba(110, 116, 128, 0.45), transparent 70%), linear-gradient(180deg, #41454d 0%, #2d3036 50%, #1d1f23 100%)";

/** iOS's flashlight glyph, switched off. */
function FlashlightGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden>
      <path d="M7 2.5h10a1 1 0 0 1 1 1V6l-3.2 4.3V20a1.5 1.5 0 0 1-1.5 1.5h-2.6A1.5 1.5 0 0 1 9.2 20v-9.7L6 6V3.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.6" r="1.2" fill="#2d3036" />
    </svg>
  );
}

/** One of the two round buttons at the bottom of the lock screen. */
function CornerButton({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <span className="flex size-[30px] items-center justify-center rounded-full bg-white/[0.12] text-white/80">
      {children}
    </span>
  );
}

/**
 * A whole iPhone on its lock screen with nothing on it: the date and the time, an empty dashed slot where a
 * notification would sit, saying so, the flashlight and camera buttons, and the home bar.
 */
export function LockPhone({ date, empty }: Readonly<{ date: string; empty: string }>) {
  return (
    <IPhone statusBar="lock" width={LOCK_PHONE_WIDTH}>
      <div className="absolute inset-0" style={{ background: WALLPAPER }} />
      <div className="relative z-10 flex flex-col items-center pt-[calc(var(--iphone-safe-top)+0.6rem)]">
        <p className="text-[12.5px] font-medium text-white/65">{date}</p>
        <p className="mt-0.5 text-[64px] leading-none tracking-tight text-white/90" style={{ fontWeight: 200 }}>
          9:41
        </p>
      </div>
      <div className="relative z-10 mt-5 px-3.5">
        <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-white/25 bg-white/[0.04] py-4 text-[12.5px] text-white/50">
          <BellIcon size={14} aria-hidden />
          {empty}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-[calc(var(--iphone-safe-bottom)+8px)] z-10 flex justify-between px-6">
        <CornerButton>
          <FlashlightGlyph />
        </CornerButton>
        <CornerButton>
          <CameraIcon size={15} weight="fill" aria-hidden />
        </CornerButton>
      </div>
      <span
        aria-hidden
        className="absolute bottom-[5px] left-1/2 z-10 h-[3px] w-[34%] -translate-x-1/2 rounded-full bg-white/70"
      />
    </IPhone>
  );
}
