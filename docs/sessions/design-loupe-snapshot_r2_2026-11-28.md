# Design r2: what the Loupe shows, and how it is scaled (QUEUE rows 212, 213, 219)

2026-11-28. Supersedes r1 (md5 `50f8a240`), which Fable returned **DO NOT BRIEF** on with four blockers and seven
amendments. **Nothing here is ratified.** Dann's words are quoted where they carry a decision; everything else is the
desk's and his to strike. All code read at `7dd2632`.

## The premise, his

*"the user will mostly look at their score with Ilya as a consult rather than a primary source"* (12:53). And, which
sets the standard (12:55): *"the snapshot is there to give the user agency over deciding whether Ilya has correctly
parsed the passage or not. We provide Correctio[n]s [for] this purpose and the onscreen snapshot is a courtesy"*.

**So the snapshot's job is a verdict, not a reading.** She looks, decides whether Ilya has the passage right, and
acts in Corrections. **A courtesy does not have to be forensic, because her own page is the authority. It does have
to be present, and it has to be of the right thing**, which is where it fails today.

**Consequence, new in r2: the route from the doubted syllable to Corrections belongs to this design.** r1 treated
them as neighbours. The snapshot's purpose completes in the pane that lets her fix what she just doubted, on that
note, without hunting for it.

## What a singer meets today, looked at by the desk 2026-11-27 17:3x

Nightingale page 4, bar 35, system 6, in Dann's Chrome. A cream strip reading «оъд_ на» with «lau _ sehe» under it,
magnified until the paper's pixels are square blocks. No staff, no notes, no barline. Below it Ilya's redraw of the
same bar, clean and legible.

**The fault is the content, not the dimensions** (Dann 2026-11-27 21:03: *"it was the absurdity of the content; the
samples are useless"*). A crop holding no note cannot answer her question at any scale, **and it is worse than empty,
because it is a photograph of her real page, so a glance at it feels like checking.**

## Why it is cut that way, verified by Fable against the tree

1. The strip's top edge is the lyric band's top (`kept-bands.ts:132`).
2. The band's top is 1.5 staff spaces below the voice staff's bottom line (`underlay-band.ts:27`, `:98`).
3. That band feeds the OCR, for which the staff is noise. **The singer's panel inherited the recognizer's crop.**

## The design

**1. Progressive disclosure, and it is the frame for everything else** (Dann 12:58: *"it could be progressive
disclosure? If the user wants to see the snapshot it can live in a downward expanding region. Default closed but open
state carries between windows."*). The snapshot sits in a region below the panel's head, **closed by default, and the
open or closed state persists across openings** so she decides once. The closed state is Ilya's redraw alone.
**A panel that changes height because she opened a region is not the content-driven resizing this design removes.**
Discovery by exploring, with the Guide carrying the documentation, is Dann's standing position (2026-10-21 01:05).

**2. The cut.** From above the voice staff, with clearance, down through the lowest kept lyric row, so the note and
its word arrive together. The band spans the page's full width (`underlay-band.ts:103`), so the slice is page-wide
with margins and **the clef and key signature arrive free** at a system's start.

**3. The extent is one system.** Measures in a system share a snapshot (Dann 2026-11-27 17:36).

**4. The window follows the BAR, not the note. CORRECTED FROM r1.** `KeptSystem` holds bar extents and no per-note x
(`kept-bands.ts:29-41`; the lookup is keyed by bar, `loupe-print.svelte.ts:128-131`). r1 claimed the window follows
the marked note; it cannot, with what is stored. The arrows still walk syllables and the window moves when the
syllable's BAR changes. **Known defect, its own row, not fixed here:** a bar spanning a system break sits in both
systems' `bars` and `systemOfBar` takes the first (`kept-bands.ts:120-121`), so notes after the break would show the
earlier system. NOT ESTABLISHED whether the kept MusicXML's `imgpos` could supply note x without a new field.

**5. The scale.** One scale for the whole song, stated as **CSS pixels per staff space**, not per page, so type does
not jump between pages scanned at different sizes. Content never stretches to fill the aperture; a short system sits
with paper either side. **Fitting content to a box is the mechanism that produced the fault.**

**6. THE NATIVE CEILING WINS OVER THE FLOOR, and r1 omitted this.** Dann's ruling of 2026-11-25 17:50 rule 3 says
Ilya never magnifies past the scan's own pixels (`stripScale`, `loupe-print.svelte.ts:199`, `:202`). **Where the
legibility floor exceeds native resolution, the ceiling wins**, because enforcing the floor there draws exactly the
square blocks he reported. Ilya then says the scan is too coarse to show at a readable size, in a musician's words,
rather than drawing blocks and letting her think she has checked something.

**7. Zoom moves content inside the fixed aperture and never resizes the panel** (Dann 12:52). **The floor is the
minimum and zoom only goes up**, bounded by the native ceiling. Pinch on touch, step buttons on both. Dann 12:53:
*"Zoom is my hedge against legibility"*. **Desk note:** Ilya collects no usage (N.197), so a singer reaching for zoom
to begin reading would be invisible. The floor has to be right from the measurement.

**8. The region's label.** A closed region with no name is a hinge, not an offer. **Desk draft, English, Dann's to
rule; French is his: "As printed".** It names what is inside in a musician's terms, claims nothing about fidelity,
and avoids "the page", which is reserved for the Paper (`CONTRACT.md` §1 item 6a).

## Sequencing, DESK DEFAULT, his to overrule

**Lane A, the repair he reported:** the cut, the system extent, progressive disclosure, the fixed aperture, the scale
with its native ceiling, the zoom, the label, and the route to Corrections. **It needs no barline work and no stamp
bump.**

**Lane B, the active-bar marker:** deferred, because it is not free and r1 said it was. `barXs` is derived from
sounding notes: rests are filtered (`underlay-prepare.ts:211`), a bar starts 1.5 spaces left of its first sounding
note (`kept-bands.ts:67`), and a bar of only rests never enters `byBar` (`:63-64`) and gets no entry; `barXs` is also
absent on older readings (`:39-40`). **So a marker built on it is late on a rest-opening bar and missing on an
all-rest bar, which is where a singer is most likely to be checking.** The honest marker needs barline-derived
extents: a new `barLines` call in `prepareUnderlay`, four plumbing sites, **and a stamp bump, which silently re-reads
every stored scan and is DANN'S DECISION, not the desk's.** Lane A ships without a marker rather than shipping a
wrong one.

## Where there is nothing to show, and none of it reads as her fault

**The region is offered only where Ilya kept a band for that system. Otherwise it is not offered at all**, and
nowhere does an empty frame appear for her to interpret. The cases, each verified by Fable:
- **No scan behind the song.** The region does not exist. Progressive disclosure answers this outright.
- **The voice is silent on that system** (prelude, interlude, postlude): `systemsOf` skips a staff with no sounding
  note (`underlay-band.ts:134-135`), so no system is kept.
- **A bar outside the system's first-to-last sounding note**: `systemOfBar` returns null (`kept-bands.ts:120`).
- **The band was under two staff spaces** (`why: 'no band'`, `underlay-band.ts:102`): no band is stored, so the staff
  inversion has nothing to invert. **r1's "no new stored field" claim is false here.**
- **The page was never read, or no staff was found** (`underlay-song.ts:99-102`).

## What it costs, corrected

- **TRUE, verified:** the staff's position is recoverable from the stored band, which keeps the staff space as a page
  fraction (`kept-bands.ts:80`); the slice is already cut live from the stored scan (`loupe-print.svelte.ts:137`,
  `:150`; `band-strip.ts:38-63`).
- **The inversion hard-codes `MARGIN = 1.5`**, which stored bands do not record. **Row 224 may move that edge; if it
  does, old readings invert wrongly with no signal.** Pin it with a test, or keep the staff lines at the next stamp bump.
- **Clearance must absorb tilt.** The staff's bottom line is read at the centre column only
  (`underlay-band.ts:96-98`), the page is not deskewed (`metre-windows.ts:23`, `:229`), and slope is not kept, so a
  tilted system drifts across a page-wide slice. Clearance covers tilt, ledger lines, and slurs.
- **The lower edge is unspecified and must be stated:** no row position is kept, and `band.y1` can run twenty spaces
  down (`underlay-band.ts:31`, `:101`).
- **r1 said "the IPA row", which does not exist in a print.** The slice holds the printed lyric rows, which on a
  bilingual page include the Latin translation and on a strophic page include written-out Cyrillic verses.
- **Render cost:** a PDF page render replays pages 1 to n (`band-strip.ts:12-14`, `:61`). The design must say what
  the region shows while a new page renders mid-walk.
- **On a phone the width is the screen's**, and what falls out of the floor is how much of a system shows, not the
  aperture's width. r1 had this backwards.

## Departures from Dann's own rulings, each named under `CONTRACT.md` tether 19

- **2026-11-25 18:08, the clip is cut barline to barline.** This design cuts by system. His 18:15 ruling already
  loosened the bounds and wanted neighbours visible, so the system extent continues his own thinking, and he proposed
  it himself on 2026-11-27 17:35 and 17:36. **What his ruling protected and this does not yet return:** he wanted the
  barlines that define the measure to be visible, and at a fixed scale on a phone the window may hold neither.
  **Fable's condition for the departure to be sound: barline-derived extents return and the window is guaranteed to
  open on the active bar's left bound.** The second half is in lane A; the first is lane B.
- **2026-11-25 18:10, the arrows walk measures.** This design walks syllables, and today's strip arrows walk only the
  flagged bars (`LoupePrintStrip.svelte:45-46`).
- **2026-11-25 17:50 rule 1, one bar fits.** The system extent supersedes it.
- **2026-11-25 18:14, a one-measure clip with its vertical range from the system's ink.**
- **JOINING item 14, one zoom for the strip and the notes.** NOT ADDRESSED: whether the zoom acts on both halves.
- **Tap-to-enlarge** (`LoupePrintStrip.svelte:99-102`): its fate is unstated and must be settled before a brief.

## Open, and neither is the desk's to settle

- **The legibility floor is a measurement, not a choice** (Dann 2026-11-25 17:50). What must be measured, before any
  lane: the printed letter height against the staff space across real editions, since the tree holds only
  `LETTER_OF_SPACE = 0.8` and `MIN_LETTER_PX = 18`, both marked JUDGEMENT
  (`loupe-print.svelte.ts:187-189`); then the readable size, on which devices, at what distance. **Only the pass
  criterion is Dann's. Starting the measurement is the desk's** (`CONTRACT.md` §1 item 8).
- **The stamp bump in lane B**, which silently re-reads every stored scan.

**Corrected from r1, Fable's amendment 6:** the marker's contrast, its not obscuring ink, and its colour-independence
are engineering and ship as a DESK DEFAULT shown to him, not as taste handed to him. And the twelve-space aperture
height of r1 is **withdrawn as an independent default**: it depends on the floor and cannot be set before it.
