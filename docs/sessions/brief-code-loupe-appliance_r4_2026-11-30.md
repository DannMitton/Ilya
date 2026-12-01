# Brief for Code: the Loupe is a stable appliance, and it gains a navigation strip

r4, 2026-11-30, by the Opus desk. **This revision is cleared to send.** Fable returned SEND WITH AMENDMENTS
on r3 (`review-fable-brief-loupe-appliance_r3-delta_2026-11-30.md`, md5 `e6f19084`): no blockers, twelve
amendments, all applied here, and no further Fable read is owed. r3 replaced r2 (DO NOT SEND, four blockers)
and r1 (DO NOT SEND, three blockers); every item of all three reviews is applied.

Tree: `Shane` at `d7f174b9`. `git --no-optional-locks status --short` reports ` M docs/memory/CONTRACT.md`
and seven untracked entries: the r1 to r4 briefs, the three reviews, and `_to_delete/`. No source file
differs from `d7f174b9`.

**What "desktop" means in every step below.** `isPhone` is `Math.min(window.innerWidth, window.innerHeight) < 768`
(`routes/+page.svelte:3636`), so a desktop WINDOW under 768 px tall takes the phone branch. Every done-when
that names a width also names a height, or it can fail with no fault present.

**Two corrections to r2 that Code must not inherit.** r2 gave ruling 3 in words Dann never said and called
them transcribed. It also called the print's legibility floor his ruling, which he struck on 2026-11-28
(`OPEN.md:5049`). Both are repaired below, and the desk's rule against the first is `CONTRACT.md` §0.0a.

## What the singer gets, and that is what this is for

She opens the Loupe on a bar and it is the same object every time: the same width, in the same place,
whatever the bar holds and whatever she does to the view. What moves is the music inside it. The engraving
slides and the photograph of the print pans in its window. Under that window sits one row of controls, the
step chevrons at its left and the zoom at its right, so the two things she does to the print are in one
place and in the same place at every bar.

Today the card changes width at nearly every bar, from 342.7 px to 965.9 px across this song, and one zoom
press changes the card, the window, and the print all three.

## What is ruled

1. **THE LOUPE IS A STABLE APPLIANCE.** Dann 2026-11-30 00:39, transcribed as written: *"The Loupe must bee
   like a stable applianace with predictable behaviour"*. The shape he ratified at 00:44 (*"I love it"*):
   one standard size per form factor, held across bars and across zoom; content moves inside it; desktop one
   generous size; the phone near-full with swipe and X as its exits, after its gestures are settled.
2. **ZOOM MOVES THE CONTENTS AND NOTHING ELSE.** Dann 2026-11-30 00:35, transcribed as written: *"Hm. Zoom
   controls resize the Loupe. This should not be. Zoom controls should resuize the contents only, neither
   the aperture nor the Loupr itslef should change."*
3. **THE APERTURE'S HEIGHT STAYS WHERE SHE PUT IT.** Dann 2026-11-30 00:47, transcribed as written, from
   `walk-lane-a_r1_2026-11-30.md:162-164`: *"the height of the aperture would sustain a manual resizing as a
   way of maintaing stability and confidence. a GUI that jumps under the user is one that doesn't instil
   confidence"*.
4. **THE NAVIGATION STRIP.** Dann 2026-11-30 00:31: *"We need a Zoom control next to the chevrons in the
   Loupe for navigating that aperture"*; 00:34: *"let's put them together as a navigation strip"*,
   *"Cheverons flush left, zoom fluch right"*, *"under the aperture"*; 00:29: *"Can the directional chevrons
   in the Loupe be the same size (consistency) as the ones in the CONTROLS surface?"*

**Desk wording inside those, Dann's to strike:** the form-factor split; the phone's exits; the precondition
that the phone's gestures are settled first; the reconciliation in step 3 of what is held and what she sets;
the zoom range and its step in step 5; the handle staying above the strip; the zoom marks staying `−` and
`+`; and where `.fill` goes.

**What the legibility floor is, and it is not his.** `MIN_LETTER_PX = 18` is marked JUDGEMENT
(`loupe-print.svelte.ts:187-188`); `LETTER_OF_SPACE = 1.59` is marked MEASURED on one edition, the median of
16 systems of Nightingale p4, with the Tchaikovsky unmeasured (`:189-194`). And `OPEN.md:5049-5054` records Dann
striking the desk's attribution of the floor to him on 2026-11-28 13:11: *"I couldn't care less about
declaring floors or ceilings so I dbloubt that ruling was mine?"*. **His words of 2026-11-25 17:50 are
*"It needs to be legible and one bar needs to fit in the Loupe"* and nothing more.** Everything numbered
about the floor is the desk's, here as there.

**This supersedes the Loupe's content-fitted width** (`OPEN.md:1955-1975`, built as clause 12 at
`Loupe.svelte:1881-1913`), and it supersedes JOINING item 14, one zoom for the picture and the notes
(`LoupePrintStrip.svelte:16-19`, `loupe-print.svelte.ts:198-199`), for the print alone and on the desktop
alone.

## What the desk measured

Dann's Mac, `localhost:5173`, «Средь шумного бала» from the Jurgenson 1878 scan, desktop at
`window.innerWidth` 1680, `devicePixelRatio` 1.8, drawer open, 2026-11-30 01:5x and 12:0x.

**The width is the defect.** Fifty-four bars stepped with the arrows, m. 8 to m. 61: min 342.7, median
436.5, p75 860.3, p90 914.0, max 965.9; 14 of 54 above 700.

**The bars the done-whens name are named by their span on the SCAN, not by the card.** After step 1 every
card is one width, so a card width tells Code nothing. From the stored reading: **m. 83 has the widest span,
0.19372 of the page, 697 scan pixels; m. 89 the narrowest, 0.0278, 100 scan pixels; m. 10 is 0.12118, 436
scan pixels.** All 83 fall under an 880 px aperture, which is why `fit` is 1 on every one of them.

**The height is nearly stable and r2's figures stand.** Over the same 54 bars, exactly two values, 757.0
and 773.0, 16 px apart, at a constant aperture height of 300.6. The 16 px has no established cause.

**The engraving window grows with the zoom and nothing is clipped today.** At m. 8, three presses of plus:
window 254.9, 318.6, 398.2, 497.8; card 773.0, 836.7, 916.4, 1,015.9; `scrollHeight` equal to `clientHeight`
at every step. Computed style `overflow-y: hidden`, `overflow-x: auto`, `touch-action: pan-x`, inside a card
at `touch-action: none`.

**The print opens at the scan's own pixels once the aperture is wide.** From the stored reading
(`indexedDB` `ilya-library`, store `sources`, `reading.bands`): the page's drawn width is 3,598 px (the
`img`'s `naturalWidth`) and all 83 bar spans fall between 100 and 697 scan pixels. `fit = Math.min(1,
windowPx / span)` (`loupe-print.svelte.ts:206`), so at an aperture near 880 px `fit` is 1 on all 83.

**The floor's value on this scan.** The page measures 3,598 × 4,910 scan pixels (`naturalWidth` and
`naturalHeight`). `space` is the staff space over the page's HEIGHT (`omr/kept-bands.ts:14`, `:96`) and the
strip takes `spacePx = focus.space * page.height` (`loupe-print.svelte.ts:159`), so 0.00586 × 4,910 is 28.8
scan pixels and `floor = 18 / (1.59 × 28.8)` is about **0.39** (`:207`). The whole page's width fits an
880 px aperture at 880 / 3,598, about **0.245**. An earlier revision of this brief took `space` over the
page's width and reported 0.54; that was wrong.

**The chevron.** CONTROLS is the ruled name for the drawer (`OPEN.md:4063`, Dann 2026-11-18 23:41 and
23:55, not built). Measured on the page: every chevron in that surface is one mark, `viewBox="0 0 10 10"`,
`points="3,1.5 7,5 3,8.5"`, 1.8 px, round caps, at 10 × 10, on REPERTOIRE, PIECE, INPUT, ANALYSIS, VOICE,
and four station disclosures. The Loupe's `.loupe-syl-toggle` already carries it (`Loupe.svelte:2536-2548`).
The 24 × 24 family is `SearchableSelect.svelte:199`, a select control.

**The furniture.** 38.2 px measured at every bar; from source 38.8 px border box to border box
(`Loupe.svelte:2595`, `:2596`, `LoupePrintStrip.svelte:267`, `:275`). The 0.6 px is NOT ESTABLISHED and
nothing turns on it.

**The cause of the width.** `Loupe.svelte:1913`:
`const fitted = Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES))`, `stripWidth` at `:1911`,
`maxWidth` at `:648`, written to the card at `:2290`. The aperture takes no width of its own: `boxW` is
bound to `.strip`'s `clientWidth` (`LoupePrintStrip.svelte:214`).

## What already exists, so no step builds it twice

- **The navigation row exists**, `LoupePrintStrip.svelte:253-261`: the hidden twin (`:255`), the two step
  buttons (`:256-257`), `.fill` flush right (`:258-260`, `:369-371`).
- **A print-only zoom exists** as `pinch` (`:45`), limited at `:120`, reset to 1 on every bar at `:61`.
- **The sideways scroll and the centring exist**: `justify-content: safe center` (`Loupe.svelte:2691`),
  `overflow-x: auto` (`:2699`).
- **`widthHold` survives a constant width** (`loupe-hold.ts:36-41`).

## Steps

### Step 1. The card takes one width per form factor. DESKTOP ONLY

`Loupe.svelte:1913` takes an explicit branch, because there is no phone branch there today and `isPhone`
reaches the width only through `stageWidth` (`:636`):

`const fitted = isPhone ? Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES)) : Math.min(maxWidth, APPLIANCE_WIDTH);`

`APPLIANCE_WIDTH = 920`. **DESK DEFAULT, reversible:** 90 per cent of this song's bars needed 914 px or less
of engraving under the present fit, and the room here is 966 px. **NOT ESTABLISHED beyond this song, this
viewport, and this drawer state**, and the share moves once step 1 changes the room the fit uses, which the
done-when reports.

**`MIN_WIDTH` remains in the phone branch.** On the desktop the card is `APPLIANCE_WIDTH` or the room,
whichever is smaller. `widthHold` (`:1914`) stays and never grows with a constant width.

**The song's fit reads the room, and that is a second site.** `fitSong` compares each measure's
`stripWidth + FRAME_SIDES` (`Loupe.svelte:2065`) with `room` (`loupe-fit.ts:133`), and `result.room` is
`maxWidth` (`:1946`). On the desktop branch the fit takes `Math.min(maxWidth, APPLIANCE_WIDTH)`. With the
drawer closed the notation is then fitted smaller than it is today, which is the point: the card no longer
grows to meet it. **The fit's key at `:541` does not change**: `maxWidth` is declared inside `attempt`
(`:555`, `:648`) and is not in scope there, and the key is a function of the viewport and the dock
(`loupe-fit.ts:192-193`).

**Done when:** stepping m. 8 to m. 61 at 1680 × 1152 with the drawer open reports one card width at every
bar; the same at 1280 × 900 and with the drawer closed; **the card's height is one value across those bars at a fixed
aperture height and one zoom, and a second value is a finding that returns to the desk with its cause, not
a pass**; the top edge of the step buttons is one value across the sweep; and the report gives the share of
bars whose engraving scrolls sideways at 1280 × 900 and with the drawer closed.

### Step 2. The engraving lives inside the card and scrolls. DESKTOP

No new mechanism: `.loupe-strip` takes `frame.stripWidth` (`:2311`), `.loupe-window` centres a narrower
strip (`:2691`) and scrolls a wider one (`:2699`). A check that step 1 did not disturb it.

**Done when:** a narrower engraving draws centred, a wider one scrolls sideways, and the card's width and
left edge are identical in both.

### Step 3. Zoom moves the contents and nothing else. DESKTOP

**What is held, and what stays hers.** The card's width is held (step 1). The ENGRAVING WINDOW's height is
held at the height her zoom has been divided out of. The APERTURE's height is not held by this lane: the
handle sets it and it stays where she put it (ruling 3), so the card's total height changes when, and only
when, she moves the handle. **This reconciliation is the desk's wording, Dann's to strike.**

**The mechanism, and r2's was wrong.** Dropping `factor` from the `heightHold` key at `:1988` does not give
the height at zoom step 0. `HeldHeight.hold` stores the height when the key changes (`loupe-hold.ts:75-81`),
the key opens with `${measure}`, and `windowHeight` carries her zoom (`:1678`, `:862`, `:542`), so the next
bar would take the height at whatever zoom she was on. `factor` also carries the song's fit
(`songSizes.get(fitKey) * loupeZoom.factor`, `:542`), which answers 1 until the fit settles
(`loupe-fit.svelte.ts:17`).

**So, on the desktop branch:** the held value is the height with her zoom divided out,
`cropHeight * unitPx * baseMagnification * songSizes.get(fitKey)`, and the `heightHold` key carries the
song's fit in place of `factor`, so the height is re-taken when the fit settles and never when she zooms.
**On the phone branch the line stays exactly as it is at `d7f174b9`.**

**The engraving must then be reachable, and today it cannot be.** `.loupe-window` is `overflow-y: hidden`
(`:2700`) with `touch-action: pan-x` (`:2701`). On the desktop branch it becomes `overflow-y: auto` **and
`touch-action: pan-x pan-y`**, with `overscroll-behavior-y: contain` beside the existing
`overscroll-behavior-x` (`:2702`). **The branch needs a gate:** `.loupe-window` carries no phone class
today, and `.loupe-bar` takes `class:phone={isPhone}` (`:2496`); the window takes the same. Without this,
`isPhone` being `Math.min(innerWidth, innerHeight) < 768` (`routes/+page.svelte:3636`) puts every tablet on
the desktop branch with no wheel and no vertical pan, and the lower ink stays unreachable there.

**Three other sites read `frame.windowHeight` and must agree:** `bareHeight` (`:2223`), `anchorTop`
(`:2225-2230`), and the window's `style` (`:2297`).

**Done when:** at one bar, three presses of the card's foot pair report one card width, one engraving window
height, one card top and one card left, and an aperture unchanged in both axes, while the engraving's drawn
size changes at each press; **press plus twice at m. 8, step to m. 9 and back: the window's height and the
card's height are the same three values**; **dismiss and reopen at that zoom: the same height**; **on a
fresh load, open one bar, wait for the fit, step once: the window's height at the second bar equals its
height at the first**; at full zoom in the lowest ink can be brought into view by scrolling, and **under a
coarse pointer at 768 × 1024 a finger drag brings it into view**; **the taken note is in view after each
press** (`followEntry`, `Loupe.svelte:2146-2148`); at zoom step 0 nothing is clipped, on the desktop and
under a coarse pointer at 768 × 1024 alike; and moving the handle still changes the aperture's height and
the card's total height with it.

### Step 4. The aperture's width follows the card, which no longer moves. DESKTOP

Nothing changes for the width: `boxW` at `:214` is correct once the card is fixed. The aperture's height
stays what the handle set (`loupe-aperture.svelte.ts:8`, first set at `LoupePrintStrip.svelte:70-72`, moved
by `resizedHeight`, `loupe-aperture.ts:68`).

**Done when:** across the m. 8 to m. 61 sweep the aperture's width and height are one value each, and both
hold across three presses of either zoom pair.

### Step 5. The navigation strip. DESKTOP

**The gate first.** `LoupePrintStrip` takes `isPhone`, passed from `Loupe.svelte:2294`. **On a phone the
row, its two marks, and the print's reading of `loupeZoom.factor` stay exactly as they are at `d7f174b9`.**

**The row.** The existing row (`LoupePrintStrip.svelte:253-261`) gains the zoom pair flush right. Order left
to right: the two chevrons, `.fill` where it is listed, then the zoom pair. **`.fill` moving off the right
edge is a desk default, Dann's to strike.** The resize handle stays between the aperture and the row.

**The marks.** The two step buttons stop being the text glyphs `‹` and `›` (ink 3.5 × 18.3 px, measured) and
take the CONTROLS chevron above, at 10 × 10, rotated for left and right. The zoom marks stay `−` and `+`.
All four take `.step`'s box (`:350-362`), 32 × 32 and 44 × 44 under `(pointer: coarse)`. **The foot pair is
untouched:** `.loupe-action` carries `min-width: 32px` and no `min-height` off a coarse pointer
(`Loupe.svelte:2818-2834`, `:2917-2927`).

**The split and what is held.** The strip's zoom drives the print alone; the foot pair keeps the engraving.
**What is held for the session is the print's SCALE, CSS pixels per scan pixel**, held beside
`loupeAperture.height` (`loupe-aperture.svelte.ts:7-14`). A held FACTOR would go dead for a press after a
step wherever `fit` differs by bar, which is any room under about 735 px on this scan. `openScale`
(`LoupePrintStrip.svelte:55`) and `limit` (`:120`) read the held scale, not `loupeZoom.factor`.

**What a press does, and this is exact.** A press of the strip's pair takes **the scale on screen**, which
is the held scale times her pinch (`LoupePrintStrip.svelte:54`), steps it by `ZOOM_STEP` inside the range,
holds the result, **and returns `pinch` to 1**. Without that last clause a press after a tap is dead: she
presses minus (held 0.8, on screen 0.8), taps the print so `limit(2)` answers 1.25 (`:120`, `:164`) and the
screen shows 1, presses minus again, and the held scale becomes the 0.8 it already was while the pinch still
reads 1.25, so nothing moves and plus is quiet because the print is at the scan's own pixels.

**The held scale is null until her first press**, so every bar still OPENS fitted as it does today. If it
were taken at the first opening, as `loupeAperture.height` is (`:70-72`), a wider bar in a narrow room would
stop fitting with no press of hers, against Dann's words of 2026-11-25 17:50, *"It needs to be legible and
one bar needs to fit in the Loupe"* (`OPEN.md:5043`). **After her first press the held scale is absolute, so
later bars no longer open fitted; that is the cost of holding her zoom across bars, it is the desk's, and it
is his to strike.**

**The clamp is the page's range, not the bar's**: `Math.min(1, boxW / strip.width)` up to 1.

**The range.** From the scale at which the page's whole width fits the aperture, about 0.245 here, up to the
scan's own pixels; each press is 1.25 (`ZOOM_STEP`, `loupe-fit.ts:50`); the last press lands on the end; each
end goes quiet when reached. **The print still OPENS no smaller than the floor, about 0.39 here, as it does
today.** DESK DEFAULT, his to strike, and the reasoning is his 00:31 words, "for navigating that aperture":
finding her place on the page is what a navigation zoom is for, and the desk's own rule 5 (`OPEN.md:5057`)
already lets her choose smaller. **The cost, stated:** at the far end the letters are under 18 px, by her own
press. **The alternative not taken** was stopping the minus at the floor, which would hold her at about 0.39
and so at about 1,400 of the page's 3,598 pixels across an 880 px aperture. **On a scan whose staff space is
small enough for the floor to reach 1, both ends are quiet at open; that is honest and not a fault.**

**What goes quiet at the top, so Code does not report it as a fault.** After step 1 the print opens at 1 on
every bar of this song, so `limit` answers 1 and the tap (`:162-165`), the pinch (`:143`), and the trackpad
pinch (`:199`) do nothing until she has pressed minus.

**The comments that now say the opposite:** `LoupePrintStrip.svelte:16-19`, `loupe-print.svelte.ts:198-199`
(JOINING item 14), `loupe-hold.ts:101-103` (the window keeps `overflow-y: hidden`), `Loupe.svelte:2685-2698`
(the `.loupe-window` block), `Loupe.svelte:1677` (held per measure), `loupe-aperture.svelte.ts:2-4` (once the
print's scale sits beside the height), and the clause 12 block (`Loupe.svelte:1881-1910`) with the
`loupe-hold.ts` header. Rewrite each to say what this lane rules.

**Two strings are owed.** Both pairs would otherwise read `loupe.zoomOut` and `loupe.zoomIn`
(`Loupe.svelte:2526-2527`). The strip's pair takes two keys of its own; English drafts by the desk:
`loupe.printZoomOut` "Show more of the page", `loupe.printZoomIn` "Show the page closer". **The French is
Dann's**, riding with the five the walk already owes him (`walk-lane-a_r1_2026-11-30.md:176-177`). Code uses
the English and invents no French.

**`loupe.checkPrev` and `loupe.checkNext` are NOT touched by this lane.** They are used nowhere in the app
and are pinned only by `loupe-print.svelte.test.ts:367-370`, so they are dead, but Dann ratified both with
their French on 2026-11-04 and the record marks their retirement as his to rule (`i18n.ts:747`;
`walk-lane-a_r1_2026-11-30.md:176-177`, "Owed to Dann, not yet put to him"). They ride in the strings sitting
with the seven French drafts.

**Done when:** the four buttons sit in one row under the aperture; the two chevrons' left edge equals the
aperture's left edge and the plus button's right edge equals the aperture's right edge, to one pixel; the
chevrons render as the 10 × 10 polyline and not as text; every button's box is 32 × 32, and 44 × 44 under a
coarse pointer; **pressing the strip's minus at m. 83 (the widest span, 697 scan pixels) and at m. 89
(the narrowest, 100) changes the print's drawn width at both** while the engraving's size does not;
pressing the strip's plus returns the print to the scan's own pixels and then goes quiet; **press minus,
then tap the print, then press minus again: the print's drawn width changes at the second press**; **at
1280 × 900 with the drawer open, press the strip's plus until quiet on m. 83, step to m. 10, press minus
once: the print's drawn width changes**; **press the strip's minus once at m. 10, step to m. 83: the print
is drawn at the same scale**; **before her first press every bar opens fitted, as at `d7f174b9`**; and the
foot pair changes the engraving while the print's drawn width does not.

## The phone, named rather than assumed

**This lane does not change the phone.** Step 1 branches on `isPhone` at `:1913`; step 3's held height is
branched in the script at `:1988`, and its `overflow-y`, `touch-action`, and `overscroll-behavior` changes
are gated by the window's new phone class; step 5 gates the strip on the `isPhone` prop.

**So Dann's ruling 2 is delivered on the desktop only by this lane**, because on the phone the foot zoom
still changes the card's width and the aperture's with it. His 00:35 words carry no form-factor split; the
split is the desk's, taken because his 00:44 ruling conditions the phone's size on its gestures being
settled (his direction rule of 2026-10-14 23:43, four gestures on one surface). **The phone's size, its
exits, its gestures, and the strip on a phone are one row and it is owed.**

**Done when, on the phone:** at 390 × 844 the row holds its two text glyphs `‹` and `›` and `.fill` flush
right, and no zoom pair; `.loupe-window`'s computed `overflow-y` is `hidden` and its `touch-action` is
`pan-x`, as at `d7f174b9`; the dismiss swipe still closes the Loupe (`loupe-swipe.svelte.ts:13-14`, `:60`);
and a press of the foot plus changes the print's drawn width, the engraving window's height, and the card's
width, as it does at `d7f174b9`.

Whether the row would overflow once a zoom pair is added to it belongs to that row: by arithmetic the phone
window is about 277 px (`Loupe.svelte:2776`) less the `.print` margins, four 44 px buttons with 6 px gaps
take 194 px, and `.fill` shares the row without wrapping (`:332-338`). A walk at 390 px on a listed bar
settles it.

## Every other site that computes or reads this number

- `Loupe.svelte:2290`, the card's `style` width.
- `:1936-1939`, `stop` and `left`, the centring and the clamp clear of the dock and the open drawer. A
  constant width gives a constant left edge. Whether it reads correctly while the drawer animates is NOT
  ESTABLISHED.
- `:2233`, `LoupePlace`, which reads `frame.width` for the drag.
- `:2059-2068` with `:1946` and `loupe-fit.ts:133`, the song's fit and the room it fits to.
- `LoupePrintStrip.svelte:214` `boxW`, and `:54-55`, where the print's scale is computed from the
  aperture's width.
- `:1914` and `:1988`, the `widthHold` and `heightHold` keys. **Both read `maxWidth`, not the card's
  width.** Step 3 replaces `factor` in the second with the song's fit.
- `:2223` and `:2225-2230`, `bareHeight` and `anchorTop`, which read the held window height.

## What this lane does not change

The aperture's height or its handle. The drag, the pan, and the wash from lane A. The engraving's spacing
and `deriveMinGap`. `TAP_FLOOR_PX` and the caret floor, which are row E and Dann's to rule. The phone. The
stamp, the stored reading, and anything that would force a re-read.

## NOT ESTABLISHED

**NOT ESTABLISHED beats a complete invented answer.**

- Whether 920 px suits a second edition, and the share of bars that scroll once the fit's room changes.
- The floor's value: derived above from the stored band, not measured.
- The 16 px between the two card heights.
- The 0.6 px between the declared furniture and the measured 38.2 px.
- The phone row's width.
- Whether `stop`/`left` centring reads correctly while the drawer animates.
- Whether a wheel scrolls `.loupe-window` in the running app once `overflow-y` is `auto`.
- **Tests that pin what this lane changes, and Code opens all four before touching the code:**
  `loupe-fit.test.ts`, `loupe-print.svelte.test.ts:184-218` (`apertureScale`, the floor, the multipliers),
  `loupe-print.svelte.test.ts:367-370` (the two retiring strings), and `loupe-hold.test.ts:65` onward
  (`HeldHeight`).
