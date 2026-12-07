import type { ComponentProps } from "react";
import { AppStoreArt } from "../../AppStoreArt";
import { PunchCardArt } from "../../PunchCardArt";
import { TerminalArt } from "../../TerminalArt";
import { LockPhone } from "./LockPhone";

/**
 * Where each object lies on the board, written out so Tailwind sees the classes. Below `lg` the board is 572 x 600
 * shrunk to 0.625; from `lg` it is 680 x 548 shrunk to 0.66 (0.82 from `xl`) and centred on the stage, between the
 * cards. The terminal and the store row grow below `lg` to the size they take on their own from `lg`; from `lg`
 * the terminal shrinks a little to fit between the phone and the cards. The store row floats over the phone's
 * empty lower half without the neighbouring apps' rows, which would grey the screen.
 */
const SPOT = {
  card: "top-[56px] left-[10px] rotate-[-9deg] [&>svg]:w-[330px] lg:top-[64px] lg:left-[-8px] lg:rotate-[-7deg] lg:[&>svg]:w-[260px]",
  phone: "top-0 left-[262px] rotate-[3deg] lg:top-[12px] lg:left-[210px] lg:rotate-[-2deg]",
  terminal: "top-[318px] left-[24px] rotate-[-4deg] scale-[1.22] lg:top-[44px] lg:left-[459px] lg:rotate-[4deg] lg:scale-[0.85]",
  store: "top-[500px] left-[150px] rotate-[1deg] scale-110 lg:top-[436px] lg:left-[300px] lg:rotate-[-1deg] lg:scale-100",
} as const;

/**
 * Things lying on a shop counter with nothing lit among them: the shop's paper card, the card terminal that knows
 * the customer by four digits, a phone on its empty lock screen and the shop's own app, struck out.
 * Decorative: each problem is said in words beside it. On a phone it centres itself even on screens narrower than
 * it; `lg:self-auto` undoes that from `lg`, since `align-self` also places an absolute box.
 */
export function StillLife({
  card,
  terminal,
  lock,
  store,
}: Readonly<{
  card: ComponentProps<typeof PunchCardArt>;
  terminal: ComponentProps<typeof TerminalArt>;
  lock: ComponentProps<typeof LockPhone>;
  store: ComponentProps<typeof AppStoreArt>;
}>) {
  return (
    <div
      aria-hidden
      className="relative h-[375px] w-[358px] shrink-0 self-center lg:absolute lg:top-[64px] lg:left-1/2 lg:-ml-[224px] lg:h-[362px] lg:w-[449px] lg:self-auto xl:top-0 xl:-ml-[279px] xl:h-[449px] xl:w-[558px]"
    >
      <div className="absolute top-0 left-0 h-[600px] w-[572px] origin-top-left scale-[0.625] lg:h-[548px] lg:w-[680px] lg:scale-[0.66] xl:scale-[0.82]">
        <div className={`absolute z-10 ${SPOT.card}`}>
          <PunchCardArt {...card} />
        </div>
        <div className={`absolute z-10 ${SPOT.terminal}`}>
          <TerminalArt {...terminal} />
        </div>
        <div className={`absolute z-20 ${SPOT.phone}`}>
          <LockPhone {...lock} />
        </div>
        <div className={`absolute z-30 [&>div>div[aria-hidden]]:hidden ${SPOT.store}`}>
          <AppStoreArt {...store} />
        </div>
      </div>
    </div>
  );
}
