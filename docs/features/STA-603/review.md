# STA-603 review — 5 Dec 2026, lane: sketch

Both reviewers: **NOTES ONLY**, no BLOCK.

## Coverage (coverage-auditor)

Every criterion maps to tests that can fail (AC1 price line per locale/namespace/currency and founding; AC2 price answer in visible FAQ and JSON-LD; AC3 position, length and JSON-LD; AC4 sitemap inventory and dates).

- **Fixed:** a published comparison whose competitor has no facts was listed in the sitemap (without a date) while its URL answers 404. It is now left out, with a test.
- NOTE: AC3 topics are pinned by position in fr/es/pl, by wording only in English.
- NOTE: "no credit card required" now appears in two FAQ answers; like every other "sans carte bancaire" string on the site, it is not tied to the STA-582 trial-mode switch.
- NOTE: the promotion answer says "every customer"; the campaigns preview FAQ carries the Google Wallet 3-a-day caveat, the homepage does not (same wording as the live campaigns hero).
- NOTE: `monthlyPrice` is also set on the monthly view (type shape only); the RegionText inventory in shared-sections pins copy paths.

## Quality (code-quality-reviewer)

- **Fixed:** `monthlyPrice` doc (founding rate only when the tier has one), the `buildSitemap` docstring, a comment repeating `checkedDate`'s docstring, the FAQ order test's name.
- NOTE: two duplicate pricing-card tests (monthly-view check, non-founding ROWS); trial-length position asserted in three places; FAQ word-count check is a copy rule; repeated `rowsOf(sectionOf(...))` setup.
- NOTE: the sitemap date test recomputes `checkedDate`; kept, because it checks the wiring and `checkedDate` has its own tests in `lib/compare/checked.test.ts`.
