# Review: brief "the Loupe holds its bar when a mark sits over the bar's first entry" (r1)

**Verdict: BLOCK.** Three blocking findings, each repaired by text in the brief. No ruling of Dann's is touched. The stated cause is real and now measured for bar 11. It does not explain the other two symptoms, and two done-whens cannot be met as written. An r2 that carries the three repairs can go to a lane; the amendments can ride in the same revision.

Reviewer: Fable 5.2, 2026-12-06 Eastern (2026-12-07 UTC). Read on `Shane` at `a6ae4644`; the working tree was dirty only in three untracked briefs under `docs/sessions/`, this one among them (md5 `254dc175ea45b35c164066cf5f126fe5`). No source file differed from the commit. Brief read in full (52 lines).

**How the numbers below were taken.** RUN, not read: a scratch Playwright script (headless Chromium, 1440 by 900 at 2x, the e2e returning-browser storage, service workers blocked) against the dev server already listening on `localhost:5173`, which serves this working tree. I started no server. The script loaded `tchaikovsky-op38-3-voice.musicxml`, opened MELODY, clicked the page's `data-hit` for the entry, opened CORRECTIONS, and pressed Fermata. It read the Loupe's own mounted render (the hidden host `mountRender` fills, `Loupe.svelte:473-484`) through the dev server's `musicInk`, `headBound`, `headerRightOf`, and `restOrNoteInk`, and read each panel's screen box. Units are the render's; "px" is CSS pixels. The script is in the session scratchpad and does not survive; the method is these five sentences.

## What the tree says about the brief's code claims

| Claim | Read | Holds |
|---|---|---|
| `musicInk` at `score/loupe-ink.ts:106-128` | `:106-129`. Skips at `:112-119`: hit rectangles, event-id groups, verse labels, the ring, bar numbers, `[data-analysis]`, `[data-held-measure]`, `[data-meter], [data-key-change]`, descendants of `[data-tacet]` | Yes. The brief's list leaves out verse labels and tacet descendants; neither matters here |
| A marking carries only `data-marking` and is painted after the gate | `packages/score-parser/src/markings.ts:130`: `<text data-marking="${kind}" x=… y=… … pointer-events="none">`. Drawn at `staff-renderer.ts:3154-3204`, after the note loop | Yes |
| `headBound` at `score/loupe.ts:366-370` returns the least x | `:366-370`: `return Math.max(0, Math.min(...all));` | Yes |
| The frame at `Loupe.svelte:787-788` | `:787` `const { nodes, gate, xs: inkXs } = musicInk(sysEl);` `:788` `const headWidthUnits = headBound(inkXs);` | Yes |
| The ring is skipped as "a mark on the music" at `Loupe.svelte:780-786` | `:783-786`, in the comment | Yes |
| `clipToHead` in `loupe.ts` | `:414-417`, rule at `:373-413` | Yes |
| `musicInk` has two callers | `Loupe.svelte:787`, `loupe-ink.ts:273` | Yes |
| `n188-markings.test.ts:322` shows the shape | `:322` matches `<text data-marking="fermata" x="…" y="…"` | Yes |
| `Loupe.svelte` at or under 2,992 | 2,987 lines; `scripts/ratchets.json:11` says 2992 | Yes: five lines of room |

**One fact the brief does not state, and every finding turns on it.** The Loupe does not crop the page's system. It renders the held measure alone: `Loupe.svelte:575-577`, `renderLoupeMeasure(drawnFrom, measure, minGap)`, then `systemMarkup(rendered, { fromMeasure: measure, toMeasure: measure })`, then `mountRender(markup)`. So `sysEl` at `:787` is a one-measure system, and "the system's least music ink" is the bar's own. That is why a mark over a bar's first entry can move the head at all on bar 11, which stands second on the page's system 2. A lane that measures the page's `[data-system]` elements measures the wrong thing.

## Findings

### 1. BLOCKING. Symptom 3 (bar 12, the sharp into the 3/8) is not this cause, and done-when 2 cannot be met by this repair

RUN. Bar 12, entry `m11-0-1`, before and after Fermata:

| | `headBound` | `headerRightOf` | marking x, width | key signature's last sharp, px | meter digits, px |
|---|---|---|---|---|---|
| before | 37.3 | 37.5 | none | 877.5 to 888.9 | 887.6 to 907.5 |
| after | 37.3 | 37.5 | 48.5, 14.6 | 877.5 to 888.9 | 887.6 to 907.5 |

The fermata is not the least x: something counted at 37.3 is, and `restOrNoteInk`'s least is 52.2, so it is not a rest or a note's part. The head's end does not move when the fermata is added, and the sharp overlaps the 3/8 by 1.3 px **with no mark on the bar at all**. The cause is upstream of markings: the head's bound (37.3) stands left of the header's right edge (37.5), so `headEnds` at `Loupe.svelte:971` is false, the head crop is cut at 37.3, and the meter panel gets 8.3 units against 13.8 to 19.3 on bar 11.

INFERENCE, not run: the 37.3 is the underlay's leading hyphen of «‑чай», carried in from bar 11's «слу‑». The pictures agree (the syllable begins left of the note), and bar 10, the brief's clear case, opens on a word.

Repair, in the brief: strike item 3 from "this one cause" and done-when 2 from this lane. Either (a) leave bar 12 out and queue it as its own row, "the head's bound left of the header's edge crowds the meter, no marking needed, bar 12 of the fixture, 37.3 against 37.5", or (b) bring it in as a named second repair with its own done-when: gap between the last key-signature glyph's box and the meter's first digit, measured on bar 12 with no mark, negative on the base (minus 1.3 px here), positive after. Option (a) keeps the lane small. JUDGEMENT.

### 2. BLOCKING. Item 1 (the box beside the rest) is a second fault, measured, and done-when 1 requires it fixed while step 4 says to leave it

RUN. Bar 11, rest `m10-0-1` taken, no mark:

- Panels, px: head 709.7 to 791.5, meter 791.5 to 833.5, **carry 833.5 to 982.2** (viewBox x 52.84, width 68.17), body 982.2 to 1238.3 (viewBox x 72.0, width 117.4).
- The rests are drawn before the gate (`staff-renderer.ts:2639-2654`, an anonymous group, no music handle), so they reach the Loupe through the carry band (`Loupe.svelte:948-972`). The taken rest's ink is at 52.84, width 5.83, which the carry panel puts at about 833.5 to 846.2 px (computed from the panel's box and viewBox, not read off the glyph).
- **The ring is at 930.3 to 963.1 px.** That is where the body's own mapping would put x = 52.84 if the body's crop reached that far left: the body's clone holds that rest at 940.3 to 953.1.

So the ring is laid in the body's coordinates (`pageRing`, `Loupe.svelte:1166-1172`, then the strip), and an entry the carry panel draws stands somewhere else. No marking is involved. This is the brief's "may be a second fault", and it is.

Why it blocks: once step 2 lands, bar 11 with a fermata returns to exactly this layout (head, meter, carry, body). Done-when 1 demands "the selection box surrounds the rest taken" there, and asks for the same four views with no fermata. Step 4 says that if item 1 is a different cause the lane reports and leaves it. A lane cannot do both.

Repair, in the brief, one of:
- (a) Bring item 1 in: "the ring of an entry drawn in the carry panel is placed by the carry panel's mapping", with done-when "the ring's box contains the taken rest's glyph box, measured in px, on bar 11 beat 1 and beat 2, with and without a fermata; on the base the ring's left edge is 84 px right of the rest's". The file is `Loupe.svelte`, which this lane owns, with five lines of ratchet room (amendment C).
- (b) Strike the ring clause from done-when 1 and say the no-fermata pictures will show the box off the rest until the desk briefs it.

Option (a) is what a singer needs: a fermata on a rest that leaves the box on empty stave is still a fault in the feature that just shipped. JUDGEMENT.

### 3. BLOCKING. Done-when 3 asks for a unit test that cannot be written

`musicInk` reads `getBBox()` on every element (`loupe-ink.ts:122`). The unit suite has no layout: `score/loupe.test.ts:436` says so in its own words, "`getBBox()` throws on a detached node and the caller skips it", and every `headBound` test there (`:399-442`) hands it bare numbers. "Drives `musicInk` and `headBound` on a rendered system, through the renderer, not a hand-built SVG" therefore returns an empty list in vitest and passes or fails for no reason. INFERENCE from those lines; I did not run a probe test.

Repair, in the brief: make it a Playwright test, a new file `apps/web/e2e/loupe-mark-on-first-entry.test.ts` (not `loupe-aperture.test.ts`, the hygiene lane's), that loads the fixture, takes bar 11's first rest, presses Fermata, and asserts on the mounted Loupe. The assertion that fails on the base, measured here: **no `.loupe-carry` panel exists after the fermata** (it exists before), and the body's clone holds the taken rest at 797.3 to 810.0 px against a body panel that opens at 857.1. If the lane's repair is a pure function in `loupe.ts`, a vitest case on that function is welcome beside it, not instead of it.

## What the stated cause does explain: bar 11, confirmed

RUN. Bar 11, rest `m10-0-1`, before and after Fermata:

| | `headBound` | least counted element | carry panel | ring, px |
|---|---|---|---|---|
| before | 121.01 | the Cyrillic syllable «слу», x 121.01 | 52.84 to 121.01 | 930.3 to 963.1 |
| after | 48.47 | `<text data-marking="fermata">`, x 48.47, width 14.56 | **none** | 787.3 to 820.0, inside the head panel (745.3 to 827.1) |

The marking is the least x by 105 units. The head's bound drops left of the opening rest (52.84), so the band between the header (37.49) and the bound holds nothing and `carryBand` returns no band (`Loupe.svelte:972`). The body panel opens at viewBox x 80.2, right of the taken rest and of the fermata (48.47 to 63.03), so neither is in any panel. My screenshot matches lane 108's `7-loupe-rest-bar-after-fermata-en-desktop.png`: both rests gone, no fermata, the box on the key signature. **Fable's inference for item 2 is now a measurement; for item 3 it was wrong** (finding 1).

Step 1's stop rule ("if the numbers do not show the marking as the least x, stop and report") would stop the lane on bar 12. With finding 1 repaired it no longer does.

## Amendments

**A. Say that the Loupe renders one measure.** Add the sentence under "Where the cause is": the render is `Loupe.svelte:575-577`, one measure, and step 1 reads that mounted render (the hidden host of `mountRender`, `:473-484`), never the page's system. Done-when 4 says "every system of the fixture"; it should say **every measure's own Loupe render**, since that is what `headBound` is called on at `:788`. The page-wide survey at `loupe-ink.ts:273` is the one place the page's systems are read.

**B. "Skip it as the ring is skipped" clips the fermata, so the done-when must measure the mark whole.** INFERENCE from the numbers above: with the marking left out of `musicInk`, bar 11's carry band opens on the rest's ink at 52.84 (the band walk at `Loupe.svelte:949-970` is before the gate only, and a marking is after it), and the fermata begins at 48.47, so its left 4.4 units of 14.6 fall outside the carry crop. On a bar that opens on a note, the marking being counted is what keeps a fermata whole today wherever it is the least ink. Step 3 foresees a dropped mark; it should also name a cut one. Add to done-when 1: "the fermata's box lies wholly inside one drawn panel, measured in px, on bar 11's first rest and on a first note whose fermata is the bar's least ink". The brief already leaves the repair to the lane; this makes the wrong one fail.

**C. Room.** `Loupe.svelte` 2,987 of 2,992: five lines. `score/loupe.ts` is 990 lines and has no entry in `scripts/ratchets.json`, so the unlisted limit of 1,000 applies (`:3`): ten lines. `score/loupe-ink.ts` is 289. Name all three. A repair with its comment "citing this brief" will not fit in `loupe.ts` plus `Loupe.svelte` unless the comment lives in `loupe-ink.ts`, where `musicInk` is. Say so.

**D. Close the third "could not be established".** `loupe-ink.ts:273` is `const bound = headBound(musicInk(sys).xs);`, the same call on each page system, used at `:279` for the first measure's lower bound. So yes, a marking that is the least ink on a page system's first entry moves `bound` there, and can only lower `minTotalSpan`. READ, not run. Whichever repair the lane chooses changes both callers unless it says otherwise; the report should give `pageMetrics`' three numbers before and after on the fixture with the marks added.

**E. File boundaries.** They hold against both sibling briefs as written: the hygiene brief leaves the four `Loupe.svelte` comments out on purpose (its line 19) and owns `LoupePrintStrip.svelte`, `loupe-print.svelte.ts`, `binder.ts`, `RootPanel.svelte`, and `e2e/loupe-aperture.test.ts`; the accidentals brief stays under `packages/score-parser/src/`. Two additions keep it that way: name the new e2e file (finding 3) as this lane's, and state that **a repair needing a new handle on the marking in `markings.ts` is out of bounds: stop and report**, because that file is in the accidentals lane's package. The done-when's `e2e/loupe*` run includes `loupe-aperture.test.ts`, which the hygiene brief says fails on the base; "reporting any whose result changes" covers it, and the brief could say so.

**F. Give the lane these numbers.** Paste the two tables for bar 11 and bar 12 into the brief as the base's reading at `a6ae4644`, desktop, English. The lane still measures first; it then knows what agreement looks like.

## Each done-when, against the base

| Done-when | Measurable | Fails on the base |
|---|---|---|
| 1. bar 11 with a fermata: rests, fermata, box, clear header | Yes once "drawn" means a px box inside a panel (amendment B) | Yes: no carry panel, ring in the head panel. But the ring clause cannot pass under step 4 (finding 2) |
| 2. bar 12: sharp and 3/8 do not touch | Yes, as a gap in px | Yes, minus 1.3 px, and it will still fail after the marking repair (finding 1) |
| 3. unit test through the renderer | No (finding 3) | Not applicable |
| 4. unmarked bars keep their head's end | Yes, on each measure's own render (amendment A) | It is a no-change check; it has no failing base by design |
| 5. gates and the ratchet | Yes | Not applicable. Add `loupe.ts`'s ten lines (amendment C) |

## What I could not establish

- **Why the second rest is not drawn after the fermata.** The body's clone holds it at 915.9 to 928.6 px, inside the body panel's box (857.1 to 1202.7), yet neither my screenshot nor lane 108's shows it. I did not read the body panel's inner layout (the caret widening after `Loupe.svelte:1200`) far enough to say what hides it. The lane's step 1 should include it.
- **What the element at 37.3 on bar 12 is.** Inferred to be the underlay's leading hyphen; not named by a read of the node.
- **Where the taken rest's glyph is on screen in the carry panel.** Computed from the panel's box and viewBox, not read from the glyph.
- **A printed fermata on a first entry.** The fixture holds none (`grep -c fermata` is 0), and I did not search the other fixtures. The brief's own "inferred" stands.
- **Phone and French.** Every number here is desktop 1440 by 900, English.
- **That the mounted host held the final attempt's render** and not a spacing attempt's. Its hit ids were the held bar's on every read, and the carry panel's viewBox (52.84 plus 68.17 is 121.01) agreed with `headBound` to the hundredth, which is the evidence it did.
- **That vitest here has no `getBBox`.** Read from `loupe.test.ts:436`, not probed.
- Gates were not run. No file other than this one was written.
