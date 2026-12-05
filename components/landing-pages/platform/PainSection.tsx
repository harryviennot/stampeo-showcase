import { getLocale, getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { formatMoney } from "@/lib/pricing";
import { LpSection } from "../shared/LpSection";
import { AppStoreArt } from "./pain/AppStoreArt";
import { LockScreenArt } from "./pain/LockScreenArt";
import { PainTile } from "./pain/PainTile";
import { PunchCardArt } from "./pain/PunchCardArt";
import { ReceiptArt } from "./pain/ReceiptArt";

/** What the receipt's two coffees cost together, in the page's currency. */
const RECEIPT_TOTAL = 4.8;

/**
 * "Why customers don't come back": four reasons, each drawn small (a paper punch card, a till receipt, an empty
 * lock screen, an app store row) with the pain in words and Stampeo's answer under it. All four are visible at once:
 * one column on a phone, two by two from `lg`. The receipt's amount is in the page market's currency.
 */
export async function PainSection({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { PLATFORM } = landingCopy(locale, market).platform;
  const { pain } = PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const total = formatMoney(RECEIPT_TOTAL, MARKETS[market].currency.code, locale);

  const arts = [
    <PunchCardArt key="card" note={pain.art.punchCardNote} />,
    <ReceiptArt key="receipt" {...pain.art.receipt} amount={total} />,
    <LockScreenArt key="lock" date={lockScreen("lockScreenDate")} empty={pain.art.lockScreen.empty} />,
    <AppStoreArt key="store" {...pain.art.store} />,
  ];

  return (
    <LpSection
      section="pain"
      eyebrow={PLATFORM.pain.eyebrow}
      title={PLATFORM.pain.title}
      lead={PLATFORM.pain.lead}
      align="center"
    >
      <ul className="mx-auto grid max-w-[1120px] gap-5 lg:grid-cols-2 lg:gap-6">
        {pain.tiles.map((tile, index) => (
          <li key={tile.title} className="flex">
            <ScrollReveal delay={(index % 2) * 120} className="flex w-full">
              <PainTile {...tile} art={arts[index]} />
            </ScrollReveal>
          </li>
        ))}
      </ul>
    </LpSection>
  );
}
