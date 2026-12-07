# STA-621 review (sketch lane, harden pass)

Diff: origin/dev...feat/sta-621-pain-section at 3ab20cb5. One review: code quality + coverage. No security review
(no auth, billing, webhook or migration path).

## Code quality: BLOCKERS → fixed

- BLOCK `pain/ObjectsStage.tsx` comment said the objects stand over the table's columns from `md`; the table is
  2x2 until `lg`. Fixed: "from `lg` each stands over its column".
- BLOCK `PainSection.tsx` same claim. Fixed: "each over its column from `lg`".
- BLOCK `pain/card-faces.tsx` "The front card" described the deleted stack. Fixed.
- NOTE fixed: card-faces filter comment; `Stock`'s unused `grain` parameter inlined; `StoreStack` reuses the
  exported `GhostRow` from `AppStoreArt` instead of a hand copy, docstring cut to one line; `ProblemsTable` title
  comment names `CELL_TITLE`; `PainTile` type docstring says "a cell of the problem section's table"; the
  "4821" test folded into the per-copy drawing test.
- NOTE open (PR description): positional `SLOTS` in ObjectsStage could be keyed; ObjectsStage + ProblemsTable repeat
  StepsTable's frosted-table and full-bleed classes (could move to `classes.ts`); TerminalArt keeps its own
  `lg:scale-[1.22]` while ObjectsStage also scales it; comment density above the folder's baseline.

## Coverage: NOTES ONLY

- NOTE fixed: the US tile title "Paper punch cards get lost." is now asserted on the US page; the copy-number test
  says "copy"; the drawing-words test normalises no-break spaces on both sides.
- NOTE kept: the pen loop round "•••• 4821" makes a second ink annotation in the section (the app row's strike is
  the first), over InkAnnotation's one-per-section budget. Harry picked the terminal with the loop on the board.
- NOTE open: `aria-hidden` on the objects stage is untested (it wasn't on the old tile stage either); the
  section-header source tests pin `eyebrow={PLATFORM.pain.eyebrow}`.

## Checks

`bun test` 7063 pass / 0 fail (before the review round; landing-pages 1141 pass after it), `bun run type-check`
clean, `bun run lint` 0 errors (6 warnings, all in files this branch doesn't touch), `bun run build` passes.
Screenshots of the production build: FR 1440 (content 690px), FR 390 (section 1517px), US 1440.
