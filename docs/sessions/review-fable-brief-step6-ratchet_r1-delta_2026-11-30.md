# Delta review: step 6 brief (the ratchet move), r1

2026-11-30, by Fable, resumed from the lane 92 as-built review so it cost the delta and not a cold start. Actual: 210,503 tokens, 2 tool uses, 58 s, against a cap of 120k, which the resumed context overran. Filed by the Opus desk from Fable's hand-back, verbatim.

Fable read the brief from the desk's message; the copy at `/home/claude/lane92-step6-brief.md` was not on disk in its workspace. Line anchors below are to that copy's headings and bullets.

## Verdict

**SEND WITH AMENDMENTS.** The prescription is transcribed faithfully and no step as worded changes behaviour. One done-when cannot be met as written (amendment 1), and one repair is not the one-line change it reads as (amendment 2). Seven amendments, the first two matter.

## The desk's three checks

**1. The clause 12 block and the signatures.** Yes, moving `:1890-1924` with `cardWidth` is what was meant. Keeping the `derive` arm and the `heightHold.hold` call in the component is what was meant. The signatures are right, but three parameter names are Fable's and the brief does not say what they hold (amendment 3).

**2. The seven repairs.** Six can be applied as worded. **Repair 6 cannot be done by changing `toCheck` alone.** `.fill` draws only when `poemJoin.canFill(bar)` is true, and that needs a live document that is not read-only and a fillable run at that bar (`apps/web/src/lib/text/poem-join.svelte.ts:242-245`). The rig loads «Sunless» with no poem. Whether the rig can satisfy it: NOT ESTABLISHED. It would also move figures if done in the shared rig: a listed bar changes the Loupe's tag to "m. N · to check, 1 of 1" (`loupe-print.svelte.ts:118-122`, `i18n.ts:737`).

**3. The byte-identical phone check.** Wrong instrument for two of its three arms. Steps 6a and 6c move the phone's width arm and held-height arm out of `Loupe.svelte`, so those lines cannot be byte-identical to `0e2d6b35` afterward. `0e2d6b35` is the right commit for the expressions; the check has to change shape (amendment 1).

## Amendments

1. **"Done when", last bullet (the byte-identical check). Replace it with three checks.**
   - `git diff 54de90e8 -- apps/web/src/lib/score/LoupePrintStrip.svelte` is empty. This step does not touch that file, and its phone arms were already read against `0e2d6b35` in the as-built review.
   - The unit tests of step 6e write the `0e2d6b35` expressions out literally and assert the functions equal them on the phone: width `Math.min(maxWidth, Math.max(280, contentWidth))`, key `${measure}|${maxWidth.toFixed(1)}|${unitPx.toFixed(3)}|${factor.toFixed(3)}`, height the drawn window height.
   - At 390 × 844 on the rig, foot minus, minus, then plus four times gives the seven readings Fable measured on the control: print 3,598, 2,878.39, 2,302.72, 2,878.39, 3,598, 3,598, 3,598; window 102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64; card width 299.25 throughout. This also serves as the body for repair 7.

2. **Step 6f, repair 6. Reword and fence it.** "List at least one bar" understates it. Say: `.fill` needs `poemJoin.canFill(bar)` true as well as a listed bar. Do it in a test of its own with a rig option that defaults to today's empty list, so no shared figure moves. If `canFill` cannot be made true on the rig without stubbing `poemJoin`, do not stub; report NOT ESTABLISHED and leave `.fill` for Dann's walk.

3. **Step 6c, the signature. Define the three inputs.** `fit` is `songSizes.get(fitKey)`. `drawn` is the local `windowHeight` (`Loupe.svelte:1687`), the phone's held value. `atFit` is `cropHeight * unitPx * baseMagnification * songSizes.get(fitKey)`, computed in the component exactly as at `:2012` and passed in, so the expression does not change. The phone returns the `factor` key with `drawn`; the desktop returns the `fit` key (`…|fit${fit.toFixed(3)}`) with `atFit`. In 6a, say `contentWidth` is `stripWidth + FRAME_SIDES`, and that `FRAME_SIDES` stays in the component (`:298`, also read at `:2089`).

4. **Steps 6a to 6c, the comments. Name the ones that travel.** The arithmetic depends on them: the step 3 block at `:2003-2007` goes with `heldWindow`, the one-line comment at `:1960` goes with `fitRoom`, and the superseding header at `:1890-1893` goes with clause 12. Add one sentence: a moved comment may be reworded where it says "below" or points at a neighbour that stayed (`:1900`, `:1904`), and nowhere else. Without that, "moves unchanged" forbids it.

5. **Step 6e. Add three assertions.** `fitRoom` on both branches (`maxWidth` on the phone, `Math.min(maxWidth, 920)` on the desktop). The desktop height is `atFit` and the phone's is `drawn`. The phone's key moves when the zoom changes (that is the base behaviour being kept).

6. **Step 6f, repair 3. Say how "changes once" is observed.** Use `raiseFresh`, read the height at open, then poll until it differs, with a timeout of about 10 s. Fable's readings at 800 × 800 for reference, not for assertion: 220.91 at open, 152.42 after about 3 s, 152.42 at the next bar and after one foot plus.

7. **Two wordings to correct.**
   - "Done when", second bullet: "the figures r4 names" are the lane report's rig figures, not r4's. r4's figures are from the Jurgenson scan. Write "the figures the lane's report names".
   - "Why this exists", second paragraph: "three weeks ago" does not match the tree. Lane A's commits are dated 2026-11-29 and 2026-11-30 (`e597c88`, `4ab979d`).

## What needs no change

Step 6d (the ceiling set to the measured count, never above it). The "no computation changes" section and its stop-and-report clause. Repairs 1, 2, 4, 5, and 7 as worded; in repair 1 the assertion goes after the loop that ends at `test.ts:369`. The scope list. Home in `loupe-hold.ts`: 260 lines, no new import needed, well under the 1,000-line rule for the file.

## NOT ESTABLISHED

- Whether `poemJoin.canFill` can be made true on the rig without a stub. Fable read the gate, not the join's fixture needs.
- The line count after the move. Still Fable's arithmetic.
- Whether a listed bar changes the row's or the card's height. `.fill` shares `.step`'s 32 px minimum (`LoupePrintStrip.svelte:386-397`), so Fable expects not; not run.
- Whether 800 × 800 behaves in the lane's own sandbox as it did in Fable's. One run each, lane and control.
- The brief's md5 for the as-built review (`c195c794`): the file is on Dann's Mac and Fable cannot read it.
