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
 * Where each problem's card floats from `lg`, in the order of the copy, each beside its object: the paper card
 * and the receipt at the top corners, the lock screen's card over the phone's lower corner, the app's at the
 * bottom right. Each drifts out of step with the others.
 */
const CARD_SPOTS = [
  "lg:top-0 lg:left-0 xl:top-[56px] [animation-delay:-1.5s]",
  "lg:top-[36px] lg:right-0 [animation-delay:-4s]",
  "lg:bottom-0 lg:left-[170px] xl:left-[250px] [animation-delay:-5.5s]",
  "lg:right-0 lg:bottom-[16px] xl:right-[40px] [animation-delay:-2.5s]",
];

/**
 * "Why customers don't come back" as one scene, the "before" of the wallet scene that follows it: a still life
 * of a paper card stack, a till receipt, a phone on an empty lock screen and a struck-out app, with the four
 * problems on glass cards floating beside their objects. From `xl` it is a 1240 x 456px stage, short enough
 * to fit a laptop screen with the heading (1000 x 530px at `lg`); on a phone the scene comes first, shrunk, then the four cards, still.
 */
export async function PainB({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { pain } = landingCopy(locale, market).platform.PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const amount = formatMoney(RECEIPT_TOTAL, MARKETS[market].currency.code, locale);

  return (
    <LpSection section="pain" eyebrow={pain.eyebrow} title={pain.title} lead={pain.lead} align="center">
      <div className="relative mx-auto flex max-w-[480px] flex-col gap-4 lg:mx-[calc(50%-500px)] lg:block lg:h-[530px] lg:w-[1000px] lg:max-w-none xl:mx-[calc(50%-620px)] xl:h-[456px] xl:w-[1240px]">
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
            className={`relative z-40 w-full max-lg:animate-none! lg:absolute lg:w-[270px] xl:w-[320px] ${CARD_SPOTS[index]}`}
          >
            <h3 className={`${CARD_TITLE} lg:text-[1.375rem]`}>{tile.title}</h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-pretty text-[var(--muted-foreground)] lg:text-base">
              {tile.body}
            </p>
          </GlassCard>
        ))}
      </div>
    </LpSection>
  );
}
