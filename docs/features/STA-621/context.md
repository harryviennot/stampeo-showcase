# STA-621 context: homepage problem section (sketch lane, hardened)

Branch `feat/sta-621-pain-section` (from origin/dev). The section "Pourquoi vos clients ne reviennent pas." was
the only boxed 2x2 grid on the homepage (beige stage, four drawing styles, 1467px desktop / 2448px phone).

Harry's picks (7 Dec 2026, from four layouts and five pictures on the board
https://claude.ai/artifact/AgyEjCVupNgX7GZbTT8vWs):
- Layout C: the four real objects stand in a row and sink behind one frosted four-column table, like
  "Comment ça marche"; the "Avec Stampeo" answers stay at the foot of each cell.
- The card terminal ("Paiement accepté · Carte •••• 4821") replaces the till receipt for "Vous ne savez pas qui revient."
- Aurevo's paper card alone (no neighbour cards).
- Content fits a 13" laptop: 690px from the eyebrow to the table's foot at 1440 (FR), 1517px section at 390.

Files: `components/landing-pages/platform/PainSection.tsx`, `platform/pain/{ObjectsStage,ProblemsTable,StoreStack,
PunchCardArt,card-faces,TerminalArt,LockScreenArt,AppStoreArt}.tsx`, `platform/pain/terminal/`.
Copy: `PLATFORM.pain` in `lib/landing-pages/copy/{platform.ts,fr,es,pl}/platform.ts` (`art.terminal`).
Tests: `lib/landing-pages/platform-page.test.tsx` ("the problem section"), `lib/landing-pages/copy.test.ts`.
