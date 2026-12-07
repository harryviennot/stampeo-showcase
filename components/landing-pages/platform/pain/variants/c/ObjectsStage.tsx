import type { ReactNode } from "react";

/**
 * Where each object stands, as Tailwind classes per breakpoint (written out so Tailwind sees them): its centre
 * across the stage, its top, its scale and its tilt. From `md` the four stand in a row, one over each column of
 * the table; on a phone they huddle together across the screen.
 */
const SLOTS = [
  // The paper cards.
  "z-20 left-[23%] top-[118px] scale-[0.58] -rotate-6 md:left-[12.5%] md:top-[46px] md:scale-[0.66] md:-rotate-3 lg:top-[40px] lg:scale-[0.7] xl:top-[44px] xl:scale-[0.82]",
  // The receipt: only its torn edge goes behind the table, so the unknown customer stays in sight.
  "z-10 left-[27%] top-[22px] scale-[0.6] md:left-[37.5%] md:top-[52px] md:scale-[0.8] lg:top-[62px] lg:scale-[0.79] xl:top-[60px] xl:scale-[0.92]",
  // The lock screen: low and large enough that the phone runs on behind the table.
  "z-30 left-[63%] top-[60px] scale-[0.75] rotate-3 md:left-[62.5%] md:top-[10px] md:scale-[0.8] md:rotate-2 lg:top-0 xl:scale-[0.92]",
  // The app store row.
  "z-10 left-[76%] top-[34px] scale-[0.5] md:left-[87.5%] md:top-[112px] md:scale-[0.6] lg:top-[130px] lg:scale-[0.69] xl:scale-[0.8]",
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
      className="relative left-1/2 h-[270px] w-screen -translate-x-1/2 overflow-y-clip md:static md:h-[236px] md:w-auto md:translate-x-0 lg:h-[280px] xl:h-[312px]"
    >
      {objects.map((object, index) => (
        <div key={index} className={`absolute origin-top -translate-x-1/2 ${SLOTS[index]}`}>
          {object}
        </div>
      ))}
    </div>
  );
}
