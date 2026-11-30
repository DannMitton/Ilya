# Design r6: the Loupe's aperture (QUEUE rows 212, 213, 217; build half row 219)

2026-11-29, the desk, after Fable's delta review of r5 (DO NOT BRIEF: three of r4's six blockers answered, two
not, one unidentifiable, three added) and after three rulings Dann made this evening.

**THIS FILE CONSOLIDATES. DESK DEFAULT, his to overrule.** r5 was a delta on r4, which was a delta on r3, and
Fable could not mark r4's blocker 3 because the chain no longer resolves. A Code brief is written from this file
alone. r1 to r5 stay on disk as the record.

**Nothing here is ratified except the passages marked as his words.**

## 1. The fault, LOOKED AT and MEASURED 2026-11-29 20:0x

In Dann's Chrome, build `5a05ad57`, song «Средь шумного бала», Loupe opened by tapping the pickup note.
Viewport 1680 by 1152.

- The Loupe card is 1199 px tall. **The print strip takes 778 px of it, 64.9 per cent.**
- **The cut is 109 by 145 scan pixels and Ilya draws it at 584 by 777 CSS pixels: 5.4 times life size.**
  It holds four letters of «ведь», and no staff, no notes, no barline, no clef.
- The tag read `m. 8 · system 1 of 13`. **No stepper arrows were drawn.**
- Cause of the magnification, read in the tree: `stripScale` returns `min(native, max(1, open·zoom·pinch))`
  with `native = max(1, strip.width / windowPx)` (`loupe-print.svelte.ts:199`, `:203`), which is 1 for any cut
  narrower than the panel, and the image is laid out at `boxW * scale` (`LoupePrintStrip.svelte:131`). **No scale
  rule can draw a 109 px cut smaller than the panel.**
- Cause of the cut's narrowness: `barExtents` takes a bar's edges from its NOTES' x (`kept-bands.ts:60-71`),
  `start = first note − BAR_LEAD(1.5)·space`, so a bar opening with a rest loses everything before its first
  sounding note. `BAR_LEAD` and `BAR_TAIL` are both marked JUDGEMENT, not measured (`:50-53`).
- Cause of the absent arrows: the row renders only `{#if listed}` (`LoupePrintStrip.svelte:134`).

**How often the cut is short, measured on «Средь шумного бала» with a control.** Of 83 stored extents, 23 are
under 10 staff spaces and **87 per cent of those bars open with a rest**; of the 60 that are 10 spaces or wider,
**2 per cent do**. Median width 15.37 spaces, maximum 33.23, minimum 4.74. Bar 8 is 5.12 spaces and opens with a
rest. **So about one bar in four of this song shows a fragment, and the rest opening sorts them.**

## 2. Dann's rulings that govern this design

- **2026-11-25 17:50:** *"It needs to be legible and one bar needs to fit in the Loupe"*. Nothing more is his:
  the floor, the never-past-native rule, and the ranking between them were the desk's and were mislabelled as
  his (corrected 2026-11-28 13:11, `OPEN.md`).
- **2026-11-25 18:08:** *"ion the Loupe;s score detail we should see the barlines that define the measure being
  examined."*
- **2026-11-25 18:10:** *"we need to accommodate my use, not try to force the user to adopt our expected path"*.
  The arrows walk measures however the Loupe was opened.
- **2026-11-25 18:14:** *"I want Ilya to reproduce the music and its text underlay as a one-meaure clip featured
  in Loupe so the user always sees the source material and can be vigilant against Ilya's reproduction in code"*.
- **2026-11-25 18:15:** the bounds are loose, and a little of the neighbouring bars is wanted.
- **2026-11-27 21:03:** *"it was the absurdity of the content; the samples are useless"*. The fault is the
  content, not the dimensions.
- **2026-11-28 12:58:** progressive disclosure, the region closed by default.
- **2026-11-29 20:27, THE VERTICAL RULE, transcribed as written:** *"To start, the height is never a number, it
  is that system's own ink. The aperture maintains its fixed dimensions as the user navigates and zooms, but the
  aperture always serves the height of the systems own ink. the user being able to touch-drag (or click-drag)
  will make up for any slight misalignments."*
- **2026-11-29 20:28, THE STRETCH, his proposal:** *"Or should we just mimic the Input field itself and make the
  aperture stretchable on demand?"* The desk concurred with measurements; see section 5.

## 3. What the aperture is

A fixed window in the Loupe onto the whole stored scan page, at the song's own magnification, draggable in both
axes and zoomable. Ilya opens it on the bar in question. **It replaces the strip, which is a cut: nothing is
discarded, so a frame that opens imperfectly costs a drag rather than the music.** That difference is what lets
every rule below be generous.

**`STRIP_MAX_SPACES = 5` goes** (`kept-bands.ts:116`, whose own comment says it was sized for two lines of
words). Measured on the stored readings: that cap bites on **8 of the Nightingale page's 16 systems** and
**4 of the Tchaikovsky's 11**.

## 4. The vertical rule. His, 2026-11-29 20:27

**The aperture's height on screen is fixed. What varies is where its content is anchored and how much of the
system's ink that content holds.** Every quantity below is already measured per system, from the page's own ink,
and already stored.

| quantity | where it comes from |
|---|---|
| the staff's bottom line | `band.y0 − MARGIN·space`; `lyricBand` sets `y0 = ceil(bottom + MARGIN·space)`, `MARGIN = 1.5` (`underlay-band.ts:26`, `:98`), and `bottom` is `linesAt(a.staff, x)[4]`, found in the ink |
| the staff's top line | the bottom line less four spaces |
| the foot of the words | `band.y1`, already the next staff's top line less 1.5 spaces, or `bottom + BELOW(20)·space` where no staff follows (`underlay-band.ts:31`, `:100`) |
| the staff space | `band.space`, stored per system |

**So the frame opens from the staff's top line less a clearance, down to the foot of the words.** A crowded
edition and an airy one each get their own frame, with nothing to configure and no re-read of a stored scan.

**Measured variation, which is why no constant works** (both of Dann's stored readings, band height in that
system's own staff spaces): the Nightingale page's 16 systems run **4.57 to 7.48**, with its last system at
**18.49** because no staff follows it; the Tchaikovsky's 11 run **3.44 to 5.32**. The staff space itself drifts
4 to 5 per cent system to system on both scans. **A single height would have been wrong on both files Dann owns,
and wrong within each of them.**

**THE FOOT STOPS AT THE WORDS, NOT AT THE PAPER.** On a last system `band.y1` is 20 spaces below the staff,
nearly all paper. The foot is the lowest kept lyric row of that system. **Ilya finds those rows when it reads and
does not keep them** (`underlay-page.ts:410` records `rows.length` into `stats` only), so this is a new stored
field. **It is the only part of the vertical rule that costs anything.** Where it is absent, the foot falls back
to `min(band.y1, band.y0 + 8·space)`, 8 being a DESK DEFAULT pending the measurement in section 12.

**THE CLEARANCE ABOVE THE STAFF IS OWED AND IS NOT CHOSEN.** Ledger lines, a slur, and a dynamic all sit above
the top line. Interim **2 staff spaces, DESK DEFAULT**; the measurement is in section 12. The stretch handle and
the drag both cover an interim that is short, which is why this does not block lane A.

## 5. The stretch. His, 2026-11-29 20:28

**The aperture is stretchable on demand, and the height the singer sets persists the way her zoom does.**

**Why it earns its place, measured.** With magnification set so one bar fits the width (his 17:50 ruling), on a
desktop panel 584 px wide: a 300 px aperture shows the whole ink block on **48 of the Nightingale's 128 bars**,
median 95 per cent of it; a 400 px aperture shows it on **105 of 128**, median 127 per cent. **The Tchaikovsky at
that same 400 px shows the whole block on only 33 of 83**, median 95 per cent, because its bars are narrower, so
Ilya magnifies more and the ink grows taller. **One opening height is right for one edition and short for the
other, so the singer settles it.**

**The handle is hand-built, not CSS.** INPUT's field is native `resize: vertical` (computed style read on Dann's
page 2026-11-29 20:3x). Native resize does not work under WebKit, and Dann's phone walks are WebKit walks
(`ENVIRONMENT.md`, DANN'S IPHONE WALKS ARE WEBKIT WALKS), so copying INPUT would give a handle on the desktop and
nothing on his iPhone. **NOT ESTABLISHED: that native resize does nothing on his iPhone. One look on his phone,
section 13.** The hand-built handle claims its own pointer, because a downward drag inside the Loupe is already
the dismiss.

## 6. Magnification

1. **The bar fits the aperture's width.** His 17:50 ruling. Magnification is set from the bar's stored extent.
2. **Letters never fall below the legible floor, on every device.** The floor stops being phone-only
   (`loupe-print.svelte.ts:201` gates it on `o.phone` today). `MIN_LETTER_PX = 18` and `LETTER_OF_SPACE = 0.8`
   are both JUDGEMENT (`:187`, `:189`); lane A takes the measured letter share instead.
3. **Never past the scan's own pixels.**
4. **Where the two cannot both hold, the bar is opened at its start and she drags for its tail.** DESK DEFAULT.
   Measured on the two editions at r5's 11.3 px per staff space: 1 of 83 Tchaikovsky bars exceeds a 320 px
   window, 0 of 83 exceeds 390. **Bound, and Fable's amendment 1 is why it is stated and not relied on:** those
   are note-based extents, which are short on about a quarter of bars, so barline-to-barline bars are wider than
   measured here, and the aperture loses 20 px of card padding (`Loupe.svelte:2595`) and 16 px of `.print` margin
   (`LoupePrintStrip.svelte:150`) before a bar is drawn in it.
5. **The aperture carries its own magnification; the Loupe's plus and minus keep sizing the redrawn notation.**
   **This is NOT a departure from Dann's JOINING item 14**, which reads *"together, as Fable recommendas"*
   (2026-11-04 14:21) and carries its own exception, "Item 10's pinch or tap still enlarges the strip by itself".
   r5 called it a departure and was wrong. **The aperture's own magnification gets a visible control**, since
   r4 retired tap-to-enlarge for having none.

## 7. Where the aperture opens

| case | what Ilya does |
|---|---|
| the bar has a stored extent | opens centred on it |
| the bar is inside a kept system but has no extent (an interior all-rest bar) | opens on the preceding bar's extent, whose ink contains it (`kept-bands.ts:68`: a bar ends where the next begins), not at the system's start |
| **the bar precedes its system's first sounding bar** | opens at the start of the first kept system whose range begins after it. **This is bars 1 to 7 of «Средь шумного бала»**: `bars` is the min and max of sounding notes (`underlay-page.ts:404`, `:412`) and a system is kept only `if (system.bars)` (`underlay-song.ts:104`), so a bar of voice rests before the first sung note is inside no kept range and `systemOfBar` returns null (`kept-bands.ts:120-121`) |
| the system has no band (`why: 'no band'`) | opens the page at its top with the courtesy line; the page still exists (`KeptSystem.page`, `kept-bands.ts:31`) |
| no kept system holds or precedes the bar | no aperture; the panel's line names the bar |
| the bar spans a system break | the system whose extents name the bar, then the earlier (`kept-bands.ts:121`) |
| the bar spans a page break | the page holding its first half; the aperture holds one page |
| she steps to the next bar | position resets, her zoom and her stretched height are kept |
| she has dragged away | tapping the panel's bar line re-centres |

**`hasScan()` requires a band on some system** (`loupe-print.svelte.ts:82-85`), so a reading with no band anywhere
has no region at all. That is correct and unchanged.

## 8. The marker

A soft marker drawn from the stored extents, in lane A, with **no stamp bump**: `barXs` is already stored
(`underlay-page.ts:416`, verified in Dann's library 2026-11-29: `nightingale-p4-only.pdf` 16 systems and 128
extents, the Tchaikovsky 11 and 83).

**WHAT IT CLAIMS, which r5 left undefined and Fable blocked on.** The stored extents are note-based, so on a
rest-opening bar the marker would start late and the preceding bar's marker would cross the barline. On the
Tchaikovsky that is about one bar in four. **So the marker does not assert bar boundaries. It is a soft wash with
no hard edges, and its meaning is "your bar is in here".** The panel's line continues to carry the exact claim in
words, as it already does (`m. 35 · system 6 of 20`). **Barline-exact edges are lane B**, and only there does the
marker get edges that mean something.

## 9. The stepper

**Lane A builds it.** Dann ruled 2026-11-25 18:10 that the arrows walk measures however the Loupe was opened, and
`{#if listed}` (`LoupePrintStrip.svelte:134`) still gates the row on the banner's flagged list. The flagged list
becomes what the tag reports. Row 217 is inside this lane.

## 10. Gestures

- **A gesture that begins inside the aperture never dismisses the Loupe.** The dismiss is
  `loupe-swipe.svelte.ts:32-49`, wired at page level (`+page.svelte:3750-3752`); `loupe.ts:203-207` is only its
  predicate. A gesture whose target is inside the aperture leaves `#from` null. **Do not `stopPropagation`**,
  which would starve `onSurface`. Precedent: `.loupe-panel` already takes `pan-x pan-y` back
  (`Loupe.svelte:2869-2872`). (Cited from Fable's review, 2026-11-29; **the desk has not read these lines**, and
  the Code brief re-reads them before it ships.)
- The stretch handle claims its own pointer.
- On a desktop a plain wheel over the aperture pans it. Control-wheel keeps its present meaning.

## 11. States and what Ilya says

| state | the region |
|---|---|
| no scan behind the song | does not exist (`LoupePrintStrip.svelte:117`) |
| no `OffscreenCanvas` | does not exist |
| the page is still being fetched | holds its height, says Ilya is finding it |
| the render failed | says Ilya could not open it |
| **no band, or no system holding or preceding the bar** | shows the page where there is one, unmarked, and says it could not place the bar |
| the picture cannot be enlarged further | draws it and says so beside it |

**Re-keyed on Fable's amendment 3:** "could not place this bar" attaches to `'no band'` and to no kept system,
**not** to "Ilya found no words on that line". A system that took no words still has a band and extents, because
`why` and `band` are independent (`underlay-page.ts:413-416`), so that case is placeable and markable.

Courtesy messages, English the desk's, **French Dann's**:
- "Ilya could not place this bar on the page."
- "Ilya is finding this part of your score."
- "Ilya could not open this part of your score."
- "This is as large as this picture goes."

## 12. Lanes

**Lane A:** the aperture, the vertical rule, the stretch handle, the magnification rules, the positioning table,
the soft marker, the stepper walking measures, the gesture rules, progressive disclosure with the flagged-bar
exception, the state table, the messages, and the label. **One new stored field, the lowest kept lyric row.**
**No stamp bump**: the field is additive and its absence has a stated fallback.

**Lane B:** barline-exact extents, the tap-target overlay, naming the transcribed row. **Needs a stamp bump,
which silently re-reads every stored scan and is DANN'S, and it reaches him with its measured cost.**

## 13. What is owed

**Desk, before the Code brief:**
1. The clearance above the staff, measured on both editions rather than chosen.
2. The foot's fallback of 8 spaces, measured.
3. The letter share, which exists at 1.59 from 2026-11-28 and has never reached the code.

**Dann, neither blocking lane A, both looks on his phone in one sitting:**
4. Whether his phone holds a full decoded page under a drag and a pinch. About 97 MB resident while open
   (4,400 by 5,500 at four bytes a pixel); the renderer's largest page is 4,400 by 6,800 (`page-pdf.ts:65-66`,
   cited from Fable). **The desk builds the fixture URL first.**
5. Whether a native CSS resize handle does anything on his iPhone.
6. The region's label, carrying provenance. "As printed" is withdrawn.
7. The French on the four messages.

## 14. What could not be established

- Anything a singer sees on a phone: the Loupe card's width and height there, so every share figure above is a
  desktop figure.
- Whether `unread` pages reach the stored reading. `underlay-song.ts:98-102` builds them with their bar ranges,
  and the stored readings carry `musicXml`, `stamp`, and `bands` only.
- Whether a desktop drag inside the aperture meets a card drag (`loupe.ts:209`, not read).
- How often `why: 'no band'` occurs.
- The r4 Fable review's text: it was never filed to `docs/sessions/`.

**NOT ESTABLISHED beats a complete invented answer.**
