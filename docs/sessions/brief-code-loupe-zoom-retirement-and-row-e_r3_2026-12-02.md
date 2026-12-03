# Brief for Code: the engraving's zoom retires, then row E

r3, written by the desk 2026-12-02 23:4x. **Replaces r2 (md5 `bb6c0083`) and r1 (md5 `73cd6f29`), both refused by Fable.** Plan item A4. One lane, one branch.

**Base:** `Shane` at `c73acdad`. **One exception, stated because r2 got it wrong:** `docs/memory/OPEN.md` and `docs/memory/ENVIRONMENT.md` carry uncommitted changes in the working copy, and **the ruling at `OPEN.md:5530` and the ratification at `:5544` live only there until Dann commits.** Every code line cited is at `c73acdad`.

**Reviews applied in full.** `review-fable-brief-loupe-zoom-and-row-e-r1_r1_2026-12-02.md` (md5 `8164d285`, five blockers, twenty-one amendments) and `review-fable-brief-loupe-zoom-and-row-e-r2_r1_2026-12-02.md` (md5 `8a1ee48e`, three blockers, fifteen amendments).

**NOT ESTABLISHED beats a complete invented answer.** Where this brief marks something NOT ESTABLISHED, Code establishes it by reading or measuring, or reports that it could not and stops. Code does not fill a gap with what is likely.

---

## 1. What the singer gets

**She opens the Loupe on a bar to see one measure large, with the scanned print beside it.**

**The engraving loses a zoom it does not need.** Dann 2026-12-01 18:54, transcribed as written: *"The Loupe only engraves one measure at a time, with proper Gould-style spacing. The engraving doesn't require a zoom control. So we can get rid of it if it is causing a problem. It serves no real purpose now that the design has evolved."* Said again 2026-12-02 23:08 and 23:10 after he looked at the card: *"It is perfectly legible on mobile... WHat is really important to be able to zoom is the image of the scanned document via the aperture."* and *"a zoom here will just invite idle playing with it to reach its maximum, as curious users are prone to explore."* **That reason binds any later proposal to put one back.**

**The engraving stops being stretched for a thumb that is not there.** Measured by the desk in Dann's Chrome on the Shane preview, 2026-12-02 22:46, with `(pointer: coarse)` and `(any-pointer: coarse)` both false, window 1680 x 1152, bar 2 of «Ночь тиха над рекой туман»:

```
[loupe] m.1 minGap 31.45 (page 14), 10 renders in 21 ms, worst 44.00 px
```

**2.25 times the page's own spacing**, the search stopping the instant the worst pair reached 44.00 px. An hour earlier m.0 read 38.74, which is 2.77 times.

**What is promised, exactly, and what is not.** Under a fine pointer the caret-to-caret floor stops driving the engraving. **The bar draws at the page's own spacing on any bar where every caret's selection ring clears there, and wider on any bar where one does not.** That second clause survives under every pointer because a ring overlapping its neighbour's ink is a drawing fault with a mouse too.

**How much widening remains is NOT ESTABLISHED, and r2's figure was wrong.** r2 said the ring asks about 4.87 px against the floor's 44. **`stop-ring.test.ts:2-5` gives 4.87 in NATIVE UNITS**, derived from that fixture's 5.5-unit stave space, so it is not comparable with 44 CSS px as r2 wrote it. **And rings do fall short on real bars:** `OPEN.md:5428` records m.10 of «Средь шумнаго бала случайно,» with its ring at 24.35 against 44 at 5.28 times the page's spacing. Done-when 13 measures the residue rather than predicting it.

**Where `isPhone` is true the foot pair stays, and it changes in two ways Dann ratified at 23:35.** His words, transcribed as written: *"Yes! \"the pair appears only where there is a scan, and goes grey when the print can go no further.\" Ratified."* Offered by the desk, ruled by him (`OPEN.md:5544`).

---

## 2. The four surfaces, because there are four

**`isPhone` is a SIZE test:** `routes/+page.svelte:3636`, `isPhone = Math.min(window.innerWidth, window.innerHeight) < 768;`. It is independent of the pointer. **Two briefs have now been written reading it as a device** (`ENVIRONMENT.md`, `isPhone IS A SMALLEST-SIDE TEST`).

| | `isPhone` true | `isPhone` false |
|---|---|---|
| **coarse** | phone. Foot pair where there is a scan, driving the aperture. Caret floor binds. | tablet, 768 x 1024. Foot pair absent; the strip's own pair draws. Caret floor binds. |
| **fine** | a short desktop window. Foot pair where there is a scan, driving the aperture. Caret floor does not bind; the ring clause does. | desktop. Foot pair absent; the strip's own pair draws. Caret floor does not bind; the ring clause does. |

**The engraving multiplier is gone from all four.**

**Scoped, because r2 overstated it:** under a coarse pointer **the spacing floor** is unchanged. The engraving no longer follows the foot pair on a phone, and a tablet loses that pair, so it is not true that nothing changes there.

**Every cell keeps a way to enlarge a scanned print:** the foot pair where `isPhone` is true, the strip's own pair where it is false (`LoupePrintStrip.svelte:65-71`, `:293-296`, pinned at 44 by 44 by `e2e/loupe-appliance.test.ts:450-467`). **Where there is no scan there is no print to enlarge, which is what the 23:35 ratification settles.**

---

## 3. The rulings, each quoted and dated

1. **Row E, 2026-11-30 20:34** (`OPEN.md:5387-5425`). **His act was one letter, `b`.** No sentence of his exists, so the wording is the desk's and is his to strike.
2. **Amended 2026-12-01 09:15** (`OPEN.md:5426`, `INBOX.md:1084`): *"the bare should be note-spaced accordin to Gould's rules and centred on the x-axis for the use to compare"*.
3. **The zoom retires, 2026-12-01 18:54, amended 2026-12-02 23:08 and 23:10** (`OPEN.md:5518-5543`).
4. **The foot pair's scan gate and its grey, ratified 2026-12-02 23:35** (`OPEN.md:5544`).
5. **E.36's sixth clause, 2026-08-10** (`OPEN.md:2701`): **"Control geometry answers to input modality, not to form factor or brand."**
6. **The print's zoom keeps its reason, 2026-11-04 13:58** (`OPEN.md:3468`, `:5524`).

**DESK DEFAULT, his to overrule, and the mark is restored here because r2 dropped it** (`OPEN.md:5542`): the foot pair is removed where `isPhone` is false and kept where it is true.

**DESK DEFAULT, his to overrule** (`findings-row-e_r1`): the ring clause binds under every pointer. **He has not ruled on it. r2 wrote that he saw it and did not overrule it, which is a silence dressed as a ruling, and that sentence is struck.**

**No string changes in this lane, so no French is owed.** `loupe.zoomOut` and `loupe.zoomIn` (`i18n.ts:551-552`) stay for the `isPhone` branch; the strip's ratified pair, « Éloigner l'imprimé » and « Rapprocher l'imprimé » (`i18n.ts:757-758`), is untouched.

---

## 4. The three things r2 got wrong, and what r3 does

### N1. A phone spec pins the engraving following the zoom, so a correct build turns it red

`e2e-phone/loupe-appliance-phone.test.ts:76-92` taps the foot pair six times and asserts the engraving window's height at each reading: `:86` holds `[102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64]`, checked at `:89`. Its title says the window *"follow[s] the Loupe's zoom as before"*. **With the multiplier gone on every surface, `factor` no longer moves (`Loupe.svelte:862`) and the phone holds the height first drawn (`loupe-hold.ts:334`), so a CORRECT build makes this spec red.**

**r2 called this site a survivor and scheduled no edit to it, and r2's done-when 9 was scoped to the `chromium` branch.** So a build writing `isPhone ? fit * loupeZoom.factor : fit` at `:542` would have passed every done-when and kept the spec green. **That build is r1's design, which Dann's 23:08 ruling forbids, and it was Code's shortest route to green.** Step 7 rewrites the spec; done-when 9 covers both values of `isPhone`.

### N2. The line arithmetic did not close

Counted by reading: step 1 as r2 wrote it frees three lines (`Loupe.svelte:1998-2001`, four lines, becomes one call; `:1991` stays one line; both import statements already sit on single lines at `:34` and `:40`). Step 2 adds two for an `{#if}` and its `{/if}`. Step 5 adds three. **Net 2,994 against a ceiling of 2,992** (`scripts/ratchets.json:11`). **And r2's stop rule fired too late:** after step 1 the file is under the ceiling, so Code proceeds and meets it at step 5.

**Step 1 therefore moves a third thing and carries a hard figure.**

### N3. Two live buttons that move nothing

Closed by Dann's ratification of 23:35. The reading behind it is in `OPEN.md:5544-5546`.

---

## 5. The number this lane changes, and every site that computes it

**`CONTRACT.md` §4.** The number is the Loupe's derived `minGap`. **Verified across `apps/web/src`, `apps/web/e2e`, and `packages`: two callers of `spacingFor` and one product caller of `deriveMinGap`:**

- `Loupe.svelte:2021`, the bar she is looking at, which reports to the console.
- `Loupe.svelte:2037`, inside `fitSong`'s `widthAt`, which measures every singing measure for the song's one notation size.
- `Loupe.svelte:1995`, the only product call of `deriveMinGap`.

**Both callers must see one rule**, which is why the condition goes inside the pair assembly and never at a caller.

**The fit has a cache of its own.** `songKey` (`loupe-fit.ts:192-193`, read at `Loupe.svelte:541`, `:2029`, `:2045`) carries `isPhone` and no pointer state, so after a pointer flip the held fit stands as computed under the other rule. **DESK DEFAULT: the coarse state joins `songKey`.** It touches `loupe-fit.ts` and the literal at `loupe-fit.test.ts:156`.

**Marked inferred, direction unknown:** whether the song's fit settles larger. Desktop bars measure narrower and density is relative to the song's own median strip (`loupe-fit.ts:26-28`), which falls too. **Code reports what the fit does and does not treat a change as a defect.**

---

## 6. Step 0. Baselines, before the first edit

- **Gate 3, `svelte-check`:** expected `found 0 errors and 12 warnings in 5 files`.
- **Gate 4:** expected `7123 passed | 1 skipped (7124)`.
- **Gate 5:** expected `913 passed | 5 skipped (918)`.
- **Playwright on both projects, counts quoted.** They are named `chromium` and `phone` (`playwright.config.ts:27`, `:46`). **There is no "desktop project":** `e2e/` runs entirely under `chromium`, including its coarse 768 x 1024 blocks (`loupe-appliance.test.ts:242-244`, `:450-452`); `e2e-phone/` runs under `phone`.
- **`wc -l apps/web/src/lib/score/Loupe.svelte`**, expected 2992, ceiling 2992.

Gate 3 is here because it covers test files and gate 4 cannot see a type error (`ENVIRONMENT.md:6524-6526`). A missing gate 3 figure is NOT ESTABLISHED, never a pass.

---

## 7. Step 1. The seam, and it must reach a figure

**Move three things out of `Loupe.svelte`, all into `loupe-render.ts`, which already holds `pairSeparations`, `offendingPairs`, `deriveMinGap`, and `fingerprint`.**

1. **The pair assembly**, today `Loupe.svelte:1998-2001`. It takes the derivation sets, the scale, the ring rooms, and the coarse state, and returns the pairs object and its worst.
2. **The spacing cache key**, today `:1991`. **It goes to `loupe-render.ts` and not to `loupe-hold.ts`**, because it calls `fingerprint` (`loupe-render.ts:141`) and keys a `DerivedSpacing` (`:101`), while `loupe-hold.ts` imports nothing from `loupe-render.ts`. **r2 called `cardWidth` a key builder; it is not.** Everything the key closes over passes as an argument.
3. **The warning's message builder**, today inside `Loupe.svelte:2009-2018`. Step 4 rewrites it anyway, and moved it gains a unit-testable subject for done-when 14.

**The grep this owes** (`CONTRACT.md` §4): `loupe-render.ts` already exports the four functions named, so **no new file and no new module are proposed**; one existing module gains three exports.

**No behaviour changes in this step. It is complete when gates 3, 4, and 5 read exactly their step 0 figures.**

**THE FIGURE: after step 1, `wc -l apps/web/src/lib/score/Loupe.svelte` is at or under 2,982.** The arithmetic Code is checking: step 2 adds two, step 5 adds three, and the file comments every ruling, so 2,982 leaves about five lines of room. **If step 1 cannot reach 2,982, stop and report before step 2.** Do not raise the ratchet. **Do not join statements onto one line to reach it**; `Loupe.svelte:38` already carries three imports on one line and that is not a pattern to repeat.

---

## 8. Step 2. The engraving's zoom retires, on every surface

1. **`Loupe.svelte:542`** drops `* loupeZoom.factor` **unconditionally**. The engraving draws at the song's own fit everywhere.
2. **`Loupe.svelte:2499-2500`**, the two `loupe-zoom` buttons, render **only where `isPhone` is true AND `loupePrint.hasScan()`** (`loupe-print.svelte.ts:88-91`), which is Dann's ratification of 23:35.
3. **Their `disabled` follows the print's own range**, not `loupeZoom.canIn` and `loupeZoom.canOut`. The print clamps at the scan's own pixels (`loupe-print.svelte.ts:209`), and the rig shows the gap: `e2e-phone/loupe-appliance-phone.test.ts:85` holds 3,598 px across three readings while the steps climb. **This is the grey half of the 23:35 ratification.** NOT ESTABLISHED: the cleanest expression of the print's range from `Loupe.svelte`. Code reads `apertureScale` and `loupe-print.svelte.ts` and reports what it used.
4. **Nothing else about `loupeZoom` changes.** The only readers in `apps/web/src` are `LoupePrintStrip.svelte:66`, `:71` and `Loupe.svelte:542`, `:2499`, `:2500`.

**Comments this makes false, corrected in the same edit:** `Loupe.svelte:853-855` and `:2498`; `i18n.ts:756`; `loupe-fit.ts:35-40`; `LoupePrintStrip.svelte:16-18`; `loupe-print.svelte.ts:198-200`. **Section 16's "does not touch `LoupePrintStrip.svelte`" is loosened to its comment alone.**

**NOT ESTABLISHED, Code reads it:** with the multiplier gone, `sizeFactor` equals the song's fit, and `heldWindow` keys the phone branch on `factor` and the desktop branch on `fit` (`loupe-hold.ts:323-335`). Whether the phone's held window still behaves as intended when those are one quantity. Report the reading; change nothing unless it is broken.

---

## 9. Step 3. Row E, the condition

**Inside the extracted pair assembly: caret pairs are added only under a coarse pointer; ring pairs are added always.**

- The contribution from `pairSeparations` is conditional on the coarse state.
- The ring rooms are added in every case. **DESK DEFAULT, his to overrule, and he has not ruled on it:** `caretRingFloor(armHalf)` is `armHalf + RING_STROKE * 1.5` (`stop-ring.ts:55-57`), pure geometry, and a grep of `stop-ring.ts` for `TAP_FLOOR` or `44` returns nothing. The `* TAP_FLOOR_PX` at `Loupe.svelte:2000` is a unit conversion so one comparator serves both.
- **`TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, and `deriveMinGap`'s algorithm do not change.**

**Where every ring clears at the page's spacing, `deriveMinGap` returns `pageMinGap` with `converged: true` on its first reading** (`loupe-render.ts:214-215`). **Where one is short at every spacing it returns the page's `minGap` with `converged: false`** (`:222-226`). **Where one is short at the page's spacing and clears wider, it widens.** All three are correct outcomes under a fine pointer.

---

## 10. Step 4. The console tells the truth under a fine pointer

**Today the warning at `Loupe.svelte:2015-2017` says "short of the 44 px floor" and lists pairs from `offendingPairs` (`:2014`, `loupe-render.ts:130-138`), which names every caret pair under 44 px.** Under a fine pointer those are not offences.

**Requirement: the warning fires only on a pair that still binds, and lists only those pairs.**

**Three constraints on how.**

1. **The phone's parser must keep working.** `e2e-phone/loupe-rules.ts:50` matches the warning's prefix and `:74` splits its list on `'; '`. **Under a coarse pointer the line keeps its prefix, its separator, and its `offendingPairs` wording, or that parser changes in the same edit.** A mismatch fails silently: `offending` stays empty.
2. **Say what the line reads for a ring.** A ring's entry in `pairs` is a ratio times 44 (`Loupe.svelte:2000`), not a distance, so a figure printed as "24.4 px" for a ring misstates it. Code chooses the wording and says what it chose.
3. **`DerivedSpacing` carries no pairs** (`loupe-render.ts:101-117`), and this brief forbids changing `deriveMinGap`. **So the binding pairs are reachable only by running the extracted assembly on the attempt at `Loupe.svelte:2013`.** Code does that rather than re-deriving them a second way.

**No string a singer reads is involved.** This is the console, and `CONTRACT.md` §8 forbids any mark on the page for it. **The `console.debug` at `:2006` keeps its shape**, which `e2e-phone/loupe-rules.ts:49` already parses, `Infinity` included.

---

## 11. Step 5. The keys answer to the pointer as well

**Add the coarse state to the spacing key; do not replace `isPhone`.** The search itself reads `isPhone` through `baseMagnification` (`Loupe.svelte:856-860`), `magnification` (`:862`), `cardWidth` (`:1883`), and `fitRoom` (`:1919`), and `isPhone` changes on a resize while the Loupe is open. **A key without it would serve a phone-branch search to the desktop branch.** E.36 governs control geometry, not what a cache key discriminates.

**Add the coarse state to `songKey`** (`loupe-fit.ts:192-193`) for the reason in section 5.

**The coarse state is read synchronously, before the effect's first run.** `watchCoarsePointer` calls back at once (`input-modality.ts:28`). **A state that starts false and is set in `onMount` gives a phone one draw under the fine rule and starts a whole-song fit under the fine `songKey`** (`Loupe.svelte:2029`), with extra debug lines the phone scan test collects (`e2e-phone/loupe-scan.test.ts:53`). **It must be reactive state**, or the effect is right on first draw and never again.

**The grep, and the choice it forces.** `apps/web/src` has two importers of `$lib/input-modality`: `input-modality.test.ts:7` and `components/Drawer/IntakeCamera.svelte:2`. **That second one exports a page-lifetime reactive `pointer` state fed by one watcher** (`IntakeCamera.svelte:11-12`), which r2's grep missed. **DESK DEFAULT, his to overrule: `Loupe.svelte` runs its own watcher rather than importing that state**, because the Loupe should not depend on a Drawer component for its pointer. The cost is a second `matchMedia` listener. **Rehoming that shared state into `input-modality.ts`, where it belongs, is a tidy-up for another lane and is out of scope here.**

---

## 12. Step 6. The `chromium` specs

**Thirteen sites drive the retiring pair on the `chromium` side:** `loupe-appliance-rig.ts:157` (the `press()` helper) and `loupe-appliance.test.ts:77`, `:100`, `:119`, `:134`, `:166`, `:181`, `:210`, `:214`, `:253`, `:296`, `:300`, `:423`.

**Read each body.** From titles alone, `:100`, `:119`, `:134`, `:210`, `:214`, and `:423` test the engraving's zoom itself; `:77` uses it to reach a wide strip; `:166`, `:181`, `:253`, `:296`, and `:300` sit in tests with a half that survives. **A spec testing the retired control is removed with a line naming the ruling that retired it. A spec using it to reach another state is rewritten to reach that state another way. Neither is done silently.**

**`:54-86` may lose its wide half.** It reaches "a wider one scrolls sideways" by three presses at `:77`; with no zoom and narrower bars, no bar on the rig may overflow 920 px. **If so, Code reports it unreachable on the rig and does not invent a route. The narrow half and the centring assertion at `:81` stay either way.**

**`:240-253` is the tablet**, coarse at 768 x 1024 under `chromium`, its own comment calling it the desktop branch. **It loses the foot pair and keeps the strip's own pair.** Rewrite it to assert that.

**Nothing touches `MINUS`, `PLUS`, or the navigation-strip block from `:320` onward.**

**After step 3 alone, run the `chromium` suite and report what moved.** Row E changes every strip width that project reads through `sweep` and `read` (`loupe-appliance.test.ts:38`, `:58`). No `chromium` spec was found asserting a spacing figure, and not every body was read, so this is a measurement and not an assumption.

---

## 13. Step 7. The `phone` spec

**`e2e-phone/loupe-appliance-phone.test.ts:76-92` and the file's header at `:2-4` are rewritten.** The print's width column stays as it is: `[3598, 2878.39, 2302.72, 2878.39, 3598, 3598, 3598]` at `:85` is the aperture following the pair, which is what the pair now does. **The engraving window's height column becomes one figure at every reading**, because the engraving no longer follows it. **The figures after the change are NOT MEASURED; Code takes them from a run and does not derive them.**

**The three readings holding 3,598 are the clamp**, and after step 2 item 3 the plus is grey there. **Code reports whether the rewritten spec can still reach six presses with the button greyed, and adjusts the sequence rather than the ratification.**

---

## 14. Step 8. Centring is a pinned read, not a build

**Already built, confirmed by the desk and by Fable's delta review.** `.loupe-window` is `display: flex` with `align-items: safe center` and `justify-content: safe center` (`Loupe.svelte:2661-2664`); `.loupe-strip` is `flex: 0 0 auto` (`:2930-2934`); `safe` starts an overflowing strip at its left end (`:2665-2668`); and `e2e/loupe-appliance.test.ts:81` asserts *"the narrower strip is centred, to a pixel"*. **`OPEN.md:5426`'s amendment is satisfied by the tree. This step changes no code unless done-when 12 fails.**

---

## 15. Done when

Each item is a measurement a defective build cannot pass. **Items 2 to 6 pin the WIRING as well as the rule:** the extracted assembly returns pairs and a worst, not a `minGap`, so each test composes it with `deriveMinGap` through its own reading function, **and each asserts what `Loupe.svelte` passes in as the coarse state.** Without that, a build passing a constant, or `isPhone`, passes them all.

1. **Gate 3 reads 0 errors and no more than 12 warnings**, quoted. **Gates 4 and 5 pass with counts no lower than step 0's, plus the tests this lane adds, less any it removes by name.** A missing gate 3 figure is NOT ESTABLISHED.
2. **Coarse, carets crowd, rings clear: above the page's `minGap`.**
3. **Coarse, carets clear, one ring short at the page's spacing: above the page's.** **Without this a build that drops the ring clause under a coarse pointer passes item 2.**
4. **Fine, the item 2 fixture, whose rings all clear at the page's spacing: equal to the page's `minGap` exactly.** Equality, not "close to" and not "less than before".
5. **Fine, a fixture whose ring is short at the page's spacing and clears at a wider one: above the page's.** **The fixture is named that way**, because a ring short at every spacing returns the page's `minGap` (`loupe-render.ts:226`) and a correct build would fail a looser wording.
6. **The extracted key function:** the key changes when the coarse state changes and the measure does not, and still changes when `isPhone` changes and the pointer does not.
7. **`songKey` differs when the coarse state differs**, in `loupe-fit.test.ts` (its literal at `:156` moves with it). **Without this a `songKey` that takes the coarse state and ignores it passes item 6.**
8. **A pointer flip changes what is drawn on a bar whose carets crowd:** a changed `minGap` or strip width, not merely a redraw. **A redraw alone is met by a stale cache answering through `songKey` at `Loupe.svelte:541`.** **NOT ESTABLISHED: the mechanism.** Playwright's `emulateMedia` has no pointer option; a stubbed `matchMedia` in an init script is one route and Code reports which it used.
9. **`sizeFactor` ignores a non-zero `loupeZoom.steps`, asserted for BOTH values of `isPhone`.** **Without the `isPhone` true half, the design Dann refused at 23:08 passes every other item.** `sizeFactor` is a local in an effect, so the observable is the strip width or the window height: press the pair in a window under 768 px tall with a scan loaded, then read.
10. **The foot pair is absent where `isPhone` is false, including at 768 x 1024 under a coarse pointer; absent where there is no scan; and present where `isPhone` is true with a scan.** **The fine plus `isPhone`-true cell is asserted by name, for example 1440 x 700 under `chromium`, and a press there changes the print's drawn width.** **Without that a gate of `isPhone && coarse` passes the phone and tablet assertions and leaves a short desktop window with no print zoom at all.**
11. **At the print's clamp the pair is grey**, asserted on the `phone` project.
12. **The strip's left and right air inside `.loupe-window` are equal to a pixel, on the narrowest bar and on the widest bar THAT FITS THE WINDOW**, under a fine pointer. A wider one starts at its left end by design (`Loupe.svelte:2665-2668`).
13. **Two console lines quoted from real runs:** one from `chromium` at a fine pointer showing `minGap` equal to the figure in its own parentheses, and **one from the 768 x 1024 coarse block showing `minGap` above the page's on a crowded bar.** **With the count of bars where the ring clause held `minGap` above the page's, and those bars named.** **A figure Code did not see printed is NOT MEASURED.**
14. **On a ring-short bar under a fine pointer, the warning's list names the ring and no caret pair.** **Without this, step 4 skipped whole still passes a weaker wording**, because on a caret-only bar `Loupe.svelte:2009` is already false once step 3 lands.
15. **Playwright passes on `chromium` and on `phone`**, counts quoted against step 0.
16. **`wc -l apps/web/src/lib/score/Loupe.svelte` at or under 2,992**, quoted, **with no two statements joined onto one line.**
17. **No string changed, so no French is owed.** The report says so, or names what changed.

---

## 16. What this brief could not establish

**NOT ESTABLISHED beats a complete invented answer.**

1. **How much the ring clause still widens a real bar under a fine pointer.** Done-when 13.
2. **Which pair bound at 44.00 px on m.1 and 44.48 px on m.0.** The debug line does not name it. Settled by logging the pairs once at the returned `minGap`.
3. **The exact line count after step 1.** A reading, not a run. Code's `wc -l` settles it, and the figure to beat is 2,982.
4. **The phone's window heights after step 2**, and whether its held window still behaves with `sizeFactor` equal to the fit. Step 7 and step 2 settle them from runs.
5. **The bodies of the thirteen `chromium` sites.** Read by title only. Step 6 reads each.
6. **The cleanest expression of the print's own range for the grey.** Step 2 item 3.
7. **The mechanism for flipping the pointer in Playwright.** Done-when 8.
8. **Whether `.loupe-window` sits symmetrically in the card.** Done-when 12 measures the air inside the window, which is a different measurement. **Not blocking; the centring Dann asked for is the strip inside the window.**
9. **Whether `(pointer: coarse)` flips within a session on a touchscreen laptop.** `input-modality.ts:6-8` asserts such a laptop is coarse; a browser fact nobody here tested. **Not blocking: the watcher is correct either way.**

---

## 17. What this lane does not touch

The aperture's own machinery and `loupeAperture`, the print strip's behaviour and its ratified strings, `TAP_FLOOR_PX`, `TAP_FLOOR_EPS_PX`, `deriveMinGap`'s algorithm, `stop-ring.ts`, N.162's hit testing (`Loupe.svelte:2099` pools notes and carets and resolves a tap to one winner at any spacing), the Drawer's two named 44 px exemptions, and the controls' own CSS tap targets. **No 44 px exemption is created, so none needs naming under E.36:** nothing under a coarse pointer loses the floor.

---

*Written by the desk 2026-12-02 from `Shane` at `c73acdad`. Both Fable reviews applied in full. A Fable delta review of r3 is owed before this goes to a branch (`CONTRACT.md` §1 item 19).*
