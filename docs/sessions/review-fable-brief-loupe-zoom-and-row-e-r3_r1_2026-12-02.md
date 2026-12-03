# Fable's scoped delta review: brief for Code, the engraving's zoom retires, then row E (r3)

Reviewed 2026-12-02 by a fresh agent. Brief: `docs/sessions/brief-code-loupe-zoom-retirement-and-row-e_r3_2026-12-02.md`, md5 `f28f3a5d2f23ebf4bfa72740e3637cc4`, 262 lines. Review checked against: md5 `8a1ee48e6ff2370a15a845c5ccd97143`. Tree: `Shane` at `c73acdad`, read through the bridge. Read-only: no build, no gate, no Playwright run. `OPEN.md:5518-5548` and `:5426-5428` were read from the working copy.

**The working copy carries three modified memory files, not two.** `git status` shows `docs/memory/QUEUE.md` (6 lines added) beside `OPEN.md` and `ENVIRONMENT.md`. Brief `:5` names two.

## 1. Verdict

**SEND WITH AMENDMENTS**

N1 is closed against the tree. N2 and N3 are answered in form, and each leaves one sentence that a faithful build trips on. **Amendments 1 to 4 are load-bearing: sent without them, a build that follows r3 to the letter either ships two buttons that move nothing at the step limit and passes all seventeen items, or stops at step 1 one to four lines short of a figure the literal moves do not reach.** Every amendment below is one edit. None needs a ruling from Dann except where marked.

## 2. N1, N2, N3

- **N1: answered.** `e2e-phone/loupe-appliance-phone.test.ts:86` and `:89` pin the height column; step 7 (brief `:204`) collapses it to one figure and done-when 9 (brief `:228`) covers both values of `isPhone`. The refused build, `isPhone ? fit * loupeZoom.factor : fit` at `Loupe.svelte:542`, moves `factor` at `:862` and re-takes the phone's height at `loupe-hold.ts:334`, so the rewritten spec goes red on it. The route is closed. Two residues sit in amendments 5 and 9.
- **N2: answered in form, and the figure is reachable only by a move the brief does not name.** Counted by reading at `Loupe.svelte:1991-2018`. The pair assembly, `:1998-2001`, four lines to one call: frees 3. The key, `:1991`: frees 0. The message builder, read narrowly as `:2014-2017`, four lines to one: frees 3. **That is 2,986, four over the figure.** The three-line comment at `:2010-2012` travelling with the builder gives 2,983. One more fold reaches 2,982: `const at` at `:2013` passed inline, or the braceless `if` the file already uses at `:1993` and `:1997`. The whole block at `:2009-2018` as one guarded call gives 2,980. So 2,982 is reachable, with nothing to spare, and not by the three moves as worded. The room after it is sound: step 2 adds two, step 5 adds three or four (import, state, watcher, and a teardown line if it joins the cleanup at `:485-486`), leaving four or five under `scripts/ratchets.json:11`. See amendment 2.
- **N3: the scan gate is answered; the grey is expressed too broadly.** `loupePrint.hasScan()` is at `loupe-print.svelte.ts:88-91` and the clamp at `:209`, both as cited, and step 2 item 2 matches `OPEN.md:5544`. Step 2 item 3 says the pair's `disabled` follows the print's range "not `loupeZoom.canIn` and `loupeZoom.canOut`". `zoomIn` and `zoomOut` are no-ops at the step limit (`loupe-fit.svelte.ts:44-49`) and item 4 forbids changing them. `apertureScale` has no lower bound of its own (`loupe-print.svelte.ts:209`), and on the phone the strip's `scale` is not held to its `floor` (`LoupePrintStrip.svelte:71`). **So with `canOut` dropped, the minus at step -3 is live and moves nothing on every scan, and the plus at step +3 is live and moves nothing wherever the print is still under its own pixels.** That is the N3 defect at the other end of the range. See amendment 1.

## 3. New blockers

None that needs another review. Amendment 1 would have been one if it took more than a sentence to repair.

## 4. Amendments

1. **Step 2 item 3 (brief `:137`): the grey is the union of both ranges, and the print's range already has an expression.** Plus is disabled where `!loupeZoom.canIn` OR the print cannot enlarge; minus where `!loupeZoom.canOut` OR the print cannot reduce. The print's own range is `canOut` and `canIn` at `LoupePrintStrip.svelte:73-74`, which already read her pinch (`:71`), the clamp, and a bar with no strip (`strip !== null`). A grey rebuilt in `Loupe.svelte` from `apertureScale` cannot see `pinch` (`LoupePrintStrip.svelte:49`) or `boxW` (`:47`). Point Code at `:73-74`, not at `loupe-print.svelte.ts`.
2. **Step 1 item 3 (brief `:123`): name the whole block.** Write that the block at `Loupe.svelte:2009-2018` reduces to a guarded call, that the comment at `:2010-2012` moves with the builder, and that the attempt at `:2013` is passed in. Otherwise the literal move reaches 2,986 and the stop rule fires on a build with room to finish. The alternative is to keep the moves as worded and set the figure at 2,985, which still closes (2,985 plus five is 2,990).
3. **Brief `:140`: loosen the strip restriction by name, and fix the section number.** Publishing `:73-74` to the foot pair is a code change in `LoupePrintStrip.svelte`, which the sentence limits to "its comment alone". The sentence also cites section 16 for a phrase that is in neither section 16 nor section 17; section 17 (brief `:258`) says "the print strip's behaviour".
4. **Done-when 11 (brief `:230`): "the pair is grey" becomes four assertions.** At the clamp the plus is disabled and the minus is enabled. At step -3 the minus is disabled. After two presses of minus and one tap on the aperture, the plus is disabled: the tap sets `pinch` to `limit(2)` (`LoupePrintStrip.svelte:191`), which returns the rig's print to its own pixels at step -2. That last one is what a grey blind to her pinch fails.
5. **Step 7 (brief `:204-206`): the width column cannot stay whole.** On this rig the print opens at its own pixels (`loupe-appliance-phone.test.ts:74-75`, and reading 0 at `:85` is 3,598), so the plus is grey at readings 0 and 4, and presses five and six at `:79` wait on a disabled button until the test times out. Say that readings 0 to 4 of `:85` stay, and readings 5 and 6 are replaced by amendment 4's assertions. Extend the rewrite's range to `:74-92` so the comment at `:74-75` goes with it, and rename the `describe` at `:56`.
6. **Steps 3, 5, and 6: the order does not hold.** Step 3's condition needs a live coarse state and step 5 creates it. Step 6 (brief `:198`) asks for a `chromium` run "after step 3 alone", which with a placeholder state measures the placeholder. Move the watcher and its state into step 3, or take the measurement after step 5.
7. **Step 5 (brief `:182`): name the teardown.** `<Loupe>` is destroyed on every dismiss (`loupe-fit.svelte.ts:5-6`, `loupe-hold.ts:26-27`), so "a second `matchMedia` listener" is one per raise, and without the function `watchCoarsePointer` returns (`input-modality.ts:30`) being called on destroy they accumulate. The cleanup at `Loupe.svelte:485-486` is one place for it. No done-when sees a leak, so the brief has to say it.
8. **Done-when 8 (brief `:227`): the flip happens with the Loupe open and without a reload.** A state read once at mount passes a flip made between two raises, and passes two page loads under two stubs.
9. **Done-when 9 (brief `:228`): give the `isPhone` false half its route, and read the strip.** The pair is absent there, so the only way to a non-zero `steps` is to press in a window under 768 px on its shorter side and then resize above it. r2's review said "then resize" and r3 dropped it. Add the engraving strip's width (`.loupe-strip`) to step 7's `reading()` and hold it to one figure, so the assertion does not rest on the window's height alone.
10. **Done-when 10 (brief `:229`): "absent where there is no scan" is asserted where `isPhone` is true.** At 1440 x 900 the pair is absent for the other reason, and a build with no `hasScan()` gate passes. The phone rig already opens the Loupe before `attachScan` (`loupe-appliance-phone.test.ts:32-34`).
11. **Done-when 14 (brief `:233`): name the fixture and add the coarse half.** The fixture is a ring short at every spacing, the m.10 case of `OPEN.md:5428`; a ring that clears wider converges and no warning fires. Add: under a coarse pointer the moved builder's line still matches `WARN_RE` (`e2e-phone/loupe-rules.ts:50`) and lists what `offendingPairs` lists. No spec asserts on `offending` (`loupe-rules.ts:110` and `loupe-scan.test.ts:144`, `:175` only print it), so step 4's first constraint is otherwise unpinned.
12. **Done-when 3 (brief `:222`): name the fixture as item 5 does.** With carets clear and one ring short at every spacing, a correct build sets the ring aside and returns the page's `minGap` (`loupe-render.ts:222-226`), failing "above the page's".
13. **The preamble to items 2 to 6 (brief `:218`): say where the wiring is pinned.** A unit test of the extracted assembly cannot see what `Loupe.svelte` passes, and no test mounts that component. The pins that exist are done-when 8 and both lines of done-when 13. A source-text assertion is the other route, with a precedent at `src/lib/text/break-here.test.ts:393`.
14. **Done-when 16 (brief `:235`): add "and no comment deleted to make room".** A comment moves with its code or is corrected under step 2; the shortest way to 2,982 is otherwise the block at `Loupe.svelte:1977-1989`.
15. **Name the residue the ratification does not reach, as accepted or as work.** `loupeZoom.steps` holds for the session and the print's base differs by bar (`loupe-print.svelte.ts:207-209`). Steps raised on a long bar leave the product above 1 on a short one, and the first minus presses there move nothing while the minus is rightly live. By reading only; NOT MEASURED. The desktop's pair avoids it by stepping the scale on screen (`LoupePrintStrip.svelte:141-146`). Whether the phone does the same is the strip's behaviour and outside this lane, so the brief names it and files it.
16. **Brief `:5`: three files are modified in the working copy.** Add `QUEUE.md`.
17. **Step 2's stale comments (brief `:140`): one more.** `loupe-hold.ts:318-322` describes the desktop window "with her zoom DIVIDED OUT".
18. **Done-when 10's example cell (brief `:229`): mark it NOT ESTABLISHED.** At 1440 x 700 `isPhone` is true and `isMobile` is false (`routes/+page.svelte:3634-3636`), a pairing no rig has raised the Loupe in. Code reports whether `raise` works there or which size it used.

## 5. The done-when stress test

1. **Gates.** A defective build fails this.
2. **Coarse, carets crowd, rings clear.** A defective assembly fails this. What `Loupe.svelte` passes is not in its reach (amendment 13).
3. **Coarse, carets clear, one ring short.** A defective assembly fails this. A correct build can fail it on a ring short at every spacing (amendment 12).
4. **Fine, equality.** A defective build fails this.
5. **Fine, ring short then clear.** A defective build fails this.
6. **The key function.** A defective function fails this. A caller that passes a constant is caught by item 8, once item 8 flips with the Loupe open.
7. **`songKey` differs.** A defective function fails this. **Survives: `Loupe.svelte:541` calling `songKey` without the live coarse state.** After a flip the song keeps the fit taken under the other rule; item 8 reads `minGap` and strip width on one bar and does not see it. No item pins that call.
8. **A pointer flip changes what is drawn.** Survives: a state read once at mount, if the test flips between raises or by reload (amendment 8).
9. **`sizeFactor` ignores `steps`.** The `isPhone` true half: a defective build fails this. The `isPhone` false half has no route as written (amendment 9).
10. **The foot pair's presence.** Survives: a build with no `hasScan()` gate, if "no scan" is asserted on the desktop (amendment 10). The `isPhone && coarse` gate is caught by the named cell.
11. **Grey at the clamp.** Survives: the minus live at step -3 and the plus live at step +3 under the clamp, which is r3's own wording built faithfully (amendment 1). Survives: a grey that ignores her pinch. Survives on this item alone: both buttons grey at the clamp, which only step 7's opening minus catches.
12. **Equal air.** A defective build fails this.
13. **Two quoted console lines.** A report item, not a test. A wrong coarse state on the tablet fails its second line, if the line is quoted from a run.
14. **The warning on a ring-short bar.** Survives: a coarse line whose wording no longer matches the phone's parser (amendment 11). A build that skips step 4 fails it, because `offendingPairs` lists crowded carets under a fine pointer.
15. **Playwright on both projects.** A defective build fails this once step 7 is rewritten per amendment 5. As r3 words step 7, a correct build cannot make presses five and six.
16. **`wc -l`.** Survives: comments deleted to make the room (amendment 14).
17. **No string changed.** A defective build fails this.

**Unpinned by any item:** the watcher's teardown (amendment 7) and the `songKey` call at `:541` (item 7 above).

## 6. The new material in r3

- **The message builder to `loupe-render.ts`:** sound. `offendingPairs` is already there (`loupe-render.ts:130-138`). The three step 4 constraints read as cited: `DEBUG_RE` at `loupe-rules.ts:49`, `WARN_RE` at `:50`, the split at `:74`; a ring's entry is `r.room * TAP_FLOOR_PX` at `Loupe.svelte:2000`; `DerivedSpacing` (`loupe-render.ts:101-117`) carries `stuck` and no pairs. The debug line at `:2006` prints the same ratio as "px" whenever a ring is the worst, which under a fine pointer is every bar with a ring; constraint 2 covers the warning only. Not new, and worth one clause.
- **The key to `loupe-render.ts`:** sound. `loupe-hold.ts:28` is that file's only import, and `fingerprint` is at `loupe-render.ts:141`.
- **A second watcher:** two listeners on one query do not interfere. The cost claim holds with the teardown and understates without it (amendment 7). Importing `IntakeCamera.svelte`'s module state into the Loupe would load a Drawer component's module for one boolean, so the DESK DEFAULT's reason stands.
- **Section 1's 4.87:** `stop-ring.test.ts:2-5` says "Native units" and derives 1.87 + 3 from a 5.5-unit stave space, as r3 states. `OPEN.md:5428` reads as quoted. That bar's ring was set aside, so under a fine pointer it returns the page's `minGap` unconverged by `loupe-render.ts:226`: it shows rings falling short, and it is not evidence of widening.
- **Step 7's width column:** readings 0 to 4 survive by reading, since `LoupePrintStrip.svelte:66` and `:71` are untouched and the pair is present at 390 x 844 with a scan. NOT MEASURED.

## 7. What I could not establish

1. **The line count after step 1.** A reading of `:1991-2018`. Code's `wc -l` settles it.
2. **Whether real scans leave the plus live at step +3.** It depends on the scan's staff space through `loupe-print.svelte.ts:208`; Nightingale's 19.25 px clamps first, a finer scan does not. A walk on one high-resolution scan settles it. The minus at -3 needs no walk.
3. **How often amendment 15's residue occurs.** A song with one bar whose span fits the phone's aperture and one whose span does not settles it.
4. **Whether the rig raises the Loupe at 1440 x 700.** A run settles it.
5. **Whether the rig's fixture holds a bar whose carets crowd under a coarse pointer at 768 x 1024**, which done-when 13's second line needs. A run settles it.
6. **The phone's figures after step 2**, and the gate and Playwright baselines of step 0. Not run.
7. **Whether a scan attached while the Loupe is open shows the pair before the next raise.** `#dropped` at `loupe-print.svelte.ts:66` is a plain field, and the rig closes and reopens (`loupe-appliance-phone.test.ts:35-38`). The strip has the same gate at `:233`, so the two agree either way.

**Re-checked this session:** `Loupe.svelte:34-40`, `:485-486`, `:541-542`, `:852-862`, `:1977-2047`, `:2498-2500`; `loupe-render.ts:101-226`; `loupe-hold.ts:28`, `:309-335`; `loupe-fit.ts:20-41`, `:192-193`; `loupe-fit.svelte.ts` whole; `loupe-fit.test.ts:154-156`; `loupe-print.svelte.ts:60-91`, `:196-210`; `LoupePrintStrip.svelte:16-19`, `:36-125`, `:233`, `:281-296`; `input-modality.ts` whole; `IntakeCamera.svelte:1-13`; `stop-ring.ts:55-57`; `stop-ring.test.ts:1-6`; `routes/+page.svelte:1291-1293`, `:1439`, `:3632-3637`; `playwright.config.ts:25-56`; `e2e-phone/loupe-appliance-phone.test.ts` whole; `e2e-phone/loupe-rules.ts:30-98`; `e2e-phone/loupe-scan.test.ts:50-54`; `e2e/loupe-appliance.test.ts:31-86`, `:240-253`, `:449-467`; `e2e/loupe-appliance-rig.ts:156-162`; the thirteen-site grep; the `loupeZoom` reader grep; `scripts/ratchets.json:11`; `OPEN.md:5426-5428`, `:5518-5548`. **Taken from the prior reviews:** `OPEN.md:2701`, `:3468`, `:5387-5425`; `INBOX.md:1084`; `ENVIRONMENT.md:6524-6526`; `CONTRACT.md` section numbers; `Loupe.svelte:1883`, `:1912-1919`, `:2099`, `:2661-2668`, `:2930-2934`; `i18n.ts:551-552`, `:757-758`; the two-caller grep for `spacingFor`; the bodies of the thirteen `chromium` sites, which neither review read.

*Terms: "wiring" and "dead press" are the r2 review's. "Step limit" (the three steps either side that `ZOOM_LIMIT` allows) is mine. Every other name is the tree's or the brief's.*
