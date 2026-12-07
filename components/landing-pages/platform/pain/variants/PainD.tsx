import { getLocale } from "next-intl/server";
import { EYEBROW, LpSection } from "@/components/landing-pages/shared/LpSection";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import type { Market } from "@/lib/markets";
import { AppChip } from "./d/AppChip";
import { CardChip } from "./d/CardChip";
import { LockChip } from "./d/LockChip";
import { Statement } from "./d/Statement";
import { TerminalChip } from "./d/TerminalChip";

/**
 * "Why customers don't come back" as one sentence: the four reasons set large, each followed by a small real
 * object (the stamped paper card, the card terminal that knows only four digits, the empty lock screen, the
 * struck-out app), and under it the four reasons in detail, one short column each, the reason in bold running
 * into its explanation.
 */
export async function PainD({ market }: Readonly<{ market: Market }>) {
  const { pain } = landingCopy(await getLocale(), market).platform.PLATFORM;

  const { loyaltyCard } = pain.art;
  const objects = [
    <CardChip key="card" name={loyaltyCard.name} tagline={loyaltyCard.tagline} free={loyaltyCard.free} />,
    <TerminalChip key="terminal" />,
    <LockChip key="lock" />,
    <AppChip key="app" get={pain.art.store.get} />,
  ];

  return (
    <LpSection section="pain">
      <ScrollReveal className="text-center">
        <p className={`mb-3 ${EYEBROW} text-[var(--accent)]`}>{pain.eyebrow}</p>
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-balance text-[var(--muted-foreground)] sm:text-xl">
          {pain.title}
        </h2>
      </ScrollReveal>

      <div className="mt-8 lg:mt-10">
        <Statement sentences={pain.tiles.map((tile) => tile.title)} objects={objects} />
      </div>

      <ol
        data-sr
        className="scroll-reveal-stagger mx-auto mt-12 grid max-w-[1120px] gap-x-8 gap-y-7 md:grid-cols-2 lg:mt-16 lg:grid-cols-4"
      >
        {pain.tiles.map((tile) => (
          <li key={tile.title} className="border-t border-[var(--border)] pt-4 text-[15px] leading-[1.6] text-pretty">
            <h3 className="inline font-semibold text-[var(--foreground)]">{tile.title}</h3>{" "}
            <p className="inline text-[var(--muted-foreground)]">{tile.body}</p>
          </li>
        ))}
      </ol>
    </LpSection>
  );
}
