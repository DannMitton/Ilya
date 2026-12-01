# Fable review: brief-code-loupe-appliance r1

2026-11-30. Reviewed: `docs/sessions/brief-code-loupe-appliance_r1_2026-11-30.md`, md5 `379498dd0424ec548bb250963766ed51` (confirmed). Tree: `Shane` at `d7f174b966d57cc0d6ccbbc78b68c540192e6472`.

## Verdict: DO NOT SEND

Three blockers, twelve amendments. The diagnosis of the width fault is correct and its central citations hold. The brief fails in three places where a done-when passes with a fault on the singer's screen, and all three are repairable by the desk in an r2 without a question to Dann.

**The tree is not clean, against the brief's line 4.** `git --no-optional-locks status --short` reports ` M docs/memory/CONTRACT.md` (one line in section 5, the 01:45 flexibility rule) and the brief itself untracked. No source file differs from `d7f174b9`, so every source citation below was read against the commit.

## What I read

In full: the brief; the walk (`walk-lane-a_r1_2026-11-30.md`); `loupe-aperture.ts`; `loupe-aperture.svelte.ts`; `LoupePrintStrip.svelte`; `OPEN.md:5235-5247` (the aperture ruling; the rest of 5248-5300 is the Latin-underlay draft) and `OPEN.md:1950-1980`; `CONTRACT.md` alpha law, sections 0, 0.3, 0.4, 1, and 4 (four lines longer than 3,200 characters were read to that length only: section 1 items 19 and 6a tails, section 4 "estimates" tail). In part: `Loupe.svelte` lines 284-298, 436-461, 536-542, 610-648, 840-862, 1004-1052, 1672-1689, 1878-1996, 2040-2075, 2196-2312, 2490-2560, 2585-2596, 2676-2745, 2776-2870, 2912-2990; `loupe-hold.ts`; `loupe-fit.svelte.ts:32-50`; `loupe-fit.ts` by grep; `loupe-print.svelte.ts:196-209`. I opened nothing in a browser, so no measured figure in the brief is confirmed or refuted here.

## Citation check

| Brief's citation | Finding |
|---|---|
| `Loupe.svelte:1913`, the `fitted` line | TRUE, quoted exactly. |
| `:1911` `stripWidth`, `:648` `maxWidth` | TRUE. |
| `:2290` the card's `style` width | TRUE. |
| `:1914` `widthHold`, key carries `maxWidth` | TRUE. |
| `:1936`, `:1937` `stop` and `left` | TRUE (`left` runs `:1937-1939`). |
| `:1881-1913` clause 12 as built | TRUE. |
| `:2311` `.loupe-strip` takes `frame.stripWidth` | TRUE. |
| `:2688` `.loupe-window` scrolls sideways | TRUE for the rule; `overflow-x: auto` is `:2699`. |
| `:2595` `.loupe` padding 10 + 10 | TRUE (`padding: 0 10px 12px`). |
| `LoupePrintStrip.svelte:214` `bind:clientWidth={boxW}` | TRUE. |
| `LoupePrintStrip.svelte:267` `.print` margin 8 + 8 | TRUE. |
| `LoupePrintStrip.svelte:274` `.strip` border | OFF BY ONE. `:274` is `overflow: hidden`; the border is `:275`. |
| `Loupe.svelte:1988`, "`windowHeight` and `contentHeight`" | HALF TRUE. `:1988` is `windowHeight` and the `heightHold` call. `contentHeight` is `:1987`, computed at `:1052`. |
| "`:1914` and `:1988` ... keys" listed as readers of the card's width | FALSE as worded. Both keys read `maxWidth`, the room, and not `width`. |
| `loupe-aperture.ts:68` for the height the handle set | PARTLY. `:68` is `resizedHeight`, the handle's arithmetic. The holding is `loupe-aperture.svelte.ts:8`, and it is first set at `LoupePrintStrip.svelte:70-72`. |
| `OPEN.md:1956-1975` clause 12 | OFF BY ONE. Clause 12 opens at `:1955`. |
| The 38 px account: padding 20 + margin 16 + `.strip` border 2 | INCOMPLETE. It omits the card's own border, `1.4px` each side at `Loupe.svelte:2596` (the same figure `FRAME_SIDES` spends at `:298`). From source the sum is 40.8 px to the aperture's `clientWidth`, or 38.8 px to its border box. Neither is 38. Which box the desk measured is NOT ESTABLISHED. |
| `.loupe-syl-toggle` chevron: `viewBox 0 0 10 10`, points `3,1.5 7,5 3,8.5`, 1.8, round caps, 10 x 10, 32 wide | TRUE (`Loupe.svelte:2536-2548`, `:2856`). The same mark is at `StationHeader.svelte:143` and `Drawer.svelte:486`. |
| Second family, 24 x 24, `6 9 12 15 18 9` | EXISTS at `SearchableSelect.svelte:199`. Size and caps not read. |
| Step marks are text glyphs in 32 x 32, 44 x 44 coarse | TRUE (`LoupePrintStrip.svelte:256-257`, `:358-359`, `:383-384`). |
| "Do not touch the phone branch" | THERE IS NO PHONE BRANCH at `:1913`. See blocker 3. |

## Blockers

### Blocker 1. Step 5's quiet ends leave the strip's zoom dead on every bar narrower than the card, and the done-when cannot see it

The print's scale is `Math.min(1, Math.max(fit, floor) * o.zoom * o.pinch)` with `fit = Math.min(1, windowPx / span)` (`loupe-print.svelte.ts:206-208`), and `windowPx` is `boxW`, the aperture's width (`LoupePrintStrip.svelte:54-55`). Step 1 makes that width about 880 px on every bar. For any bar whose span on the scan is under about 880 scan pixels, `fit` becomes 1, so the print OPENS at the scan's own pixels. Step 5 then rules the zoom quiet "up at the scan's own pixels, down at the opening scale". On such a bar the opening scale IS the scan's own pixels, so both buttons are quiet and the control does nothing.

The brief's own figures put m. 24 there: 2,937.8 px drawn in a 307.9 px aperture, rising to 3,598.0 px, which the walk (`:39-40`) calls the page's natural width. That is a scale of about 0.82 at 308 px, so a span near 377 scan pixels, so `fit = 1` at 880. By the same arithmetic m. 20, m. 22, and m. 23 follow. DERIVED, not measured: it assumes the page's natural width is 3,598 px, which I took from the walk and did not read from the stored scan.

Step 5's done-when, "the strip's zoom changes the print's drawn width", passes on a wide bar and fails on a narrow one, and it names no bar. Dann asked at 00:31 for "a Zoom control next to the chevrons in the Loupe for navigating that aperture". A control that is dead on every such bar does not deliver that. How many of the 54 bars are such bars is NOT ESTABLISHED; four of the six in the brief's table are, by this arithmetic.

Repair: the lower end cannot be the opening scale once the aperture is wide. Rule the range from the page, not from the opening: up to the scan's own pixels, down to the scale at which the whole page's width fits the aperture (or a stated share of the opening scale). Name the bar or bars the done-when is taken on, one narrower than the card and one wider.

### Blocker 2. Step 3 holds the window's height across zoom, and nothing lets her reach what falls outside it

Today the height follows the zoom on purpose: `windowHeight = cropHeight * unitPx * magnification` (`Loupe.svelte:1678`), `magnification` carries the zoom factor (`:862`, `:542`), and the `heightHold` key carries `factor` (`:1988`), so a press re-takes the height. The zoom runs three steps of 1.25 each way (`loupe-fit.ts:50-51`), so the engraving at full zoom in is about 1.95 times its base height.

Step 3 says "the window keeps its height and the engraving scrolls inside it". At this commit `.loupe-window` is `overflow-y: hidden` (`Loupe.svelte:2700`), `touch-action: pan-x` (`:2701`), inside a card that is `touch-action: none` (`:2593`). There is no manual vertical scroll on any device. The only vertical movement is programmatic: `followEntry` brings the taken note into view (`Loupe.svelte:2145-2148`, `loupe-hold.ts:105`), and `align-items: safe center` starts a taller drawing at its top (`:2690`). So after one or two presses of plus, the bottom of the engraving is cut off with no way to reach it except by selecting a note there.

The done-when ("one card width and one card height, the aperture unchanged") passes with the lower half of the stave off screen. The brief's own NOT ESTABLISHED section admits the vertical scroll "has not been looked at", and then step 3 instructs it anyway.

Step 3 also does not say WHICH height is held (the height at zoom step 0, or the height at whatever zoom the Loupe opened on), and three other sites read `frame.windowHeight` and must agree: `bareHeight` (`:2223`), `anchorTop` (`:2225-2229`), and the window's `style` (`:2297`). `centreY` at `:1689` reads the unheld `windowHeight`.

Repair, DESK DEFAULT offered: hold the height taken at zoom step 0 for the song's fitted size; drop `factor` from the `heightHold` key at `:1988` and say so; make `.loupe-window` scroll down on the desktop branch (`overflow-y: auto`, with its `touch-action` left as it is on the phone, since the phone is out of this lane); and add to the done-when that at full zoom in the engraving's lowest ink can be brought into view, and that at zoom step 0 nothing is clipped.

### Blocker 3. "The phone keeps today's behaviour" is not true of the brief as written

(a) `Loupe.svelte:1913` has no phone branch. `isPhone` reaches the width only through `stageWidth` (`:636`). Step 1's replacement line, written at `:1913` as given, applies to the phone too: `Math.min(maxWidth, 920)` is `maxWidth` on any phone, so every phone Loupe becomes full room width on every bar. That is half of the phone's ruled near-full size, shipped before the gestures are settled, which is the exact thing the ratified precondition forbids. Step 1 must say: add the branch, `isPhone ? <the present expression> : <the new one>`.

(b) Steps 3, 4, and 5 carry no scope. The strip lives in `LoupePrintStrip.svelte`, which takes no `isPhone` prop (`:32-39`), so the new zoom pair and the zoom split land on the phone. There the row is about 261 px (the phone window is 277 px by the comment at `Loupe.svelte:2776`, less the `.print` margins at `LoupePrintStrip.svelte:267`). Four buttons at 44 px with the row's 6 px gaps take 194 px, and on a listed bar `.fill` ("Fill from the poem", `:258-260`, `margin-left: auto` at `:370`) shares that row, which does not wrap (`:332-338`). NOT ESTABLISHED by measurement; by arithmetic the row overflows on a phone whenever `.fill` shows.

(c) With the phone left content-fitted, the foot zoom still changes the card's width there, and the aperture's with it. So Dann's 00:35 ruling is delivered on the desktop only. His words carry no form-factor split; the split is the desk's. The brief may defer the phone, and it must say in so many words that ruling 2 is NOT delivered on the phone by this lane, and name the row that carries it.

Repair: scope every step to desktop or to both, in the step. Say what the strip does on a phone in this lane (my recommendation: the row keeps its present two chevrons and `.fill` on a phone, and the strip's zoom pair is desktop only until the phone row).

## Amendments

1. **Line 4.** Change "working tree clean" to name the two entries `status` shows.

2. **Step 5, add the existing row.** The brief proposes "one row directly under the aperture" as if new. It exists: `LoupePrintStrip.svelte:253-261` is a flex row under the aperture and its handle, holding the hidden twin (`:255`), the two step buttons (`:256-257`), and `.fill` pushed flush right (`:258-260`, `:369-371`). Section 4 of the contract requires the brief to say what its search returned. Add the citation, and rule where `.fill` goes now that the zoom is flush right (DESK DEFAULT offered: `.fill` sits between the chevrons and the zoom, next to the chevrons).

3. **Step 5, name the mechanism for the split.** Replace the NOT ESTABLISHED line "Whether the strip's zoom and the foot's zoom reading one `loupeZoom` store can be separated without a second store" with the facts: the print reads `loupeZoom.factor` at `LoupePrintStrip.svelte:54-55`; the engraving reads it at `Loupe.svelte:542`; a print-only factor already exists as `pinch` (`LoupePrintStrip.svelte:45`), limited to the scan's own pixels by `limit` (`:120`), and reset to 1 on every bar (`:61`). Then say which the strip's buttons drive, and whether the print's zoom holds across bars. An appliance that forgets her zoom at every step is not predictable, so my recommendation is a session-held print factor beside `loupeAperture.height`, with `pinch` multiplying it as now.

4. **Step 5, name the superseded rule and its comments.** "One zoom for the picture and the notes" is JOINING item 14, recorded at `LoupePrintStrip.svelte:16-19` and `loupe-print.svelte.ts:198-199`. The split supersedes it for the print. Tell Code so, and tell it to rewrite both comments. Nothing about item 14 goes to Dann.

5. **Step 5, strings.** Two minus-and-plus pairs in one card will both read `loupe.zoomOut` and `loupe.zoomIn` (`Loupe.svelte:2526-2527`) to a screen reader. The strip's pair needs its own two keys. The French arrives as a marked draft for Dann, with the five strings the walk already owes him (`walk:176-177`).

6. **Step 5 done-when.** Strike "at the measured positions". The brief measures no positions. Replace with: the two chevrons' left edge equals the aperture's left edge and the plus button's right edge equals the aperture's right edge, to one pixel.

7. **Step 5, "all four keep their 32 x 32 buttons".** The foot pair is not 32 tall by declaration: `.loupe-action` has `min-width: 32px` and no `min-height` off a coarse pointer (`Loupe.svelte:2818-2834`, `:2917-2927`). Say the strip's zoom buttons take `.step`'s box (`LoupePrintStrip.svelte:350-362`), and leave the foot pair as it is.

8. **Step 1, the song's fit is a second site that reads the room.** `fitSong` sizes the song so ordinary measures fit `room: result.room` (`Loupe.svelte:2059-2068`), and `result.room` is `maxWidth` (`:1946`). With the drawer closed the room is far wider than 920, so the fit shrinks nothing and more bars overflow the card and scroll. Change the room handed to the fit to the card's width, `Math.min(maxWidth, APPLIANCE_WIDTH)`, on the desktop branch, and add it to the "every other site" section with `:541` (the fit's key) beside it.

9. **Step 1 done-when.** Add: the card's HEIGHT is one value across m. 8 to m. 61. The ruling is one size, and the brief's "height is already stable" rests on six bars (m. 19 to m. 24), not fifty-four. Two things can move the height bar to bar and are unnamed: the `.unplaced` line (`LoupePrintStrip.svelte:249-251`), which appears only on a bar with no placement, and the tag wrapping. Add also: the share of bars that scroll sideways at 1280 and with the drawer closed, reported, so amendment 8 is tested.

10. **Step 3 done-when.** Say which pair is pressed. As written, "the print's drawn width different at each step" is true of the foot pair before step 5 and false after it.

11. **Step 4.** "Stated rather than inherited by accident" gives Code nothing to write. Either say what changes (my reading: nothing; `boxW` at `:214` is correct once the card is fixed) or strike the clause. Widen the done-when from three bars to the m. 8 to m. 61 sweep, desktop.

12. **"Every other site" section.** Add `LoupePlace` (`Loupe.svelte:2233`), which reads `frame.width` for the desk's drag; add `LoupePrintStrip.svelte:54-55`, where the print's scale is computed FROM the aperture's width (this is what blocker 1 turns on); correct the `:1914`/`:1988` line per the citation table; and tell Code to rewrite the clause 12 comment block (`Loupe.svelte:1881-1910`) and the `loupe-hold.ts` header, which say the frame opens tight to its contents. Fix the two off-by-one citations and the 38 px account (add `:2596`).

## The other things I was asked to judge

**Step 2 needs no build, and that is fine.** `.loupe-window` already centres a narrower strip and scrolls a wider one: `justify-content: safe center` (`Loupe.svelte:2691`), `overflow-x: auto` (`:2699`). The step's done-when is a sound check that step 1 did not disturb it.

**The centring survives.** `stop` and `left` (`:1936-1939`) take any `width`; a constant width gives a constant left edge across bars, which is what the appliance ruling wants. I found no break. Whether it reads correctly while the drawer animates is NOT ESTABLISHED, as the brief says.

**`widthHold` survives.** With a constant `fitted`, `GrowOnlyWidth.hold` (`loupe-hold.ts:34-39`) returns the same width and never grows. Leaving it in is harmless.

**The aperture's handle survives.** `resizedHeight` clamps to the page's drawn height at the present scale (`LoupePrintStrip.svelte:169`, `:180`); the held height is not re-clamped when the scale changes, which is today's behaviour and is what Dann ruled at 00:47.

**Attribution.** The four rulings are quoted as the walk records them (`walk:30-33`, `:42-43`, `:54-56`, `:87-97`, `:162-164`). The "desk wording" paragraph is honest as far as it goes and omits three desk items that step 5 carries as if settled: the quiet ends (`walk:49-50` marks them the desk's, his to strike), the handle staying above the strip, and the zoom marks staying minus and plus (the walk's desk carry at `:46-47` had all four take the chevron family). Add them to the list. The brief also leaves out Dann's 00:31 sentence, which is the best authority for a print zoom in the strip; quote it under ruling 4.

**Ruling 3's date.** The brief gives the 00:47 ruling without his words. Add them (`walk:162-164`).

## What I could not establish

- Every figure in the brief's measured section. I did not open the app. Opening `localhost:5173` at 1680 with the drawer open would establish them.
- That the page's natural width is 3,598 px, on which blocker 1's arithmetic rests. Reading the stored strip's `width` for this scan would establish it.
- Which box of the aperture the 38.2 px was measured to, and so where the 0.2 px comes from. A hypothesis only: a 1.4 px border snapping to device pixels under the browser's zoom, which the walk's 0.56 px reading of a 1 px border (`walk:35-36`) is consistent with.
- Which marks Dann meant by "the ones in the CONTROLS surface", and so whether the 10 x 10 family is the right one and the 24 x 24 family is not. The brief asserts it without evidence. I confirmed where each family is drawn and did not establish which surface is CONTROLS or which chevrons it shows. Opening that surface would establish it.
- The phone row's real width and whether it overflows (blocker 3b). A walk at 390 px on a listed bar would establish it.
- Whether any test pins the content-fitted width. A grep of `*.test.ts` and `e2e` for `FRAME_SIDES`, `MIN_WIDTH`, `frame.width`, and `loupeZoom` returned only `loupe-fit.test.ts` among Loupe files, which I did not open.
- The four over-length lines of `CONTRACT.md` past 3,200 characters each.

## What I did

14 tool calls: 11 through the bridge (the last a two-line correction to this file), 3 in the cloud workspace on the saved output of one bridge read. No git write, no build, no gate. Token use is not something I can measure from inside the run.
