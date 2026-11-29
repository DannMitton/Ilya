# Design r4: the Loupe's snapshot is an aperture on the page (QUEUE rows 212, 213, 219)

2026-11-28. **Supersedes r3 (md5 `6d1ef11d`), which this replaces rather than amends:** r3 was a design for cutting
a slice, and Dann's proposal of 14:27 removes the cut. r3 keeps the three measurements and the record of how we got
here. r2 (md5 `8a0bbf64`) and r1 (md5 `50f8a240`) both came back DO NOT BRIEF from Fable.
**Nothing here is ratified.** His words are quoted where they carry a decision; the rest is the desk's and his to strike.

## The premise, his

Her own score is the authority (12:53: *"the user will mostly look at their score with Ilya as a consult rather than
a primary source"*). The snapshot gives her **agency over a verdict**, not a reading (12:55: *"the snapshot is there
to give the user agency over deciding whether Ilya has correctly parsed the passage or not. We provide Correctio[n]s
[for] this purpose and the onscreen snapshot is a courtesy"*).

## The fault, and it is the content

Looked at by the desk 2026-11-27 17:3x, Nightingale p4 bar 35 in Dann's Chrome: the strip holds «оъд_ на» over
«lau _ sehe», magnified until the paper's pixels are square. No staff, no notes, no barline. **A crop holding no
note cannot answer her question at any scale** (Dann 21:03: *"it was the absurdity of the content; the samples are
useless"*), **and it is worse than empty, because it is a photograph of her real page, so a glance at it feels like
checking.** Cause: the strip's top edge is the lyric band's top (`kept-bands.ts:132`) and the band begins 1.5 staff
spaces BELOW the staff's bottom line (`underlay-band.ts:27`, `:98`), because that band feeds the OCR, for which the
staff is noise. **The singer's panel inherited the recognizer's crop.**

## THE DESIGN: AN APERTURE, NOT A SLICE. Dann 2026-11-28 14:27

**His words, transcribed as written:** *"Could we just treat the container dimensions as an aperture and allow the
snapshot to be the complete document, maybe as an svg?... a draggavle zoomable interface that would only have to be
built once for all cases instead of recompiled every time?"*

1. **The region shows the whole scanned page, behind a fixed aperture.** Nothing is cut. She drags and zooms.
2. **Ilya opens the aperture on the active bar** (his, 14:29). She never hunts for it; dragging is optional
   exploring, not required navigation.
3. **A raster in a transformable container, not SVG.** DESK AMENDMENT: what is behind this is a photograph, so SVG
   would wrap the same bitmap, cost a layer, and buy nothing.
4. **Progressive disclosure** (his, 12:58): the region is closed by default and the open state persists across
   openings, so she decides once. **DESK DEFAULT, labelled: persistence is a new stored preference**; zoom is held
   per session and never stored today (`loupe-fit.svelte.ts:8`).
5. **The aperture is fixed** and stops resizing to its content. A panel that changes height because she opened a
   region is not that; the first is her hand on it.
6. **The region holds the picture and nothing else.** The to-check row, its hidden focus twin, and the Syllables and
   Corrections pills live OUTSIDE it and survive a closed region. **Today the to-check row is inside the print block**
   (`LoupePrintStrip.svelte:120-143`, `:62-68`), so folding that block wholesale into a closed region would cost her
   the ability to walk the bars Ilya flagged.
7. **The route to Corrections already exists and must not be broken:** Corrections is a MODE of the Loupe
   (`Loupe.svelte:2239`, `:2511`), so one tap from the doubted syllable, on the same note, without leaving the panel.
8. **One magnification value, two controls.** Pinch on touch, plus and minus everywhere. **Tap-to-enlarge retires**
   (`LoupePrintStrip.svelte:95-102`): it writes the same value from a third place with no visible control. Dann's
   JOINING item 14 stands, one zoom for the strip and the notes, and under a fixed aperture it becomes a reason
   rather than a constraint, since she is comparing the two halves.
9. **The marker's job changes, and it is why lane B survives** (from his 14:29, *"The easy repositionableness of the
   score makes Ilya's mistakes trivial to rectify"*). Dragging makes a mis-positioned aperture a shrug. **But a wrong
   position is only trivial to fix if she can see it is wrong.** So the marker is no longer about finding her
   measure; it is about knowing which bar Ilya is CLAIMING. Without it she reads the wrong bar confidently and takes
   a wrong verdict to Corrections.
10. **The tap targets, his 13:11**, one per PRINTED EVENT, note or rest, rather than per quantized slot (desk
    amendment, accepted 13:15): same counts in all his examples, tuplets verbatim, no bar subdivided by its own
    fastest note, and each target where the print spaced it (`CONTRACT.md` §0.2). Every position becomes tappable,
    rests included. **NOT ESTABLISHED: whether the overlay lives on the drawn page, in the Loupe, or both, and
    whether page-scale targets meet the 44 px touch floor (N.55b).**

## WHAT THE APERTURE DELETES, and this is why it is worth the change

Four things Fable raised against r2 and r3 stop existing rather than being answered: **the vertical cut's top edge
and its clearance for tilt** (the staff's bottom is read at the centre column only, `underlay-band.ts:96-98`, and the
page is not deskewed, `metre-windows.ts:23`); **the lower edge**, which r3 had to measure; **`systemOfBar`'s choice
when a bar spans a system break** (`kept-bands.ts:120-121`); and **the window's dependence on `barXs`**, which is
late on a bar opening with a rest and absent on a bar of only rests (`underlay-prepare.ts:211`, `kept-bands.ts:63-67`).

## The three measurements, taken 2026-11-28, kept in full in r3

1. **`LETTER_OF_SPACE = 0.80` is about half the measured letter height.** Its own comment says "a lyric letter's
   height as a share of the staff space" (`loupe-print.svelte.ts:188-189`), which is what was measured: on
   Nightingale p4's 16 systems the Cyrillic body runs 1.38 to 2.08 spaces, median 1.59. A factor of two, not a
   definition mismatch.
2. **Today's five-space strip clips the lowest lyric row on 15 of 16 systems** (`kept-bands.ts:116`): the lowest row
   bottom sits 4.66 to 5.97 spaces below the staff. **Moot under the aperture**, and it is evidence that the panel
   has been cutting the words it does show.
3. **The floor-against-ceiling conflict was an artifact of measurement 1.** On the wrong constant the scan runs out
   of pixels before a legible size in five of six tested cases; on the measured one, in none. **`stripScale` halves
   `letters` and so doubles `open`, so on a phone Ilya has been magnifying about twice as far as its own rule asks**
   (`loupe-print.svelte.ts:197-203`). That is the phone half of the monstrous zoom; the desktop half is the strip
   being drawn to the panel's width.

## THE FLOOR AND THE CEILING WERE NEVER DANN'S

Dann 13:11: *"I couldn't care less about declaring floors or ceilings so I dbloubt that ruling was mine? Sounds more
like another ruling you imposed when you posed an engineering question to this non-programmer"*. **He is right.**
His words of 2026-11-25 17:50 are *"It needs to be legible and one bar needs to fit in the Loupe"* and nothing more.
The numbered floor, the never-past-native rule, and r2's ranking of them are the desk's; `OPEN.md` is relabelled.
**What is his: legible, and one bar fits. The desk decides how, measures it, and shows him.**

**Under the aperture, the opening view is what must be legible**, and measurement 3 says a bar at a phone width is
already legible at the measured letter size with no magnification. **Where a page cannot be enlarged past its own
resolution, Ilya still draws it and says so**; withholding a small sharp picture leaves her worse off.
**The song-wide scale is a target, not a floor on every page:** a page that cannot reach it draws at its own limit,
rather than dragging every other page down to the worst sheet in the score. Type then jumps on that page, which is
the stated cost.

## Every state where there is no picture, and an empty frame is not one of them

**An empty frame appears today:** `.print` renders whenever there is a bar and a scan, and the `<img>` is guarded
separately (`LoupePrintStrip.svelte:99`, `:107`), so a null strip draws an empty box. **The region keeps its height
in every state below**, so nothing jumps.

| state | the region |
|---|---|
| no scan behind the song | does not exist (already true, `:99`) |
| no `OffscreenCanvas` (`band-strip.ts:39`) | does not exist |
| the page is still being fetched (`band-strip.ts:12-14`, `:61`) | holds its height, says Ilya is finding it |
| the render failed (`loupe-print.svelte.ts:149`, `:151`) | says Ilya could not open it |
| Ilya found no words on that line | says so |
| the page cannot be enlarged further | draws the picture, says so beside it |

**The courtesy messages, Dann's ask of 14:16, his wording instincts ratified 14:17. English drafts are the desk's;
THE FRENCH IS HIS.** A message is drawn only where the absence is LOCAL: a song with no scan has no photograph for
any bar, so a message there would sit on every bar and become the mark that appears on everything
(`CONTRACT.md` §8, his own rule). No file format appears in any of them (his rule of 2026-11-19, said three times),
and none says "page", which is reserved for the Paper (§1 item 6a).

- **"Ilya did not find the words on this line, so there is nothing to show here."**
- **"Ilya is finding this part of your score."**
- **"Ilya could not open this part of your score."**
- **"This is as large as your scan goes."**

**Dann's framing, 2026-11-28 14:18 and 14:20, NOT a ruling and he said "so far":** the squircle is Ilya speaking, and
squircles hold curated commentary or helpful navigation. Under it, prose in a squircle is consistent rather than
novel. **Untested against the shipped build**, and NOT ESTABLISHED what the red dashed squircles on MELODY mark.
**Open, and the desk's to settle by drawing it:** inside the Loupe the active syllable's squircle and a squircle
holding a sentence would be on screen together, and a singer has to tell them apart without being told.

## Departures from Dann's own rulings, under `CONTRACT.md` tether 19

2026-11-25 **18:08** (the clip is cut barline to barline), **18:10** (the arrows walk measures; this walks
syllables, and today's strip arrows walk only the flagged bars, `LoupePrintStrip.svelte:45-46`), **17:50 rule 1 as
the desk worded it** (one bar fits), **18:14** (a one-measure clip with its vertical range from the system's ink),
and **2026-11-04 13:52** (the print is shown for every bar of a scanned song, `band-strip.ts:3`), which
default-closed supersedes.

## Lanes

**Lane A, the repair he reported:** the aperture, Ilya positioning it, drag and zoom, progressive disclosure, the
fixed aperture, the scale, the courtesy messages, the label, the region's contents, and the zoom consolidation.
**No barline work and no stamp bump.**
**Lane B:** the active-bar marker and the tap-target overlay, which need barline-derived extents, four plumbing
sites, **and a stamp bump that silently re-reads every stored scan and is DANN'S DECISION.**

## Open

1. **Desk, and it is the one real unknown:** whether Ilya already holds the rendered page, or whether the aperture
   would hold a 4,400 by 5,500 raster in memory where today's cut is small. **NOT ESTABLISHED**, and it decides
   whether the aperture is cheaper per bar than cutting (it renders once and pans) or dearer on a phone.
2. **Desk:** how often a page's own resolution binds, across other editions. **A cross-edition sweep on 2026-11-28
   failed its instrument check** (the detector returned its own window edges on every page) and no figure from it is
   used.
3. **Dann:** the region's label. Its job, agreed 14:24: it is the only thing visible when the region is closed, she
   decides once because the state persists, and it must carry PROVENANCE, that behind it is a photograph of her own
   printed music showing the same bar, from her source rather than Ilya's drawing. **"As printed" is withdrawn**:
   Fable reads a style word as a view mode, which is the opposite of provenance.
4. **Dann:** the French on the four courtesy messages.
