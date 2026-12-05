# STA-596 review (sketch lane, harden pass)

One review of `origin/dev...feat/sta-596-homepage-round` (48 files, +1595/−456), run 5 Dec 2026.
- Inputs: the diff, the touched files, the test files, and the approved intent (hero, fan, section order, pain section, pricing cards).
- No security review: the diff touches no auth, billing logic, Stripe, webhooks or migrations. The pricing changes are display and copy only, and the checkout and onboarding targets are unchanged.

## Code quality

Verdict: BLOCKERS. All five are fixed in `10dfc53a`.

- BLOCK `lib/hero-fan.test.ts:307`. The comment said Platform shows the homepage arch below `lg`; Platform hides the fan there. Fixed.
- BLOCK `components/pricing/PricingTierCard.tsx:48`. The comment claimed "the only filled CTA", but the hero and /pricing have others. It now says "of the three cards". Fixed.
- BLOCK `PricingTierCard.tsx:218`. Same claim. Fixed, and the comment now says why `keycap` stays (its press motion).
- BLOCK `PricingTierCard.tsx:177`. The comment credited the toggle's margin for the headroom, which is wrong on /pricing. Fixed.
- BLOCK `lib/plans/pricing-cards.test.tsx:70`. A history comment, and a test for a strip that never shipped on dev. Both deleted.

NOTEs, carried to the PR description:
- `PainSection.tsx` could move into `platform/pain/`.
- `ProofStrip` repeats NumberFigures' tilted figure.
- NumbersBlock's `cta` default is now used only by tests.
- Unused `#id` branch in `CompareLink` (taken in the fix round).
- `pages.ts` hero type can drop the optional `sub`.
- `PunchCardArt` hard-codes the card centre.
- The 88px headroom is written twice.
- Duplicate tests: the hero `<p>` check in two files, the en sub wallet check, the `OUTCOME` table, the `proofRow`/`numbersRow` twins, registry order, the plan-claims proof/pain presence check.
- `data-cta` hook (taken in the fix round).
- The source regex on `cta={false}`.
- Rename `FREE_OF`.
- The line-count test is kept on purpose: Harry asked for 6–7 lines per card, so 6/7/6 is the approved shape.

## Coverage

Verdict: BLOCKERS. Both are fixed and re-checked. Each new check was shown to fail on a deliberately false line or price, then the change was reverted.

- BLOCK AC5: four card lines had no plan-facts check: Starter team (2), Growth team (unlimited), Pro locations, Growth notifications. Fixed in `69ee319e` (`lib/plans/plan-facts.test.ts`), along with "no card line says soon" and "geofencing only where live".
- BLOCK: the prices printed on the cards were untested (per month, yearly line, currency, monthly switch). Fixed in `85015a7e`:
  - The two pages' duplicated price mapping moved into `lib/pricing-card-props.ts` (`cardPriceProps`).
  - Yearly prices are tested on the rendered pages (int/us/uk).
  - Both cadences are tested through the card.
  - The founding-discount path is not tested: the programme closed on 2026-08-04, so the path can't be reached.

NOTEs:
- Card lines backed only by table rows (card styles, reward expiry, basket levels, support) have no card-to-row test.
- "Nothing soon on the cards" had no test (taken in the fix round).
- No FR vocabulary-lock test exists.
- ProofStrip reads the copy without the market.
- The geofencing "soon" on Growth in `lib/pricing-features.ts` contradicts the plan facts, which predates this branch. Escalated as STA-600.
- `/legacy` now renders the new pricing cards. Accepted: legacy is noindex and unlinked.
- `pricingPage.compareLink` is unused (taken in the fix round).
- Three plan-facts checks went from "must state" to "if stated".
- The Platform section cap is now 15.
- `platform-page.test.tsx` has a stale test title (taken in the fix round).
- Compare-link tests use a locale/market pair nobody sees (taken in the fix round).
- The onboarding anchors weren't asserted (taken in the fix round).
- Hero snapshot and geometry tests pin internal detail.
