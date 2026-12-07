import { getLocale, getTranslations } from "next-intl/server";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { formatMoney } from "@/lib/pricing";
import { LpSection } from "../shared/LpSection";
import { AppStoreArt } from "./pain/AppStoreArt";
import { LockScreenArt } from "./pain/LockScreenArt";
import { ObjectsStage } from "./pain/ObjectsStage";
import { ProblemsTable } from "./pain/ProblemsTable";
import { PunchCardArt } from "./pain/PunchCardArt";
import { StoreStack } from "./pain/StoreStack";
import { TerminalArt } from "./pain/TerminalArt";

/** What the customer just paid at the terminal, in the page's currency. */
const AMOUNT = 4.8;

/**
 * "Why customers don't come back", as objects behind a table: the paper card, the card terminal, the
 * silent lock screen and the app store row stand on the page, each over its column from `lg`, and sink behind a frosted
 * table of the four problems with Stampeo's answer at the foot of each cell.
 */
export async function PainSection({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { PLATFORM } = landingCopy(locale, market).platform;
  const { pain } = PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const amount = formatMoney(AMOUNT, MARKETS[market].currency.code, locale);

  return (
    <LpSection
      section="pain"
      eyebrow={PLATFORM.pain.eyebrow}
      title={PLATFORM.pain.title}
      lead={PLATFORM.pain.lead}
      align="center"
    >
      <div className="mx-auto max-w-[560px] md:max-w-[760px] lg:max-w-[1120px] xl:max-w-[1200px]">
        <ObjectsStage
          objects={[
            <PunchCardArt key="card" {...pain.art.loyaltyCard} />,
            <TerminalArt key="terminal" {...pain.art.terminal} amount={amount} />,
            <LockScreenArt key="lock" date={lockScreen("lockScreenDate")} empty={pain.art.lockScreen.empty} />,
            <StoreStack key="store">
              <AppStoreArt {...pain.art.store} />
            </StoreStack>,
          ]}
        />
        <ProblemsTable tiles={pain.tiles} />
      </div>
    </LpSection>
  );
}
