import { getLocale, getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { formatMoney } from "@/lib/pricing";
import { LpHeading, LpSection } from "../../../shared/LpSection";
import { AppStoreArt } from "../AppStoreArt";
import { LockScreenArt } from "../LockScreenArt";
import { PunchCardArt } from "../PunchCardArt";
import { TerminalArt } from "../TerminalArt";
import { type ObjectFit, PainObject } from "./a/PainObject";
import { PainRow } from "./a/PainRow";

/** What the customer just paid at the terminal, in the page's currency. */
const AMOUNT = 4.8;

/**
 * The zoom that brings each drawing to its row's box. The drawings grow by their own CSS scale from `lg`
 * (the card 304 → 348px, the terminal x1.22, the store row x1.1), which `zoomLg` already allows for.
 */
const FIT = {
  card: { zoom: 0.39, zoomLg: 0.5 },
  terminal: { zoom: 0.47, zoomLg: 0.45 },
  lock: { zoom: 0.5, zoomLg: 0.62, crop: true },
  store: { zoom: 0.39, zoomLg: 0.53 },
} satisfies Record<string, ObjectFit>;

/**
 * "Why customers don't come back" as an editorial split: the heading holds still on the left from `lg` while the
 * four reasons pass by on the right as hairline rows, each with its real object standing small beside it (the
 * paper loyalty card, the card terminal, the empty lock screen, the app store row). On a phone the heading comes
 * first and each row carries its object as a thumbnail beside the title.
 */
export async function PainA({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { pain } = landingCopy(locale, market).platform.PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const amount = formatMoney(AMOUNT, MARKETS[market].currency.code, locale);

  const objects = [
    <PainObject key="card" fit={FIT.card}>
      <PunchCardArt {...pain.art.loyaltyCard} />
    </PainObject>,
    <PainObject key="terminal" fit={FIT.terminal}>
      <TerminalArt {...pain.art.terminal} amount={amount} />
    </PainObject>,
    <PainObject key="lock" fit={FIT.lock}>
      <LockScreenArt date={lockScreen("lockScreenDate")} empty={pain.art.lockScreen.empty} />
    </PainObject>,
    <PainObject key="store" fit={FIT.store}>
      <AppStoreArt {...pain.art.store} />
    </PainObject>,
  ];

  return (
    <LpSection section="pain">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start lg:pt-[34px]">
          <ScrollReveal>
            <LpHeading eyebrow={pain.eyebrow} title={pain.title} lead={pain.lead} />
          </ScrollReveal>
        </div>
        <ol className="border-b border-[var(--border)]">
          {pain.tiles.map((tile, index) => (
            <li key={tile.title} className="border-t border-[var(--border)]">
              <ScrollReveal delay={index * 80}>
                <PainRow number={index + 1} {...tile} object={objects[index]} />
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </LpSection>
  );
}
