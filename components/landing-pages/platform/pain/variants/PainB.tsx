import { getLocale, getTranslations } from "next-intl/server";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { formatMoney } from "@/lib/pricing";
import { LpSection } from "../../../shared/LpSection";
import { CARD_TITLE } from "../../classes";
import { GlassCard } from "../../GlassCard";
import { StillLife } from "./b/StillLife";

/** What the receipt's two coffees cost together, in the page's currency. */
const RECEIPT_TOTAL = 4.8;

/**
 * Where each problem's card floats from `lg`, beside its object, in the order of the copy: the paper card, the
 * receipt, the lock screen, the app. Each drifts out of step with the others.
 */
const CARD_SPOTS = [
  "lg:top-[286px] lg:left-0 lg:w-[310px] [animation-delay:-1.5s]",
  "lg:top-[236px] lg:left-[700px] lg:w-[300px] [animation-delay:-4s]",
  "lg:top-[512px] lg:left-[120px] lg:w-[320px] [animation-delay:-5.5s]",
  "lg:top-[560px] lg:left-[680px] lg:w-[320px] [animation-delay:-2.5s]",
];

/**
 * "Why customers don't come back" as one scene, the "before" of the wallet scene that follows it: a still life
 * of a paper card stack, a till receipt, a phone on an empty lock screen and a struck-out app, with the four
 * problems on glass cards floating beside their objects. From `lg` it is a 1000px stage; on a phone the scene
 * comes first, shrunk, then the four cards, still.
 */
export async function PainB({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { pain } = landingCopy(locale, market).platform.PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const amount = formatMoney(RECEIPT_TOTAL, MARKETS[market].currency.code, locale);

  return (
    <LpSection section="pain" eyebrow={pain.eyebrow} title={pain.title} lead={pain.lead} align="center">
      <div className="relative mx-auto flex max-w-[480px] flex-col gap-4 lg:mx-[calc(50%-500px)] lg:block lg:h-[730px] lg:w-[1000px] lg:max-w-none">
        <StillLife
          card={pain.art.loyaltyCard}
          receipt={{ ...pain.art.receipt, amount, market }}
          lock={{ date: lockScreen("lockScreenDate"), empty: pain.art.lockScreen.empty }}
          store={pain.art.store}
        />
        {pain.tiles.map((tile, index) => (
          <GlassCard
            key={tile.title}
            float
            className={`relative z-40 w-full max-lg:animate-none! lg:absolute ${CARD_SPOTS[index]}`}
          >
            <h3 className={`${CARD_TITLE} lg:text-[1.5rem]`}>{tile.title}</h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-pretty text-[var(--muted-foreground)] lg:text-base">
              {tile.body}
            </p>
          </GlassCard>
        ))}
      </div>
    </LpSection>
  );
}
