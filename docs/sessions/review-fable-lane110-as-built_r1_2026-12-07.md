# Review: cloud lane 110 as built, the Loupe keeps its bar when a mark sits over the bar's first entry, r1

By Fable 5.2, 2026-12-07 04:3x UTC (2026-12-06 evening, Eastern), for the desk. Read-only.

**Verdict: DO NOT MERGE as built. Send it back for one small r2 commit.** The lane does what the brief asks on every case the brief names, and it mends the nineteen bars that vanished. But the two new rules reach two cases the lane did not measure, and on each the base is right today and the lane, by my reading of the code, is wrong:

- **Finding 2:** a fermata on the first NOTE of a bar that opens on rests, where the fermata is the leftmost music ink, is split between the carry panel and the body. Every such bar of a score with no words is affected.
- **Finding 5:** a taken caret among the opening rests loses its box, which moves about 100 px left of the caret. All nineteen rest bars of the fixture are affected, with no mark at all.

**Both are INFERENCE from the code and from the lane's own measured numbers. I ran nothing.** Each has a one-minute walk, named below. If both walks come back clean, I am wrong and the lane merges as it stands. The repairs I suggest are about six lines together.

The dash in picture 7 (the desk's observation) is the first note's own ledger line, cut at the seam. The mechanism is the base's. Finding 8.

## What I read, and where

- **The lane:** `cloud-lane-110` at `d14f37fc` (three commits on `a6ae4644`: `d21f6d9d` the brief, `0eafee34` the code, `d14f37fc` the report and pictures), read through GitHub (`gh api`, repo `DannMitton/Ilya`): the whole compare diff; `Loupe.svelte`, `loupe-ink.ts`, `loupe.ts`, the new e2e file, `scripts/ratchets.json`, and the report in full; pictures 2 and 7 (base and lane) as pixels. The branch is not fetched locally.
- **Local `Shane`:** `2f0f1087`. The working tree was dirty: `docs/memory/QUEUE.md` modified, two untracked files in `docs/sessions/`. None is the lane's. Between `a6ae4644` and `Shane`, nothing the lane owns changed (`git diff --stat`: `loupe-aperture.test.ts`, `LoupePrintStrip.svelte`, `loupe-print.svelte.ts`, and `packages/score-parser/package.json` only).
- **The brief** r2 and the lane's report r1.
- **The renderer** on `Shane`: `packages/score-parser/src/staff-renderer.ts` (ledger lines, the event group, the markings pass).
- **Lane 111** through GitHub: its file list against `a6ae4644` (four commits ahead when I read it).
- **CI:** the check runs on `0eafee34` and `d14f37fc` were all `in_progress` when I finished. No CI result is on record for this lane.
- I ran no test, built nothing, and started no server. Every line number below is in the lane's file at `d14f37fc` unless it says `Shane`. Pixel figures are CSS px, read from the lane's 2880 by 1800 pictures at half scale.

## Findings

### 1. The code against the brief

1. **CHECKED. A bar with no marking takes the base's path, to the letter.** `headEnd` (`loupe-ink.ts:209-213`) returns `headBound(ink.xs)` and a copy of the band wherever `ink.marks` is empty, and `xs` is built as before (`:141`). A bar with a marking and no pre-gate ink between the header and the music also returns `headBound(ink.xs)`. `preGateBand` (`:155-180`) is the old walk moved; I compared it with the removed block of `Loupe.svelte` line by line and found no difference. The one change in cost: the band is now walked on every frame and for every page system in `pageMetrics` (`:354-355`), where the base walked it only when a meter drew. `pageMetrics` caches per container, so this is small. `clipToHead`, `carryBand`, and `measureWindow` are untouched.

2. **FINDING, blocking. A fermata on the first note after opening rests is split wherever it is the leftmost music ink.** `headEnd` asks one question: is there pre-gate ink between the header and the music's own bound (`:211-212`)? If so, the head ends on the music and EVERY marking joins the band (`:213`), whichever entry it stands on.
   - **The case.** A bar that opens on a rest, then a note. A fermata on the note, with nothing left of it: no syllable reaching further left, no accidental. The fermata is wider than its notehead: the lane measured 48.47 against 52.25 on bar 58, so its left 3.8 units stand left of the music's bound.
   - **The base.** `headBound(xs)` is the fermata's left, F. The rests are left of F, so the carry runs from the rest to F, the body opens at F, and the fermata is whole in the body.
   - **The lane.** The rest makes `carried` true. The head is the notehead's left. The carry closes there (`carryBand`, `loupe.ts:645-657`) and the body's clip opens there (`Loupe.svelte:1761`). So the fermata's left 3.8 units are drawn at the carry panel's right edge and the rest of it in the body, with the body's caret room between: the same split the lane measured in its first build on bars 26, 58, and 93 (8.2 px and 23.8 px of a 32 px glyph, `loupe-ink.ts:200-203`).
   - **Why the lane's survey did not see it.** The survey pressed Fermata on each bar's FIRST ENTRY, which on the nineteen rest bars is a rest. The e2e adds the second rest. No measurement put a fermata on the first note after the rests.
   - **Where it bites.** Every score with no words, and scans often have none (picture 7's own panel says "Ilya could not read any words from this image"). On a score with words, only where no syllable reaches left of the fermata; on the fixture that was 3 of 60 note-first bars, so the count among the nineteen rest bars is NOT ESTABLISHED. Bar 11 is safe: in picture 2 «слу» starts left of the notehead by more than the fermata's overhang.
   - **The walk.** On the lane, `docs/sessions/measure-set3-four-below_2026-10-11/after/drops/V.musicxml`, bar 13 (two rests, then A4) or bar 22 (a rest, then F4), neither with a printed fermata: take the first note, press Fermata. Expect the fermata's left edge at the carry panel's right edge and the rest of it about 100 px right. The same on `Shane` should show it whole.

3. **FINDING, the same hole from the other side. The rule that keeps bars 26, 58, and 93 on the base's path is tuned to these fixtures.** Those bars stay on the base's path because nothing is painted before the gate between the header and the notehead. A first note on a ledger line breaks that: the ledger line is a bare `<line>` pushed before the note's group (`staff-renderer.ts:2702` on `Shane`, the group opens at `:2900`), and it is wider than the head (`ledgerHalf`, `:1262`, the head's half-width plus `legerLineExtension`). So `preGateBand` holds its span, `band.some(...)` is true on the ledger's left stub alone, and a fermata on that note is split exactly as in the lane's first build. Bars 26, 58, and 93 pass because their first notes sit inside the stave. None of the nineteen printed fermatas on a first note in the tree was opened (the report says so). INFERENCE, not run.

4. **SUGGESTED REPAIR for 2 and 3, JUDGEMENT, not run.** Decide by the marking, not by the bar. A marking that ends at or before the music's bound stands over a carried entry, and joins the band. A marking that crosses the bound stands on the first note, and pulls the head back to its own left, as the base does. In `headEnd`:

   ```ts
   const music = headBound(ink.musicXs);
   const over = ink.marks.filter((m) => m.right <= music);
   const head = headBound([...ink.musicXs, ...ink.marks.filter((m) => m.right > music).map((m) => m.left)]);
   return { head, band: [...band, ...over] };
   ```

   By hand: bar 11 with a fermata on either rest gives head 121.02 and the fermata in the band, as the lane does now. Bars 26, 58, and 93 give the fermata's left, as the base. A ledger-line first note gives the fermata's left, and the ledger's stub should be right of it (the fermata's half-width is about 7.5 units, the ledger's less), so no carry opens. A rest and then a note with the fermata gives F and a carry from the rest to F, as the base. No marks gives `headBound(xs)`. `headEnd` is a pure function of numbers: a vitest table of these five rows belongs beside it (the lane added none; the brief welcomed one).

5. **FINDING, blocking. A taken caret's box is placed by the carry panel's map, and leaves its caret.** `stripRing` now picks the map by the ring's centre (`loupe.ts:813-814`), and `Loupe.svelte:1691-1698` passes the carry for whichever ring is drawn, `pageRing ?? caretRing`. The brief's step 3 is about an ENTRY the carry panel draws. A caret is never drawn by the carry panel: every caret is drawn in the body, in the body's coordinates (`caretsMarkup`, and the lane's own flag 2). But a caret between opening rests has a system x inside the carry's span. In picture 2 (bar 11) three carets stand in the body's left margin, left of the note, at system x between the rests and the note, all below 121.02. `caretRingBox(sysEl, taken.x, ...)` (`Loupe.svelte:1530`) is centred on that x, so the lane's `stripRing` sends the box to the carry panel while the caret stays in the body. On bar 11 the caret between the second rest and the note is drawn near 1071 px, and its box would land near 961 px. On the base the box is on the caret.
   - **Where it bites.** Every bar with a carry panel, with no mark at all: all nineteen rest bars of the fixture.
   - **The walk.** On the lane, the fixture, bar 11, Corrections: step the cursor from the first rest to the gap after it. Expect the box between the two rests in the carry panel and its caret alone in the body.
   - **SUGGESTED REPAIR, one line, not run:** pass the carry only for an entry's ring. `Loupe.svelte:1698`: `pageRing && carry && { ...carry, leftPx: headWidth + meterWidth }`. `Loupe.svelte` has the room (2,966 of 2,992).
   - INFERENCE from the code and the picture's geometry. NOT ESTABLISHED by a run, and no e2e test reads `.loupe-ring` with a caret taken.

6. **CHECKED. The ring for a carried entry is right.** A carry exists only where the body's view opens at the head (`carryBand`, `loupe.ts:652`), and the body's clip never opens left of it (`Loupe.svelte:1761`, `:1861`), so an entry whose ring centre lies in the carry's span is drawn by the carry panel and by nothing else. `leftPx` is `headWidth + meterWidth`, the carry panel's left on the strip. The default argument keeps the two existing `stripRing` tests (`loupe.test.ts:770`, `:778` on `Shane`) on the old path.

7. **CHECKED. Both callers.** `pageMetrics` reads `headEnd(...).head` (`loupe-ink.ts:354-355`). On a page system the result differs from the base only where a marking is the leftmost ink after the gate and something is painted before it, which is the same condition as on the frame. The lane's four rows of `pageMetrics` are equal; I did not re-measure them.

### 2. The dash in picture 7 (the desk's observation)

8. **What it is: ESTABLISHED from the pixels and the code. It is the left end of the eighth note's own ledger line, drawn by the carry panel at its right edge.**
   - **The pixels.** In `7-printed-grech-bar1-lane-en-desktop.png` the dash runs 1006.5 to 1008.5 px across, on rows 562.0 to 562.5. The note's ledger line is on the same two rows, and in the body it now runs from the notehead's left (1108.0) to 1126.0: its right stub is there and its left stub is gone. The lane's report gives the carry panel as 865.6 to 1008.8 px. So the dash ends on the carry panel's right edge, and the note's ledger line is missing exactly that piece. In the base picture the ledger line shows both stubs.
   - **The code.** The ledger line is a bare `<line>` from `nx - ledgerHalf` to `nx + ledgerHalf`, painted before the note's group, with no handle (`staff-renderer.ts:2697`, `:2702`, `:1262` on `Shane`). This score has no words, so the music's bound is the notehead's left, and the line's left end stands left of it. `carryBand`'s own comment names this (`loupe.ts`, "the first sung note's LEDGER LINES ... its left end stands just left of `headBound`") and promises "a ledger line that straddles the seam is still whole", which was true while the carry and the body abutted. They no longer abut: the body's crop opens a caret margin left of its clip (`Loupe.svelte:1195`, widened further by the carets' footprint), so the two halves stand about 100 px apart (1008.8 to 1108.0 here).
   - It is not foreign ink, not a clone artefact, and not a marking: no element but the ledger line is painted at that height there.

9. **Whose doing: the mechanism is the base's; the lane makes it show on this bar.** The lane changes nothing in `carryBand`, the body's clip, or the caret margin. On the base this bar has no carry panel at all (the head fell to the printed fermata), so the ledger line is whole in the body, and both rests and the fermata are in no panel. The lane restores the carry panel, and the seam comes with it. **NOT ESTABLISHED by a run:** that the base draws the same dash on a bar with a carry panel and no mark. It should, by the code. Two places to look on `Shane` today: the fixture's bars 21 and 72 (two rests, then C♯4 on a ledger line; clean if the syllable reaches left of the ledger line's end, a dash if not), and `V.musicxml` or any wordless score with a rest and then a note on a ledger line.

10. **The smallest repair, JUDGEMENT, not run, and not this lane's by the brief's done-when 4.** Move the seam to the ledger line's left end, so the carry closes before it and the body draws it whole: where a horizontal `<line>` of the band crosses the head, the head is that line's left. Three lines or so in `preGateBand` and `headEnd` (flag a span whose `y1` equals `y2`; take its left into the head). It moves the head by one ledger extension (about 2 px here) on unmarked bars whose first note sits on a ledger line with nothing left of it, which is exactly the set that shows the dash, and done-when 4 forbids this lane to move an unmarked head. So: its own `QUEUE.md` row with a measure first, or folded into r2 if the desk rules the dash must not ship beside the repair. The comment at `loupe.ts` ("still whole") is false today either way and should say so.

### 3. Ratchets

11. **CHECKED.** `Loupe.svelte` is 2,966 lines against 2,992; `loupe.ts` is 997 with no entry, against `newFileMaxLines` 1,000; `loupe-ink.ts` is 375. `scripts/ratchets.json` is untouched by the lane and unchanged on `Shane` since the base. **FOLLOW-UP at the merge:** lower `Loupe.svelte`'s ceiling to the merged length (2,966 plus the one-line repair of finding 5 is still 2,966). **NOTE:** `loupe.ts` has three lines left; the next change to it needs a module.

### 4. The e2e test

12. **CHECKED by reading; I did not run it. It fails on the base for the right reasons.** Before the fermata, the base's ring is laid by the body's map, so `inside(rest, ring)` is false (the lane's run: ring 931.27 to 963.99 against the rest at 834.39 to 847.39). After it, the base has no `.loupe-carry`, so `:89`, `:90`, `:92`, and `:94` fail. The assertions after the hard preconditions are soft, so one base run names every failure. Selectors, waits, and the `/src/lib/...` import follow the house's own e2e files (`loupe-aperture-rig.ts`, `loupe-rest-bars.test.ts`; the suite runs against `pnpm dev`).

13. **NOTE. "The rest is in the carry panel" is asserted by presence, not by position.** Every panel holds the whole clone, so `carry.querySelector('[data-loupe-hit=...]')` finds the rest whenever a carry panel exists, drawn in its window or not. The test maps the rest through the carry's viewBox and checks it against the ring, never against the carry panel's own box. One more soft line closes it: the rest's left and right inside `after.carry`'s. The fermata is checked that way already (`:91`).

14. **FOLLOW-UP, with r2.** Two cases the file should hold, each failing on `d14f37fc` if findings 2 and 5 are real: a fermata on the first note after opening rests where it is the leftmost ink (a `headEnd` vitest row serves better than a fixture hunt), and a taken caret among bar 11's rests with `.loupe-ring rect` against the caret's own box.

### 5. The lane's two flags

15. **CHECKED, on the base too, out of scope. The ring's top crosses a fermata over the taken entry.** `ringBox` (`selection-ring.ts`) reads the entry's ink and the stave, and no file under `apps/web/src/lib/score/` but the lane's `loupe-ink.ts` reads `data-marking`. The lane does not touch `selection-ring.ts`. The lane measured the same crossing on bar 58 on the base. It is new to the eye on a rest only because the base drew no rest. Whether the box rises over a mark is taste: Dann's, as a row.

16. **CHECKED, on the base too, out of scope as a repair, but see finding 5.** The carets are drawn in the body alone on the base and the lane alike; a caret between two carried rests stands in the body's margin, about 100 px right of the gap it names. The lane changes no caret. But the lane's ring rule assumed every ring whose centre is in the carry's span belongs to the carry panel, and the caret's ring is the exception. Moving the carets into the carry panel is its own row; until then the caret's box must stay with the caret.

### 6. Merge order with lane 111

17. **CHECKED. No shared file today.** At four commits ahead of `a6ae4644`, lane 111 touches no `loupe*` file and not `Loupe.svelte`. It touches `MarkCells.svelte` (plus 3) and adds `ParensCell.svelte`; the lane's e2e reaches the fermata by `[data-mark-cell="fermata"]`, an attribute, so a new cell does not move it. `staff-renderer.ts` is lane 111's alone.

18. **NOTE. What the second merger re-measures, on the merged tree.** Lane 111 changes which accidentals are drawn and how wide a parenthesized one is, and an accidental is music ink after the gate (`data-of-event`), so it can become a bar's leftmost ink.
    - `headBound(xs)` and `headEnd(...).head` on all 79 bars of the Tchaikovsky fixture, unmarked, against lane 110's table (done-when 4), naming any bar that moved and the accidental that moved it.
    - Bars 26, 58, and 93 with a fermata on the first note: whether the fermata is still the leftmost ink, and whole.
    - Bar 12: the sharp against the 3/8 (its own row; lane 111 moves a bar-opening sign right "at once").
    - `pageMetrics`' three numbers on the fixture.
    - `loupe-mark-on-first-entry.test.ts`, both tests.
    - Lane 111's own Loupe readings of bars 3 and 6 (its done-when 1).

### Housekeeping

19. **NOTE.** The report says the e2e file is 98 lines; it is 97. The report's "Seen, not in this lane" does not mention the dash of picture 7, which is in the lane's own picture. The base's clip at 137.69 stays NOT ESTABLISHED, as the report says; it does not arise once the head is right.

20. **NOTE. No CI result yet** for `0eafee34` or `d14f37fc` (all four check runs `in_progress` at 04:3x UTC). The lane's gates are its sandbox's.
