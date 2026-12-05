import type { CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { landingCopy } from "@/lib/landing-pages/copy/bundle";
import { proofRow } from "@/lib/landing-pages/platform/number-figures";
import { LpSection } from "../shared/LpSection";

/** Each figure leans a little its own way, as the page's other handwritten figures do. */
const TILTS = [-2, 1.5, -1, 2];
/** Each figure fades in this much after the one on its left. */
const REVEAL_STEP_MS = 150;

/**
 * Where Stampeo stands, in one quiet band under the hero: the site's counts and the measured retention figure,
 * each a small handwritten value over its label. Two across on a phone, one row from `lg`, however many
 * figures there are. A measured figure is starred and its study line prints once under the row.
 */
export async function ProofStrip() {
  const t = await getTranslations("variant.metrics");
  const { PLATFORM } = landingCopy(await getLocale()).platform;
  const counts = t.raw("items") as Array<{ value: string; label: string }>;
  const items = proofRow(counts, PLATFORM.numbers.figures);
  const sources = items.flatMap((item) => (item.source ? [item.source] : []));

  return (
    <LpSection section="proof" bare>
      <section aria-label={PLATFORM.proof.label} className="pt-2 pb-10 lg:pt-4 lg:pb-14">
        <Container>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 lg:auto-cols-fr lg:grid-flow-col lg:gap-0 lg:divide-x lg:divide-[var(--border)]">
            {items.map((item, index) => (
              <li
                key={item.label}
                className="text-center [--proof-figure:2.125rem] lg:px-6 lg:[--proof-figure:2.5rem]"
              >
                <ScrollReveal variant="rise" delay={index * REVEAL_STEP_MS} className="flex flex-col items-center">
                  <p
                    className="ink-figure whitespace-nowrap"
                    style={
                      {
                        fontSize: "var(--proof-figure)",
                        transform: `rotate(${TILTS[index % TILTS.length]}deg)`,
                      } as CSSProperties
                    }
                  >
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-sm text-balance text-[var(--muted-foreground)]">
                    {item.label}
                    {item.source && <span aria-hidden> *</span>}
                  </p>
                </ScrollReveal>
              </li>
            ))}
          </ul>
          {sources.map((source) => (
            <p key={source} className="mt-6 text-center text-xs text-pretty text-[var(--muted-foreground)]">
              <span aria-hidden>* </span>
              {source}
            </p>
          ))}
        </Container>
      </section>
    </LpSection>
  );
}
