# Brief: the Loupe holds its bar when a mark sits over the bar's first entry (r1, 2026-12-07)

**r1, 2026-12-07 02:3x UTC, by the desk (Opus 5.5).** Fable review owed before it is sent (`CONTRACT.md` §1 item 19). Tree: `Shane` at `a6ae4644` (N.274, lane 108 merged). Paths under `apps/web/src/lib/` unless given in full. Runs beside the hygiene lane and the A7 lane: **this lane owns `score/loupe-ink.ts`, `score/loupe.ts`, and `score/Loupe.svelte`**; it edits nothing under `packages/score-parser/src/`.

## What this is for

Since lane 108 a singer can add a fermata to a rest in one press. On a bar whose first entry is a rest, doing so breaks the Loupe: it stops showing the bar she is correcting. The plan places it BEFORE the release as a fault a singer meets in a feature that just shipped (desk, from lane 108's pictures, 2026-12-07; Dann was told 02:0x UTC and did not object). It is a defect, not a taste call.

## What was seen, and where

**LOOKED, by the desk, in lane 108's own pictures**, now on `Shane` at `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07/`, desktop and phone, English and French. Song: «Средь шумного бала», `score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml`, MELODY, Loupe, CORRECTIONS.

1. **`7-loupe-rest-bar-before-fermata-en-desktop.png`**: bar 11, the eighth rest on beat 1 taken (event `m10-0-1`). The key signature and 3/8 are drawn, both eighth rests are drawn, and **the selection box already sits to the right of the second rest, on empty staff, not on the rest taken.**
2. **`7-loupe-rest-bar-after-fermata-en-desktop.png`** and `3-rest-fermata-loupe-{en,fr}-{desktop,phone}.png`: the same rest after Fermata is pressed. **Both rests are gone, the fermata is not drawn in the Loupe, and the selection box sits on the key signature.** MELODY's page draws the fermata over that rest (`4-melody-page-en-desktop.png`, bar 11).
3. **`2-fermata-loupe-*.png`, `2-breath-loupe-*.png`**, bar 12, which opens with C♯5 carrying her fermata: **the key signature's second sharp runs into the 3/8.** In bar 10 (`2-staccato-loupe-*.png`), whose first note carries a staccato, the key signature and the meter stand clear.

## Where the cause is, as read (not run)

Fable's as-built read of lane 108, finding 1 (`review-fable-lane108-as-built_r1_2026-12-07.md`): `musicInk` (`score/loupe-ink.ts:106-128`) collects the x of every element painted after the `MUSIC_MARK` gate, and it skips hit rectangles, event-id groups, the selection ring, bar numbers, analysis, the held measure, the meter, and key changes. **A marking is painted after the gate and carries only `data-marking`** (`packages/score-parser/src/n188-markings.test.ts:322` shows the shape, `<text data-marking="fermata" x=… y=…>`), so it is counted. `headBound` (`score/loupe.ts:366-370`) returns the least of those x, and the frame (`Loupe.svelte:787-788`) opens the window there. A fermata is centred over its entry and is wider than a notehead or an eighth rest, so its left edge lies left of the entry and pulls the head's end left. **Fable infers, and the desk agrees but has not run, that items 2 and 3 are this one cause** and that a printed fermata over a bar's first entry does the same on the base. **Item 1 (the box beside the rest before any mark) has no explanation yet** and may be a second fault.

## Steps

1. **Measure before changing anything,** on a dev server with the fixture above: for bars 10, 11, and 12, the value `headBound` returns, the x of each element `musicInk` counts, and which of them carry `data-marking`; then the same after adding a fermata to bar 11's first rest and to bar 12's first note. Log through a `[loupe]` console line or a test, never by reading source. Then a printed fermata: find one in a fixture (or say none exists) and measure it the same way. **If the numbers do not show the marking as the least x, stop and report.**
2. **Repair the head's end** so a marking over the first entry does not move it. The desk's reading is that a marking is a mark on the music, as the selection ring is (`Loupe.svelte:780-786`), and is skipped for the same reason; but the lane chooses the repair from step 1's numbers and says why in a comment citing this brief. **`clipToHead`'s rule (`loupe.ts`, read it before changing what `headBound` returns) must still hold:** the window begins where the head ends.
3. **The marking must still be drawn in the Loupe** where the page draws it. If skipping it from the measure would also drop it from the crop, the lane finds out in step 1 and keeps it drawn.
4. **Item 1, the box before any mark:** measure where the ring is drawn against the rest's own glyph box in bar 11. If it is the same cause, fix it with step 2. If not, report the numbers and leave it; the desk will brief it.

## Done when

1. In the Loupe on bar 11 with a fermata on the first rest: **both rests and the fermata are drawn, the selection box surrounds the rest taken, and the key signature and 3/8 stand clear**, on desktop 1440 by 900 and phone 390 by 844, English and French. Pictures of each, plus the same four views with no fermata.
2. On bar 12 with a fermata on its first note: the second sharp and the 3/8 do not touch. Measured as the gap between the two glyphs' boxes, before and after, and pictured.
3. A unit test drives `musicInk` and `headBound` on a rendered system with a marking over the first entry (through the renderer, not a hand-built SVG) and fails on the base. Name it and give its failing line from the base run.
4. Bars with no marking keep their head's end to the unit: the lane measures `headBound` on every system of the fixture before and after and reports any that moved.
5. Gates, each measured on the lane's base first: gate 3 (`found 0 errors and 12 warnings in 5 files`), gate 4 (base plus this lane's tests), gate 5 unchanged, `node scripts/ratchets.mjs` OK, and `pnpm exec playwright test --project=chromium` for every `e2e/loupe*` file, reporting any whose result changes. `Loupe.svelte` stays at or under 2,992; a lower count is welcome and is reported.

## Constraints

Cloud lane rules, `../memory/CONTRACT.md` §4: push only to this lane's own `cloud-lane-N`; never `Shane` or `main`; no pull request. **Measure the live render; never infer a visual value from source CSS** (`AGENTS.md`). No string changes. Canadian spelling, no em dashes. **Do not touch** `library/binder.ts`, `score/LoupePrintStrip.svelte`, `score/loupe-print.svelte.ts`, `components/Drawer/RootPanel.svelte`, or `e2e/loupe-aperture.test.ts`: the hygiene lane owns them.

## Report

`docs/sessions/report-cloud-lane-N-loupe-mark-on-a-first-entry_r1_2026-12-07.md`, with step 1's numbers, the repair and why, item 1's finding, the gate lines before and after, and the pictures beside it. **The desk looks at every picture before Dann sees one.**

## Searched before proposing

`docs/memory/QUEUE.md` and `docs/sessions/` for "fermata" with "Loupe", "headBound", and "data-marking": lane 108's report and Fable's as-built read are the only sources; no earlier row names this fault. The tree: `musicInk` has two callers, `Loupe.svelte:787` and `loupe-ink.ts:273`.

## What could not be established

- That a printed fermata on a first entry breaks the base the same way. Inferred.
- The cause of item 1.
- Whether `loupe-ink.ts:273`'s survey (the page-wide frame height) is also moved by a marking.
