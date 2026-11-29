# Design r5: the Loupe's aperture, with a positioning rule (QUEUE rows 212, 213, 219)

2026-11-28. Amends r4 (md5 `a76b4ad6`), which Fable returned **DO NOT BRIEF** on with six blockers, narrower than
its r2 verdict, and with the line *"the aperture is the right spine and I would not go back to the slice"*.
**r4 holds the premise, the fault, the measurements and the departures; this file holds what changed.**
**Nothing here is ratified.**

## What Fable's deletion scorecard changed

Two of r4's four claimed deletions were real (the cut's top edge, its tilt clearance) and two were relocations: the
lower edge became the aperture's height, and `systemOfBar` and `barXs` became the positioning. **r5 stops claiming
them as deleted.** And one thing the slice gave free was lost without the desk noticing: **the cut WAS the marker**,
since the frame's ends were the bar's ends (`LoupePrintStrip.svelte:153`). An aperture has no edges that mean
anything.

## 1. THE MARKER MOVES INTO LANE A. Fable's blocker 1

r4 called an unmarked aperture dangerous, then deferred the marker. **A soft marker drawn from the stored bar
extents ships in lane A.** It needs no stamp bump: the extents are already kept (`kept-bands.ts:40`).
Barline-exact extents stay in lane B. **Where a bar has no extent** (a bar of only rests, or an older reading),
**no marker is drawn and the panel's own line carries the claim instead**: it already reads `m. 35 · system 6 of 20`,
seen by the desk in Dann's Chrome 2026-11-27. The marker is the visual twin of a claim Ilya already makes in words.

## 2. THE POSITIONING RULE. Fable's blocker 2, and r4 had one sentence where this is owed

| case | what Ilya does |
|---|---|
| bar has an extent | opens centred on it, at the song's scale |
| bar has no extent | opens at its system's start; no marker; the panel's line names the bar |
| system has no kept band | opens the page at its top, with the courtesy line; **the page still exists** (`KeptSystem.page`, `kept-bands.ts:102`) |
| bar spans a system break | opens on the half `systemOfBar` resolves (`:120-121`), which is the earlier one |
| bar spans a PAGE break | opens on the page holding the bar's first half; the aperture holds one page |
| she steps to the next bar | **position resets, her zoom is kept.** Position belongs to the bar; zoom belongs to her eyes. Today both reset (`LoupePrintStrip.svelte:52`) |
| she has dragged away | **tapping the panel's bar line re-centres on the bar.** It is already on screen and already names the bar |

**"One bar fits" against a constant type size, and this one is HIS, not the desk's to rank.** His words of
2026-11-25 17:50 are *"It needs to be legible and one bar needs to fit in the Loupe"*, and on a wide bar at a legible
size those two cannot both hold. **DESK DEFAULT, his to wave off: legible wins and a wide bar needs a drag for its
last part.** The desk is not writing a floor-versus-ceiling ranking again (his challenge of 13:11); this is the
consequence stated so he can react to it. **How many bars are too wide is NOT ESTABLISHED** and is measurable from
the stored extents.

## 3. THE ZOOM IS TWO CONTROLS ON TWO VALUES, AND THAT IS A DEPARTURE. Fable's blocker 5

**r4's item 8 was false and r3 had it right.** The tap and the pinch write `pinch`
(`LoupePrintStrip.svelte:98-102`, `:91`, `:110`); **the Loupe's plus and minus write a different value**,
`loupeZoom.steps` (`loupe-fit.svelte.ts:44-49`, `Loupe.svelte:2526-2527`), which **also sizes the drawn notes**
(`Loupe.svelte:542`) and spans only 0.51 to 1.95 (`loupe-fit.ts:50-55`). The two multiply
(`loupe-print.svelte.ts:202`).

**Going from a whole page to one bar on a phone needs about eight times. The notes' control spans two.** One value
would either cap the aperture far short of its purpose or make a pinch on the photograph resize Ilya's notation.

**So: the aperture carries its own magnification, and the Loupe's plus and minus keep sizing the redraw.**
**This departs from Dann's JOINING item 14, one zoom for the strip and the notes, under `CONTRACT.md` tether 19.**
The reason of his ruling, that the two halves move together so she can compare them, held when the strip was a small
cut whose zoom was cosmetic. Under an aperture the two surfaces need ranges four times apart. **His to strike.**
**Tap-to-enlarge retires** (agreed in r4): it writes the same value as the pinch from a place with no visible control.

## 4. THE DRAG WOULD CLOSE THE LOUPE. Fable's blocker 4

**On a phone a downward drag of 56 px dismisses the Loupe** (`loupe.ts:203-207`), and the card is
`touch-action: none` (`Loupe.svelte:2593`). Today's strip survives only because it pans sideways
(`LoupePrintStrip.svelte:156-161`). **A two-axis aperture would close the panel under her hand.**

**The rule: a gesture that BEGINS inside the aperture never dismisses the Loupe.** The dismiss stays available from
anywhere else in the card and from Close. **On a desktop a plain wheel over the aperture pans it** and does not
scroll what is behind. Control-wheel keeps its present meaning, magnification.

## 5. THE STATE TABLE, RE-DERIVED FOR AN APERTURE. Fable's blocker 6

**The aperture changes this for the better and r4 carried the slice's table over unthinkingly.** Under a slice, a
system with no band had nothing to show. **Under an aperture the page is still there**, so she gets her picture and
only the positioning is uncertain.

| state | the region |
|---|---|
| no scan behind the song | does not exist (`LoupePrintStrip.svelte:117`) |
| no `OffscreenCanvas` (`band-strip.ts:39`) | does not exist |
| the page is still being fetched | holds its height, says Ilya is finding it. **Long on later pages:** `rasterizePdf` renders pages 1 to n (`page-pdf.ts:143-146`, `:196`) |
| the render failed (`loupe-print.svelte.ts:149`, `:151`) | says Ilya could not open it |
| **Ilya found no words on that line** | **shows the page anyway, unmarked, and says it could not place the bar** |
| the picture cannot be enlarged further | draws it and says so beside it |

**Revised courtesy messages**, English the desk's, **French Dann's**. Message 1 is rewritten because under an
aperture the picture is shown and only the placing fails; message 4 because "your scan" presumes she scanned it and
names her material as the limit (both Fable's).

- **"Ilya could not place this bar on the page."**
- **"Ilya is finding this part of your score."**
- **"Ilya could not open this part of your score."**
- **"This is as large as this picture goes."**

## 6. DEFAULT-CLOSED AGAINST ILYA'S OWN REQUEST TO CHECK. Fable's amendment 3

`arrived()` opens the Loupe itself on the first bar Ilya wants checked (`loupe-print.svelte.ts:165-176`).
**A closed region would hide the witness at the moment Ilya asks her to look at it.** **The rule: when Ilya opens
the Loupe on a bar it has flagged, the region opens with it, for that opening only, and her standing preference is
not changed.**

## 7. A GAIN WORTH RECORDING, Fable's amendment 4

A whole page shows both lyric rows complete, where today's strip clips the lower one on 15 of 16 systems
(r3, measurement 2). **It is therefore the first place a singer can SEE that Ilya transcribed the wrong row**, which
is the fault this project spent 2026-11-27 on. **It raises the obligation at `OPEN.md`, VERSES WRITTEN OUT item 5,
that Ilya name which line it transcribed. The marker claims a bar, not a row.** For lane B.

## Lanes

**Lane A:** the aperture, the positioning rule, the soft marker, drag and zoom with their gesture rules, progressive
disclosure with the flagged-bar exception, the fixed aperture, the scale, the state table, the messages, the label,
and the region's contents. **No stamp bump**, since positioning uses stored bands and extents and the open state is
a preference. **"No barline work" holds only because lane A inherits the 1.5-space lead already in the extents**
(`kept-bands.ts:51`), and r5 says so rather than implying the extents are exact.

**Lane B:** barline-exact extents, the tap-target overlay, naming the transcribed row. **Needs a stamp bump, which
silently re-reads every stored scan and is DANN'S, and it reaches him with its measured cost, which is the desk's to
bring.**

## Open

1. **His phone, once, before a brief:** whether a phone browser holds a 24-megapixel image under a drag and a pinch.
   From the tree: Ilya already keeps each visited page as an encoded blob for the session with no eviction
   (`loupe-print.svelte.ts:57`, `:134-139`), and decodes transiently per cut (`band-strip.ts:40`, `:50`), **so the
   aperture is cheaper in work per bar and dearer in resident memory, about 97 MB while open** (4,400 by 5,500 at
   four bytes a pixel; the renderer's largest page, 11 by 17 inches at 400 dpi, is about 120 MB,
   `page-pdf.ts:52`, `:65-66`). **Fallback if it fails: a half-resolution aperture, which reaches "as large as this
   picture goes" sooner.**
2. **Desk:** how many bars are too wide to fit at a legible size, from the stored extents.
3. **Desk:** how often a page's own resolution binds, across other editions. The cross-edition sweep of 2026-11-28
   failed its instrument check and no figure from it is used.
4. **Dann:** the region's label, carrying provenance (hers, photographic, the same bar). "As printed" is withdrawn.
5. **Dann:** the French on the four messages.
6. **NOT ESTABLISHED, Fable:** whether switching to Corrections keeps the held note (`chooseMode` not read).

## MEASUREMENT 4: "LEGIBLE" AND "ONE BAR FITS" DO NOT ACTUALLY CONFLICT ON THIS EDITION

Taken 2026-11-28 from Nightingale p4's own note positions, by `barExtents`' rule (`kept-bands.ts:61-70`,
`BAR_LEAD = 1.5`, `BAR_TAIL = 4`, `:51`, `:53`). **128 bars. Median width 17.9 staff spaces, maximum 29.9.**

At the measured letter share (1.59) and the 18 px floor, a staff space is 11.3 CSS pixels, so:

| window | staff spaces visible | bars needing a drag |
|---|---|---|
| 320 px | 28.3 | **6 of 128 (5 per cent)** |
| 390 px | 34.5 | **0 of 128** |
| 700 px | 61.8 | **0 of 128** |

**So on an ordinary phone and anything wider, every bar on this page fits at a legible size, and his two conditions
of 2026-11-25 17:50 both hold.** Only on a 320 px phone do five per cent of bars need a drag.

**Section 2's "legible wins and a wide bar needs a drag" is therefore nearly dead letter on this edition, and the
desk is NOT putting the ranking to him.** This is the third time on 2026-11-28 that a conflict the desk constructed
dissolved once a number was measured rather than argued: the first was the floor against the native ceiling
(measurement 3), the second was the letter constant itself (measurement 1).

**Bounds, and they matter:** one edition, 2/4 throughout, 16 systems. A broader metre or a more spacious engraving
gives wider bars, and the 0 per cent would not survive it. **NOT ESTABLISHED on any other edition.**

## `chooseMode` DOES NOT TOUCH THE HELD NOTE, partly closing Fable's last NOT ESTABLISHED

`const chooseMode = (m: LoupeMode): void => void (tween.locked || onmode(m));` (`Loupe.svelte:2257`, read
2026-11-28). It changes the mode and nothing else. **What the parent's `onmode` handler does is still unread**, so
"Corrections opens on the same note" is supported at this line and not yet established end to end.
