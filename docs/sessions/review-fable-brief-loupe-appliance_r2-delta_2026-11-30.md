# Fable delta review: brief-code-loupe-appliance r2

2026-11-30. Reviewed: `docs/sessions/brief-code-loupe-appliance_r2_2026-11-30.md`, md5 `e499a564ed0e75649455daac0520c824` (confirmed). Against: `review-fable-brief-loupe-appliance_r1_2026-11-30.md`. Tree: `Shane` at `d7f174b966d57cc0d6ccbbc78b68c540192e6472` (confirmed). `status --short` reports ` M docs/memory/CONTRACT.md` and four untracked entries: the r1 brief, the r2 brief, the r1 review, and `_to_delete/`. No source file differs from the commit.

## Verdict: DO NOT SEND

Four blockers, eleven amendments. r2 is much closer than r1. The width diagnosis, the phone branch, the fit's room, and the strip's range all hold against the tree. It fails in step 3, where the instruction given does not produce the height the step names and no done-when can see the difference; on touch devices that take the desktop branch; in how the phone is kept out of steps 3 and 5; and in two attributions to Dann that the record does not carry. All four are repairable by the desk without a question to Dann. An r3 needs a delta read of step 3, the phone gate, and the two attributions only.

## The three r1 blockers

| r1 blocker | State | The reading that settles it |
|---|---|---|
| 1. The strip zoom's dead range | CLOSED for this song at this viewport, with amendment 1 | The lower end is now the floor, not the opening scale (r2:217-219). The floor is under 0.645 on this scan, DERIVED: the walk's m. 10 drew 1,855.1 px one step out (`walk:62`), a scale of 0.516, and the step is 1.25 (`loupe-fit.ts:50`), so `Math.max(fit, floor)` was 0.645 and it equals `fit` (282.5 over a 437 px span), so the floor is at or under it (`loupe-print.svelte.ts:206-208`). A print that opens at 1 can therefore go down. |
| 2. The held height with no way to reach what falls outside it | OPEN. See blockers 1 and 2 below | The scroll is added and works for a wheel by the code's reading. It does not reach a finger on the desktop branch, and the hold itself is taken at the wrong moment. |
| 3. The phone | PART CLOSED. See blocker 3 below | (a) closed: the `isPhone` branch at `:1913` is explicit and keeps the present expression. (c) closed: r2:246-250 says in words that ruling 2 is delivered on the desktop only. (b) open: steps 3 and 5 are marked DESKTOP in a heading and no gate is named. |

## Blockers

### Blocker 1. Step 3's instruction does not hold "the height taken at zoom step 0", and every done-when passes with the card's height still following the zoom

r2:163-165 names the held height as the one "taken at zoom step 0 for the song's fitted size" and gives one instruction: drop `factor` from the `heightHold` key at `:1988`. That instruction produces something else, in two ways.

**(a) The key is per measure, and the hold takes the first height drawn on the key.** `HeldHeight.hold` stores the height only when the key changes (`loupe-hold.ts:75-81`). The key opens with `${measure}` (`Loupe.svelte:1988`). `windowHeight` is `cropHeight * unitPx * magnification` (`:1678`) and `magnification` carries the singer's zoom (`:862`, `:542`). The zoom is held for the session (`loupe-fit.svelte.ts:32-50`), and `<Loupe>` is destroyed on every dismiss (`loupe-hold.ts:22-23`). So with `factor` out of the key:

- She opens m. 8 at step 0: window 254.9 px. She presses plus three times: the window holds, the drawing is 497.8 px. Correct so far.
- She steps to m. 9. New key. The hold takes the height at the CURRENT zoom, 497.8 px. The card grows 242.9 px at the step.
- Any Loupe opened while the zoom is off step 0 opens at the zoomed height.

So zoom still resizes the Loupe; the change arrives at the next step or the next opening instead of at the press. Against ruling 1, "held across bars and across zoom".

**(b) `factor` carries the song's fit as well as her zoom.** `sizeFactor = songSizes.get(fitKey) * loupeZoom.factor` (`:542`), and `songSizes.get` answers 1 until the fit has finished (`loupe-fit.svelte.ts:17`). The first raise on a song draws at the base size and the effect re-runs when the fit settles (`Loupe.svelte:2052-2056`). Today that re-run changes the key and the height is taken again. With `factor` dropped, the first bar opened on a song keeps the base-size window around a fitted-size drawing, and the next bar takes the fitted height. The card's height changes at her first step on every song whose fit is under 1.

**No done-when sees either.** Step 3's is taken "at one bar" (r2:178). Step 1's height check is taken at one zoom, after the fit has settled, across a sweep (r2:142-144). Step 4's presses zoom and reads the aperture only (r2:190-191). None presses a zoom and then steps.

**Repair.** In step 3, replace "drop `factor` from the `heightHold` key at `:1988`" with: on the desktop branch the held value is the height with her zoom divided out, `cropHeight * unitPx * baseMagnification * songSizes.get(fitKey)`, and the key carries the song's fit in place of `factor`, so the height is re-taken when the fit settles and never when she zooms. On the phone branch the line stays as it is at `d7f174b9`. Add to the done-when: (i) press plus twice at m. 8, step to m. 9 and back: the engraving window's height and the card's height are the same three values; (ii) dismiss and reopen at that zoom: the same height; (iii) on a fresh load, open one bar, wait for the fit, step once: the window's height at the second bar equals its height at the first.

### Blocker 2. The new downward scroll does not reach a finger on the desktop branch

`isPhone` is `Math.min(window.innerWidth, window.innerHeight) < 768` (`routes/+page.svelte:3636`), so a tablet takes the desktop branch. r2:170-171 changes `overflow-y` there and leaves `touch-action` unmentioned for the desktop: "its `touch-action` unchanged on the phone". At this commit `.loupe-window` is `touch-action: pan-x` (`Loupe.svelte:2701`) inside a card at `touch-action: none` (`:2593`). `pan-x` forbids a vertical pan, and a tablet has no wheel. So on a tablet the window holds its height (once blocker 1 is repaired), the zoomed engraving runs past it, and the lower ink is reachable only by taking a note there. That is r1's blocker 2, still standing for that device. The done-when ("can be brought into view by scrolling", r2:180) passes at 1680 with a trackpad.

The dismiss swipe is not in the way: it fires only where `phone()` is true (`loupe-swipe.svelte.ts:13-14`, `:60`).

**Repair.** In step 3, after "On the desktop branch it becomes `overflow-y: auto`", add: "and `touch-action: pan-x pan-y` on that branch". Add `overscroll-behavior-y: contain` beside the existing `overscroll-behavior-x` (`:2702`) so a wheel at the end of the scroll does not move the page under the card. Add to the done-when: "under a coarse pointer at a width of 768 px or more, a finger drag brings the lowest ink into view". Name the gate: `.loupe-window` has no phone class today; `.loupe-bar` takes `class:phone={isPhone}` (`:2496`) and the window can take the same.

Whether the wheel does scroll the window in the running app is NOT ESTABLISHED. I found no `wheel` listener in `Loupe.svelte` or on the page (`grep`, one comment at `+page.svelte:5051`), and `scrollbar-width: none` (`:2703`) means no scrollbar takes room from the window.

### Blocker 3. Steps 3 and 5 say DESKTOP and name no gate, so "this lane does not change the phone" is not true of the brief as written

r1's blocker 3(b) asked that each step be scoped and that the brief say what the strip does on a phone. r2 marks the headings and says "Steps 2 to 5 are desktop" (r2:243-244). The mechanism is missing in three places.

- **The strip.** `LoupePrintStrip.svelte` takes `bar`, `tag`, and `language` and no `isPhone` (`:32-39`), and `Loupe.svelte:2294` passes none. As step 5 is written, the zoom pair, the split, and the new marks land on the phone. r2 itself is of two minds: r2:252 calls it NOT ESTABLISHED "whether the row overflows on a phone once the zoom pair is in it".
- **The split.** If the pair is kept off the phone and the print stops reading `loupeZoom.factor` (`:54-55`), the phone's print loses its only way to zoom out, because `limit` holds the pinch at 1 or above (`:120`). That changes the phone.
- **The height.** The `heightHold` instruction carries no branch. Without one, the phone's window stops following the zoom too.

No done-when is taken on a phone, so none of the three would be seen.

**Repair.** Add to step 5: "`LoupePrintStrip` takes `isPhone` from `Loupe.svelte:2294`. On a phone the row, its two marks, and the print's reading of `loupeZoom.factor` stay exactly as at `d7f174b9`." Add to step 3 the phone clause given in blocker 1. Strike "once the zoom pair is in it" at r2:252 and move the paragraph's arithmetic to the phone row. Add one done-when to the phone section: "at 390 x 844, the row holds two buttons and `.fill`; a press of the foot plus changes the print's drawn width, the engraving window's height, and the card's width, as it does at `d7f174b9`."

### Blocker 4. Two attributions to Dann that the record does not carry

**(a) "The floor he ruled".** r2:217-221 calls the legibility floor "Dann's 17:50 legibility rule" and declines the wider range "because it draws the letters below the floor he ruled". `OPEN.md:5049` records that Dann challenged exactly this on 2026-11-28 13:11: *"I couldn't care less about declaring floors or ceilings so I dbloubt that ruling was mine?"*, and the desk's correction beside it: his words of 17:50 are *"It needs to be legible and one bar needs to fit in the Loupe"* and nothing more; "the numbered floor, the never-past-native rule, and the ranking between them are the desk's". The code agrees: `MIN_LETTER_PX` is marked JUDGEMENT (`loupe-print.svelte.ts:187-188`), and the comment on `apertureScale` says her zoom multiplies the base "so the singer may choose smaller" (`:198-199`). The desk's own rule 5 at `OPEN.md:5057` says the same.

So r2 does two things without saying either. It dresses a desk rule as his, the same mislabel he corrected two days ago. And it narrows today's behaviour: at this commit the minus takes the print under the floor, and after step 5 it cannot.

**Repair.** Strike "Dann's 17:50 legibility rule" and "the floor he ruled". Say: the floor is the desk's (`OPEN.md:5049-5054`), and stopping the strip's minus at it is a new limit, DESK DEFAULT, his to strike. Then choose the lower end on its merits. My recommendation, since his 00:31 words are "for navigating that aperture": the print OPENS no smaller than the floor, as now, and the strip's minus runs on down to the scale at which the page's whole width fits the aperture (about 0.245 here, 880 over 3,598), because finding her place on the page is what a navigation zoom is for and rule 5 already lets her choose smaller. Cost of the r2 range: she cannot see more than about half the page's width at once on this scan. Cost of mine: letters under 18 px at the far end, by her own press.

**(b) Ruling 3's words.** r2:34-35 gives, "transcribed as written": *"The aperture should stay where I put it. If I stretch it, it stays stretched."* The walk records the 00:47 ruling in other words (`walk:162-164`): *"the height of the aperture would sustain a manual resizing as a way of maintaing stability and confidence. a GUI that jumps under the user is one that doesn't instil confidence"*. A search of `docs/` and `apps/web/src` for "stays stretched" and "stay where I put" returns r2 and nothing else. Where r2's sentence comes from is NOT ESTABLISHED; it may be from a chat I cannot see. As it stands it is a quotation with no source in the tree, and Code copies Dann's words into comments.

**Repair.** Replace the quotation at r2:35 with the walk's, or cite where the other was said.

## Amendments

1. **Step 5, the held print factor needs a rule for a bar whose range differs (r2:210-213).** The factor multiplies `Math.max(fit, floor)` under a cap of 1 (`loupe-print.svelte.ts:208`), and `fit` differs by bar wherever the aperture is narrower than a span (any room under about 735 px on this scan). A factor raised to 1 / `fit` on a wide bar is above 1 on a narrow one, where the first minus press then changes nothing on screen. That is r1's dead range again, moved. Add: "what is held for the session is the print's SCALE, CSS pixels per scan pixel, held inside the present bar's range when the bar changes; each press steps from the scale on screen." Add to the done-when: "at 1280 with the drawer open, press the strip's plus until quiet on the widest bar, step to m. 10, press minus once: the print's drawn width changes"; and "press the strip's minus once at m. 10, step to m. 11: the print is drawn at the same scale".

2. **Step 5, name the step.** r2 gives the range's ends and no step size. Add: "each press is `ZOOM_STEP`, 1.25 (`loupe-fit.ts:50`), DESK DEFAULT; the last press lands on the end".

3. **Step 5, say what goes quiet at the top.** After step 1 the print opens at 1 on every bar of this song, so `limit` answers 1 (`LoupePrintStrip.svelte:120`) and the tap (`:162-165`), the pinch (`:143`), and the trackpad pinch (`:199`) all do nothing until she has pressed minus. That follows from the ruling and is not a fault; say so, or Code will report it as one. Add: "`openScale` (`:55`) and `limit` read the held print scale, not `loupeZoom.factor`."

4. **Step 1 done-when, the escape clause (r2:142-144).** "or the report names what moved it" lets a card whose height changes between bars pass. The card hangs from a top derived from its own height (`Loupe.svelte:2223-2229`), so a second height moves the strip's chevrons under her pointer as she steps. Replace with: "the card's height is one value across those bars at a fixed aperture height and one zoom; a second value is a finding that returns to the desk with its cause, not a pass. The top edge of the step buttons is one value across the sweep."

5. **Step 1, `MIN_WIDTH` (r2:133).** "`MIN_WIDTH` stays as the floor beneath the clamp" is true of the phone branch only; the desktop expression at r2:125 does not contain it. Say: "`MIN_WIDTH` remains in the phone branch. On the desktop the card is `APPLIANCE_WIDTH` or the room, whichever is smaller."

6. **Step 1, the fit's key (r2:138-139).** "the fit's key at `:541` moves with it" gives Code nothing it can write: `maxWidth` is declared inside `attempt` (`:648`, the closure opens at `:555`) and is not in scope at `:541`. The key is a function of the viewport and the dock (`loupe-fit.ts:192-193`) and the sizes are never stored (`loupe-fit.svelte.ts:8`), so the present key remains correct. Replace with: "the key at `:541` does not change".

7. **Step 3 done-when, add the card's place (r2:178-180).** Add: "the card's top and left edges are identical across the three presses." Strike "`centreY` (`:1689`) reads the unheld value" as a caution or finish it: `frame.centreY` is written at `:1989` and read nowhere else in `Loupe.svelte` (`grep`); the card's top comes from `anchorTop` (`:2225-2230`), which reads the held height.

8. **Comments that will say the opposite.** Add to r2:269-270: `loupe-hold.ts:101-103` ("THE VERTICAL SCROLL IS SET HERE AND NOWHERE ELSE. The window keeps `overflow-y: hidden`"); `Loupe.svelte:2685-2698` (the `.loupe-window` block); `Loupe.svelte:1677` ("held per measure below"); and `loupe-aperture.svelte.ts:2-4`, once the print's scale sits beside the height.

9. **Tests, NOT ESTABLISHED section (r2:283-285).** Two more test files pin what this lane changes and r2 names neither: `loupe-print.svelte.test.ts:184-218` (`apertureScale`, the floor and the multipliers) and `loupe-hold.test.ts:65` onward (`HeldHeight`). Add both to "Code opens it before changing".

10. **Two citations.** The floor is `loupe-print.svelte.ts:207`, not `:206` (r2:218); `:206` is `fit`. `GrowOnlyWidth.hold` is `loupe-hold.ts:36-41`, not `:34-39` (r2:114), an error r2 inherited from r1's review.

11. **Line 9, the tree.** Name the r2 brief and `_to_delete/` among the untracked entries.

## The twelve r1 amendments

| # | r1 amendment | In r2 |
|---|---|---|
| 1 | Line 4, name what `status` shows | APPLIED (r2:9-11), now two entries short; amendment 11 |
| 2 | The existing row, and where `.fill` goes | APPLIED (r2:107-109, :195-197) |
| 3 | Name the mechanism for the split | APPLIED (r2:208-213); incomplete on a changing range, amendment 1 |
| 4 | Item 14 and its two comments | APPLIED (r2:47-49, :223-225) |
| 5 | Two keys for the strip's pair, French to Dann | APPLIED (r2:227-231) |
| 6 | Step 5 done-when, edges to one pixel | APPLIED (r2:233-235) |
| 7 | `.step`'s box; foot pair left alone | APPLIED (r2:203-206); read at `Loupe.svelte:2818-2834`, `:2917-2927` |
| 8 | `fitSong`'s room | APPLIED (r2:135-139); the key clause is amendment 6 |
| 9 | Step 1 done-when: height, and the share that scrolls | APPLIED (r2:141-146), with the escape clause of amendment 4 |
| 10 | Step 3 done-when names the pair | APPLIED (r2:178) |
| 11 | Step 4 says what changes; sweep widened | APPLIED (r2:186-191) |
| 12 | Other sites, comments, off-by-ones, the 38 px account | APPLIED (r2:91-97, :259-270) |
| also | Desk wording list; Dann's 00:31 sentence; ruling 3's words | First two APPLIED (r2:36-45). Ruling 3's words added and NOT the recorded ones: blocker 4(b) |

## What is new in r2, each against the tree

| New in r2 | Finding |
|---|---|
| The reconciliation: width and engraving window held, aperture height hers | SOUND as a rule, and it matches the walk (`walk:160-169`) and `loupe-aperture.svelte.ts:2-5`. The card's total height is then the held window plus her aperture, which r2 says in words. The mechanism given for the held window is wrong: blocker 1. |
| `overflow-y: auto` on `.loupe-window`, desktop | WORKS FOR A WHEEL by the code's reading; `scrollbar-width: none` (`:2703`) keeps the layout still; `align-items: safe center` (`:2690`) starts a taller drawing at its top. FAILS FOR A FINGER on the desktop branch: blocker 2. |
| Dropping `factor` from the key at `:1988` | WRONG as written, in two ways: blocker 1. |
| The session-held print factor | SOUND, and `LoupeAperture` (`loupe-aperture.svelte.ts:7-14`) is the place for it. Needs the rule of amendment 1. |
| The range, floor to the scan's own pixels | CLOSES r1's dead range on this scan. Its stated ground is false: blocker 4(a). On a scan whose staff space is 11.3 scan pixels or less the floor is 1 or above (`:207`) and both ends are quiet at once; that is honest, and r2 could say so. |
| The `fitSong` room change | SOUND. The fit compares each measure's `stripWidth + FRAME_SIDES` (`Loupe.svelte:2065`) with `room` (`loupe-fit.ts:133`), so the card's outer width is the right comparand. With the drawer closed the notation will be fitted smaller than it is today; r2 says why. |
| The explicit `isPhone` branch at `:1913` | CORRECT. `isPhone` is a prop (`:143`, `:201`); the phone arm is today's expression unchanged. |

## The desk's measurements

I opened no browser. Marked by what the code makes of each.

| Figure | Finding |
|---|---|
| Engraving window 254.9, 318.6, 398.2, 497.8 px across three presses | PLAUSIBLE. Each is 1.25 times the last to 0.1 px, which is `ZOOM_STEP` (`loupe-fit.ts:50`) through `:862` and `:1678`, with `factor` in the key (`:1988`). |
| Card 773.0, 836.7, 916.4, 1,015.9 | PLAUSIBLE. The card's steps equal the window's steps to 0.1 px. |
| `scrollHeight` equal to `clientHeight` at every step | PLAUSIBLE. The strip's height is `cropHeight * scale` (`:1052`, `:2311`) and the scale is no longer fitted down (`:1008-1015`). NOT ESTABLISHED by reading alone. |
| `overflow-y: hidden`, `overflow-x: auto`, `touch-action: pan-x`, card `none` | CONFIRMED in source (`:2699-2701`, `:2593`). |
| Page 3,598 px wide; 83 spans between 100 and 697 scan pixels | NOT ESTABLISHED. Consistent with the two spans I can derive from the walk: m. 10 about 437 and m. 24 about 377. |
| `fit` is 1 on all 83 at an aperture near 880 | FOLLOWS from `:206` if the spans are as stated. True at this card width only; in a smaller room it is not, which amendment 1 turns on. |
| Card width 342.7 to 965.9 over 54 bars | PLAUSIBLE: the maximum sits at the room, as `Math.min(maxWidth, ...)` at `:1913` would give. The distribution is NOT ESTABLISHED. |
| Card height exactly 757.0 and 773.0; aperture 300.6 | NOT ESTABLISHED. A page-wide window height is what `:1665-1671` describes. The 16 px is unexplained in r2; a tag that wraps on a narrow card is a hypothesis only, and a 920 px card would remove it. |
| m. 24, one press: card +80.8, aperture +80.8, print 2,937.8 to 3,598.0 | PLAUSIBLE: the inset holds at 38.2 and the print reaches the cap of 1. |
| 38.2 px of furniture | Source sums to 38.8 px border box to border box (`:2595`, `:2596`, `LoupePrintStrip.svelte:267`, `:275`). The 0.6 px remains NOT ESTABLISHED, as r2 says. |
| The CONTROLS chevron | The mark is confirmed in the Loupe's own toggle (`Loupe.svelte:2536-2548`); `OPEN.md:4063` carries the name's ruling. That every chevron in that surface is this mark is NOT ESTABLISHED here. |
| 920 px from "90 per cent need 914 px or less" | The 914 was measured under a fit to a 966 px room. Step 1 changes that room to 920, so the share moves. r2's done-when reports the new share, which is the right instrument. |

## Done-whens that pass with the fault on her screen

- Step 3: zoom, then step, and the card's height changes. Blocker 1(a).
- Step 3: first bar of a song against the second. Blocker 1(b).
- Step 3: a tablet. Blocker 2.
- Every step: a phone. Blocker 3.
- Step 5: a dead press after a step, in a room under about 735 px. Amendment 1.
- Step 1: a second card height reported and passed. Amendment 4.

## Rulings narrowed

- Ruling 2 on the phone: said plainly (r2:246-250). No fault.
- Ruling 1 on the phone: deferred to a named row, said plainly.
- Ruling 1's "held across zoom", for the card's height: narrowed without a word by the mechanism of step 3. Blocker 1.
- Today's freedom to take the print under the floor: removed, on a ground attributed to Dann that he has disowned. Blocker 4(a).
- Ruling 4, "the same size as the ones in the CONTROLS surface": the zoom marks staying minus and plus, the handle above the strip, and `.fill` inside the row are each listed as the desk's (r2:42-45). No fault.
- Nothing else found.

## What I could not establish

- Every figure marked NOT ESTABLISHED in the table above.
- Whether a wheel scrolls `.loupe-window` in the running app once `overflow-y` is `auto`.
- The floor's value on this scan. I derived an upper bound of 0.645 from the walk; the stored `space` would give the number.
- Where the quotation at r2:35 comes from.
- Which bar is wide and which narrow in step 5's done-when. r2 calls m. 11 wide; no table in r2 or the walk carries m. 11.
- `loupe-fit.test.ts`, `loupe-print.svelte.test.ts`, and `loupe-hold.test.ts` past the lines my greps returned.
- `LoupePlace` and `centreOnPage`, which I did not open.

## What I read

In full: the r2 brief, the r1 review, the walk, `LoupePrintStrip.svelte`, `loupe-aperture.ts`, `loupe-aperture.svelte.ts`, `loupe-fit.svelte.ts`. In part: `Loupe.svelte` 284-298, 500-566, 606-650, 836-864, 1000-1016, 1040-1054, 1660-1692, 1876-2076, 2136-2152, 2196-2236, 2276-2314, 2522-2550, 2586-2600, 2676-2706, 2770-2782, 2816-2836, 2915-2928; `loupe-print.svelte.ts` 150-238; `loupe-hold.ts` 1-130; `loupe-swipe.svelte.ts` 1-75; `loupe-fit.ts` 95-140 and by grep; `OPEN.md` 1955-1957, 4063, 5041-5058; `+page.svelte` by grep. No git write, no build, no gate, no browser.
