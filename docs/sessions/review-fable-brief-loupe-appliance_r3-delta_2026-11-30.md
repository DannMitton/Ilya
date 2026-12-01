# Fable scoped delta review: brief-code-loupe-appliance r3

2026-11-30. Reviewed: `docs/sessions/brief-code-loupe-appliance_r3_2026-11-30.md`, md5 `0c71549512cc3d67ab3bd21c8497f72b` (confirmed). Against: `review-fable-brief-loupe-appliance_r2-delta_2026-11-30.md`. Tree: `Shane` at `d7f174b966d57cc0d6ccbbc78b68c540192e6472` (confirmed). `status --short` reports ` M docs/memory/CONTRACT.md` and six untracked entries before this file was written. No source file differs from the commit.

Scope, as the r2 review set it: step 3, the phone gate, and the two attributions; then the held print scale, what is new in r3, and the done-whens. What r2 passed as SOUND is not reopened.

## Verdict: SEND WITH AMENDMENTS

No blockers. Twelve amendments. Amendments 1 to 4 are to be applied before the brief goes to Code; 5 to 12 are corrections of fact and tightenings of done-whens. None needs a question to Dann, and none needs a further Fable read: each is a sentence or a done-when, quoted below with its replacement.

The three things r2 failed on hold against the tree. Step 3's new mechanism is writable as given and does what the step names. The phone gate is writable in both places. Both attributions are repaired, and ruling 3's words match the walk.

What remains is in step 5. Two of its sentences, written literally, put a fault on her screen that no done-when sees (amendments 1 and 2). That is the way r1 and r2 failed, at a smaller size, and it is why they come first.

## r2's four blockers

| r2 blocker | State | The reading that settles it |
|---|---|---|
| 1. Step 3's instruction does not hold the height at zoom step 0 | CLOSED | See "Step 3" below. The three done-whens r2 asked for are at r3:183-186. |
| 2. The downward scroll does not reach a finger on the desktop branch | CLOSED | r3:171-172 adds `touch-action: pan-x pan-y` and `overscroll-behavior-y: contain`; the finger done-when is at r3:186-187. The tree carries a precedent for both pans inside the card's `touch-action: none`: `.loupe-panel`, `Loupe.svelte:2869-2873`. |
| 3. Steps 3 and 5 name no gate | CLOSED, tightened by amendments 8 and 10 | The window's class is named (r3:173-174), the strip's prop is named (r3:201-202), and a phone done-when exists (r3:273-275). |
| 4. Two attributions to Dann | CLOSED, with amendment 6 on one citation | See "The two attributions" below. |

r2's eleven amendments: all applied. 1 at r3:214-220 and :256-258; 2 at :223; 3 at :218-219 and :232-234; 4 at :138-140; 5 at :126-127; 6 at :133-135; 7 at :182, with the `centreY` caution gone; 8 at :236-240; 9 at :313-316; 10 at :82, :86, and :110; 11 at :8-10, one entry short (amendment 12).

## Step 3, the new mechanism: SOUND

**It is writable as given.** All three names are in scope at both sites.

- `songSizes` is a module import (`Loupe.svelte:38`).
- `fitKey` is declared in the effect at `:541`, before the `attempt` closure opens at `:555`, so the closure sees it.
- `baseMagnification` is declared inside `attempt` at `:856`; `cropHeight` at `:1051`; `unitPx` at `:535`. All stand before `:1678` and `:1988`.
- `isPhone` is a prop (`:143`, `:201`), so the branch is writable at `:1988`.

**It does not move when she zooms.** `HeldHeight.hold` stores a height only when the key changes (`loupe-hold.ts:75-81`). With the song's fit in place of `factor`, the key is the measure, `maxWidth`, `unitPx`, and `songSizes.get(fitKey)`; her zoom is in none of them. The held value has her zoom divided out, so a new bar and a reopened Loupe take the same number at any zoom. That closes r2's blocker 1(a).

**It does move when the fit settles.** `songSizes.get` answers 1 until the fit finishes (`loupe-fit.svelte.ts:17`), the effect already reads it (`:542`) and re-runs, and the key then changes. That closes 1(b). The card's height changes once, on the first bar opened on a song whose fit is under 1, as it does today.

**The drawn frame is the only one held.** The fit's trial calls pass `derive` true (`:2023`, `:2040`, `:2064`) and take the unheld value at `:1988`; the drawn frame is `attempt(derived.minGap, false)` at `:2049`, whose `factor` defaults to `sizeFactor` (`:559`).

**The three sites agree.** `bareHeight` (`:2223`) reads `frame.windowHeight`, and the measured `topH` once `.loupe-top` has laid out (`:2292`). `anchorTop` (`:2225-2230`) reads `bareHeight`. The window's `style` (`:2297`) reads `frame.windowHeight`. All three read the held value and nothing else in `Loupe.svelte` reads it (`grep`: `:443`, `:1988`, `:2223`, `:2297`). `LoupePlace` takes `bareHeight` and `anchorTop` (`:2233`).

**No site breaks.** One site keeps the zoomed height: `centreY` at `:1689` is computed from the unheld `windowHeight` and carried on the frame at `:1989`. It is read nowhere (`grep`: `:445`, `:1689`, `:1989` only; `:2228` is a different local). Dead, and harmless.

**The strip inside the held window.** The strip's height is `contentHeight`, `cropHeight * scale` with her zoom (`:1052`, `:1021`, `:862`, `:2311`). At zoom step 0 it equals the held height, so nothing is clipped. Zoomed out it is shorter and `align-items: safe center` (`:2690`) centres it. Zoomed in it is taller, starts at its top, and scrolls once `overflow-y` is `auto`. `followEntry` runs after every frame change where an entry is taken (`:2146-2148`), so it brings the taken note back into view after a press; amendment 9 makes a done-when of that.

## The phone gate: SOUND, with one definition missing

**Both gates are writable.** `.loupe-window` is one element at `:2297` and can take `class:phone={isPhone}` as `.loupe-bar` does at `:2496`; its three declarations are at `:2700-2702`. `LoupePrintStrip`'s props are `bar`, `tag`, and `language` (`LoupePrintStrip.svelte:32-39`), and `:2294` passes those three; a fourth is writable.

**What reaches the phone from steps 1 to 5: nothing in behaviour, if the gates are written as named.** Step 1's width and the fit's room both branch on `isPhone` (r3:119, :131). Step 3's held value branches in the script (r3:168) and its CSS on the class. Step 5's row, marks, and reading of `loupeZoom.factor` stay (r3:201-202). The held print scale lives in session state that the phone branch never writes. Two CSS details sit under "the row stays exactly as it is" and are named in amendment 8 so the phone done-when can see them.

**The tablet.** `isPhone` is `Math.min(window.innerWidth, window.innerHeight) < 768` (`routes/+page.svelte:3636`), passed to the Loupe at `:4531`. A tablet at 768 or more on its short side takes the desktop branch: the 920 px card or its room, four 44 px buttons in the strip, and the window with both pans. That is what r3 says, and it holds.

**The mirror case, which r3 does not name.** The same line puts any desktop window under 768 px tall on the PHONE branch. A 1366 x 768 laptop is there, and so is a short browser window on any Mac. That is today's behaviour and this lane does not change it, but two things follow. Rulings 1 and 2 are not delivered in such a window. And a done-when taken "at 1280" in a window under 768 px tall is taken on the phone branch and fails for a reason that is not a fault. Amendment 7.

## The two attributions: REPAIRED

**Ruling 3.** r3:37-39 against `walk-lane-a_r1_2026-11-30.md:162-164`: identical character for character once line breaks are folded, misspellings included ("maintaing", "instil"). Checked by a whitespace-normalised substring match, not by eye. The time, 00:47, is the walk's heading at `:160`.

**Every other quotation of Dann in r3 was checked the same way.** All nine in "What is ruled" are in the walk verbatim. Both in the floor paragraph are in `OPEN.md:5049` verbatim.

**The floor.** r3 attributes it to Dann nowhere. r3:50-55 calls it the desk's and quotes his challenge. r3:224-230 marks the new range DESK DEFAULT, his to strike, gives its cost (letters under 18 px at the far end, by her own press), and names the alternative not taken with its cost. The one use of his words there, "for navigating that aperture", is his (walk, 00:31) and is offered as the desk's reasoning, not as a ruling on the floor. Rule 5 is at `OPEN.md:5057` as cited.

Two facts inside that paragraph are wrong, and neither is an attribution: amendments 5 and 6.

## The held print scale: the rule is writable; two sentences are not safe as written

**`openScale` and `limit` reading the held scale does not break the pinch or the tap.** With a base that is the held scale, `limit` (`LoupePrintStrip.svelte:120`) keeps her pinch between 1 and whatever returns the scale to the scan's own pixels, as now. The tap (`:162-165`) toggles between 1 and `limit(2)`. The trackpad pinch (`:199`) is the same function. `pinch` returns to 1 on every bar (`:61`). The placing effect (`:80-95`) follows any change of `scale` through `zoomAbout`. `windowH` reads `openScale` only while the held height is null (`:57`).

**The range is the page's, not the bar's.** By r3:222-223 the ends are the scale at which the page's width fits the aperture and the scan's own pixels: `Math.min(1, boxW / strip.width)` to 1. Neither end depends on the bar. The opening scale is never under the lower end, because a span is never wider than its page (`loupe-print.svelte.ts:204-206`). So "clamped into the present bar's range" is writable, and it does work only when the page or the aperture's width changes. Amendment 3 says so.

**Fault 1, a dead press after a tap. Amendment 1.** r3:217 has each press "stepping from the scale on screen" and r3:219-220 has `pinch` multiply the held scale "as now". The scale on screen is the held scale times her pinch (`:54`), and nothing but a new bar returns the pinch to 1 (`:61`). Written literally, at 1680 after step 1:

1. The print opens at 1. She presses the strip's minus: held 0.8, on screen 0.8.
2. She taps the print. `limit(2)` answers 1.25: on screen 1.
3. She presses minus. From the scale on screen, 1, the held scale becomes 0.8, which it already was. The pinch is still 1.25. On screen: 1. Nothing moves.
4. Plus is quiet, because the print is at the scan's own pixels.

Both of the strip's buttons are then dead until she taps again. With a larger pinch the minus enlarges the print. No done-when taps and then presses.

**Fault 2, when the scale begins to be held. Amendment 2.** r3:215-216 holds the scale "beside `loupeAperture.height`". That height is taken at the first opening and held from then (`LoupePrintStrip.svelte:70-72`, `loupe-aperture.svelte.ts:2-4`). Code may read the scale the same way. In a room where `fit` differs by bar, every later bar would then be drawn at the first bar's opening scale, and a wider bar would not fit the aperture though she has pressed nothing. That drops his sentence of 2026-11-25 17:50, "one bar needs to fit in the Loupe" (`OPEN.md:5043`), without a press of hers. At 1680 `fit` is 1 on every bar, so every done-when there passes; both done-whens at 1280 begin with a press.

**And one cost that is not stated.** Once she has pressed, the scale is absolute and holds for the session, so bars stop opening fitted until she presses back. Today her zoom multiplies each bar's own fit (`loupe-print.svelte.ts:208`). The absolute scale was the r2 review's own amendment and it stands; its cost belongs in the brief as the desk's, his to strike. Amendment 2 carries the sentence.

## What is new in r3

| New in r3 | Finding |
|---|---|
| Step 3's held value and key | SOUND. Above. |
| The window's phone class and the strip's `isPhone` prop | WRITABLE. Above. |
| The held print SCALE and its clamp | WRITABLE. Two sentences to repair: amendments 1 and 2. The range named: amendment 3. |
| The range down to the whole page | MARKED as the desk's, with cost and alternative. The floor's value under it is derived from the wrong dimension: amendment 5. |
| `loupe.checkPrev` and `loupe.checkNext` retire | The facts are right: the keys are at `i18n.ts:738-739`, used nowhere else in `apps/web/src`, and pinned only at `loupe-print.svelte.test.ts:367-370`. The authority is not the desk's by the record: amendment 4. |
| m. 11 (916.3 px) and m. 10 (354.0 px) | NOT ESTABLISHED here; no browser was opened. Both figures are card widths at this commit, and step 1 makes both bars 920 px wide: amendment 11. |
| `CONTRACT.md` section 0.0a | Present in the working copy (`CONTRACT.md:28`), uncommitted. |
| "five untracked entries" | Six. Amendment 12. |

## Amendments

### To apply before sending

**1. Step 5, a press of the strip's pair and her pinch (r3:217, :219-220).** Replace "with each press stepping from the scale on screen" with: "A press of the strip's pair takes the scale on screen (the held scale times her pinch), steps it by `ZOOM_STEP` inside the range, holds the result, and returns `pinch` to 1." Add to the done-when: "press the strip's minus once, tap the print so it enlarges, press the strip's minus again: the print's drawn width is smaller than it was before that press, and the plus is live."

**2. Step 5, when the scale begins to be held (r3:215-216).** After "held beside `loupeAperture.height` (`loupe-aperture.svelte.ts:7-14`)" add: "It is null until her first press of the strip's pair. It is NOT taken at the first opening, as the height is (`LoupePrintStrip.svelte:70-72`). While it is null every bar opens as it does at `d7f174b9` with the zoom at 1: `Math.max(fit, floor)` under the cap (`loupe-print.svelte.ts:206-208`). **The cost of holding it after a press, stated:** from her first press the print is drawn at one scale on every bar and no longer opens fitted to each bar, until she presses back. DESK DEFAULT, Dann's to strike; his 17:50 sentence is 'one bar needs to fit in the Loupe' (`OPEN.md:5043`)." Add to the done-when: "on a fresh load at 1280 x 800 with the drawer open, with no press of the strip's pair, the widest bar and m. 10 each open with the bar's whole span inside the aperture or at the floor, and their scales differ if their spans do."

**3. Step 5, name the range the clamp uses (r3:216-217).** Replace "clamped into the present bar's range when the bar changes" with: "clamped into the range when the bar changes. The range is the page's, `Math.min(1, boxW / strip.width)` to 1, so the clamp moves the held scale only when the page's width or the aperture's width has changed."

**4. Step 5, the two retiring strings (r3:248-249).** Strike the paragraph, and strike `loupe-print.svelte.test.ts:367-370` from r3:313-315. Both strings were ratified by Dann on 2026-11-04, French included (`i18n.ts:736`, `:745`; the test's own title at `loupe-print.svelte.test.ts:363-364`). The record marks their retirement as his in two places: `i18n.ts:747`, "No open choice beyond whether Dann wants the old pair retired", and `walk-lane-a_r1_2026-11-30.md:176-177`, under "Owed to Dann, not yet put to him". r3 decides it as a DESK DEFAULT and does not say the question was his. Leaving the two keys and four assertions costs nothing and is outside what this lane rules. Better: keep the question with the five strings the walk already owes him.

### Corrections of fact

**5. The floor's value is derived from the wrong dimension (r3:84-86, and :228-229).** r3 takes the stored `space`, 0.00586, "of the page width" and gets 21.1 scan pixels. `space` is the staff space over the page's HEIGHT (`kept-bands.ts:14`, `:96`, `:157`), and the code multiplies it by the page's height (`loupe-print.svelte.ts:159`). So the staff space is 0.00586 times the drawn page's height, which r3 does not give, and the floor is lower than 0.54 by the page's width over its height. Replace the paragraph's arithmetic with the height's, or mark the value NOT ESTABLISHED. The same number stands under "about half the page's width" at r3:228-229, which is the cost Dann would weigh in striking the default; correct it there too. The 11.3 scan pixel threshold at r3:229 is right as it stands.

**6. The two constants (r3:50-51).** "`MIN_LETTER_PX = 18` and `LETTER_OF_SPACE = 1.59` are marked JUDGEMENT in the code (`loupe-print.svelte.ts:187-193`)". Only the first is: `:187-188`. `LETTER_OF_SPACE` is at `:194` and its comment (`:189-193`) marks it MEASURED on one edition, Nightingale p. 4, replacing a 0.80 that was JUDGEMENT, with "The Tchaikovsky edition is not measured". Say that. The paragraph's conclusion, that everything numbered about the floor is the desk's, is unchanged.

**7. Define "desktop", and give every viewport its height (r3:137-138, :256, and "What the desk measured").** Add after r3:114's heading or in the phone section: "DESKTOP in this brief is `isPhone` false: `Math.min(innerWidth, innerHeight)` of 768 or more (`routes/+page.svelte:3636`). A desktop window under 768 px tall takes the phone branch, today and after this lane, so rulings 1 and 2 are not delivered there; that belongs to the phone's row." Replace "the same at 1280" with "the same at 1280 x 800", and "at 1280 with the drawer open" with "at 1280 x 800 with the drawer open". Give the height of the 1680 measurement.

### Done-whens tightened

**8. The phone's done-when (r3:273-275).** It passes with the window's gate inverted or missing, because none of what it reads is the window's CSS. Replace with: "at 390 x 844: the row holds the two step buttons as the text glyphs, and `.fill` flush right on a bar that offers it; the engraving window's computed style is `overflow-y: hidden` and `touch-action: pan-x`; a downward swipe that starts on the engraving window dismisses the Loupe; and a press of the foot plus changes the print's drawn width, the engraving window's height, and the card's width, as at `d7f174b9`." `.fill`'s `margin-left: auto` is `LoupePrintStrip.svelte:369-371`, and the swipe's dependence on the window refusing a vertical pan is `Loupe.svelte:2695-2697`.

**9. Step 3's done-when (r3:181-188).** Two additions. "After each press of the foot plus the taken note's head is inside the engraving window" (`followEntry`, `Loupe.svelte:2146-2148`); without it the done-when passes with the stave scrolled out of a held window. And: "under a coarse pointer at 768 px or more, at zoom step 0, a vertical drag on the engraving window does not move the page under the card." Whether `overscroll-behavior-y: contain` holds on a window with nothing to scroll is NOT ESTABLISHED.

**10. The phone section (r3:263-264).** "step 3's held height and its `overflow-y`, `touch-action`, and `overscroll-behavior` changes are gated by the window's new phone class" is true of the three CSS declarations only. The held height is gated in the script, on `isPhone` at `:1988`, as r3:165-168 says. Replace with: "step 3's held height branches on `isPhone` at `:1988`, and its three CSS changes are gated by the window's new phone class."

**11. The named bars (r3:68-69, :254).** 916.3 and 354.0 are card widths at `d7f174b9`. After step 1 both bars sit in one card width, so Code cannot observe either figure. Replace "(916.3 px)" and "(354.0 px)" in the done-when with "(a wide bar at `d7f174b9`)" and "(a narrow one)", and keep the figures in "What the desk measured".

**12. The tree line (r3:8-10).** "five untracked entries" lists six, and `status` reports six: three briefs, two reviews, and `_to_delete/`. This review makes seven.

## Done-whens that pass with the fault on her screen

- Step 5: a dead press, or a minus that enlarges, after a tap. Amendment 1.
- Step 5: a bar that no longer fits, with no press of hers, in a room where `fit` differs by bar, if the scale is taken at opening. Amendment 2.
- The phone: a missing or inverted gate on the window. Amendment 8.
- Step 3: the stave out of the held window after a press. Amendment 9.
- Steps 1 and 5: a "1280" viewport under 768 px tall, which fails with no fault. Amendment 7.

None found in step 3's mechanism, in step 1, in step 2, or in step 4.

## Rulings narrowed

- Rulings 1 and 2 on the phone: said plainly (r3:267-271). No fault.
- Rulings 1 and 2 in a desktop window under 768 px tall: not said. Amendment 7.
- His 17:50 sentence, "one bar needs to fit in the Loupe", after her first press of the strip's pair: narrowed without a word. Amendment 2.
- The retirement of two strings he ratified: decided by the desk where the record says it is his. Amendment 4.
- Nothing else found.

## What I could not establish

- Every measured figure in r3. I opened no browser. That includes m. 11 at 916.3 px and m. 10 at 354.0 px, the 54-bar distribution, the two card heights, and the 3,598 px page width.
- The drawn page's height, and so the floor's value on this scan.
- Whether a wheel scrolls `.loupe-window` in the running app once `overflow-y` is `auto`.
- Whether a vertical finger drag on a window with nothing to scroll moves the page under the card on a tablet.
- Whether a horizontal scrollbar takes height from the window in a browser that ignores `scrollbar-width: none` (`Loupe.svelte:2703`), which would matter once `overflow-y` is `auto`.
- `loupe-fit.test.ts`, `loupe-hold.test.ts`, and `loupe-print.svelte.test.ts` outside lines 360-372.
- `LoupePlace`, `centreOnPage`, and `loupe-swipe.svelte.ts`, which I did not open; the r2 review's reading of the swipe stands unchecked by me.
- Whether every chevron in the CONTROLS surface is the 10 x 10 mark.

## Corrected errors

None of mine in this session. One from the r2 review is carried forward as a cost, not an error: its amendment 1 asked for a held absolute scale and did not state what that costs his 17:50 sentence. Amendment 2 above states it.

## Terms

"Dead press" is adopted from the r2 review's "dead range". None coined.

## What I read

In full: the r3 brief, the r2 review, `LoupePrintStrip.svelte`, `loupe-aperture.svelte.ts`, `loupe-fit.svelte.ts`. In part: `Loupe.svelte` 136-146, 196-204, 500-566, 606-650, 844-864, 1000-1056, 1655-1695, 1908-1950, 1984-2080, 2136-2150, 2196-2240, 2276-2316, 2494-2500, 2584-2600, 2676-2712, 2766-2784, 2864-2874, and by grep; `loupe-print.svelte.ts` 96-238; `loupe-hold.ts` 1-135; `loupe-fit.ts` 39-56, 128-136, 192-194; `loupe-aperture.ts` 29-70; `kept-bands.ts` by grep; `i18n.ts` 734-750; `loupe-print.svelte.test.ts` 360-372; `routes/+page.svelte` 3626-3640, 4524-4534, and by grep; `walk-lane-a_r1_2026-11-30.md` 150-177 and by grep; `OPEN.md` 5038-5058; `CONTRACT.md` by grep. No git write, no build, no gate, no browser.
