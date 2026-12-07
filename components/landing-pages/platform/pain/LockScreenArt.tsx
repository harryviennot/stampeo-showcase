import { BellIcon } from "@/components/icons";
import { IPhone } from "@/components/ui/IPhone";

/** The height of the drawing: the phone below it is cut by its edge. */
const HEIGHT = "h-[240px] lg:h-[272px]";

/** A dull, dim wallpaper: nothing on this lock screen is lit. */
const WALLPAPER = "linear-gradient(180deg, #43474f 0%, #2f3238 52%, #1f2227 100%)";

/**
 * The top of a lock screen with nothing on it: the date and the time, and where a notification would sit, an
 * empty outline saying so. The phone is cut by the edge of its frame and fades out there.
 */
export function LockScreenArt({ date, empty }: Readonly<{ date: string; empty: string }>) {
  return (
    <div className={`flex items-start justify-center overflow-hidden pt-6 [mask-image:linear-gradient(to_bottom,#000_90%,transparent)] lg:pt-7 ${HEIGHT}`}>
      <IPhone statusBar="lock" width={214}>
        <div className="absolute inset-0" style={{ background: WALLPAPER }} />
        <div className="relative z-10 flex flex-col items-center pt-[calc(var(--iphone-safe-top)+0.5rem)]">
          <p className="text-[11px] font-medium text-white/65">{date}</p>
          <p className="mt-0.5 text-[54px] leading-none tracking-tight text-white/90" style={{ fontWeight: 200 }}>
            9:41
          </p>
        </div>
        <div className="relative z-10 mt-4 px-3">
          <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-white/25 bg-white/[0.04] py-3.5 text-[12px] text-white/50">
            <BellIcon size={14} aria-hidden />
            {empty}
          </div>
        </div>
      </IPhone>
    </div>
  );
}
