import type { ReactNode } from "react";

/**
 * Where each object stands, as Tailwind classes per breakpoint (written out so Tailwind sees them): its centre
 * across the stage, its top, its scale and its tilt. From `md` the four stand in a row, and from `lg` each stands
 * over its column of the table; on a phone they huddle together across the screen.
 */
const SLOTS = [
  // The loyalty card.
  "z-20 left-[27%] top-[136px] scale-[0.62] -rotate-6 md:left-[14%] md:top-[64px] md:scale-[0.68] md:-rotate-3 lg:top-[26px] lg:scale-[0.7] xl:top-[20px] xl:scale-[0.84]",
  // The card terminal: only its keypad goes behind the table, so the masked card number stays in sight.
  "z-10 left-[27%] top-[22px] scale-[0.6] md:left-[38.5%] md:top-[52px] md:scale-[0.8] lg:top-[44px] lg:scale-[0.68] xl:top-[30px] xl:scale-[0.8]",
  // The lock screen, standing a little taller than the rest: its empty notification clears the table, and the
  // phone runs on behind it.
  "z-30 left-[63%] top-[60px] scale-[0.75] rotate-3 md:left-[62.5%] md:top-[10px] md:scale-[0.8] md:rotate-2 lg:-top-[14px] lg:scale-[0.76] xl:-top-[16px] xl:scale-[0.86]",
  // The app store row.
  "z-10 left-[76%] top-[34px] scale-[0.5] md:left-[87.5%] md:top-[112px] md:scale-[0.6] lg:top-[81px] lg:scale-[0.68] xl:top-[77px] xl:scale-[0.82]",
] as const;

/**
 * The four objects of the problem section standing on the page, their lower parts going behind the table that
 * follows (it is pulled up over the stage's bottom edge, which cuts whatever reaches below it). On a phone the
 * stage spans the screen, so the page margins never cut the objects.
 */
export function ObjectsStage({ objects }: Readonly<{ objects: readonly [ReactNode, ReactNode, ReactNode, ReactNode] }>) {
  return (
    <div
      aria-hidden
      className="relative left-1/2 h-[270px] w-screen -translate-x-1/2 overflow-y-clip md:static md:h-[236px] md:w-auto md:translate-x-0 lg:-mt-4 lg:h-[224px] xl:h-[244px]"
    >
      {objects.map((object, index) => (
        <div key={index} className={`absolute origin-top -translate-x-1/2 ${SLOTS[index]}`}>
          {object}
        </div>
      ))}
    </div>
  );
}
