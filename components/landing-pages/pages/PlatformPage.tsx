import { getLocale } from "next-intl/server";
import { BlogPostsSection } from "@/components/landing-pages/platform/BlogPostsSection";
import { DeliverComposition } from "@/components/landing-pages/platform/DeliverComposition";
import { Hairline } from "@/components/landing-pages/platform/Hairline";
import { HowTable } from "@/components/landing-pages/platform/HowTable";
import { LpAccentBand } from "@/components/landing-pages/platform/LpAccentBand";
import { NumbersBlock } from "@/components/landing-pages/platform/NumbersBlock";
import { PainSection } from "@/components/landing-pages/platform/PainSection";
import { PainA } from "@/components/landing-pages/platform/pain/variants/PainA";
import { PainB } from "@/components/landing-pages/platform/pain/variants/PainB";
import { PainC } from "@/components/landing-pages/platform/pain/variants/PainC";
import { PainD } from "@/components/landing-pages/platform/pain/variants/PainD";
import { PainVariantSwitch } from "@/components/landing-pages/platform/pain/variants/PainVariantSwitch";
import { PlatformHero } from "@/components/landing-pages/platform/hero/PlatformHero";
import { PlatformSection } from "@/components/landing-pages/platform/PlatformSection";
import { ProgramTypeRowsSection } from "@/components/landing-pages/platform/ProgramTypeRowsSection";
import { ProofStrip } from "@/components/landing-pages/platform/ProofStrip";
import { ShareTree } from "@/components/landing-pages/platform/ShareTree";
import { TypeMarquee } from "@/components/landing-pages/platform/TypeMarquee";
import { LandingPageShell } from "@/components/landing-pages/shared/LandingPageShell";
import { LpDemo } from "@/components/landing-pages/shared/LpDemo";
import { LpFaq } from "@/components/landing-pages/shared/LpFaq";
import { LpSection } from "@/components/landing-pages/shared/LpSection";
import { LpSectors } from "@/components/landing-pages/shared/LpSectors";
import { LpTrialCta } from "@/components/landing-pages/shared/LpTrialCta";
import { PricingSection } from "@/components/sections/PricingSection";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import type { Market } from "@/lib/markets";

/** The Platform page, a tour of the product: the homepage of every language (`int`), of the US (`us`) and of the UK (`uk`). */
export async function PlatformPage({ market }: Readonly<{ market: Market }>) {
  const { platform, shared } = landingCopy(await getLocale(), market);
  const { faq } = platform.PLATFORM;

  return (
    <LandingPageShell slug="platform" market={market}>
      <PlatformHero market={market} />
      <TypeMarquee />
      <ProofStrip />
      <PainVariantSwitch
        variants={{
          current: <PainSection market={market} />,
          a: <PainA market={market} />,
          b: <PainB market={market} />,
          c: <PainC market={market} />,
          d: <PainD market={market} />,
        }}
      />
      <DeliverComposition />
      <Hairline />
      <HowTable />
      <LpDemo eyebrow={platform.PLATFORM.demo.eyebrow} align="center" />
      <ProgramTypeRowsSection />
      <LpTrialCta location="platform_program_types" />
      <PlatformSection />
      <LpTrialCta location="platform_apps" />
      <ShareTree />
      <LpSectors eyebrow={shared.SHARED.sectorsEyebrow} market={market} />
      <LpSection section="pricing" bare>
        <PricingSection market={market} />
      </LpSection>
      <NumbersBlock cta={false} />
      <LpFaq faq={faq} answerLink={{ words: faq.pricingLink, href: "/pricing", market }} />
      <LpAccentBand />
      <BlogPostsSection />
    </LandingPageShell>
  );
}
