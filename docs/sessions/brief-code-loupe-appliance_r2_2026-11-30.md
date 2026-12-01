# Brief for Code: the Loupe is a stable appliance, and it gains a navigation strip

r2, 2026-11-30, by the Opus desk. It replaces r1 (md5 `379498dd`), which Fable returned DO NOT SEND
with three blockers and twelve amendments (`review-fable-brief-loupe-appliance_r1_2026-11-30.md`,
md5 `44d504df`). All three blockers and all twelve amendments are applied. Four things Fable could not
establish were then measured by the desk in Dann's running app at `localhost:5173` and are marked
MEASURED below.

Tree: `Shane` at `d7f174b9`. `git --no-optional-locks status --short` reports ` M docs/memory/CONTRACT.md`
(one line added to section 5 this session) and the r1 brief and its review untracked. No source file
differs from `d7f174b9`.

## What the singer gets, and that is what this is for

She opens the Loupe on a bar and it is the same object every time: the same width, in the same place,
whatever the bar holds and whatever she does to the view. What moves is the music inside it. The
engraving slides; the photograph of the print pans in its window. Under that window sits one row of
controls, the step chevrons at its left and the zoom at its right, so the two things she does to the
print are in one place and in the same place at every bar.

Today the card changes width at nearly every bar, from 342.7 px to 965.9 px across this song, and one
zoom press changes the card, the window, and the print all three. She re-reads the layout at every step.

## What is ruled

1. **THE LOUPE IS A STABLE APPLIANCE.** Dann 2026-11-30 00:39, transcribed as written: *"The Loupe
   must bee like a stable applianace with predictable behaviour"*. The shape he ratified at 00:44
   (*"I love it"*): one standard size per form factor, held across bars and across zoom; content moves
   inside it; desktop one generous size; the phone near-full with swipe and X as its exits, after its
   gestures are settled.
2. **ZOOM MOVES THE CONTENTS AND NOTHING ELSE.** Dann 2026-11-30 00:35, transcribed as written:
   *"Hm. Zoom controls resize the Loupe. This should not be. Zoom controls should resuize the contents
   only, neither the aperture nor the Loupr itslef should change."*
3. **THE APERTURE'S HEIGHT STAYS WHERE SHE PUT IT.** Dann 2026-11-30 00:47, transcribed as written:
   *"The aperture should stay where I put it. If I stretch it, it stays stretched."*
4. **THE NAVIGATION STRIP.** Dann 2026-11-30 00:31, transcribed as written: *"We need a Zoom control
   next to the chevrons in the Loupe for navigating that aperture"*; 00:34: *"let's put them together
   as a navigation strip"*, *"Cheverons flush left, zoom fluch right"*, *"under the aperture"*; and
   00:29: *"Can the directional chevrons in the Loupe be the same size (consistency) as the ones in
   the CONTROLS surface?"*

**Desk wording inside those, Dann's to strike:** the form-factor split; the phone's exits; the
precondition that the phone's gestures are settled first; the reconciliation in step 3 of what is held
and what she sets; the zoom range in step 5; the handle staying above the strip; the zoom marks staying
`−` and `+` rather than joining the chevron family; and where `.fill` goes.

**This supersedes the Loupe's content-fitted width** (`OPEN.md:1955-1975`, built as clause 12 at
`Loupe.svelte:1881-1913`), and it supersedes JOINING item 14, one zoom for the picture and the notes
(`LoupePrintStrip.svelte:16-19`, `loupe-print.svelte.ts:198-199`), for the print alone.

## What the desk measured

All on Dann's Mac at `localhost:5173`, «Средь шумного бала» read from the Jurgenson 1878 scan, desktop
at `window.innerWidth` 1680, `devicePixelRatio` 1.8, drawer open, 2026-11-30 01:5x and 12:0x.

**The width is the defect.** Fifty-four bars stepped with the arrows, m. 8 to m. 61: card width min
342.7, median 436.5, p75 860.3, p90 914.0, max 965.9; 14 of 54 above 700. Six consecutive bars at one
zoom: m. 19 896.0, m. 20 363.2, m. 21 916.3, m. 22 463.6, m. 23 456.8, m. 24 346.1.

**The height is nearly stable already, and r1's "already stable" was taken on six bars.** MEASURED over
the same 54: exactly two values, 757.0 and 773.0, 16 px apart, with the aperture's height constant at
300.6. The aperture's height is hers, and the card's height carries it: when the handle had set 390.6
the card read 863.0 at the same bars.

**One zoom press moves three things.** At m. 24: card 346.1 to 426.9, aperture 307.9 to 388.7, print
drawn 2,937.8 px to 3,598.0 px.

**The engraving window grows with the zoom and nothing is ever clipped today.** MEASURED at m. 8, three
presses of plus: `.loupe-window` height 254.9, 318.6, 398.2, 497.8, with `scrollHeight` equal to
`clientHeight` at every step and the card 773.0, 836.7, 916.4, 1,015.9. Its computed style is
`overflow-y: hidden`, `overflow-x: auto`, `touch-action: pan-x`, inside a card at `touch-action: none`.
**So there is no vertical scroll in the Loupe today, and none is needed, because the window grows.**

**The print opens at the scan's own pixels on every bar of this song once the aperture is wide.**
MEASURED from the stored reading in `indexedDB` (`ilya-library`, store `sources`, `reading.bands`):
the page's drawn width is 3,598 px (the `img`'s own `naturalWidth`), and all **83** bar spans fall
between 100 and 697 scan pixels. `apertureScale` takes `fit = Math.min(1, windowPx / span)` and returns
`Math.min(1, Math.max(fit, floor) * zoom * pinch)` (`loupe-print.svelte.ts:201-208`). At an aperture
near 880 px, `fit` is 1 on all 83. So the print opens at the scan's own pixels, the top of its range,
and a zoom-in press is quiet from the moment the Loupe opens. Zoom out still works. **This is why step
5 rules the range rather than leaving it at "the opening scale".**

**The chevron question is settled, and Dann's 00:29 reference has one answer.** CONTROLS is the ruled
name for the drawer (`OPEN.md:4063`, Dann 2026-11-18 23:41 and 23:55; not built). MEASURED on the
page: every chevron in that surface is one mark, `viewBox="0 0 10 10"`, `polyline points="3,1.5 7,5
3,8.5"`, stroke-width 1.8 px, round caps, drawn at 10 × 10, on REPERTOIRE, PIECE, INPUT, ANALYSIS,
VOICE, and four station disclosures. The Loupe's own `.loupe-syl-toggle` already carries the same mark
(`Loupe.svelte:2536-2548`). The other family on the page, `viewBox="0 0 24 24"`, is
`SearchableSelect.svelte:199`, a select control and not a band.

**The furniture between the card and the aperture.** MEASURED: 38.2 px at every one of the six bars.
From source it is `.loupe` padding 10 + 10 (`Loupe.svelte:2595`), its own border 1.4 + 1.4 (`:2596`,
the figure `FRAME_SIDES` spends at `:298`), `.print` margin 8 + 8 (`LoupePrintStrip.svelte:267`), and
`.strip` border 1 + 1 (`:275`), which is 38.8 px border box to border box. The remaining 0.6 px is NOT
ESTABLISHED; the hypothesis is a 1.4 px border snapping to device pixels at `devicePixelRatio` 1.8,
which the walk's 0.56 px reading of a 1 px border (`walk-lane-a_r1_2026-11-30.md:35-36`) is consistent
with. Nothing in this lane turns on it.

**The cause of the width.** `Loupe.svelte:1913`:
`const fitted = Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES))`, where `stripWidth`
(`:1911`) is the engraved panels side by side and `maxWidth` (`:648`) is the room. The card writes it
at `:2290`. The aperture takes no width of its own: `boxW` is bound to `.strip`'s `clientWidth`
(`LoupePrintStrip.svelte:214`).

## What already exists, so no step builds it twice

- **The navigation row exists.** `LoupePrintStrip.svelte:253-261` is a flex row under the aperture and
  its handle, holding the hidden twin (`:255`), the two step buttons (`:256-257`), and `.fill` pushed
  flush right (`:258-260`, `:369-371`).
- **A print-only zoom exists** as `pinch` (`LoupePrintStrip.svelte:45`), limited at `:120` and reset to
  1 on every bar at `:61`.
- **The sideways scroll and the centring exist.** `.loupe-window` is `justify-content: safe center`
  (`Loupe.svelte:2691`) and `overflow-x: auto` (`:2699`).
- **`widthHold` survives a constant width** (`loupe-hold.ts:34-39`): with a constant `fitted` it returns
  the same width and never grows.

## Steps

### Step 1. The card takes one width per form factor. DESKTOP ONLY

At `Loupe.svelte:1913` the desktop width stops reading the engraving. The line takes an explicit
branch, because **there is no phone branch there today** and `isPhone` reaches the width only through
`stageWidth` (`:636`):

`const fitted = isPhone ? Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES)) : Math.min(maxWidth, APPLIANCE_WIDTH);`

`APPLIANCE_WIDTH = 920`. **DESK DEFAULT, reversible, and here is where the number comes from:** 90 per
cent of this song's bars need 914 px or less of engraving, and the room at this viewport with the
drawer open is 966 px, so 920 holds nine bars in ten without a sideways scroll and sits inside the
room. **NOT ESTABLISHED beyond this song, this viewport, and this drawer state.** Where the room is
smaller the clamp binds and the card is the room, which is correct.

`MIN_WIDTH` stays as the floor beneath the clamp. `widthHold` (`:1914`) stays.

**The song's fit reads the room, not the card, and that is a second site.** `fitSong` sizes the song so
ordinary measures fit `room: result.room` (`Loupe.svelte:2059-2068`), and `result.room` is `maxWidth`
(`:1946`). With the drawer closed the room is far wider than 920, so the fit would shrink nothing and
more bars would overflow the card. On the desktop branch the fit takes `Math.min(maxWidth,
APPLIANCE_WIDTH)` instead, and the fit's key at `:541` moves with it.

**Done when:** stepping m. 8 to m. 61 at 1680 with the drawer open reports one card width at every bar;
the same at 1280 and with the drawer closed; the card's HEIGHT is one value across those bars at a
fixed aperture height, or the report names what moved it (the two candidates are the `.unplaced` line,
`LoupePrintStrip.svelte:249-251`, which draws only on a bar with no placement, and the tag wrapping);
and the report gives the share of those bars whose engraving scrolls sideways at 1280 and with the
drawer closed, which is what tests the fit change above.

### Step 2. The engraving lives inside the card and scrolls. DESKTOP

No new mechanism. `.loupe-strip` takes `frame.stripWidth` (`:2311`), `.loupe-window` centres a narrower
strip (`:2691`) and scrolls a wider one (`:2699`). This step is a check that step 1 did not disturb it.

**Done when:** a bar whose engraving is narrower than the card draws centred, a bar wider than it
scrolls sideways, and the card's width and left edge are identical in both.

### Step 3. Zoom moves the contents and nothing else. DESKTOP

After step 1 the zoom factor cannot reach the card's width. It still reaches the card's height:
`windowHeight = cropHeight * unitPx * magnification` (`Loupe.svelte:1678`), `magnification` carries the
factor (`:862`, `:542`), and the `heightHold` key carries `factor` (`:1988`). Measured above: three
presses take the window from 254.9 px to 497.8 px and the card from 773.0 px to 1,015.9 px.

**What is held, and what stays hers.** The card's width is held (step 1). The ENGRAVING WINDOW's height
is held, at the height taken at zoom step 0 for the song's fitted size: drop `factor` from the
`heightHold` key at `:1988`. The APERTURE's height is not held by this lane: the handle sets it and it
stays where she put it (ruling 3), so the card's total height changes when, and only when, she moves
the handle. **This reconciliation is the DESK's wording, Dann's to strike.**

**The engraving must then be reachable, and today it cannot be.** `.loupe-window` is
`overflow-y: hidden` (`:2700`) with `touch-action: pan-x` (`:2701`). On the desktop branch it becomes
`overflow-y: auto`, its `touch-action` unchanged on the phone, which is out of this lane. Without this,
freezing the height at m. 8 would hide 242.9 px of a 497.8 px drawing, about half, with no way to reach
it but selecting a note there (`followEntry`, `:2145-2148`).

**Three other sites read `frame.windowHeight` and must agree:** `bareHeight` (`:2223`), `anchorTop`
(`:2225-2229`), and the window's own `style` (`:2297`). `centreY` (`:1689`) reads the unheld value.

**Done when:** at one bar, three presses of the card's foot pair report one card width, one engraving
window height, and an aperture unchanged in both axes, while the engraving's drawn size changes at each
press; at full zoom in the engraving's lowest ink can be brought into view by scrolling; at zoom step 0
nothing is clipped; and moving the handle still changes the aperture's height and the card's total
height with it.

### Step 4. The aperture's width follows the card, which no longer moves. DESKTOP

Nothing changes in `LoupePrintStrip.svelte` for the width: `boxW` at `:214` is correct once the card is
fixed. The aperture's height stays what the handle set (`loupe-aperture.svelte.ts:8`, first set at
`LoupePrintStrip.svelte:70-72`, moved by `resizedHeight`, `loupe-aperture.ts:68`).

**Done when:** across the m. 8 to m. 61 sweep the aperture's width and height are one value each, and
both hold across three zoom presses of either pair.

### Step 5. The navigation strip. DESKTOP

**The row.** The existing row (`LoupePrintStrip.svelte:253-261`) gains the zoom pair flush right. Order
left to right: the two chevrons, then `.fill` where it is listed, then the zoom pair. **`.fill` moving
off the right edge is a DESK DEFAULT, Dann's to strike.** The resize handle stays between the aperture
and the row, because it belongs to the window.

**The marks.** The two step buttons stop being the text glyphs `‹` and `›` (ink 3.5 × 18.3 px in a
32 × 32 button, measured) and take the CONTROLS chevron measured above, `viewBox="0 0 10 10"`,
`points="3,1.5 7,5 3,8.5"`, 1.8 px, round caps, at 10 × 10, rotated for left and right. The zoom marks
stay `−` and `+`. All four buttons take `.step`'s box (`LoupePrintStrip.svelte:350-362`), 32 × 32 and
44 × 44 under `(pointer: coarse)`, so no target shrinks. **The foot pair is left exactly as it is:**
`.loupe-action` carries `min-width: 32px` and no `min-height` off a coarse pointer
(`Loupe.svelte:2818-2834`, `:2917-2927`), and this lane does not touch it.

**The split.** The strip's zoom drives the PRINT alone; the foot pair keeps the engraving. The print
reads `loupeZoom.factor` at `LoupePrintStrip.svelte:54-55` and the engraving reads it at
`Loupe.svelte:542`. The mechanism is the one already there: a print factor of the strip's own, held for
the session beside `loupeAperture.height` so a step to the next bar does not forget her zoom, with
`pinch` multiplying it as now (`:45`, `:61`, `:120`). **An appliance that forgets her zoom at every bar
is not predictable, which is why it is held rather than reset; DESK DEFAULT.**

**The range, and this is what r1 got wrong.** Measured above: at an 880 px aperture `fit` is 1 on all
83 bars, so "quiet down at the opening scale" would have left the control dead at the top from the
moment the Loupe opened. The range runs from the legibility floor already in the code
(`floor = MIN_LETTER_PX / (LETTER_OF_SPACE * spacePx)`, `loupe-print.svelte.ts:206`, Dann's 17:50
legibility rule) up to the scan's own pixels, and each end goes quiet when reached. **DESK DEFAULT.**
Fable's alternative, the whole page's width fitting the aperture as the lower end, is recorded and not
taken, because it draws the letters below the floor he ruled.

**The comments that now say the opposite.** `LoupePrintStrip.svelte:16-19` and
`loupe-print.svelte.ts:198-199` both state JOINING item 14, one zoom for the picture and the notes.
Rewrite both to say what this lane rules and why. Nothing about item 14 goes to Dann.

**Two strings are owed.** Both pairs would otherwise read `loupe.zoomOut` and `loupe.zoomIn`
(`Loupe.svelte:2526-2527`) to a screen reader. The strip's pair takes two keys of its own. English
drafts by the desk, for Dann: `loupe.printZoomOut` "Show more of the page", `loupe.printZoomIn` "Show
the page closer". **The French is Dann's**, and these two ride with the five the walk already owes him
(`walk-lane-a_r1_2026-11-30.md:176-177`). Code uses the English drafts and does not invent French.

**Done when:** the four buttons sit in one row under the aperture; the two chevrons' left edge equals
the aperture's left edge and the plus button's right edge equals the aperture's right edge, to one
pixel; the chevrons render as the 10 × 10 polyline and not as text; every button's box is 32 × 32, and
44 × 44 under a coarse pointer; pressing the strip's minus at m. 11 (a wide bar) and at m. 10 (a narrow
one) changes the print's drawn width at both while the engraving's size does not change; pressing the
strip's plus returns the print to the scan's own pixels and then goes quiet; and the foot pair changes
the engraving while the print's drawn width does not.

## The phone, named rather than assumed

**This lane does not change the phone.** Step 1 branches on `isPhone` so the phone keeps today's
content-fitted width. Steps 2 to 5 are desktop.

**So Dann's ruling 2 is delivered on the desktop only by this lane**, because on the phone the foot
zoom still changes the card's width and the aperture's with it. His 00:35 words carry no form-factor
split; the split is the desk's, taken because his own 00:44 ruling conditions the phone's size on its
gestures being settled first (his direction rule of 2026-10-14 23:43, four gestures on one surface).
**The phone's size, its exits, its gestures, and the strip on a phone are one row and it is owed.**

**NOT ESTABLISHED:** whether the row overflows on a phone once the zoom pair is in it. By arithmetic the
phone window is about 277 px (`Loupe.svelte:2776`) less the `.print` margins, four 44 px buttons with
6 px gaps take 194 px, and `.fill` shares the row without wrapping (`:332-338`). A walk at 390 px on a
listed bar settles it. That measurement belongs to the phone row.

## Every other site that computes or reads this number

- `Loupe.svelte:2290`, the card's own `style` width.
- `:1936-1939`, `stop` and `left`, which centre the card on the page's axis and clamp it clear of the
  dock and the open drawer. A constant width gives a constant left edge, which is what the ruling
  wants. Whether it reads correctly while the drawer animates is NOT ESTABLISHED (memo §13).
- `:2233`, `LoupePlace`, which reads `frame.width` for the drag.
- `:2059-2068` with `:541` and `:1946`, `fitSong` and the room it fits to: step 1 changes it.
- `LoupePrintStrip.svelte:214`, `boxW`, and `:54-55`, where the print's scale is computed FROM the
  aperture's width. This is the site the range in step 5 turns on.
- `:1914` and `:1988`, the `widthHold` and `heightHold` keys. **Both read `maxWidth`, the room, not the
  card's width**; step 3 removes `factor` from the second.
- The clause 12 comment block (`Loupe.svelte:1881-1910`) and the `loupe-hold.ts` header both say the
  frame opens tight to its contents. Rewrite both.

## What this lane does not change

The aperture's height or its handle. The drag, the pan, and the wash from lane A. The engraving's
spacing and `deriveMinGap`. `TAP_FLOOR_PX` and the caret floor, which are row E and Dann's to rule. The
phone. The stamp, the stored reading, and anything that would force a re-read.

## NOT ESTABLISHED

**NOT ESTABLISHED beats a complete invented answer.**

- Whether 920 px suits a second edition. The sweep is one song at one viewport with the drawer open.
- Whether any test pins the content-fitted width. A grep for `FRAME_SIDES`, `MIN_WIDTH`, `frame.width`,
  and `loupeZoom` across `*.test.ts` and `e2e` returned `loupe-fit.test.ts` among the Loupe files and
  it was not opened. **Code opens it before changing `:1913`.**
- The phone row's width, above.
- Whether `stop`/`left` centring reads correctly while the drawer animates.
- The 0.6 px between the declared furniture and the measured 38.2 px.
