# STA-596 context (sketch lane)

Homepage round on the live Platform homepage (`/`, `/en`, `/es`, `/pl`, `/us`, `/uk`). Harry judges it by eye; tests come at harden.

## Key files
- Page composition: `components/landing-pages/pages/PlatformPage.tsx` (section order) and `lib/landing-pages/pages.ts` (`LANDING_PAGES.platform.sections`, the tracked section ids; `registry.test.ts` checks them).
- Hero: `components/landing-pages/platform/hero/PlatformHero.tsx`, `HeroWords.tsx`; fan geometry `lib/hero-fan.ts` (+ `hero-fan.test.ts`, circle invariant), fan strip `components/landing-variant/HeroCardFan.tsx`, CSS `.fan-slot` in `app/globals.css`.
- Copy: TS bundles, EN `lib/landing-pages/copy/platform.ts`, translations `copy/{fr,es,pl}/platform.ts` (same shape, `LandingCopy = Widen<typeof EN>`), US overlay `copy/us.ts`. Server: `landingCopy(await getLocale(), market)`; client: `useLandingCopy()`.
- Figures: `messages/{locale}/landing.json` → `variant.metrics.items` (+120 shops, +20 000 stamps, +25 countries; hand-maintained, never fetched) and `PLATFORM.numbers.figures` (95 % cards kept, with its source). Combined by `numbersRow()` in `lib/landing-pages/platform/number-figures.ts`.
- Existing proof block: `components/landing-pages/platform/NumbersBlock.tsx` + `NumberFigures.tsx` (handwritten `ink-figure`).
- Pricing: `components/sections/PricingSection.tsx` (homepage) → `components/pricing/PricingTierCard.tsx` (also used by /pricing via `PricingPageContent.tsx`); copy `messages/{locale}/pricing.json`.
- Sectors ("Pour tous les commerces"): `components/landing-pages/shared/LpSectors.tsx`.

## Components to reuse (look before building)
`LpSection`/`LpHeading`/`EYEBROW` (shared/LpSection), `Container`, `ScrollReveal`, `InkNote`/`InkArrow` (ui/InkAnnotation, max one per section), `ink-figure` class, `GlassCard`, `LockScreenNotification`, `WalletCard` + `ScaledCardWrapper`, `TypeMarquee`, `LpCtaPair`, `LpTrialCta`, Phosphor icons via `@/components/icons`.

## Rules (Harry's, from earlier rounds)
- No plan names/badges on the page outside the pricing section. Plain words; the page must be understood at a glance (no content hidden behind cycling/flipping).
- Clean Platform look: no ink-bordered cards or pills; the keycap CTA is the one bordered element.
- Depth over restraint on marketing pages: show the product, rich components.
- Claims must be true: no invented numbers, no customer names or logos, no "free" for a paid thing.
- FR typography: NBSP before `: ; ! ?` written as ` ` escapes, never raw bytes.
- US overlay keeps "punch card" wording where it already does.

## Dev
- Worktree `showcase/.claude/worktrees/sta-596`, branch `feat/sta-596-homepage-round` off origin/dev e2b241d4.
- `bunx next dev -p 3596` in a worktree; screenshot `/` (fr) and `/en` at 390x844 and 1440x900 and read the PNGs.
- Type-check: `bun run type-check`; targeted tests: `bun test <file>`.
