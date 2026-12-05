# STA-602 review (sketch lane, harden pass)

One review of `origin/dev...feat/sta-602-homepage-faq`, 5 Dec 2026. No security review: the diff only adds a marketing FAQ and its structured data.

## Code quality: NOTES ONLY
Taken:
- The FAQ copy comment now sits on its own field.
- The test title now says what the test checks.
- The duplicate plan-name assertion is gone (`copy-languages` and `plan-claims` already cover it).

Left for later:
- Two docstrings in the test file are redundant.
- Platform tests are split between `lib/landing-pages/` and `platform/`.
- A shared `linksWith` helper would replace a copied regex.
- The FAQPage rows render `HomePage` three times.

## Coverage: NOTES ONLY
Taken:
- A test now checks the US overlay wording (punch card, register).

Left for later:
- No test pins the topic order.
- No positive test of the trial answer's no-card claim on the homepage. It's true today: the switch is on in prod, and terms §5.1 back it.
- Sign-up fields and several stamps per scan aren't traced in a claims doc.
- No /uk link render test (EUR as int, so no price risk).
- No HTML `id="faq"`. Nothing links to it.
- The JSON-LD quotes the fallback ladder's price during a backend outage. /pricing does the same.
- The trial-days test can't tell the markets apart while they're all 14.
- No region-different-from-market render test.
