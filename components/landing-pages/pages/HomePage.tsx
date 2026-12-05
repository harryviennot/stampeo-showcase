import { getLocale } from "next-intl/server";
import { JsonLd } from "@/components/JsonLd";
import { VariantDevToggle } from "@/components/landing-variant/VariantDevToggle";
import { PlatformPage } from "@/components/landing-pages/pages/PlatformPage";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { MARKETS, type Market } from "@/lib/markets";
import { getPlanCatalog } from "@/lib/plan-catalog";
import { organizationJsonLd, pricingFaqJsonLd, softwareApplicationJsonLd, webSiteJsonLd } from "@/lib/structured-data";

/**
 * The homepage of a market: Platform, the structured data a homepage carries (the organisation, the site, the
 * software with the market's own ladder, and Platform's questions with that ladder's price and the market's trial
 * length filled in) and the development switcher between the markets.
 */
export async function HomePage({ market }: Readonly<{ market: Market }>) {
  const locale = await getLocale();
  const pricing = await getPlanCatalog(MARKETS[market].currency.code.toLowerCase());
  const { faq } = landingCopy(locale, market).platform.PLATFORM;

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={webSiteJsonLd()} />
      <JsonLd data={softwareApplicationJsonLd(pricing)} />
      <JsonLd data={pricingFaqJsonLd([...faq.items], pricing, locale, MARKETS[market].trialDays)} />
      <PlatformPage market={market} />
      <VariantDevToggle />
    </>
  );
}
