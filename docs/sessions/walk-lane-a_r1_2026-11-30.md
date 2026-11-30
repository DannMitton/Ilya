# Walk of lane A (row 212), 2026-11-30, desk in Dann's Chrome at localhost:5173

Tree: `cloud-lane-91` at `46639c27`, checked out on Dann's Mac. Scan read on his
Mac from `~/Downloads/ilya-review-files/Tchaikovsky_Op38-3_Sred-shumnogo-bala_Jurgenson-1878.pdf`.
These lines go to `QUEUE.md` and `OPEN.md` at the close, once the tree is back on `Shane`.

## What the walk confirmed working
- The whole stored page is in the window and drags in both axes.
- The resize handle is a slider (`ns-resize`, 584.8 x 14), keyboard-reachable.
- The arrows step every measure from a Loupe opened by tapping a note (his 18:10 ruling).
- The clip carries clef, notes, « con tristezza », and the words. `STRIP_MAX_SPACES` gone.
- m. 9: the print reads «шум-на-го» over Ilya's «шум-но-го». The design's whole point, visible.

## NEW ROW A: the aperture's width is not fixed
Measured, same session, Dann's set height untouched:
m. 8 frame 584.8 x 389.0 | m. 9 393.9 x 389.0 | m. 10 315.8 x 389.0.
Height held to the pixel; width widest-to-narrowest 1.85x. Zooming the engraving also
moved it (315.8 -> 385.1). Cause: the aperture fills the Loupe panel, and the panel sizes
to the engraved measure. Against Dann 2026-11-29 20:27, "the aperture maintains its fixed
dimensions as the user navigates and zooms". Repair: the aperture takes a width of its own
and the page moves inside it. Reaches the Loupe's panel layout, older than this lane.

## NEW ROW B: the previous-bar arrow at m. 8 is live and does nothing
Pressed it; the tag stayed "m. 8 · system 1 of 12". Known cause (STATE 2026-11-29): the
Loupe draws nothing for a bar of rests, and bars 1 to 7 are rests. Cheapest honest repair:
disable the arrow where the target bar has no frame. Teaching the Loupe to draw a rest bar
stays its own row.

## NEW ROW C: the navigation strip. RULED BY DANN 2026-11-30 00:34
His words, transcribed as written: *"let's put them together as a navigation strip"*,
after *"We need a Zoom control next to the chevrons in the Loupe for navigating that aperture"*
(00:31) and *"Can the directional chevrons in the Loupe be the same size (consistency) as the
ones in the CONTROLS surface?"* (00:29).
Measured on the rendered page:
- Loupe arrow: text glyph `‹`, ink 3.5 x 18.3 px, in a 32 x 32 button, 4px radius,
  0.56px border rgb(125,157,118).
- Band chevron: polyline in a 10 x 10 box, points 3,1.5 7,5 3,8.5, stroke-width 1.8px,
  round caps, coloured by the band.
- The panel's `+` already drives the print: one press took the page from 2,599.4 px drawn
  to 3,598.0 px, its natural width, so it spends the whole range in one step and is shared
  with the engraving.
RULED BY DANN 2026-11-30 00:34, transcribed as written: *"Cheverons flush left, zoom fluch
right"* and *"under the aperture"*. So: one strip UNDER the aperture, spanning its width,
chevrons `‹ ›` flush LEFT, zoom `− +` flush RIGHT. This replaces the desk's default of a
centred pair with a gap, which is struck.
Carried from the desk, his to strike: all four take the band's own chevron family at
10 x 10 and 1.8px inside the existing 32 x 32 buttons, so the touch target does not shrink;
the strip's zoom moves the PRINT alone and the panel's pair goes back to the engraving
alone; each end goes quiet when there is nowhere further to go (the scan's own pixels up,
the opening scale down).

## NEW ROW D: ZOOM MOVES THE CONTENTS AND NOTHING ELSE. RULED BY DANN 2026-11-30 00:35

His words, transcribed as written: *"Hm. Zoom controls resize the Loupe. This should not be.
Zoom controls should resuize the contents only, neither the aperture nor the Loupr itslef
should change."*

Measured by the desk at a fixed bar (m. 10), Dann's set height untouched:

| zoom | Loupe panel | aperture | print drawn |
|---|---|---|---|
| one out | 320.7 x 810.4 | 282.5 x 389.0 | 1,855.1 px |
| base | 354.0 x 861.4 | 315.8 x 389.0 | 2,599.4 px |
| one in | 423.3 x 925.1 | 385.1 x 389.0 | 3,598.0 px |

One press moves the Loupe panel in both directions, the aperture's width, and the print's
scale. Only the aperture's height holds, because the handle set it.

Cause, read this session: the aperture's scale reads `loupeZoom.factor`
(`LoupePrintStrip.svelte:55`, `apertureScale(strip, boxW, { zoom: loupeZoom.factor, pinch: 1 })`),
`loupeZoom` also sets the engraved notation's size, the panel sizes itself to the engraved
measure, and the aperture fills the panel's width (`boxW`). One control, three effects.

**THIS ROW SUBSUMES ROW A.** Row A found the aperture's width changing bar to bar from the
same cause, the panel. The repair is one: the aperture holds a size of its own, and both
zoom and stepping move content inside it.

COST, one clause: the Loupe panel has sized itself to the engraved measure since long before
this lane, so holding the panel still under zoom changes the Loupe's own long-standing
behaviour, not only the aperture's.

## RULED BY DANN 2026-11-30 00:44: THE LOUPE IS A STABLE APPLIANCE. THIS SUBSUMES ROWS A AND D

He quoted the desk's recommendation back with *"I love it"*, which ratifies it. The ruled
text, his words framing it (00:39) and the desk's wording he adopted:

> *"The Loupe must bee like a stable applianace with predictable behaviour"* (Dann, 00:39)

> "One standard size per form factor, held across bars and across zoom. Content moves inside
> it: the engraving scrolls, the print pans in its aperture as lane A already built. Desktop
> takes one generous size, the phone takes near-full with swipe and X as its exits. Settle the
> phone's gestures under your direction rule before the phone size ships." (desk's wording,
> offered 00:43, ratified 00:44)

Provenance, so no desk dresses its own rule as his: the principle is HIS (00:39, the appliance,
and 00:35, that zoom moves contents only). The form factor split, the phone's exits, and the
gesture precondition are the DESK's wording, his to strike.

The gesture precondition rests on his own ruling of 2026-10-14 23:43: direction decides the
gesture. On a near-full phone Loupe four gestures share one surface (pan the print, scroll the
engraving, swipe down to dismiss, tap to place a syllable), and `touch-action: none` covers the
whole Loupe today.

**Rows A and D fold into this one.** Row A (aperture width varies bar to bar) and row D (zoom
resizes the Loupe and the aperture) were two views of one cause: the panel sizes itself to the
engraved measure and the aperture is the panel minus a constant 38.2 px inset.

**A desk objection was withdrawn, 00:43.** The desk argued a fixed panel forces a choice when a
measure is wider than it. Dann answered that the controls already exist, and he is right: the
print pans and zooms (lane A), and `Loupe.svelte:2688` scrolls `.loupe-window` sideways when a
measure's derived spacing exceeds the room (N.153 stage 3b). The desk had not read that rule.

## DESK ERROR, CAUGHT BY DANN 2026-11-30 00:46, AND THE CORRECTED ROW E

**The desk wrote "The Loupe is not engraving that measure." That is false.** Dann answered:
*"Yes it does. An egranced measure is featured underneath the snapshot aperture. Am I on crack?
I can see it right there: why are you claiming it doesn't?"* He is right and he was reading his
own screen correctly.

**How the desk got it wrong: a bad instrument, unchecked.** It took the LAST SVG in the Loupe
wider than 200 px, read its `viewBox "98.9 57.8 251.7 116.8"`, and concluded from the non-zero
origin that the Loupe shows a crop of the page. The Loupe's own render emits a viewBox beginning
`"0 "` (`loupe-render.ts:96`), so that SVG was not the engraved measure at all. The desk reported
a reading without naming what could make it lie (tether 11), and did not read the function whose
name it had already seen imported in `Loupe.svelte:39`, `renderLoupeMeasure`.

**What the code says, read 2026-11-30 at `apps/web/src/lib/score/loupe-render.ts`:**
- `:81-85` `renderLoupeMeasure`: "Render measure `m` alone, at natural width, with `minGap` as
  the one spacing knob. `pxPerWhole` stays the page's, so the engraving keeps the page's rhythmic
  proportion and only the floor under the short gaps moves."
- `:90` `delete options.targetWidth`, which is the page's justification removed. So the Loupe
  already engraves alone, already at natural width, and already unjustified.
- `:72` `TAP_FLOOR_PX = 44`.
- `:175-194` `deriveMinGap`: it bisects `minGap` upward until no adjacent pair of CARETS stands
  nearer than the 44 px tap floor. Its own comment records the measured case: «Скучай» m. 3 drew
  at minGap 80.67 against the page's 14 and ran 1,298 px into a 907 px window.

**So the cause of the sprawl Dann photographed at m. 8 is the tap floor, not page justification,
and not proportional spacing.** A bar holding two rests and one note has few carets, and the
search pushes the gaps out until every adjacent caret pair clears 44 px.

### ROW E, corrected: the tap floor against the engraving's spacing

The conflict is real and it is between two things Dann has ruled. The 44 px caret floor is his
(N.153). Gould-like spacing for a sparse bar is what he asked for at 00:42. The Loupe cannot have
both in one drawing: carets far enough apart for a thumb are further apart than the engraving
wants.

Ways out, desk's, ranked, none ruled:
1. The carets stop driving the engraving: the staff draws at its own spacing, and the caret row
   takes its 44 px as a separate band of tap targets that need not sit under their notes.
2. The floor applies on a coarse pointer only, so the desktop Loupe engraves at natural spacing
   and the phone keeps the touchable row.
3. Leave it, and accept the sprawl on sparse bars.

Contradiction 38 (the duration term is strictly proportional, which `staff-renderer.ts` records
as the version Gould p. 40 prints as NOT to use) stands as a separate, page-wide item for after
the release. It is not what Dann saw tonight.

## RULED BY DANN 2026-11-30 00:47: THE APERTURE'S HEIGHT STAYS WHERE SHE PUT IT

His words, transcribed as written: *"the height of the aperture would sustain a manual resizing
as a way of maintaing stability and confidence. a GUI that jumps under the user is one that
doesn't instil confidence"*.

This closes the one taste question inside lane A, and it rules IN what the lane already built:
`loupe-aperture.svelte.ts` holds the height for the session once set, does not change it as she
steps between bars or zooms, and lets the stretch handle set it. That was a DESK DEFAULT; it is
now his ruling, on the same reason as the appliance ruling of 00:44.

Consequence, already seen on his screen and accepted by this ruling: a height set on one system
can show a slice of the next system's staff on a bar whose own ink is shorter. The drag covers
it (his 20:27), and the stability is worth more than the fit.

## Owed to Dann, not yet put to him
- Five draft strings with French: `loupe.apertureResize`, `loupe.recentre`, `loupe.stepPrev`,
  `loupe.stepNext`, `loupe.printUnplaced`; and whether to retire `loupe.checkPrev` / `loupe.checkNext`.
