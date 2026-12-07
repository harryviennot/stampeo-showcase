# STA-621 context: homepage problem section options (sketch lane)

Worktree `showcase/.claude/worktrees/sta-621`, branch `feat/sta-621-pain-section` (from origin/dev). Never push.
Dev server (already running, shared, do NOT start another or run `next build`): http://localhost:3002/?pain=a|b|c|d
(FR homepage; `/en` = English, `/us` = US). Without `?pain=` the page shows today's section.

## Why it feels off today (Harry: "not aligned with the rest of the page, not crafted")
- The only 2x2 grid of boxed tiles on the page. Every other section puts real product objects (phones, passes,
  dashboard) straight on the page background in ONE composition: `DeliverComposition` (phones + floating
  `GlassCard`s), `HowTable` (phones sinking behind `StepsTable`), `ProgramTypeRows` (hairline rows), `ShareTree`.
- Beige-grey stage `#ebe8e0` used nowhere else; four drawings in four styles; 1467px desktop / 2448px phone;
  four "Avec Stampeo…" fix lines repeat what Deliver (the next section) says.

## Files
- Today: `components/landing-pages/platform/PainSection.tsx`, `platform/pain/{PainTile,PunchCardArt,ReceiptArt,LockScreenArt,AppStoreArt,card-faces,stage}.tsx`
- Variants: `platform/pain/variants/Pain{A,B,C,D}.tsx` (one owner each), switch `PainVariantSwitch.tsx`,
  wired in `pages/PlatformPage.tsx` (coordinator owns both).
- Copy: `lib/landing-pages/copy/{platform.ts (EN), fr/platform.ts, es/…, pl/…, us.ts overlay}` key `PLATFORM.pain`
  (eyebrow, title, lead, tiles[4]{title, body, fix}, art{…}). Server read: `landingCopy(await getLocale(), market).platform`.
- Grammar to reuse: `LpSection`/`LpHeading`/`EYEBROW` (shared/LpSection.tsx), `GlassCard`, `StepsTable`, `HoverRows`,
  `classes.ts` (CARD_SHADOW, CELL_TITLE, CARD_TITLE, ARROW_LINK), `ScrollReveal`, `IPhone` (components/ui),
  `WalletPhone`, `LockScreenNotification`, CSS vars `--foreground --muted-foreground --border --accent --blog-bg`.

## Rules (Harry, marketing pages)
- Plain literal words; no plan names/badges; no ink-bordered cards or orange pill eyebrows; keycap CTA only.
- Realism beats illustration: he liked the realistic paper card, lock screen and app-store row; he called a
  drawn v1 "too AI-ish". Keep objects real-looking, on the page background, no tinted stage boxes.
- Sketch lane: no tests yet; no copy changes unless the brief says so (reuse `PLATFORM.pain` strings).
- Screenshot at 1440x900 and 390x844, read the PNGs yourself; hide `nextjs-portal` and `header`, dismiss the cookie
  banner ("Tout refuser"). Shots go to `docs/features/STA-621/shots/` (gitignored is fine, don't commit PNGs).
- Each variant must work in FR (longest), EN and US. File ≤ ~250 lines; split sub-components into
  `platform/pain/variants/<letter>/` if needed.
