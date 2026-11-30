# Code brief: the Loupe's aperture, lane A (QUEUE rows 212, 213, 217)

2026-11-29, the desk. Design: `design-loupe-snapshot_r6_2026-11-29.md`, with the corrections in section 2 below.
**Build order: step 1 is a measurement whose numbers steps 4 and 5 use. Do not reorder.**

## What this is for

A singer opens the Loupe to check Ilya's reading of a bar. **The printed bar must appear at the top of the Loupe,
above Ilya's redrawing of it, so her eye travels down from the source to the copy.** Today it does not: she gets a
fragment of the lyric band, magnified past use, with no staff in it.

**Dann, 2026-11-25 18:14, transcribed as written:** *"I want Ilya to reproduce the music and its text underlay as
a one-meaure clip featured in Loupe so the user always sees the source material and can be vigilant against Ilya's
reproduction in code"*.

## The fault, measured on the running app 2026-11-29 20:0x

Build `5a05ad57`, Dann's Chrome, «Средь шумного бала», Loupe opened by tapping the pickup note, viewport
1680 by 1152.

- The cut is **109 by 145 scan pixels**, drawn at **584 by 777 CSS pixels**: 5.4 times life size.
- The print region takes **778 px of the Loupe card's 1199**, 64.9 per cent.
- It holds four letters of «ведь»: no staff, no notes, no barline, no clef.
- **No stepper arrows**, because the Loupe was opened by tapping rather than from the banner.

Causes, read in the tree 2026-11-29:
- `stripScale` returns `min(native, max(1, open·zoom·pinch))` with `native = max(1, strip.width / windowPx)`
  (`loupe-print.svelte.ts:199`, `:202`), which is 1 for any cut narrower than the panel, and the image is laid
  out at `boxW * scale` (`LoupePrintStrip.svelte:131`). No scale rule can draw a 109 px cut smaller than the panel.
- `barExtents` takes a bar's edges from its NOTES' x (`kept-bands.ts:61-71`), so a bar opening with a rest loses
  everything before its first sounding note. **Measured on «Средь шумного бала», with a control: of 83 stored
  extents, 23 are under 10 staff spaces and 87 per cent of those bars open with a rest; of the 60 that are 10
  spaces or wider, 2 per cent do.** Median 15.37 spaces, maximum 33.23, minimum 4.74. Bar 8 is 5.12.
- `STRIP_MAX_SPACES = 5` (`kept-bands.ts:116`) caps the cut's height. **Measured: that cap bites on 8 of the
  Nightingale page's 16 systems and 4 of the Tchaikovsky's 11.**
- The stepper row renders only `{#if listed}` (`LoupePrintStrip.svelte:134`).

## The rulings this brief serves, quoted and dated

- **2026-11-25 17:50:** *"It needs to be legible and one bar needs to fit in the Loupe"*. Nothing beyond that
  sentence is Dann's; the floor and the ranking are the desk's.
- **2026-11-25 18:08:** *"ion the Loupe;s score detail we should see the barlines that define the measure being
  examined."*
- **2026-11-25 18:10:** *"we need to accommodate my use, not try to force the user to adopt our expected path"*.
  The arrows walk measures however the Loupe was opened.
- **2026-11-25 18:15:** the bounds are loose; a little of the neighbouring bars is wanted.
- **2026-11-27 21:03:** *"it was the absurdity of the content; the samples are useless"*.
- **2026-11-29 20:27:** *"To start, the height is never a number, it is that system's own ink. The aperture
  maintains its fixed dimensions as the user navigates and zooms, but the aperture always serves the height of
  the systems own ink. the user being able to touch-drag (or click-drag) will make up for any slight
  misalignments."*
- **2026-11-29 20:28:** *"Or should we just mimic the Input field itself and make the aperture stretchable on
  demand?"* The desk concurred; the handle is in step 6.

**Everything in this brief that is not inside those quotations is the desk's, and Dann may strike any of it.**

## Corrections to r6 that this brief carries

1. r6's sections 4 and 5 are headed "His". They are **the desk's reading of his words above**. Read them that way.
2. Line fixes: `MARGIN` is `underlay-band.ts:27`; `y1` is `:101`; `stripScale` returns at
   `loupe-print.svelte.ts:202`; the dismiss is `loupe-swipe.svelte.ts:34-59`; `Loupe.svelte:2869-2873`.
3. r6 section 7 rows 3 and 5 overlap. **Step 4's table below replaces that table.**
4. r6 says lane A carries "progressive disclosure" and "the label". **Both are struck from lane A**: the region
   stays open as it is today, and the label stays as it is. Progressive disclosure would overrule Dann's JOINING
   item 13, *"No fold control"* (`OPEN.md:3471`, 2026-11-04 14:19), and that is his to rule, not this lane's.

## The steps

### Step 1. Measure, and keep nothing

On `nightingale-p4-only.pdf` and `Tchaikovsky_Op38-3_Sred-shumnogo-bala_Jurgenson-1878.pdf`, both in
`~/Downloads`, rastered through Ilya's own pdf.js (`pdfjs-dist` 6.2.108; **poppler is not a substitute**,
`ENVIRONMENT.md`), with the stored band fractions from the reading:

(a) **The clearance above the staff.** For each system, the highest ink row above the staff's top line, within
the bar's x range, in that system's staff spaces. Report min, median, maximum, and the 95th percentile.
(b) **The foot.** For each system, the lowest ink row below the staff, in staff spaces, and how it compares to
`band.y1`. Report the same five figures.

**Done when** both tables are in the report, with the instrument named and a control: one system measured twice
at two raster widths, agreeing within a pixel.

### Step 2. Keep the lyric rows

`prepareUnderlay` already finds each system's lyric rows; only `rows.length` reaches the stats
(`underlay-page.ts:409`). Keep the lowest row's foot, in page fractions, on the stored system.

- Add an optional field to `KeptSystem` (`kept-bands.ts:29-41`), beside `band` and `barXs`.
- Widen `isKeptSystems` (`:93-113`).
- **`underlay-song.ts:105` copies fields by name and will silently drop a new one. Add it there.**
- **No stamp bump.** `UNDERLAY_READER` stays `underlay@6` (`stamp.ts:54`); the field is additive
  (`stamp.ts:64-67`), as `barXs` was. **State in the report that a reading already stamped current is returned
  without being re-read (`restore.ts:53`), so every scan stored before this lane runs on step 4's fallback
  permanently.**

**Done when** a fresh read of the Tchaikovsky carries the field on every system that has a band, and a reading
stored before this lane still loads and still draws.

### Step 3. The aperture replaces the cut

The region becomes a fixed window onto the whole stored scan page, at the song's own magnification, draggable in
both axes. **Nothing is discarded**, so a frame that opens imperfectly costs a drag, not the music.

- `STRIP_MAX_SPACES` (`kept-bands.ts:116`) is deleted with its use in `stripRect` (`:128-133`).
- `stripRect` no longer cuts. It returns where to POSITION the page inside the aperture.

**Done when** the Loupe on bar 8 of «Средь шумного бала» shows staff, notes, barlines, and words together, and
nothing in the region is drawn above its own pixel size.

### Step 4. Where it opens

| case | what Ilya does |
|---|---|
| the bar has a stored extent | centred on it |
| inside a kept system, no extent (an interior all-rest bar) | on the preceding bar's extent, whose ink contains it (`kept-bands.ts:68`) |
| **before its system's first sounding bar** | at the start of the first kept system whose range begins after it, **unmarked**, with "Ilya could not place this bar on the page." This is bars 1 to 7 of «Средь шумного бала» |
| **after its system's last sounding bar** | on that same EARLIER system, unmarked, same line. Those rests are printed there |
| the system has no band (`why: 'no band'`) | the page at its top, unmarked, same line |
| no kept system holds, precedes, or follows the bar | no aperture; the panel's line names the bar |
| spans a system break | the system whose extents name the bar, then the earlier (`kept-bands.ts:120-121`) |
| spans a page break | the page holding its first half |
| she steps to the next bar | position resets; her zoom and her height are kept |
| she has dragged away | tapping the panel's bar line re-centres |

Mechanism, read 2026-11-29: `bars` is the min and max of sounding notes (`underlay-page.ts:404`, `:412`), a
system is kept only `if (system.bars)` (`underlay-song.ts:105`), so a bar of voice rests outside that range has
no system and `systemOfBar` returns null (`kept-bands.ts:120-121`).

**Vertical anchor:** the frame's content opens with the staff's top line, less step 1(a)'s clearance, at its top.
The staff's top line is `band.y0 − (MARGIN + 4)·space`, `MARGIN = 1.5` (`underlay-band.ts:27`, `:98`); it is the
value at the staff's centre column, and on a skewed page it moves along the staff. The foot is step 2's lyric row,
or where that is absent `min(band.y1, band.y0 + F·space)` with F from step 1(b).

**Done when** each row of the table has a test, and bar 3 of «Средь шумного бала» opens on a page rather than
on nothing.

### Step 5. Magnification

1. The bar fits the aperture's width, from its stored extent. His 17:50 ruling.
2. Letters never fall below the legible floor, **on every device**: delete the `o.phone` gate
   (`loupe-print.svelte.ts:201`). `MIN_LETTER_PX = 18` and `LETTER_OF_SPACE = 0.8` (`:187`, `:189`) are both
   marked JUDGEMENT; use the measured letter share of 1.59 from `design-loupe-snapshot_r3_2026-11-28.md` and say
   in the report which constant each figure came from.
3. Never past the scan's own pixels.
4. Where 1 and 2 cannot both hold, open at the bar's start and let her drag for its tail. **DESK DEFAULT.**
5. **The Loupe's plus and minus keep scaling the aperture and the redrawn notation together**, which is Dann's
   JOINING item 14, *"together, as Fable recommendas"* (`OPEN.md:3472`, 2026-11-04 14:21). The aperture's own
   pinch multiplies from there, which that ruling's own exception already allows.

**This step changes how a displayed size is computed. The other sites computing it are `stripScale`
(`loupe-print.svelte.ts:197-203`), the image's width (`LoupePrintStrip.svelte:131`), and `loupeZoom.steps`
(`loupe-fit.svelte.ts:44-49`, `loupe-fit.ts:50-55`), which also sizes the drawn notes (`Loupe.svelte:542`).
What depended on them agreeing: the strip and the notation moved together under plus and minus. They must still.**

**Done when** no bar of either edition is drawn above its native pixels, and the widest bar of each edition is
reported with the window width it needed.

### Step 6. The stretch handle

A hand-built handle on the aperture's lower edge, dragging vertically. **Not CSS `resize`**: INPUT's field uses
`resize: vertical` (computed style read on the running app 2026-11-29), which does nothing under WebKit, and
Dann walks on an iPhone. The height she sets persists with her zoom.

**The handle claims its own pointer**, because a downward drag inside the Loupe is already the dismiss
(`loupe-swipe.svelte.ts:34-59`, wired at `+page.svelte:3750-3752`; `loupe.ts:205-207` is the predicate). A
gesture that BEGINS inside the aperture never dismisses the Loupe, and must not `stopPropagation`, which would
starve `onSurface`. Precedent: `.loupe-panel` already takes `pan-x pan-y` back (`Loupe.svelte:2869-2873`).

**Done when** a drag inside the aperture pans it and never closes the Loupe, on the desktop project and the
phone project, and the handle resizes on both.

### Step 7. The marker

A soft wash over the bar's stored extent, with no hard edges, claiming **"the notes of your bar are here"** and
not the bar's boundaries, because the extents are note-based and start late on a rest-opening bar. **No wash at
all where the extent is borrowed or absent** (step 4's rows 2, 3, 4, and 5). The panel's line keeps the exact
claim in words. Barline-exact edges are lane B.

**Done when** bar 8 of «Средь шумного бала» shows a wash that does not claim the barline, and bar 3 shows none.

### Step 8. The stepper walks measures

`{#if listed}` (`LoupePrintStrip.svelte:134`) stops gating the row. The arrows step to the adjacent measure
however the Loupe was opened; the banner's flagged list becomes what the tag reports.

**Owed to Dann before this ships, and it does not block the build:** « Previous bar to check » and « Next bar to
check » (`i18n.ts:738-739`) go false once the arrows walk every measure. English is the desk's to draft, French
is his.

**Done when** the arrows appear on a Loupe opened by tapping bar 8, and step to bars 7 and 9.

## Not in this lane

Barline-exact extents, the tap-target overlay, naming which lyric row Ilya transcribed, progressive disclosure,
and the region's label. All lane B or Dann's.

## What you could not establish

Carry this section in your report. **NOT ESTABLISHED beats a complete invented answer.**
