# Review: the brief for two marks on one note (Fable, r1, 2026-12-07)

Reviewed: `docs/sessions/brief-code-mark-order_r1_2026-12-07.md` (untracked). Read from Dann's tree, branch `Shane` at `fbe7de29`, working tree dirty in `docs/memory/ENVIRONMENT.md` and `docs/memory/OPEN.md`, two untracked files in `docs/sessions/`. No code is dirty. No git write, no server, no test run. The arithmetic below replays `lay` and `stack` on the font's JSON boxes, in stave spaces from the middle line; nothing was drawn.

Tags: SOURCED, MEASURED, INFERENCE, JUDGEMENT.

## Verdict

**SEND WITH AMENDMENTS.** The plan is the critique's recommendation and the code citations are sound. Three steps are not yet testable as written, because steps 2, 3, and 4 each leave the lane to choose a rule. Nothing here needs Dann.

## Blocking amendments

### B1. Steps 2 and 3 contradict each other off the stave. Say where the stave ends.

MEASURED. `lay` snaps an `IN_SPACE` mark to a space centre at every height, not only inside the stave (`markings.ts:120-126`; the grid runs on through the ledger region). So for a stem-down D5 with staccato and tenuto, the dot centres at 2.5 and the line at 3.5: both above the stave, and 0.728 sp of air between them. Step 3 asks for about 0.12 there, and done-when 1 asks for "the off-stave gap equal to the measured Finale value". Both cannot hold.

The same snap already gives step 2 what it asks: with any gap under 0.73 sp the second `IN_SPACE` mark lands in the next space out. Step 2's "make the stack honour it for the second mark" therefore has work to do only for a second mark that is not in `IN_SPACE`, which is step 4's subject.

Amend: define the boundary in one sentence, and say which rule governs each side. A wording that keeps every single-mark render where it is today:

> The first mark is laid as today. A later mark in `IN_SPACE` takes the next space centre out while that centre is inside the stave (less than 2 sp from the middle line). Beyond that, a later mark stands the Finale gap from the mark beneath it and is not snapped.

Done-when 1 then names its cases: "two marks never in one space" for stacks inside the stave, "the Finale gap" for a second mark whose place is outside it.

### B2. Step 4 has no test for "cross", no destination, and no rule for a stem-up note.

Four gaps, each of which the lane would otherwise settle by guess.

- **The accent cannot fit a space at all.** MEASURED, `FinaleMaestro.json`: `articAccentAbove` is 0.920 sp tall; the clear air between two stave-lines is 1 less `staffLineThickness` 0.091, which is 0.909. Centred in a space, the accent overlaps each line's ink by 0.006 sp. Read strictly, "never crosses a stave-line" means no accent ever stands inside the stave. Read with `SNAP_TOL_SP`, an accent centred in a space passes. The brief must give the number. The brief's quotation of item 14 elides the clause that bears on this: "they may come onto it when they would otherwise be far from the note; > is clearest centred in a space" (page notes, line 23). INFERENCE: the desk's settlement (4) in `OPEN.md` chose "clear of the stave", so the plain statement is "an accent or strong accent whose ink would lie inside the stave goes outside it". That is simpler to test than "cross". Item 11 (p. 117) supports it for the strong accent: "The strong accent (^) usually goes above the stave whatever the stems."
- **It moves lone accents, and the brief does not say so.** MEASURED: a lone accent on a stem-down B4, C5, or D5 crosses a line today (0.80 to 1.72, 1.30 to 2.22, 1.80 to 2.72). Step 4's wording covers them, the brief's title does not. State that the rule applies to a lone accent. It moves the first accent of `n188-markings` (bar 2, D5): `n188-markings.test.ts:302` still passes (`first.y` is above the head), but its comment "inside the stave's reach" (`:301`) becomes untrue, and that system's viewBox top rises.
- **How far out.** "Clear the stave" needs a clearance, tagged. JUDGEMENT: reuse `MARK_HEAD_GAP_SP` (0.3), measured from the top line's ink, so the D5 accent (2.35) sits level with the unsnapped E5 accent (2.30) and not 0.2 sp above it, as `MARK_ABOVE_STAVE_GAP_SP` (0.5) would put it.
- **Stem-up notes.** MEASURED: a stem-up B4 (a beamed group) lays its accent below the head at 0.83 to 1.75, across the second line, and the fallback at `:170` does not fire. "Move it out" there means below the stave, which the file's header forbids ("THE WORDS NEVER MOVE LOWER", `markings.ts:15-19`, rule 74). Amend: in the down direction the whole stack takes the above-the-stave fallback; a stack is never split across the head, and no mark's ink goes below the bottom line.

### B3. One constant is not "Finale's gap". The font has three.

MEASURED, critique section "What I measured": 0.124 (accent over staccato), 0.208 (accent over tenuto), 0.312 (tenuto over staccato). The brief's step 3 and its Sources line give 0.124 as "the gap between two stacked marks", and ask the lane to tag the constant SOURCED to the font. For two of the three pairs the font says otherwise, so the tag would be false.

Amend, one of:

- a gap per pair (three SOURCED entries, and a JUDGEMENT fallback for pairs Finale has no glyph for: stress, unstress, staccatissimo, strong accent), or
- one constant, 0.124, tagged SOURCED for staccato with accent and JUDGEMENT for every other pair, in those words.

Done-when 1 then says which. Either way, add that the value is Maestro's and is applied under Bravura and Leland too (`notation-fonts.ts:36-40`), tagged JUDGEMENT there.

## Non-blocking amendments

1. **Line citations.** "The above-the-stave fallback at `:168-170`" is at `markings.ts:170-172`. The `stack` calls are at `:169` and `:171`; `:166` is the filter. `:133-144`, `:59`, the `0.25` at `:35`, and `singer-marks.ts:80` are right.
2. **"And the wedge."** `Articulation` (`types.ts:654-664`) has no wedge kind; `staccatissimo` draws `articStaccatissimoAbove`. Drop the words, or the lane looks for a kind that is not there. Say the sort is stable for two marks of one rank.
3. **Rule 74's source.** The brief cites v7; `AGENTS.md` binds v6. I checked line 1 of both files in `~/Downloads` ("(v6)", "(v7)"); rule 74 is the same words in each (v6 line 258, v7 line 260). Cite it as "rule 74, same words in v6 and v7".
4. **Step 5, the doubled dot.** A note printed `detached-legato` shows the Staccato cell off (`carriesMark` tests `'staccato'` exactly, `singer-marks.ts:45-47`). If she presses it, the expanded stack draws two dots. Say one of: no glyph is drawn twice in one stack and her kind keeps the `data-marking` handle (`melody/singer-marks.test.ts:131` counts it), or "not this lane" with a row. Also say the expansion happens after the `drawsOnEvent` filter at `:166`, so a scan's undrawn `detached-legato` stays undrawn.
5. **A8.** My critique said the reorder moves none of A8's measurements. Step 4 was not in view then. It raises the `n188-markings` bar 2 accent, and A8 r3's step 0 records "each system's viewBox top and height" for that fixture (brief r3, lines 118-120). No slur moves: that D5 carries no slur. Tell the lane to report that system's viewBox top before and after, so whichever lane lands second re-bases one figure.
6. **Done-whens to add.**
   - No mark's ink below the bottom line in any case of the matrix, and the underlay baselines of `n188-markings` unchanged (the helper is `underlayBaselines`, `n188-markings.test.ts:192`).
   - The order holds whichever way the file lists the marks (accent then staccato, staccato then accent).
   - One test through `withMarks`: her staccato on a printed accent draws one of each kind, the dot nearer the head.
   - `out.top` and `out.bottom` for the event equal the outermost ink of the stack (the slur's seam, `ties-and-slurs.ts:350`).
   - Name the pairs: staccato with accent, staccato with tenuto, tenuto with accent, staccato with strong accent, and one stack of three.
7. **Fixtures.** No fixture note carries two marks, and none carries `detached-legato` (critique section 2; confirmed again today for `<detached-legato>` under `packages/` and `apps/web`). Done-when 5's second and third pictures need a file. Tell the lane to add one fixture with a `.provenance.md`, as `n188-markings.musicxml` has.
8. **Measuring the font in a cloud sandbox.** Step 3 asks the lane to measure. It needs FreeType (Pillow); if the sandbox lacks it, let the lane cite my figures and say so in "what was not measured".

## What I checked and found sound

- **The Loupe's crop.** `loupe-ink.ts:142` reads each marking's x span. A stack centred on the head is no wider than its widest mark, in either order. No effect.
- **Slur clearance.** `ties-and-slurs.ts:350` reads `marks.top` and `marks.bottom`, which `record` (`markings.ts:146-154`) fills with the outermost ink whatever the order. A tighter gap lowers it; step 4 raises it. Both go through the same seam.
- **Tests that read `data-marking`.** `n188-markings.test.ts:287-291`, `:346`, `:400-407`, `e2e/loupe-mark-on-first-entry.test.ts:63`, and `melody/singer-marks.test.ts:131` count kinds the brief leaves one glyph each. Two glyphs under `detached-legato` break none of them: no test counts that kind.
- **The lane 108 pictures** exist: `6-accent-plus-staccato-loupe-en-desktop.png` and three siblings.
- **The page notes' quotations** (items 13, 14, 16) match the file at lines 22, 23, and 25, apart from the elision named in B2.

## What I could not establish

- Any render. Every position is arithmetic on the code's numbers.
- Gates 3, 4, and 5 and the ratchets: I did not run them or read their scripts.
- Whether `headOf` returns exactly the JSON's head box (0.504 above centre); I took it from the critique.
