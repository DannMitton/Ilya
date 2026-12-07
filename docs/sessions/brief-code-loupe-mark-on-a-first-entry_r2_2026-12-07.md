# Brief: the Loupe keeps its bar when a mark sits over the bar's first entry, and its box on the entry taken (r2, 2026-12-07)

**r2, 2026-12-07 03:1x UTC, by the desk (Opus 5.5): Fable's review of r1 applied in full** (`review-fable-brief-loupe-mark-on-a-first-entry_r1_2026-12-07.md`: BLOCK, three blocking findings, six amendments; 171,614 tokens; Fable RAN the Loupe on the fixture and its numbers are below). That review states an r2 carrying the three repairs can go to a lane. **The desk chose option (a) for finding 2** (the box is brought in) and **option (a) for finding 1** (bar 12's crowded meter is its own row, not this lane), each Fable's JUDGEMENT recommendation. r1 (md5 `254dc175`) is superseded.

Tree: `Shane` at `a6ae4644` (N.274, lane 108 merged). Paths under `apps/web/src/lib/` unless given in full. Runs beside the hygiene lane and the A7 lane. **This lane owns `score/loupe-ink.ts`, `score/loupe.ts`, `score/Loupe.svelte`, and the new `apps/web/e2e/loupe-mark-on-first-entry.test.ts`.** It edits nothing under `packages/score-parser/`, and nothing the hygiene lane owns: `library/binder.ts`, `score/LoupePrintStrip.svelte`, `score/loupe-print.svelte.ts`, `components/Drawer/RootPanel.svelte`, `e2e/loupe-aperture.test.ts`. **A repair that needs a new handle on the marking in `packages/score-parser/src/markings.ts` is out of bounds: stop and report.**

## What this is for

Since lane 108 a singer adds a fermata to a rest in one press. On a bar whose first entry is a rest, the Loupe then stops showing the bar she is correcting. And on such a bar, even with no mark, the selection box sits beside the rest she has taken, on empty staff. Both are faults in a feature that just shipped; neither is a taste call. Placed BEFORE the release by the desk (Dann told 2026-12-07 02:0x UTC, no objection).

## What was seen

**LOOKED, by the desk, in lane 108's pictures** on `Shane` at `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07/`. Song «Средь шумного бала», `score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml`, MELODY, Loupe, CORRECTIONS.

1. `7-loupe-rest-bar-before-fermata-en-desktop.png`: bar 11, the eighth rest on beat 1 taken (`m10-0-1`), no mark. Both rests drawn, **the box to the right of the second rest, on empty staff.**
2. `7-loupe-rest-bar-after-fermata-en-desktop.png`, `3-rest-fermata-loupe-{en,fr}-{desktop,phone}.png`: the same rest after Fermata. **Both rests gone, no fermata in the Loupe, the box on the key signature.** MELODY's page draws the fermata (`4-melody-page-en-desktop.png`).

## The base, measured by Fable at `a6ae4644`, desktop, English

**The Loupe renders the held measure alone, not a crop of the page's system:** `Loupe.svelte:575-577`, `renderLoupeMeasure(drawnFrom, measure, minGap)`, then `systemMarkup(rendered, { fromMeasure: measure, toMeasure: measure })`, then `mountRender`. So `sysEl` at `:787` is one bar, and every measurement here reads that mounted render (the hidden host of `mountRender`, `:473-484`), never the page's `[data-system]`.

Bar 11, rest `m10-0-1` taken:

| | `headBound` | least counted element | carry panel | ring, px |
|---|---|---|---|---|
| no mark | 121.01 | the syllable «слу», x 121.01 | 52.84 to 121.01 | 930.3 to 963.1 |
| fermata on the rest | 48.47 | `<text data-marking="fermata">`, x 48.47, width 14.56 | **none** | 787.3 to 820.0, inside the head panel (745.3 to 827.1) |

With no mark the panels are, in px: head 709.7 to 791.5, meter 791.5 to 833.5, carry 833.5 to 982.2 (viewBox x 52.84, width 68.17), body 982.2 to 1238.3 (viewBox x 72.0, width 117.4). The taken rest is drawn by the carry panel at about 833.5 to 846.2 px; **the ring is laid in the body's coordinates** (`pageRing`, `Loupe.svelte:1166-1172`), so its left edge is about 84 px right of the rest's.

## The two causes

1. **The fermata (Fable, measured).** `musicInk` (`score/loupe-ink.ts:106-129`) collects the x of every element painted after the `MUSIC_MARK` gate, skipping hit rectangles, event groups, verse labels, the ring, bar numbers, analysis, the held measure, the meter, and key changes. A marking is painted after the gate and carries only `data-marking` (`packages/score-parser/src/markings.ts:130`, drawn at `staff-renderer.ts:3154-3204`), so it is counted. `headBound` (`score/loupe.ts:366-370`) takes the least x, and the frame (`Loupe.svelte:787-788`) opens there. On bar 11 the fermata is the least x by 105 units; the band between the header (37.49) and the bound then holds nothing, `carryBand` returns none (`Loupe.svelte:972`), and the body opens at viewBox x 80.2, right of the rest and the fermata (48.47 to 63.03). Neither is in any panel.
2. **The box (Fable, measured).** Separate from the mark: an entry drawn in the carry panel has its ring placed by the body's mapping.

**Not this lane: bar 12's sharp into the 3/8.** Measured by Fable, it crowds by 1.3 px with no mark at all (`headBound` 37.3, left of `headerRightOf` 37.5, likely the carried-in hyphen of «‑чай»). It is its own row in `../memory/QUEUE.md`.

## Steps

1. **Measure first**, on each bar's own Loupe render: bar 10, bar 11, and bar 12, with no mark and with a fermata on the first entry; `headBound`, every element `musicInk` counts with its x, which carry `data-marking`, the panels, and the ring's box against the taken entry's glyph box. Then a printed fermata on a first entry in any fixture, or say none exists. **If bar 11 does not read as the table above, stop and report.**
2. **Repair the head's end** so a marking over the first entry does not move it. **A repair that only skips markings in `musicInk` clips the fermata:** the band walk (`Loupe.svelte:949-970`) is before the gate, so the carry band would open on the rest's ink at 52.84 and the fermata's left 4.4 of its 14.6 units would fall outside every panel (Fable, inference). And on a bar that opens on a note, the counted marking is what keeps a fermata whole today wherever it is the least ink. The lane chooses the repair from step 1's numbers and says why, **in a comment in `loupe-ink.ts`**, citing this brief. `clipToHead`'s rule (`loupe.ts:373-417`) still holds: the window begins where the head ends.
3. **Place the ring by the panel that draws the entry.** An entry drawn in the carry panel takes its ring from the carry panel's mapping, not the body's.
4. **Both callers.** `loupe-ink.ts:273` makes the same `headBound(musicInk(sys).xs)` call on each page system (used at `:279`). Whatever the repair does there, report `pageMetrics`' three numbers before and after on the fixture, with and without the marks.

## Done when

1. Bar 11 with a fermata on the first rest: **both rests drawn, the fermata's box wholly inside one drawn panel, the selection box's box contains the taken rest's glyph box, and the key signature and meter stand clear**, measured in px. The same on beat 2's rest, and on both with no fermata (on the base the ring's left edge is about 84 px right of the rest's). Pictures of each, desktop 1440 by 900 and phone 390 by 844, English and French.
2. A first note whose fermata is that bar's least ink: the fermata's box lies wholly inside one drawn panel, before and after. Name the bar.
3. **A new Playwright file, `apps/web/e2e/loupe-mark-on-first-entry.test.ts`,** loads the fixture, takes bar 11's first rest, presses Fermata, and asserts on the mounted Loupe. It fails on the base on "no `.loupe-carry` panel after the fermata" (it exists before) and on the ring's box against the rest's. Give its failing lines from the base run. A vitest case on any pure function the repair adds is welcome beside it, not instead.
4. Every measure's own Loupe render without a marking keeps its `headBound` to the unit: measured on every measure of the fixture before and after; any that moved is named.
5. Gates, each measured on the lane's base first: gate 3 (`found 0 errors and 12 warnings in 5 files`), gate 4 (base plus this lane's tests), gate 5 unchanged, `node scripts/ratchets.mjs` OK, and `pnpm --filter @ilya/web exec playwright test --project=chromium loupe`, reporting any test whose result changes (`loupe-aperture.test.ts:42` fails on the base; the hygiene lane repairs it). **Room:** `Loupe.svelte` 2,987 of 2,992 (five lines); `loupe.ts` 990 with no ratchet entry, so the unlisted 1,000 applies (ten lines); `loupe-ink.ts` 289. No ceiling raised.

## Constraints

Cloud lane rules, `../memory/CONTRACT.md` §4: push only to this lane's own `cloud-lane-N`; never `Shane` or `main`; no pull request. **Measure the live render; never infer a visual value from source CSS** (`AGENTS.md`). No string changes. Canadian spelling, no em dashes. Do not start a server on 5173 or 4173 on Dann's Mac; the sandbox is free.

## Report

`docs/sessions/report-cloud-lane-N-loupe-mark-on-a-first-entry_r1_2026-12-07.md`: step 1's numbers, the repair and why, the ring's numbers before and after, `pageMetrics` before and after, the gate lines before and after, and the pictures beside it. **The desk looks at every picture before Dann sees one.**

## What could not be established

- Why the second rest is not drawn after the fermata (Fable did not establish it).
- A printed fermata on a first entry: this fixture has none.
- Phone and French at the base; Fable measured desktop English only.
