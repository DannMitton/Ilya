# Brief for Code: the Loupe is a stable appliance, and it gains a navigation strip

r1, 2026-11-30, written by the Opus desk after looking at the Loupe in Dann's running app at
`localhost:5173` and measuring it there. Tree at writing: `Shane` at `d7f174b9`, working tree clean.
Fable reviews this before it is sent.

## What the singer gets, and that is what this is for

She opens the Loupe on a bar and it is the same object every time. It does not grow when the bar is
busy or shrink when the bar is sparse, and it does not change shape when she zooms. What moves is the
music inside it: the engraving slides, the photograph of the print pans in its window. Under that
window sits one row of controls, the step chevrons at its left and the zoom at its right, so the two
things she does to the print are in one place and in the same place every time.

Today the Loupe changes width at almost every bar, and a zoom press changes the width of the card, the
width of the window, and the size of the print, all three at once. She has to re-find the controls and
re-read the layout at every step.

## What is ruled

1. **THE LOUPE IS A STABLE APPLIANCE.** Dann 2026-11-30 00:39, transcribed as written: *"The Loupe
   must bee like a stable applianace with predictable behaviour"*. The shape he ratified at 00:44
   (*"I love it"*): one standard size per form factor, held across bars and across zoom; content moves
   inside it; desktop one generous size; the phone near-full with swipe and X as its exits.
2. **ZOOM MOVES THE CONTENTS AND NOTHING ELSE.** Dann 2026-11-30 00:35, transcribed as written:
   *"Hm. Zoom controls resize the Loupe. This should not be. Zoom controls should resuize the contents
   only, neither the aperture nor the Loupr itslef should change."*
3. **THE APERTURE'S HEIGHT STAYS WHERE SHE PUT IT.** Dann 2026-11-30 00:47. The stretch handle sets it
   and nothing else moves it, not a step and not a zoom.
4. **THE NAVIGATION STRIP.** Dann 2026-11-30 00:34, transcribed as written: *"let's put them together
   as a navigation strip"*, *"Cheverons flush left, zoom fluch right"*, and *"under the aperture"*,
   after his question of 00:29: *"Can the directional chevrons in the Loupe be the same size
   (consistency) as the ones in the CONTROLS surface?"*

**Desk wording inside those, Dann's to strike:** the form-factor split, the phone's exits, the
precondition that the phone's gestures are settled first, the chevron family named in step 5, and the
division of the two zoom pairs in step 5.

**This supersedes the Loupe's content-fitted width** (`OPEN.md:1956-1975`, built as clause 12 at
`Loupe.svelte:1881-1913`). The newer ruling governs. Nothing in this brief is to be argued back to
Dann from the older one.

## What the desk measured, so Code does not re-derive it

All on Dann's Mac, `localhost:5173`, «Средь шумного бала» read from the Jurgenson 1878 scan, desktop at
`window.innerWidth` 1680 with the drawer open, 2026-11-30 01:5x.

**The card's width moves bar to bar, and the window follows it.** Six consecutive bars at one zoom:

| bar | card width | aperture width | card − aperture | card height |
|---|---|---|---|---|
| m. 19 | 896.0 | 857.8 | 38.2 | 863.0 |
| m. 20 | 363.2 | 325.0 | 38.2 | 863.0 |
| m. 21 | 916.3 | 878.0 | 38.3 | 863.0 |
| m. 22 | 463.6 | 425.4 | 38.2 | 863.0 |
| m. 23 | 456.8 | 418.6 | 38.2 | 863.0 |
| m. 24 | 346.1 | 307.9 | 38.2 | 863.0 |

**The height is already stable. The width is not.** Fifty-four bars stepped with the arrows, m. 8 to
m. 61: card width min 342.7, median 436.5, p75 860.3, p90 914.0, max 965.9; 14 of 54 above 700.

**One zoom press moves three things.** At m. 24: card 346.1 to 426.9, aperture 307.9 to 388.7, the
print drawn 2,937.8 px to 3,598.0 px. The aperture's height held at 390.6, because the handle set it.

**The cause, read this session.** `Loupe.svelte:1913`:
`const fitted = Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES))`, where `stripWidth`
(`:1911`) is the engraved panels side by side and `maxWidth` (`:648`) is the room. The card writes that
width at `:2290`. The aperture takes no width of its own: `boxW` is bound to the `.strip` element's own
`clientWidth` (`LoupePrintStrip.svelte:214`). The constant 38.2 px between them is declared furniture:
`.loupe` padding 10 + 10 (`Loupe.svelte:2595`), `.print` margin 8 + 8 (`LoupePrintStrip.svelte:267`),
`.strip` border 1 + 1 (`:274`) = 38 px. The remaining 0.2 px is NOT ESTABLISHED and does not matter.

**The marks, measured on the rendered card.** The two step buttons hold text glyphs `‹` and `›`, ink
3.5 × 18.3 px, font-size 12.8 px, in 32 × 32 buttons. `.loupe-syl-toggle`, in this same card, already
holds the band's chevron: `viewBox="0 0 10 10"`, `polyline points="3,1.5 7,5 3,8.5"`, stroke-width
1.8 px, round caps, drawn at 10 × 10 inside a 32-wide button. A second family also renders on the page,
`viewBox="0 0 24 24"`, points `6 9 12 15 18 9`, 2 px, butt caps, drawn at 14 × 14; it is not the one
Dann's question of 00:29 points at.

## Steps

### Step 1. The card takes one width per form factor

At `Loupe.svelte:1913` the width stops reading the engraving. Desktop:
`const fitted = Math.min(maxWidth, APPLIANCE_WIDTH)`, with `MIN_WIDTH` kept as the floor beneath the
clamp so a narrow desk still clears the tag row.

`APPLIANCE_WIDTH = 920`. **DESK DEFAULT, reversible, and here is where the number comes from:** the
sweep above puts 90 per cent of this song's bars at or under 914 px of engraving, and the room at this
viewport is 966 px, so 920 holds nine bars in ten without a sideways scroll and still sits inside the
room. It is not chosen by eye. **NOT ESTABLISHED beyond this song at this viewport with the drawer
open.** Where the room is smaller the clamp binds and the card is the room, which is the old behaviour
at the top end and is correct.

`widthHold` (`:1914`) stays. With one width it never eases, and its key still changes with `maxWidth`.

**Do not touch the phone branch in this lane.** Dann's ruling pairs the phone's near-full size with the
exits and the gestures, and his direction rule of 2026-10-14 23:43 has to be settled for four gestures
on one surface before that ships. The phone keeps today's behaviour here and takes its own row.

**Done when:** stepping m. 8 to m. 61 at 1680 with the drawer open reports one card width at every bar,
and the same holds at 1280 and with the drawer closed.

### Step 2. The engraving lives inside the card and scrolls

`.loupe-strip` already takes `frame.stripWidth` (`:2311`) and `.loupe-window` already scrolls sideways
(`:2688`, N.153 stage 3b). Where `stripWidth` is narrower than the card's content box, the strip is
centred in it; where wider, it scrolls as it does now and the card does not move.

**Done when:** a bar whose engraving is narrower than the card draws centred, a bar wider than it
scrolls, and the card's width and left edge are identical in both.

### Step 3. Zoom moves the contents and nothing else

After step 1 the zoom factor cannot reach the card's width. It still reaches the card's height through
`windowHeight` and `contentHeight` (`:1988`). Dann's words of 00:35 name the Loupe itself, so the
card's height holds across a zoom press too: the window keeps its height and the engraving scrolls
inside it.

**Done when:** at one bar, three zoom steps report one card width and one card height, the aperture
unchanged in both axes, and the print's drawn width different at each step.

### Step 4. The aperture holds its own size

The aperture's width is the card's content box, stated rather than inherited by accident, and its
height is what the handle set (`loupe-aperture.ts:68`, Dann 00:47). Neither a step nor a zoom moves
either.

**Done when:** the aperture's width and height are identical at m. 8, m. 9, and m. 10 and across a
zoom press, with the handle untouched.

### Step 5. The navigation strip

One row directly under the aperture, spanning its width. The step chevrons flush left, the zoom flush
right. The resize handle stays with the aperture, above the strip, since it belongs to the window and
not to navigation.

The strip's zoom moves the print alone; the pair at the card's foot keeps the engraving. Each end goes
quiet where there is nowhere further to go: up at the scan's own pixels, down at the opening scale.

The two step marks take the band's chevron family measured above, which `.loupe-syl-toggle` already
carries in this same card, drawn at 10 × 10 with 1.8 px round caps and rotated for left and right. The
zoom marks stay `−` and `+`. All four keep their 32 × 32 buttons, 44 × 44 under `(pointer: coarse)`, so
no touch target shrinks.

**Done when:** the four buttons sit in one row under the aperture at the measured positions, the two
chevrons render as the 10 × 10 polyline and not as text glyphs, every button's box is 32 × 32 and
44 × 44 coarse, the strip's zoom changes the print's drawn width while the engraving's size does not,
and the foot pair changes the engraving's size while the print's drawn width does not.

## Every other site that computes this number, and what depended on them agreeing

The card's width is computed once (`Loupe.svelte:1913`) and read at four places, all of which must
still agree after step 1:

- `:2290`, the card's own `style` width.
- `:1936` and `:1937`, `stop` and `left`, which centre the card on the page's axis and clamp it clear
  of the dock and the open drawer. **This is the one that bites:** centring reads the width the card
  draws, so a fixed width moves the card's left edge at every bar it used to size itself to. Dann's
  ruling of 2026-08-27, that the Loupe lines up with the page it magnifies, still binds.
- `:1914` and `:1988`, the `widthHold` and `heightHold` keys.
- `LoupePrintStrip.svelte:214`, `boxW`, the aperture's own width, by `clientWidth`.

## What this lane does not change

The aperture's height and its handle. The drag, the pan, and the wash built by lane A. The engraving
itself, its spacing, and `deriveMinGap`. The phone's size, its exits, and its gestures. `TAP_FLOOR_PX`
and the caret floor, which are row E and Dann's to rule. The stamp, the stored reading, and anything a
re-read would touch.

## NOT ESTABLISHED

**NOT ESTABLISHED beats a complete invented answer.**

- Whether 920 px suits a second edition. The sweep is one song, one viewport, drawer open.
- What the card's height should be under step 3 where the engraving is taller than the window: today
  the height follows the content, and holding it means a vertical scroll that has not been looked at.
- Whether `stop`/`left` centring reads correctly at a fixed width with the drawer animating, which the
  2026-09 memo §13 names as the case where the clamp bites.
- Whether the strip's zoom and the foot's zoom reading one `loupeZoom` store can be separated without
  a second store.
