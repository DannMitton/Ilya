# Fable: as-built read of `cloud-lane-104` (welcome sheet rebuild)

r1, 2026-12-04. FARM-OUT: as-built read -> Fable. 1 agent, cap 200k tokens. Dann: "Yes, run Fable".

## Question

Is `cloud-lane-104` safe to merge into `Shane` (`b77cc368`), and is it what Dann ratified? Answer MERGE or BLOCK. List blockers, non-blocking findings, and matters of taste for Dann separately.

## What to read

- `docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md` (md5 `751ac0a1`), both boards in `docs/sessions/welcome-sheet/` (`ilya-welcome-2026-12-03-en.html`, `-fr.html`), and `docs/sessions/design-system-ilya_r1_2026-12-03.md` rulings 21 to 26.
- Lane head `e8fc2f7d22b7a43f468d9b9ae28a02f4adea4583`. It is NOT fetched in Dann's tree. Read it with `gh api` (repository `DannMitton/Ilya`) or clone from GitHub into a new empty scratch directory.
- Report at that ref: `docs/sessions/report-code-welcome-sheet-rebuild_r1_2026-12-04.md`. The four screenshots are beside it; copies are in `/private/tmp/claude-502/s/641791624421/scratchpad/l104/`.

## Check

1. Each of the brief's done-whens: met, not met, or not established. Verify; do not take the report's word.
2. The screenshots against both boards, French included, and both phone widths.
3. What the report did not run: the production build and the rest of the Playwright suite. In your scratch clone you may build and run tests; say what you ran. Name any test outside the two welcome files that the change could break (anything reading the old sheet, deleted keys, or deleted files).
4. The `sources.test.ts` edit, outside the brief's list.
5. The moved paragraph's seat in the Guide, and the licence and copyright consequences the brief describes.
6. Keyboard and screen reader behaviour at open, and the short window.
7. CI run 47287031403 if it has finished.

## Constraints

No git writes in Dann's tree (no fetch, commit, checkout). No push anywhere. Do not start a server on port 5173 or 4173. The one file you write in Dann's tree is `docs/sessions/review-fable-lane104-as-built_r1_2026-12-04.md`. House style: Canadian spelling, no em dashes.

## What you could not establish

Include this section. NOT ESTABLISHED beats a complete invented answer.
