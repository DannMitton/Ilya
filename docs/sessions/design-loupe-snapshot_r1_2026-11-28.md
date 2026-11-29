# Design r1: what the Loupe shows, and how it is scaled (QUEUE rows 212, 213, 219)

2026-11-28. Worked out between Dann and the desk on 2026-11-27 17:20 to 2026-11-28 12:53, from his report of
2026-11-27 00:54: *"the verbatim clip of the active measure in Loupe is still wrong, I want to see the musicla staff
anf tet underlay but we are still getting a weird inappropriate zoom"*. **Nothing here is ratified.** Dann's own
words are quoted where they carry a decision; everything else is the desk's and his to strike.

## The premise, his, 2026-11-28 12:53

*"my thought is the user will mostly look at their score with Ilya as a consult rather than a primary source"*.
The singer has her own score open in front of her. **The Loupe is a second opinion, not a replacement for her page.**
The strip owes her enough to orient and confirm, with magnification available for the rare forensic case. It does not
owe her a reading copy of the print.

## What a singer meets today, looked at by the desk 2026-11-27 17:3x

Nightingale page 4, bar 35, system 6, Loupe open in Dann's Chrome. The top of the panel holds a cream strip reading
«оъд_ на» with «lau _ sehe» under it, magnified until the paper's pixels are square blocks. No staff, no notes, no
barline. Two lyric rows, one of them the German translation. Below it Ilya's own redraw of the same bar is clean and
legible.

**The fault is the content, not the dimensions** (Dann 2026-11-27 21:03: *"I would argue that there was more going on
than the dimensions, it was the absurdity of the content; the samples are useless"*). A crop holding no note cannot
answer the question a singer opened the Loupe to ask, at any scale. **And it is worse than empty, because it is a real
photograph of her real page, so a glance at it feels like checking.**

## Why it is cut that way, read from the tree 2026-11-27

1. The strip's top edge is the lyric band's top (`apps/web/src/lib/omr/kept-bands.ts:132`).
2. The band's top is 1.5 staff spaces BELOW the voice staff's bottom line (`underlay-band.ts:27`, `:98`).
3. **That band exists to feed the OCR**, for which the staff is noise. The reading kept it, and the Loupe cut its
   strip from what was already stored. **The singer's panel inherited the recognizer's crop.** Two consumers, one
   crop, shaped for the one that does not want to see notes.

## The design

1. **The cut.** The strip runs from above the voice staff, with clearance, down through the Russian line, so the note
   and its word arrive together.
2. **The extent is one system.** Measures in the same system share a snapshot: sixteen slices on Nightingale page 4
   instead of about a hundred and thirty. Dann 2026-11-27 17:36: *"fewer bespoke slices and one system or measures
   stand for all the the individual measures it corresponds to, in addition to proving some musical context"*.
3. **Navigation stays by note.** The arrows walk syllables; the window follows the marked note within the system's
   slice and crosses into the next slice on its own. **No second kind of button, and both halves of the panel stay
   locked to the same syllable.** (The desk's critique of a system-stepping arrow, accepted by Dann 17:36.)
4. **The aperture is fixed** on each of desktop and mobile, and stops resizing to its content.
5. **The scale is fixed by a measured legibility floor, not by fitting content to the aperture.** One scale for every
   snapshot on a page, so type is the same size whichever system is open; a short system sits with paper either side
   rather than swelling to fill the frame. **Fitting content to a box is the mechanism that produced the fault**, and
   doing it per system instead of per bar would reappear as type that changes size between systems: the closing
   system at bar 18 is about a third the length of bar 4's.
6. **Ilya marks the active bar inside the snapshot.** The singer never counts barlines to find her measure
   (`CONTRACT.md` tether 8: never ask him to find one thing among several). Desk amendment to Dann's 17:35
   *"I think it is fair to expect the user to be able to locate their measure in the system snapshot"*, offered
   because Ilya already holds each bar's extent and the marker is nearly free.
7. **Zoom moves the content inside the fixed aperture and never resizes the panel.** Dann 12:52: *"Yes!... The
   aperture stays fixed and the zoom moves the content inside it rather than resizing the frame."* **The floor is the
   minimum and zoom only goes up from it**; Ilya never offers a view smaller than readable. Pinch on touch, and the
   step buttons on both, because a stepped control is more reliable when a pinch would compete with the scroll that
   moves the window along the system. Dann 12:53: *"Zoom is my hedge against legibility"*.
8. **Aperture height about twelve staff spaces** (staff, the IPA row, the Russian row, clearance). DESK DEFAULT,
   reversible, his to overrule.

## What this departs from, named under `CONTRACT.md` tether 19

**Dann ruled on 2026-11-25 18:08 that the clip is cut barline to barline.** This design cuts by SYSTEM and marks the
active bar inside it. The reason of his ruling, that a singer is checking one measure, is kept and is served by the
marker; what changes is the extent, because the evidence crosses barlines (extenders, slurs, hyphenated words, and
the rightward cascade when one vowel is misseated) and because sibling measures then share one slice. **Dann proposed
the system extent himself on 2026-11-27 17:35 and 17:36.** His to strike.

## What it costs, read from the tree 2026-11-27

- **The staff's position needs no new stored field and no re-read of saved scans.** The band keeps the system's staff
  space as a fraction of page height (`kept-bands.ts:14-19`, `:80`), so the staff's bottom line is the band's top
  minus 1.5 spaces and its top line four spaces above that. This is the same inversion the desk used to measure the
  seating offsets on 2026-11-27.
- **Marking the active bar needs no new data:** each bar's horizontal extent is already kept (`kept-bands.ts:61-70`).
- **The slice can be cut live when the Loupe opens**, because the scan is kept byte for byte beside the reading
  (`kept-bands.ts` header; `CONTRACT.md` §8, the second exception).
- **Today's zoom grows the panel.** Observed by the desk in Dann's Chrome 2026-11-28 12:5x: the Loupe's foot carries
  minus and plus step buttons, and pressing plus enlarged the content AND widened the panel. **NOT ESTABLISHED
  whether those buttons also scale a print strip**: the song open at the time was a MusicXML import with no scan, so
  the panel held only Ilya's redraw.

## Open, and neither is the desk's to settle

- **The legibility floor is a number from a measurement**, not a choice (Dann's ruling of 2026-11-25 17:50). The
  aperture's width on each device falls out of it. **And nothing will ever tell us the floor is wrong**, because Ilya
  collects no usage (N.197), so a singer reaching for the zoom to begin reading would be invisible. The measure is
  worth doing properly rather than quickly.
- **How the active bar is marked against the rest of the system is taste, and it is Dann's.**
