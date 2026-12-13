# STA-603 context — AI search: homepage prices, FAQ answers, sitemap dates

Lane: sketch (showcase copy), direction already chosen by Harry, so each stage hardens as it builds.
Worktree: `showcase/.claude/worktrees/sta-603`, branch `feat/sta-603-ai-search-homepage` from `origin/dev`.
Why: a 5 Dec audit asked Claude and ChatGPT 116 questions. Both quoted only our yearly prices
(the homepage shows 16 €/mois and $23/mo, never 20 € or $29); ChatGPT built a wrong US ladder from
the /us homepage. Both recommended nobody on "customers stamping their own card", "promo without phone
numbers", "loyalty on a small bakery or café budget".

## Key files
- Plan cards: `components/sections/PricingSection.tsx` (homepage, yearly default) and the /pricing cards,
  both via `lib/pricing-card-props.ts` `cardPriceProps()` → `lib/pricing.ts` `yearlyCardView()`.
  Sub-label copy: `billedYearlyTotal` in `messages/{en,fr,es,pl}/pricing.json` (two namespaces, ~line 11 and ~94).
  Tests: `lib/plans/pricing-cards.test.tsx`, `lib/region-pricing.test.ts`.
- Homepage FAQ: `lib/landing-pages/copy/platform.ts` (en base) + `copy/{fr,es,pl}/platform.ts`, US overlay
  `copy/us.ts` (punch card / register wording). Tokens interpolated by `interpolatePricing()` in `lib/pricing.ts`
  (`{starterPrice}` = monthly, `{starterYearlyMonthly}`, `{trialDays}`). Rendered by `LpFaq`, FAQPage JSON-LD.
  Tests: `lib/landing-pages/platform-faq.test.tsx`; claims: `plan-claims.test.ts`, `claims-doc.test.ts`,
  `copy-languages.test.ts`.
- Sitemap: `lib/seo/sitemap.ts` (only real dates), comparison checked date `lib/compare/checked.ts`.

## Rules and traps
- Copy: read the `stampeo-copywriting` skill first; French vocab locks; vouvoiement; no em dashes in new copy.
- Prices are never typed into copy: use the tokens, so markets and currencies follow the catalog.
- No plan badges or tier gating on landing pages; every claim must be true on every plan.
- Yearly stays the default cadence (Harry's STA-537 decision); we only ADD the monthly figure as text.
- Comparison titles are NOT touched (stampeo-comparisons skill: no year in titles, fixed format).
- Commit only your own paths (`git commit -- <paths>`): two implementers share this worktree.
- Verify: `bun test <touched files>` + `bun run type-check`. Full suite, lint and build run once at the end.
