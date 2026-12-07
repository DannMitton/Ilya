# Report: cloud lane 110, the Loupe keeps its bar when a mark sits over the bar's first entry (r1, 2026-12-07)

**Lane:** `cloud-lane-110`, cut from `Shane` at `a6ae4644` (N.274). **Brief:** `docs/sessions/brief-code-loupe-mark-on-a-first-entry_r2_2026-12-07.md`, committed first on this branch (`d21f6d9d`). **Code commit:** `0eafee34`. No pull request. `scripts/ratchets.json` untouched. Nothing under `packages/score-parser/` and nothing the hygiene lane owns was edited.

Pictures are beside this file, in `report-cloud-lane-110-loupe-mark-on-a-first-entry_r1_2026-12-07/`.

## The outcome

On a bar that opens on a rest, a fermata on the rest now leaves the bar whole in the Loupe: both rests drawn in the carry panel, the fermata drawn whole beside them, and the key signature and meter clear (pictures 2 and 4). The selection box now sits on the rest she has taken, with or without the fermata (pictures 1 to 4). A bar that opens on a note looks exactly as it did on the base, fermata or not (pictures 5 and 6).

Measured over every bar of the fixture that the Loupe opens on (79 bars): no unmarked bar's head moved, the fermata on each first entry is drawn whole in one panel on all 79, and `pageMetrics` is unchanged.

**It also mends a printed fermata on an opening rest**, which broke the same way on the base (two scores measured, section "A printed fermata on a first entry").

**One finding for the desk, not repaired (section "Seen, not in this lane"):** the selection box's top edge crosses a fermata over the taken entry. It does so on the base too, on any note with a fermata, so it predates this lane.

## Step 1: the base, measured

Every number below reads the Loupe's own one-bar render, as the brief requires. The method: a scratch Playwright script (headless Chromium, the e2e returning-browser storage, service workers blocked) against this sandbox's dev server on `localhost:5173`. The Loupe reuses one hidden host for every render, and the song's fit loop overwrites it with other bars (on my first read the host held bar 53). So the script records each render as `Loupe.svelte`'s `mountRender` writes it, keeps the latest per bar, mounts that copy in its own hidden host, and reads it through the dev server's own `musicInk`, `headBound`, `headerRightOf`, and `textInk`. The check that it held the frame's render: the carry panel's viewBox on bar 11 runs 52.84 plus 68.18, which is 121.02, the `headBound` the script read.

### Bar 11, desktop 1440 by 900, English (agrees with the brief's table)

| | `headBound` | least counted element | carry panel viewBox | ring, px | taken rest, px |
|---|---|---|---|---|---|
| first rest `m10-0-1`, no mark | 121.02 | the syllable «слу», x 121.02 | 52.84 to 121.02 | 931.3 to 964.0 | 834.4 to 847.4 (carry) |
| first rest, fermata | 48.47 | `<text data-marking="fermata">`, x 48.47, width 15.0 | none | 787.3 to 820.0, in the head panel (743.8 to 827.3) | in no panel |
| second rest `m10-1-8`, no mark | 121.02 | «слу» | 52.84 to 121.02 | 1014.1 to 1046.8 | 917.2 to 930.2 (carry) |
| second rest, fermata | 103.09 | the fermata, x 103.09 | none | 906.4 to 939.1 | in no panel |

Panels with no mark, px: head 708.9 to 792.4, meter 792.4 to 834.4, carry 834.4 to 983.1, body 983.1 to 1239.1. They differ from Fable's by under 1 px (fonts in this sandbox). The fermata's width reads 15.0 here against Fable's 14.56. **On the base the ring's left edge stood 96.9 px right of the first rest's left edge** (931.3 against 834.4), where the brief says about 84; the brief's figure was computed, this one is read.

### Bar 10 and bar 12, desktop English

| | first entry | `headBound`, no mark | with a fermata | fermata drawn |
|---|---|---|---|---|
| bar 10 | note `m9-0-1` | 47.55 (the IPA «ˈbɑ») | 47.55: the fermata at 48.47 is not the least ink | whole in the body |
| bar 12 | note `m11-0-1` | 37.33 (a `line`, 5 units wide) | 37.33 | whole in the body |

Bar 12's crowded meter is its own row and was not touched. Read here with layout boxes, not ink: the key signature's last sharp ends at 889.2 px and the meter's digits begin at 887.3, an overlap of 1.9 px, with or without the fermata.

### Every bar of the fixture, desktop English

The survey took each bar's first entry, read its unmarked render, pressed Fermata, read again, and pressed Fermata to clear it. The Loupe opens on 79 bars; it does not open on the 20 bars of whole rests (bars 1 to 8, 62, 63, 70, 71, 84, 85, and 94 to 99), as `loupe-rest-bars.test.ts` records.

- **All 19 bars that open on a rest broke the same way on the base:** bars 11, 13, 19, 21, 25, 28, 30, 36, 38, 42, 46, 50, 54, 59, 64, 72, 76, 79, and 89. A carry panel with no mark; with a fermata the head fell to 48.47, no carry panel, and the fermata in no panel.
- **Bars that open on a note whose fermata is the least ink (done-when 2):** bars 26, 58, and 93. On bar 58 the notehead's ink begins at 52.25 and the fermata at 48.47; the fermata was drawn whole in the body on the base. The other 57 note bars have something left of the fermata (an IPA syllable or a hyphen), so the fermata is never their least ink.

### A printed fermata on a first entry

The fixture has none, but other scores in the tree do. A scan of every tracked `.musicxml` and `.xml` found 28 bars whose first note or rest carries a printed `<fermata>`: 19 on a note, 9 on a rest, all in diagnostic scores under `docs/sessions/`. I measured two of the rests, desktop English, base and lane, with no singer's mark:

| Score, bar | Base | Lane |
|---|---|---|
| `docs/sessions/measure-m-p-r74_2026-10-11/rule-on/drops/grech.musicxml`, bar 1: a quarter rest with a fermata, then an eighth rest, then a note | no carry panel; neither rest nor the fermata in any panel; the ring at 801.6 to 834.3 px, inside the head panel (729.8 to 840.5) | carry panel 865.6 to 1008.8 px; both rests whole in it; the fermata 865.6 to 897.6, whole; the ring 865.7 to 898.4 holds the rest's ink, 875.5 to 888.5 |
| `docs/sessions/measure-set3-four-below_2026-10-11/after/drops/V.musicxml`, bar 4: a half rest with a fermata, then two notes | no carry panel; the rest and the fermata in no panel | carry panel 866.6 to 975.6 px; the rest whole in it; the fermata 866.6 to 893.6, whole; the ring holds the rest |

So the fault was not only the singer's fermata: a printed fermata on an opening rest broke the Loupe the same way on the base, and the repair mends it. Pictures 7 (grech, bar 1) and 8 (V, bar 4), `-base-` and `-lane-`, desktop English only. In picture 7 the clef menu stands open over the page's title; the script's first click landed on the clef before the bar, and the menu does not touch the Loupe.

"`headBound`" in this report's survey lines is `headBound(xs)`, markings counted, which `musicInk` still returns; the head the frame uses is `headEnd`'s, read off the carry panel's viewBox.

### Why the second rest vanished on the base

With the fermata, the body's clip opened at x 137.69 (its viewBox opened at 80.46), right of both rests, which the body's own clone held at 797.1 and 916.2 px. So the second rest was inside the body's viewBox and outside its clip. What set the clip's left at 137.69 is **NOT ESTABLISHED**: the clip's foreign-ink pass (`Loupe.svelte`, after `bodyClipLeft`) found no foreign element ending there, and no vertical line stands there. It does not arise after the repair, because the body opens on the music's bound again (121.02), as it does with no mark.

## Step 2: the repair, and why

**`headEnd`, in `score/loupe-ink.ts`, with its reasons in the comment above it.** `musicInk` keeps `xs` exactly as it was and also returns `musicXs` (markings left out) and `marks` (each marking's span). `headEnd` then decides:

- Where pre-gate ink (an opening rest, a ledger line, a barline between rests) stands between the header and the music's own bound, the head ends on the music, and the markings join the band the carry panel draws. Bar 11's carry then opens on the fermata at 48.47 and runs to 121.02, so the fermata and both rests are whole in it.
- Everywhere else the head ends where it always did, markings counted.

**Why not the simpler repair.** My first build did what the brief warns against in a different form: it left markings out of `xs` everywhere and added them to the band. It mended bar 11 but **split the fermata on bars 26, 58, and 93**: a carry of 48.47 to 52.25 opened in front of the note, so 8.2 px of the 32 px fermata stood in the carry panel and 23.8 px in the body, with the body's caret room between the halves. The rule above leaves those bars on the base's path, and the survey shows them identical to the base to the tenth of a pixel.

**The walk moved.** The band walk moved from the frame effect into `loupe-ink.ts` as `preGateBand`, unchanged line for line, because `headEnd` needs the band before the frame sets its window, and `pageMetrics` needs it too. `Loupe.svelte` went from 2,987 to 2,966 lines.

`clipToHead`'s rule holds: the window still begins where the head ends, on the head `headEnd` returns.

## Step 3: the ring by the panel that draws the entry

`stripRing` in `score/loupe.ts` takes the carry panel's span and its left edge in px. A ring whose centre lies in the carry span is placed by the carry panel's map; any other ring by the body's, as before. `loupe.ts` went from 990 to 997 lines.

## Step 4: both callers, and `pageMetrics`

`pageMetrics` now takes its bound from `headEnd` with its own system's band, so the survey and the frame use one rule.

| `pageMetrics`, desktop English | above | below | minTotalSpan |
|---|---|---|---|
| base, no marks | 12.445 | 75 | 81.513 |
| base, fermata on bar 11's first rest and bar 10's first note | 12.445 | 75 | 81.513 |
| lane, no marks | 12.445 | 75 | 81.513 |
| lane, the same two fermatas | 12.445 | 75 | 81.513 |

The survey caches per container, so each reading passed a fresh object to `pageMetrics` to force a new survey.

## Done when, measured on the lane

### 1. Bar 11, both rests, with and without a fermata

In px. "Ring holds" means the ring's box contains the rest's ink box (`textInk` vertically, `getBBox` across). The fermata's box is its ink; its panel's window is the panel's box, with the body's clip applied.

| Case | Ring | Taken rest's ink | Ring holds | Rests drawn | Fermata | Key ink right, meter ink left |
|---|---|---|---|---|---|---|
| desktop EN, first rest, no mark | 824.6 to 857.3 | 834.4 to 847.4, carry | yes | both, whole, carry | none | 791.3, 803.4 |
| desktop EN, first rest, fermata | 824.6 to 857.3 | 834.4 to 847.4, carry | yes | both, whole, carry | 824.8 to 856.8 in carry 824.8 to 983.1, whole | 791.3, 803.4 |
| desktop EN, second rest, no mark | 907.4 to 940.1 | 917.2 to 930.2, carry | yes | both, whole, carry | none | 791.3, 803.4 |
| desktop EN, second rest, fermata | 907.4 to 940.1 | 917.2 to 930.2, carry | yes | both, whole, carry | 907.7 to 939.7 in carry 834.4 to 983.1, whole | 791.3, 803.4 |
| phone EN, first rest, no mark | 110.2 to 125.4 | 114.8 to 120.8, carry | yes | both, whole, carry | none | 95.1, 100.4 |
| phone EN, first rest, fermata | 110.2 to 125.4 | 114.8 to 120.8, carry | yes | both, whole, carry | 110.3 to 125.3 in carry 110.3 to 351.5, whole | 95.1, 100.4 |
| phone EN, second rest, no mark | 232.5 to 247.7 | 237.0 to 243.0, carry | yes | both, whole, carry | none | 95.1, 100.4 |
| phone EN, second rest, fermata | 232.5 to 247.7 | 237.0 to 243.0, carry | yes | both, whole, carry | 232.6 to 247.6 in carry 114.8 to 351.5, whole | 95.1, 100.4 |

French reads the same to the tenth of a pixel on both widths (the tag reads «mes. 11 · système 2 sur 13»). The key signature stands 12.1 px clear of the meter on the desktop and 5.3 px on the phone, as with no mark. On the desktop the first rest's ring now stands 9.8 px left of its rest's left edge, where it stood 96.9 px right of it on the base.

Pictures 1 to 4, each `-en-desktop`, `-fr-desktop`, `-en-phone`, and `-fr-phone`. On the phone the strip is wider than the window and scrolls, as on the base, so pictures 2 and 4 on the phone show the head, the meter, and the carry panel.

### 2. A first note whose fermata is the bar's least ink: bar 58

| | Fermata | Its panel's window | Whole |
|---|---|---|---|
| base, desktop EN | 971.2 to 1003.2, body | 971.2 to 1094.0 | yes |
| lane, desktop EN | 971.2 to 1003.2, body | 971.2 to 1094.0 | yes |
| lane, phone EN and FR | 131.0 to 146.0, body | 131.0 to 351.6 | yes |
| lane, desktop FR | 971.2 to 1003.2, body | 971.2 to 1094.0 | yes |

Bars 26 and 93 read the same on base and lane (survey). Pictures 5 and 6.

### 3. The new Playwright file

`apps/web/e2e/loupe-mark-on-first-entry.test.ts`: two tests, bar 11's first rest and its second. Each takes the rest, opens Corrections, checks the ring against the rest, presses Fermata, and checks the carry panel, the fermata inside it, and the ring against the rest again. Soft assertions, so the base names every failure.

On the base (`a6ae4644`), both tests fail. The first test's failing lines:

```
Error: the box {"left":931.27,"right":963.99,...} holds the rest {"left":834.39,"right":847.39,...}
  > 83 | expect.soft(inside(before.rest!, before.ring!), ...).toBe(true);
Error: no .loupe-carry panel after the fermata
  > 89 | expect.soft(after.carry, 'no .loupe-carry panel after the fermata').not.toBeNull();
Error: no fermata in the carry panel
  > 90 | expect.soft(after.fermata, 'no fermata in the carry panel').not.toBeNull();
Error: no taken rest in the carry panel
  > 92 | expect.soft(after.rest, 'no taken rest in the carry panel').not.toBeNull();
Error: the box {"left":787.26,"right":819.98,...} holds the rest null
  > 94 | expect.soft(after.rest && inside(after.rest, after.ring!), ...).toBe(true);
```

The second test fails on the same lines (ring 1014.06 to 1046.79 against the rest at 917.19 to 930.19). On the lane both pass.

No vitest case was added. `stripRing`'s tests live in `score/loupe.test.ts`, which is not in the brief's file list, so I left it. A case for the carry branch would go at `loupe.test.ts:770`, beside the existing two.

### 4. Every unmarked bar keeps its `headBound`

All 79 bars, base against lane, to a thousandth of a unit: **none moved.**

### 5. Gates

Each run on a fresh `pnpm install --frozen-lockfile` in this Linux sandbox. The base ran in a separate worktree at `a6ae4644`.

| Gate | Base `a6ae4644` | Lane `0eafee34` |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files` | `svelte-check found 0 errors and 12 warnings in 5 files` |
| 4, `pnpm --filter @ilya/web test` | `Tests  7244 passed \| 5 skipped (7249)` | `Tests  7244 passed \| 5 skipped (7249)` |
| 5, `pnpm --filter @ilya/score-parser test` | `Tests  916 passed \| 5 skipped (921)` | `Tests  916 passed \| 5 skipped (921)` |
| `node scripts/ratchets.mjs` | `ratchets: OK.` | `ratchets: OK.` (it now notes `Loupe.svelte: 2992 -> 2966`) |
| Playwright, `--project=chromium loupe` | 33 passed, 3 failed, 1 skipped | 34 passed, 2 failed, 1 skipped |

Gate 4 does not move: this lane adds no vitest case. The brief does not quote gate 4's or gate 5's count on the Mac, so the counts above are this sandbox's only.

**Playwright, whose results changed:**

- `loupe-mark-on-first-entry.test.ts`, both tests: fail on the base, pass on the lane (the new file; the base ran it from the working tree).
- `loupe-aperture.test.ts:42`: fails on both, as the brief says. The hygiene lane repairs it.
- **`loupe-header.test.ts:47`, the drag test, is flaky on both.** It passed in the base's full run and failed in the lane's, each time on `:60`, `expect(Math.round(moved.y - before.y)).toBe(-60)`, received `-55`. Run alone: on the base it passed 1 of 5 runs, on the lane 1 of 6. Lane 108 saw the same failure on its base and read it as sandbox timing. This lane changes nothing the header or the card's drag reads, and I read its result as not changed by this lane, with the caveat that the sample is small.
- `loupe-rest-bars.test.ts:22` is `fixme` on both.

## Seen, not in this lane

1. **The selection box's top edge crosses a fermata over the taken entry.** On bar 11 the ring's top is 454.5 px and the fermata's ink runs 439.8 to 461.6, so the ring's stroke passes through the fermata's dot. Bar 58 on the base does the same (ring top 152.0, fermata 137.3 to 159.1). `ringBox` sizes the ring from the entry's own ink and the stave, and a marking is not counted. Visible in pictures 2, 4, and 6. It is the desk's to rule whether the box should rise above the mark.
2. **The carets do not stand in the carry panel.** In Corrections on bar 11, no caret is drawn between the two opening rests, before them, or between the second rest and the note; the carets are laid in the body's coordinates. Seen in picture 2 on the desktop; not measured, and unchanged by this lane, since the base draws the same carry panel with no mark.
3. **Bar 12's sharp against the meter** is its own `QUEUE.md` row, as the brief says.

## Files

| File | Lines, base to lane | What changed |
|---|---|---|
| `apps/web/src/lib/score/loupe-ink.ts` | 289 to 375 | `musicInk` adds `musicXs` and `marks`; `preGateBand` (moved); `headEnd` (new); `pageMetrics` reads `headEnd` |
| `apps/web/src/lib/score/loupe.ts` | 990 to 997 | `stripRing` takes the carry panel's span |
| `apps/web/src/lib/score/Loupe.svelte` | 2,987 to 2,966 | calls `headEnd` and `preGateBand`; passes the carry to `stripRing` |
| `apps/web/e2e/loupe-mark-on-first-entry.test.ts` | new, 98 | the two tests |

## What could not be established

- What set the body's clip at 137.69 on the base with the fermata (see "Why the second rest vanished").
- A printed fermata on a first NOTE in another score: 19 exist; none was opened. The survey's bars 26, 58, and 93 stand in for them.
- Whether `loupe-header.test.ts:47` flakes at the same rate on base and lane; the samples are 6 and 7 runs.
- The full Playwright suite was not run; only the `loupe` files.
- Gate 4 and gate 5 on Dann's Mac. Every count here is this sandbox's.
