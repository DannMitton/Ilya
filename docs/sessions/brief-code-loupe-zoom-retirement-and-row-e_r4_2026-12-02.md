# Brief for Code: the engraving's zoom retires, then row E

r4, written by the desk 2026-12-02 23:5x. **Replaces r3 (md5 `f28f3a5d`), r2 (md5 `bb6c0083`) and r1 (md5 `73cd6f29`).** Plan item A4. One lane, one branch.

**Fable cleared r3 SEND WITH AMENDMENTS, eighteen, no blockers** (`review-fable-brief-loupe-zoom-and-row-e-r3_r1_2026-12-02.md`, md5 `75c0cf78`). **All eighteen are applied here.** The two earlier refusals and their reviews are `8164d285` (r1, five blockers) and `8a1ee48e` (r2, three blockers).

**Base:** `Shane` at `c73acdad`. **Three memory files carry uncommitted working-copy changes:** `docs/memory/OPEN.md`, `docs/memory/ENVIRONMENT.md`, and `docs/memory/QUEUE.md`. **The rulings at `OPEN.md:5530` and `:5544` live only there until Dann commits.** Every code line cited is at `c73acdad`.

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT ESTABLISHED, Code establishes it by reading or measuring, or reports that it could not and stops. Code does not fill a gap with what is likely.

---

## 1. What the singer gets

**She opens the Loupe on a bar to see one measure large, with the scanned print beside it.**

**The engraving loses a zoom it does not need.** Dann 2026-12-01 18:54, transcribed as written: *"The Loupe only engraves one measure at a time, with proper Gould-style spacing. The engraving doesn't require a zoom control. So we can get rid of it if it is causing a problem. It serves no real purpose now that the design has evolved."* Said again 2026-12-02 23:08 and 23:10 after he looked at the card: *"It is perfectly legible on mobile... WHat is really important to be able to zoom is the image of the scanned document via the aperture."* and *"a zoom here will just invite idle playing with it to reach its maximum, as curious users are prone to explore."* **That reason binds any later proposal to put one back.**

**The engraving stops being stretched for a thumb that is not there.** Measured by the desk in Dann's Chrome on the Shane preview, 2026-12-02 22:46, `(pointer: coarse)` and `(any-pointer: coarse)` both false, window 1680 x 1152, bar 2 of «Ночь тиха над рекой туман»:

```
[loupe] m.1 minGap 31.45 (page 14), 10 renders in 21 ms, worst 44.00 px
```

**2.25 times the page's own spacing.** An hour earlier m.0 read 38.74, which is 2.77 times.

**What is promised, and what is not.** Under a fine pointer the caret-to-caret floor stops driving the engraving. **The bar draws at the page's own spacing on any bar where every caret's selection ring clears there, and wider where one does not.** That clause survives under every pointer: a ring overlapping its neighbour's ink is a drawing fault with a mouse too.

**How much widening remains is NOT ESTABLISHED.** r2's figure was wrong: `stop-ring.test.ts:2-5` gives 4.87 in **native units**, from that fixture's 5.5-unit stave space, so it never was comparable with 44 CSS px. **And rings do fall short on real bars:** `OPEN.md:5428` records m.10 of «Средь шумнаго бала случайно,» with its ring at 24.35 against 44. **That bar's ring was SET ASIDE by the search, so it evidences rings falling short and not widening under a fine pointer.** Done-when 15 measures the residue rather than predicting it.

**Where `isPhone` is true the foot pair stays, changed in two ways Dann ratified at 23:35**, transcribed as written: *"Yes! \"the pair appears only where there is a scan, and goes grey when the print can go no further.\" Ratified."* Offered by the desk, ruled by him (`OPEN.md:5544`).

---

## 2. The four surfaces

**`isPhone` is a SIZE test:** `routes/+page.svelte:3636`, `isPhone = Math.min(window.innerWidth, window.innerHeight) < 768;`, independent of the pointer (`ENVIRONMENT.md`, `isPhone IS A SMALLEST-SIDE TEST`).

| | `isPhone` true | `isPhone` false |
|---|---|---|
| **coarse** | phone. Foot pair where there is a scan, driving the aperture. Caret floor binds. | tablet, 768 x 1024. Foot pair absent; the strip's own pair draws. Caret floor binds. |
| **fine** | a short desktop window. Foot pair where there is a scan, driving the aperture. Caret floor does not bind; the ring clause does. | desktop. Foot pair absent; the strip's own pair draws. Caret floor does not bind; the ring clause does. |

**The engraving multiplier is gone from all four.** **Under a coarse pointer the SPACING FLOOR is unchanged**; the engraving no longer follows the foot pair on a phone, and a tablet loses that pair, so it is not true that nothing changes there.

**Every cell keeps a way to enlarge a scanned print:** the foot pair where `isPhone` is true, the strip's own pair where it is false (`LoupePrintStrip.svelte:65-71`, `:293-296`, pinned at 44 by 44 by `e2e/loupe-appliance.test.ts:450-467`).

---

## 3. The rulings

1. **Row E, 2026-11-30 20:34** (`OPEN.md:5387-5425`). **His act was one letter, `b`**; no sentence of his exists, so the wording is the desk's and is his to strike.
2. **Amended 2026-12-01 09:15** (`OPEN.md:5426`, `INBOX.md:1084`): *"the bare should be note-spaced accordin to Gould's rules and centred on the x-axis for the use to compare"*.
3. **The zoom retires, 2026-12-01 18:54, amended 2026-12-02 23:08 and 23:10** (`OPEN.md:5518-5543`).
4. **The scan gate and the grey, ratified 2026-12-02 23:35** (`OPEN.md:5544`).
5. **E.36's sixth clause, 2026-08-10** (`OPEN.md:2701`): **"Control geometry answers to input modality, not to form factor or brand."**
6. **The print's zoom keeps its reason, 2026-11-04 13:58** (`OPEN.md:3468`, `:5524`).

**DESK DEFAULT, his to overrule** (`OPEN.md:5542`): the foot pair is removed where `isPhone` is false and kept where it is true.

**DESK DEFAULT, his to overrule, and he has NOT ruled on it:** the ring clause binds under every pointer.

**No string changes, so no French is owed.** `loupe.zoomOut` and `loupe.zoomIn` (`i18n.ts:551-552`) stay for the `isPhone` branch; « Éloigner l'imprimé » and « Rapprocher l'imprimé » (`i18n.ts:757-758`) are untouched.

---

## 4. The number this lane changes, and every site that computes it

**`CONTRACT.md` §4.** Two callers of `spacingFor` and one product caller of `deriveMinGap`, verified across `apps/web/src`, `apps/web/e2e`, and `packages`:

- `Loupe.svelte:2021`, the bar she is looking at, which reports to the console.
- `Loupe.svelte:2037`, inside `fitSong`'s `widthAt`.
- `Loupe.svelte:1995`, the only product call of `deriveMinGap`.

**Both callers must see one rule**, which is why the condition goes inside the pair assembly and never at a caller.

**The fit has a cache of its own.** `songKey` (`loupe-fit.ts:192-193`) carries `isPhone` and no pointer state, and it is CALLED at `Loupe.svelte:541`. **DESK DEFAULT: the coarse state joins both the function and that call.** It touches `loupe-fit.ts` and the literal at `loupe-fit.test.ts:156`.

**Marked inferred, direction unknown:** whether the song's fit settles larger. Density is relative to the song's own median strip (`loupe-fit.ts:26-28`), which falls too. Code reports what the fit does and does not treat a change as a defect.

---

## 5. Step 0. Baselines, before the first edit

- **Gate 3:** expected `found 0 errors and 12 warnings in 5 files`.
- **Gate 4:** expected `7123 passed | 1 skipped (7124)`.
- **Gate 5:** expected `913 passed | 5 skipped (918)`.
- **Playwright on both projects, counts quoted.** They are named `chromium` and `phone` (`playwright.config.ts:27`, `:46`). **There is no "desktop project":** `e2e/` runs entirely under `chromium`, coarse blocks included (`loupe-appliance.test.ts:242-244`, `:450-452`); `e2e-phone/` runs under `phone`.
- **`wc -l apps/web/src/lib/score/Loupe.svelte`**, expected 2992, ceiling 2992 (`scripts/ratchets.json:11`).

Gate 3 is here because it covers test files and gate 4 cannot see a type error (`ENVIRONMENT.md:6524-6526`). A missing gate 3 figure is NOT ESTABLISHED, never a pass.

---

## 6. Step 1. The seam, and the figure it must reach

**Move three things into `loupe-render.ts`**, which already exports `pairSeparations`, `offendingPairs`, `deriveMinGap`, and `fingerprint` (`:141`). **No new file and no new module is proposed**; one existing module gains three exports.

1. **The pair assembly**, `Loupe.svelte:1998-2001`. Takes the derivation sets, the scale, the ring rooms, and the coarse state; returns the pairs object and its worst.
2. **The spacing cache key**, `:1991`. **To `loupe-render.ts`, not `loupe-hold.ts`**, because it calls `fingerprint` and keys a `DerivedSpacing` (`loupe-render.ts:101`), while `loupe-hold.ts` imports nothing from it (`loupe-hold.ts:28` is its only import). **r2 called `cardWidth` a key builder; it is not.** Everything the key closes over passes as an argument.
3. **The whole warning block, `Loupe.svelte:2009-2018`, reduced to one guarded call.** Its comment at `:2010-2012` travels with the builder, and the attempt at `:2013` is passed in. Step 3 rewrites the builder anyway, and moved it gains a unit-testable subject.

**No behaviour changes here. The step is complete when gates 3, 4, and 5 read exactly their step 0 figures.**

**THE FIGURE: after step 1, `wc -l apps/web/src/lib/score/Loupe.svelte` is at or under 2,983.** The arithmetic Code is checking: the assembly frees 3, the key frees 0, and the warning block with its comment frees 6; later steps add 2 and 4. **If step 1 cannot reach 2,983, stop and report before step 2.** Do not raise the ratchet. **Do not join statements onto one line, and do not delete a comment to make room.** `Loupe.svelte:38` already carries three imports on one line and that is not a pattern to repeat.

---

## 7. Step 2. The engraving's zoom retires, on every surface

1. **`Loupe.svelte:542`** drops `* loupeZoom.factor` **unconditionally**.
2. **`Loupe.svelte:2499-2500`** render **only where `isPhone` is true AND `loupePrint.hasScan()`** (`loupe-print.svelte.ts:88-91`).
3. **Their `disabled` is the UNION of two ranges.** The plus is disabled where `!loupeZoom.canIn` **or** the print cannot enlarge; the minus where `!loupeZoom.canOut` **or** the print cannot reduce. **The ruler's own `canIn` and `canOut` are step limits alone** (`loupe-fit.svelte.ts:38-43`; `zoomIn` and `zoomOut` are no-ops at the limit, `:44-49`), **so they do not see the print at all.** **The print's range already exists as `canOut` and `canIn` at `LoupePrintStrip.svelte:73-74`**, which read `scale` and therefore her pinch, the clamp at `loupe-print.svelte.ts:209`, and a bar with no strip. **Publish those two and read them; do not rebuild the test in `Loupe.svelte`**, which can see neither `pinch` (`LoupePrintStrip.svelte:49`) nor `boxW` (`:47`).
4. **Nothing else about `loupeZoom` changes.** Its only readers in `apps/web/src` are `LoupePrintStrip.svelte:66`, `:71` and `Loupe.svelte:542`, `:2499`, `:2500`.

**Comments this makes false, corrected in the same edit:** `Loupe.svelte:853-855` and `:2498`; `i18n.ts:756`; `loupe-fit.ts:35-40`; `loupe-hold.ts:318-322`; `LoupePrintStrip.svelte:16-18`; `loupe-print.svelte.ts:198-200`.

**NOT ESTABLISHED, Code reads it:** with the multiplier gone, `sizeFactor` equals the song's fit, and `heldWindow` keys the phone branch on `factor` and the desktop branch on `fit` (`loupe-hold.ts:323-335`). Whether the phone's held window still behaves when those are one quantity. Report the reading; change nothing unless it is broken.

---

## 8. Step 3. Row E, the condition, and the live coarse state

**The watcher belongs to this step, not to the keys**, because the rule reads it.

**Wire `watchCoarsePointer` from `$lib/input-modality` into reactive state.** It calls back at once (`input-modality.ts:28`), **and it is read synchronously in script, before the effect's first run.** A state that starts false and is set in `onMount` gives a phone one draw under the fine rule and starts a whole-song fit under the fine `songKey` (`Loupe.svelte:2029`), with extra debug lines the phone scan test collects (`e2e-phone/loupe-scan.test.ts:53`).

**Its teardown is called.** `<Loupe>` is destroyed on every dismiss, so the listener is one per raise and accumulates unless the function returned at `input-modality.ts:30` runs. **`Loupe.svelte:484-486` already holds a destroy closure** (`gone = true; renderHost?.remove();`) and is one place for it.

**The grep, and the choice it forces.** `apps/web/src` has two importers of `$lib/input-modality`: `input-modality.test.ts:7` and `components/Drawer/IntakeCamera.svelte:2`, **which exports a page-lifetime reactive `pointer` fed by one watcher** (`IntakeCamera.svelte:11-12`). **DESK DEFAULT, his to overrule: `Loupe.svelte` runs its own watcher**, because the Loupe should not depend on a Drawer component for its pointer. The cost is one more `matchMedia` listener, and it holds only with the teardown above. **Rehoming that shared state into `input-modality.ts`, where it belongs, is a tidy-up for another lane.**

**The condition, inside the extracted pair assembly:** caret pairs from `pairSeparations` are added only under a coarse pointer; **ring pairs are added always.** **DESK DEFAULT, his to overrule, and he has not ruled on it:** `caretRingFloor(armHalf)` is `armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), pure geometry, and a grep of `stop-ring.ts` for `TAP_FLOOR` or `44` returns nothing. The `* TAP_FLOOR_PX` at `Loupe.svelte:2000` is a unit conversion so one comparator serves both.

**`TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, and `deriveMinGap`'s algorithm do not change.** Three outcomes are all correct under a fine pointer: every ring clears at the page's spacing and it returns `pageMinGap` with `converged: true` (`loupe-render.ts:214-215`); a ring is short at every spacing and it returns the page's `minGap` with `converged: false` (`:222-226`); a ring is short at the page's spacing and clears wider, and it widens.

---

## 9. Step 4. The console tells the truth under a fine pointer

Today the warning says "short of the 44 px floor" and lists pairs from `offendingPairs` (`loupe-render.ts:130-138`), which names every caret pair under 44 px. **Under a fine pointer those are not offences.**

**Requirement: the warning fires only on a pair that still binds, and lists only those pairs.** Three constraints.

1. **The phone's parser keeps working.** `e2e-phone/loupe-rules.ts:50` matches the warning's prefix and `:74` splits its list on `'; '`. **Under a coarse pointer the line keeps its prefix, its separator, and its `offendingPairs` wording, or that parser changes in the same edit.** A mismatch fails silently: `offending` stays empty, and no spec asserts on it today (`loupe-rules.ts:110`, `loupe-scan.test.ts:144`, `:175` only print it).
2. **Say what the line reads for a ring.** A ring's entry in `pairs` is a ratio times 44 (`Loupe.svelte:2000`), not a distance, so printing "24.4 px" for a ring misstates it. **This constraint is the warning's alone;** the `console.debug` at `:2006` prints the same ring ratio as px today and keeps its shape, which `e2e-phone/loupe-rules.ts:49` parses, `Infinity` included.
3. **The binding pairs are reachable only by running the extracted assembly on the attempt at `Loupe.svelte:2013`**, because `DerivedSpacing` carries no pairs (`loupe-render.ts:101-117`) and this brief forbids changing `deriveMinGap`.

**No string a singer reads is involved.** `CONTRACT.md` §8 forbids any mark on the page for it.

---

## 10. Step 5. The keys answer to the pointer as well

**Add the coarse state to the spacing key; do not replace `isPhone`.** The search reads `isPhone` through `baseMagnification` (`Loupe.svelte:856-860`), `magnification` (`:862`), `cardWidth` (`:1883`), and `fitRoom` (`:1919`), and `isPhone` changes on a resize while the Loupe is open. **A key without it would serve a phone-branch search to the desktop branch.** E.36 governs control geometry, not what a cache key discriminates.

**Add the coarse state to `songKey` AND to its call at `Loupe.svelte:541`** (`loupe-fit.ts:192-193`, `loupe-fit.test.ts:156`). **A function that takes the state and a caller that never passes it is the same stale fit.**

---

## 11. Step 6. The `chromium` specs

**Thirteen sites drive the retiring pair:** `loupe-appliance-rig.ts:157` (the `press()` helper) and `loupe-appliance.test.ts:77`, `:100`, `:119`, `:134`, `:166`, `:181`, `:210`, `:214`, `:253`, `:296`, `:300`, `:423`. **No review has read these bodies beyond `:54-86` and `:240-253`. Code reads each.**

From titles alone, `:100`, `:119`, `:134`, `:210`, `:214`, and `:423` test the engraving's zoom itself; `:77` uses it to reach a wide strip; `:166`, `:181`, `:253`, `:296`, and `:300` sit in tests with a half that survives. **A spec testing the retired control is removed with a line naming the ruling that retired it. A spec using it to reach another state is rewritten to reach that state another way. Neither is done silently.**

**`:54-86` may lose its wide half.** With no zoom and narrower bars, no bar on the rig may overflow 920 px. **If so, Code reports it unreachable on the rig and does not invent a route. The narrow half and the centring assertion at `:81` stay either way.**

**`:240-253` is the tablet**, coarse at 768 x 1024 under `chromium`, its own comment calling it the desktop branch. **It loses the foot pair and keeps the strip's own pair.** Rewrite it to assert that.

**Nothing touches `MINUS`, `PLUS`, or the navigation-strip block from `:320` onward.**

**Run the `chromium` suite after step 5, not after step 3**, since the rule's input is live only once the watcher is in, and report what moved. Row E changes every strip width that project reads through `sweep` and `read` (`loupe-appliance.test.ts:38`, `:58`).

---

## 12. Step 7. The `phone` spec

**`e2e-phone/loupe-appliance-phone.test.ts:74-92` and the file's header at `:2-4` are rewritten, and the `describe` at `:56` is renamed.**

**The width column cannot stay whole, and this is the amendment that matters.** The rig's print opens at the scan's own pixels (`:74-75`, reading 0 at `:85` is 3598), **so after step 2 the plus is grey at readings 0 and 4**, and presses five and six at `:79` would wait on a disabled button until timeout. **Readings 0 to 4 stay** (`[3598, 2878.39, 2302.72, 2878.39, 3598]`); **readings 5 and 6 become done-when 13's grey assertions.**

**The engraving window's height column becomes one figure at every reading.** **Those figures are NOT MEASURED; Code takes them from a run and does not derive them.**

**Add `.loupe-strip` width to the spec's `reading()`**, which done-when 11 needs.

---

## 13. Step 8. Centring is a pinned read, not a build

**Already built, confirmed by the desk and by two reviews.** `.loupe-window` is `display: flex` with `align-items: safe center` and `justify-content: safe center` (`Loupe.svelte:2661-2664`); `.loupe-strip` is `flex: 0 0 auto` (`:2930-2934`); `safe` starts an overflowing strip at its left end (`:2665-2668`); `e2e/loupe-appliance.test.ts:81` asserts *"the narrower strip is centred, to a pixel"*. **`OPEN.md:5426`'s amendment is satisfied by the tree. This step changes no code unless done-when 14 fails.**

---

## 14. Done when

**On the wiring.** The extracted assembly returns pairs and a worst, not a `minGap`, so items 2 to 5 each compose it with `deriveMinGap` through a reading function of their own. **A unit test cannot see what `Loupe.svelte` passes in as the coarse state; that is pinned by items 10 and 15**, or by a source-text assertion if Code prefers one (precedent: `src/lib/text/break-here.test.ts:393`).

1. **Gate 3 reads 0 errors and no more than 12 warnings**, quoted. **Gates 4 and 5 pass with counts no lower than step 0's, plus the tests this lane adds, less any it removes by name.**
2. **Coarse, carets crowd, rings clear: above the page's `minGap`.**
3. **Coarse, carets clear, one ring short AT THE PAGE'S SPACING AND CLEARING WIDER: above the page's.** **Without the fixture named that way a correct build fails**, since a ring short at every spacing returns the page's `minGap` (`loupe-render.ts:222-226`).
4. **Fine, the item 2 fixture, whose rings all clear at the page's spacing: equal to the page's `minGap` exactly.** Equality, not "close to".
5. **Fine, the item 3 fixture: above the page's.**
6. **The extracted key function:** the key changes when the coarse state changes and the measure does not, and still changes when `isPhone` changes and the pointer does not.
7. **`songKey` differs when the coarse state differs**, in `loupe-fit.test.ts` (its literal at `:156` moves with it).
8. **The call at `Loupe.svelte:541` passes the live coarse state**, asserted by source text or by item 10. **A function that takes it and a caller that never passes it is the same stale fit.**
9. **The watcher's teardown runs on dismiss.** Raise and dismiss the Loupe repeatedly and show the listener count does not grow, or assert the returned unsubscribe is called.
10. **A pointer flip WITH THE LOUPE OPEN AND NO RELOAD changes what is drawn on a bar whose carets crowd:** a changed `minGap` or strip width, not merely a redraw. **A redraw alone is met by a stale cache answering through `songKey`.** **NOT ESTABLISHED: the mechanism.** Playwright's `emulateMedia` has no pointer option; a stubbed `matchMedia` in an init script is one route and Code reports which it used.
11. **`sizeFactor` ignores a non-zero `loupeZoom.steps`, for BOTH values of `isPhone`.** **Without the `isPhone` true half, the design Dann refused at 23:08 passes every other item.** `sizeFactor` is a local in an effect, so the observable is `.loupe-strip`'s width or the window height. **For the `isPhone` false half the route is: press the pair in a window under 768 px tall with a scan loaded, then resize above 768.**
12. **The foot pair is absent where `isPhone` is false, including at 768 x 1024 under a coarse pointer; present where `isPhone` is true with a scan; and ABSENT WHERE `isPhone` IS TRUE AND THERE IS NO SCAN.** **That last one is asserted on the phone project**, where the rig opens the Loupe before `attachScan` (`loupe-appliance-phone.test.ts:32-34`); asserting it on the desktop passes a build with no `hasScan()` gate at all. **The fine plus `isPhone`-true cell is asserted, and a press there changes the print's drawn width. NOT ESTABLISHED whether any rig raises the Loupe at 1440 x 700**, which is `isPhone` true with `isMobile` false (`routes/+page.svelte:3634-3636`); Code finds a window that works and names it.
13. **Four grey assertions, on the `phone` project.** At the clamp, the plus is disabled and the minus is enabled. At step −3, the minus is disabled. After two minus presses and one tap on the aperture, the plus is disabled (`LoupePrintStrip.svelte:191` sets `pinch` to `limit(2)`). **Without the third, a grey that ignores her pinch passes.**
14. **The strip's left and right air inside `.loupe-window` are equal to a pixel, on the narrowest bar and on the widest bar THAT FITS THE WINDOW**, under a fine pointer. A wider one starts at its left end by design (`Loupe.svelte:2665-2668`).
15. **Two console lines quoted from real runs:** one from `chromium` at a fine pointer showing `minGap` equal to the figure in its own parentheses, and **one from the 768 x 1024 coarse block showing `minGap` above the page's on a crowded bar.** **With the count of bars where the ring clause held `minGap` above the page's, and those bars named.** **A figure Code did not see printed is NOT MEASURED.** **NOT ESTABLISHED whether the rig's fixture has a bar whose carets crowd at 768 x 1024**; if it has none, Code says so rather than inventing one.
16. **Two warning assertions.** Under a fine pointer on a fixture whose ring is short at every spacing, the list names the ring and no caret pair. **Under a coarse pointer, the moved builder's line still matches `WARN_RE`** (`e2e-phone/loupe-rules.ts:50`).
17. **Playwright passes on `chromium` and on `phone`**, counts quoted against step 0.
18. **`wc -l apps/web/src/lib/score/Loupe.svelte` at or under 2,992**, quoted, **with no two statements joined onto one line and no comment deleted to make room.**
19. **No string changed, so no French is owed.** The report says so, or names what changed.

---

## 15. Accepted for this lane, and recorded rather than fixed

**`loupeZoom.steps` holds for the session while the print's base scale differs from bar to bar** (`loupe-print.svelte.ts:207-209`), **so steps raised on a long bar can leave the first minus presses dead on a short one.** The desktop's pair avoids this at `LoupePrintStrip.svelte:141-146`. **By reading, NOT MEASURED, and how often it occurs is unknown.** **DESK DEFAULT: accepted for this lane and carried as a row**, because the ratification of 23:35 is about a control that can never act, and this is a control that acts after a press or two. It is not raised with Dann until there is a count (`CONTRACT.md` §5, an edge case reaches him with a count).

---

## 16. What this brief could not establish

**NOT ESTABLISHED beats a complete invented answer.**

1. **How much the ring clause still widens a real bar under a fine pointer.** Done-when 15.
2. **Which pair bound at 44.00 px on m.1 and 44.48 px on m.0.** The debug line does not name it. Settled by logging the pairs once at the returned `minGap`.
3. **The exact line count after step 1.** A reading, not a run. The figure to beat is 2,983.
4. **The phone's window heights after step 2**, and whether its held window still behaves with `sizeFactor` equal to the fit. Steps 7 and 2 settle them from runs.
5. **The bodies of the thirteen `chromium` sites.** Read by title only, by every reviewer. Step 6 reads each.
6. **Whether real scans leave the plus live at +3.** It depends on staff space (`loupe-print.svelte.ts:208`); one high-resolution scan settles it. **The minus at −3 needs no walk and is covered by done-when 13.**
7. **The mechanism for flipping the pointer in Playwright.** Done-when 10.
8. **Whether any rig raises the Loupe at 1440 x 700.** Done-when 12.
9. **Whether the rig's fixture has a bar whose carets crowd at 768 x 1024 coarse.** Done-when 15.
10. **Whether `.loupe-window` sits symmetrically in the card.** Done-when 14 measures the air inside the window, a different measurement. **Not blocking: the centring Dann asked for is the strip inside the window.**
11. **Whether `(pointer: coarse)` flips within a session on a touchscreen laptop.** `input-modality.ts:6-8` asserts such a laptop is coarse. **Not blocking: the watcher is correct either way.**

---

## 17. What this lane does not touch

The aperture's own machinery and `loupeAperture`, the print strip's behaviour and its ratified strings, `TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, `deriveMinGap`'s algorithm, `stop-ring.ts`, N.162's hit testing (`Loupe.svelte:2099` pools notes and carets and resolves a tap to one winner at any spacing), the Drawer's two named 44 px exemptions, and the controls' own CSS tap targets.

**`LoupePrintStrip.svelte` is touched in two named places and nowhere else:** its comment at `:16-18`, and publishing `canOut` and `canIn` at `:73-74` for step 2 item 3. **The second is a code change, not a comment.**

**No 44 px exemption is created, so none needs naming under E.36:** nothing under a coarse pointer loses the floor.

---

*Written by the desk 2026-12-02 from `Shane` at `c73acdad`. Three Fable reviews applied in full: `8164d285` (r1, DO NOT SEND), `8a1ee48e` (r2, DO NOT SEND), `75c0cf78` (r3, SEND WITH AMENDMENTS, eighteen). **r3's verdict clears this lane under `CONTRACT.md` §1 item 19 once its amendments are applied, which they are.** The brief is sendable; the branch is Dann's.*
