# Delta review: the brief for two marks on one note, r2 (Fable, 2026-12-07)

Reviewed: `docs/sessions/brief-code-mark-order_r2_2026-12-07.md`, against my r1 review, my critique, and `packages/score-parser/src/markings.ts`. Read from Dann's tree, branch `Shane` at `2c1fd864`; the working tree holds two untracked files in `docs/sessions/` and no dirty code. No git write, no server, no test run. The figures below replay `lay` and `stack` on the three fonts' JSON boxes, in stave spaces from the middle line, y up. Nothing was drawn.

Tags: SOURCED, MEASURED, INFERENCE, JUDGEMENT.

## Verdict

**SEND WITH AMENDMENTS.** No blocker. The three r1 blockers are settled and the settlements hold against the code. Amendment 1 is a real gap and should go in before the lane starts; 2 to 6 are one-line tightenings. None needs Dann, and none needs a further review.

## The desk's settlements, checked

**B1, where the stave ends. Sound.** The on and off definitions are testable and exhaustive: ink overlaps the band between the outer lines' ink, or lies wholly outside it. MEASURED: for the three table pairs I ran both readings of "a further mark" (always the next space out, or the pair gap first and a snap only if that lands on the stave) on every stem-down head from G4 to E5. They agree at every position. For example C5 with staccato and tenuto: dot 1.298 to 1.702; the line at the 0.312 gap would be 2.014 to 2.154, on the top line's ink, so it moves to the 2.5 centre, which is also the next space out. D5: the dot snaps to 2.5 (off the stave), the line stands at 3.014 to 3.154, gap 0.312.

**B2, the accent. Sound, on Maestro.** MEASURED: after step 2 a lone stem-down accent stands at 1.04 to 1.96 on B4 and at 2.04 to 2.96 on C5 and D5. Each touches a line's ink by 0.0055 sp, under the 0.02 tolerance. E5 is off the stave and stays at 2.304, so the heights rise in order and nothing jumps past its neighbour. The first accent of `n188-markings` (D5) rises from 1.80 to 2.04; `n188-markings.test.ts:302` still holds. The stem-up question is closed by step 6: the fallback at `markings.ts:170-172` takes the whole stack above the stave, and done-when 2 pins it. See amendments 1 and 2 for what the brief does not yet say.

**B3, the gaps. Sound.** Three SOURCED pair values match my critique's table (0.124, 0.312, 0.208); the rest keep 0.25 as JUDGEMENT. A lone off-stave mark keeping today's snap is right: it is `lay` unchanged for the first mark, so no single-mark render moves except the on-stave accent. The Bravura and Leland half of B3 was not taken; it is amendment 1.

**Detached-legato. Sound.** Expanding after the filter at `:166` keeps a scan's undrawn kind undrawn. One dot carrying `data-marking="staccato"` keeps `melody/singer-marks.test.ts:131` true. `withMarks` (`singer-marks.ts:80`) pushes `'staccato'` beside `'detached-legato'`, so the doubled case is reachable and the rule is needed.

**Non-blocking items 1 to 8 of r1.** Applied, except the fixture's provenance file (amendment 6). Line citations are right; "called at `:166-171`" is loosely `:169` and `:171`.

## Amendments

1. **The 0.02 sp tolerance holds for Finale Maestro only. Say so.** MEASURED from the three metadata files, an accent centred in a space overlaps each line's ink by:

   | Font | Accent height | Clear air (1 less line thickness) | Overlap per line |
   |---|---|---|---|
   | Finale Maestro | 0.920 | 0.909 | 0.0055 |
   | Leland | 0.940 | 0.890 | 0.025 |
   | Bravura | 0.976 | 0.870 | 0.053 |

   Also, `articStaccatissimoAbove` fits a space in Maestro (0.884) and not in Leland (0.992) or Bravura (1.180). Add to Definitions: "The tolerance and every 'does not cross' claim are for Finale Maestro, the default; the tests run on Maestro. Under Bravura and Leland the same placement rule applies and no claim is made." Add to step 3: "The table is Maestro's and is applied under all three fonts, JUDGEMENT there" (`notation-fonts.ts:36-40`). Without this a lane that writes a font-blind check, or tests on the wrong font, fails on a rule that cannot pass.

2. **Step 2: name the snap's direction and its cost.** Add: "The centre is the nearest space centre outward from the head, as `lay` snaps today, never inward." MEASURED: inward would leave 0.036 sp between the accent and a head in a space. Outward, a lone accent stands 0.536 sp clear of a head on a line and 1.04 sp clear of a head in a space (C5: head top 1.004, accent from 2.04). The dot's figures today are 0.30 and 0.80. JUDGEMENT: 1.04 is the price of "centred in a space" for a glyph 0.92 tall; item 14's "far from the note" clause is about bringing an accent onto the stave, so it does not argue against it. Done-when 8 already asks for the C5 picture, which is the worst case. State the two figures in the brief so the lane does not read 1.04 as a bug.

3. **Steps 2 and 3: one sentence for a further mark.** "Lay each further mark at its pair gap from the mark beneath; if that ink is on the stave and the kind is one of step 2's four, move it outward to the next space centre that holds no mark; otherwise it stays." Both readings agree today (above), so this only removes a choice.

4. **Stress, unstress, and strong accent as further marks.** Step 2 names four kinds; say the other three take the 0.25 gap wherever they land, unsnapped, as today. Scope done-when 2's "no mark on the stave crossing a line" to step 2's four kinds. MEASURED: staccato with strong accent on stem-down B4 puts the wedge at 1.952 to 3.248, across the top line, which step 4 allows as a report row and the test as worded would fail.

5. **Step 5: the rule is general.** "If the note also carries a plain staccato or tenuto that is drawn, that glyph is drawn once and carries the plain kind." The brief gives the staccato case only; a printed tenuto beside a printed detached-legato is the same case.

6. **Done-when 1:** the new fixture gets a `.provenance.md`, as `n188-markings.musicxml` has.

## What I could not establish

- Any render. Every position is arithmetic on the code's numbers and the JSON boxes.
- Gates 3, 4, and 5 and the ratchets: not run.
- Stem-up positions above the stave, which depend on the stem tip.
