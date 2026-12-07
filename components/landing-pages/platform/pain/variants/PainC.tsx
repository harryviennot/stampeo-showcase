import { getLocale, getTranslations } from "next-intl/server";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { formatMoney } from "@/lib/pricing";
import { LpSection } from "../../../shared/LpSection";
import { AppStoreArt } from "../AppStoreArt";
import { LockScreenArt } from "../LockScreenArt";
import { PunchCardArt } from "../PunchCardArt";
import { TerminalArt } from "../TerminalArt";
import { ObjectsStage } from "./c/ObjectsStage";
import { ProblemsTable } from "./c/ProblemsTable";
import { StoreStack } from "./c/StoreStack";

/** What the customer just paid at the terminal, in the page's currency. */
const AMOUNT = 4.8;

/**
 * "Why customers don't come back", as objects behind a table: the paper card, the card terminal, the
 * silent lock screen and the app store row stand on the page, each over its column, and sink behind a frosted
 * table of the four problems with Stampeo's answer at the foot of each cell.
 */
export async function PainC({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const { pain } = landingCopy(locale, market).platform.PLATFORM;
  const lockScreen = await getTranslations("features.geolocalisation.demo");
  const amount = formatMoney(AMOUNT, MARKETS[market].currency.code, locale);

  return (
    <LpSection section="pain" eyebrow={pain.eyebrow} title={pain.title} lead={pain.lead} align="center">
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
