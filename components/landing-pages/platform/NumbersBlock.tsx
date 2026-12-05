import { getLocale, getTranslations } from "next-intl/server";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { numbersRow } from "@/lib/landing-pages/platform/number-figures";
import { LpCtaPair } from "./LpCtaPair";
import { NumberFigures } from "./NumberFigures";
import { LpSection } from "../shared/LpSection";

/**
 * "Where Stampeo stands today": the businesses and countries counts of the site's own
 * metrics (one source, shared with the proof line elsewhere), the measured card retention
 * rate, then the pair of actions unless `cta` is off (a page that goes on to its own closing call).
 */
export async function NumbersBlock({ cta = true }: Readonly<{ cta?: boolean }>) {
  const t = await getTranslations("variant.metrics");
  const { PLATFORM } = landingCopy(await getLocale()).platform;
  const counts = t.raw("items") as Array<{ value: string; label: string }>;
  const items = numbersRow(counts, PLATFORM.numbers.figures);

  return (
    <LpSection
      section="numbers"
      eyebrow={PLATFORM.numbers.eyebrow}
      title={PLATFORM.numbers.title}
      align="center"
    >
      <NumberFigures items={items} />
      {cta && (
        <div className="mt-12 flex justify-center lg:mt-14">
          <LpCtaPair location="feature_cta" />
        </div>
      )}
    </LpSection>
  );
}
