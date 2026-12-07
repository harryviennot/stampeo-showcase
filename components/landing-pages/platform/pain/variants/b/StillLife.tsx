import type { ComponentProps } from "react";
import { AppStoreArt } from "../../AppStoreArt";
import { PunchCardArt } from "../../PunchCardArt";
import { ReceiptArt } from "../../ReceiptArt";
import { LockPhone } from "./LockPhone";

/**
 * Where each object lies, written out so Tailwind sees the classes. Below `lg` the scene is laid out tighter on a
 * 572 x 600 board shrunk to 0.625; from `lg` the board is the whole 1000px stage at full size. The receipt and the
 * store row grow below `lg` to the size they take on their own from `lg`. The store row floats over the phone's
 * empty lower half without the neighbouring apps' rows, which would grey the screen.
 */
const SPOT = {
  card: "top-[48px] left-[14px] rotate-[-9deg] lg:top-[22px] lg:left-[36px] lg:rotate-[-8deg]",
  phone: "top-0 left-[262px] rotate-[3deg] lg:top-[8px] lg:left-[370px] lg:rotate-[-2deg]",
  receipt: "top-[318px] left-[24px] rotate-[-4deg] scale-[1.22] lg:top-[24px] lg:left-[664px] lg:rotate-[3deg] lg:scale-100",
  store: "top-[500px] left-[150px] rotate-[1deg] scale-110 lg:top-[452px] lg:left-[500px] lg:rotate-[-1deg] lg:scale-100",
} as const;

/**
 * Things lying on a shop counter with nothing lit among them: the shop's paper card in a stack of others, a till
 * receipt that names no one, a phone on its empty lock screen and the shop's own app, struck out. Decorative: each
 * problem is said in words beside it. On a phone it centres itself even on screens narrower than it; `lg:self-auto`
 * undoes that from `lg`, since `align-self` also places an absolute box and would shrink it to nothing.
 */
export function StillLife({
  card,
  receipt,
  lock,
  store,
}: Readonly<{
  card: ComponentProps<typeof PunchCardArt>;
  receipt: ComponentProps<typeof ReceiptArt>;
  lock: ComponentProps<typeof LockPhone>;
  store: ComponentProps<typeof AppStoreArt>;
}>) {
  return (
    <div aria-hidden className="relative h-[375px] w-[358px] shrink-0 self-center lg:absolute lg:inset-0 lg:h-auto lg:w-auto lg:self-auto">
      <div className="absolute top-0 left-0 h-[600px] w-[572px] origin-top-left scale-[0.625] lg:h-full lg:w-full lg:scale-100">
        <div className={`absolute z-10 [&>svg]:w-[360px] ${SPOT.card}`}>
          <PunchCardArt {...card} />
        </div>
        <div className={`absolute z-10 ${SPOT.receipt}`}>
          <ReceiptArt {...receipt} />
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
