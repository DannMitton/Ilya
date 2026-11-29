# Design r3: what the Loupe shows, and how it is scaled (QUEUE rows 212, 213, 219)

2026-11-28. Supersedes r2 (md5 `8a0bbf64`), which Fable returned **DO NOT BRIEF** on, narrower than its r1 verdict.
**Nothing here is ratified.** Dann's words are quoted where they carry a decision; everything else is the desk's and
his to strike.

## Two measurements taken 2026-11-28, and both change the design

**1. THE TREE'S LETTER CONSTANT IS ABOUT HALF THE MEASURED HEIGHT.** On Nightingale p4 (Jurgenson, 16 systems,
staff space 19.25 px), from the verified by-eye key: **the printed Cyrillic row's body, top to baseline, measures
1.38 to 2.08 staff spaces, median 1.59.** `LETTER_OF_SPACE = 0.80` (`loupe-print.svelte.ts:189`) is marked JUDGEMENT
and is roughly half that. **NOT ESTABLISHED whether the constant means body height or x-height**, which decides
whether this is a factor-of-two error or a definition mismatch; it is read before any floor is set. Either way the
floor has been computed from an unmeasured number that does not match what is on this page.

**2. TODAY'S STRIP CLIPS THE WORDS IT DOES SHOW, ON 15 OF 16 SYSTEMS.** The strip runs five staff spaces from the
band's top (`kept-bands.ts:116`, `:132`). **The lowest printed lyric row's bottom sits 4.66 to 5.97 spaces below the
staff's bottom line, median 5.76.** So the panel is cutting the bottom off the second lyric row almost everywhere.
This is a second content fault, independent of the missing staff, and it was never reported because the strip is
illegible enough that nobody could see it.

**These settle Fable's open lower-edge question with a number: the slice runs from above the staff to at least six
staff spaces below the staff's bottom line on this edition.** Both figures are one edition, n=1 for the convention.

**A cross-edition sweep was attempted and ABANDONED: the instrument failed.** A detector built to find lyric rows
below each staff on ten staged pages returned its own window edges (every page reported a first row 0.15 to 0.20
spaces down and a deepest row at 8.9, which are the window's own bounds), and two pages found no staves at all. No
figure from it is used. The cross-edition measure needs the band data, which exists only for p4.

## The premise, his

*"the user will mostly look at their score with Ilya as a consult rather than a primary source"* (12:53), and
(12:55) *"the snapshot is there to give the user agency over deciding whether Ilya has correctly parsed the passage
or not. We provide Correctio[n]s [for] this purpose and the onscreen snapshot is a courtesy"*. Her own page is the
authority. The snapshot owes her a verdict, not a reading. **The route from the doubted syllable to Corrections
belongs to this design**, and r3 does not yet specify it: Corrections is a mode of the Loupe
(`Loupe.svelte:2239`, Fable's grep), so a route may already exist and is read before a brief.

## THE FLOOR AND THE CEILING WERE NEVER DANN'S, AND r2 HANDED HIM A DILEMMA THE DESK BUILT

Dann 2026-11-28 13:11, transcribed as written: *"I couldn't care less about declaring floors or ceilings so I
dbloubt that ruling was mine? Sounds more like another ruling you imposed when you posed an engineering question to
this non-programmer"*. **He is right.** His words of 2026-11-25 17:50 are *"It needs to be legible and one bar needs
to fit in the Loupe"* and nothing else. The numbered floor, the never-past-native rule, and r2's ranking of one over
the other are all the desk's. `OPEN.md` is relabelled accordingly. **What is his: legible, and one bar fits. The
desk decides how, measures it, and shows him the result.**

**So r2's item 6 is withdrawn as a ruling and restated as a desk default.** Where enlarging to a legible size would
exceed the scan's own pixels, Ilya draws at the scan's resolution and says the scan is too coarse to show larger, in
a musician's words, **and still draws the picture**, because withholding it leaves her worse off than a small sharp
one. Fable's objection stands and is recorded: where the ceiling binds, the zoom has no travel, so his hedge has no
room exactly where he needs it. **How often the ceiling binds is measurable on the stored scans and is not yet
measured.**

## The design

1. **Progressive disclosure** (his, 12:58). The snapshot sits in a region below the panel's head, closed by default,
   the open state persisting across openings. **DESK DEFAULT, labelled: persistence is a new stored preference**;
   zoom is held per session and never stored today (`loupe-fit.svelte.ts:8`, Fable's grep). His words end in a
   question mark and say "between windows"; r2 read them as a ruling and r3 does not.
2. **The cut.** From above the voice staff, with clearance for tilt, ledger lines, and slurs, down to **at least six
   staff spaces below the staff's bottom line** (measurement 2). The staff's bottom line is read at the centre column
   only (`underlay-band.ts:96-98`) and the page is not deskewed (`metre-windows.ts:23`, `:229`), so clearance absorbs
   slope across a page-wide slice. The band spans the page width (`underlay-band.ts:103`), so the clef and key arrive
   free at a system's start, **in the slice though not necessarily in the window** (Fable's amendment 2).
3. **The extent is one system** (his, 2026-11-27 17:36).
4. **THE TAP TARGETS, his, 2026-11-28 13:11**, transcribed as written: *"maybe it would be wise to overlay a layer of
   targets that corresponds to the smallest printed quantized value for the bar?... In 4/4, the bar a melody with the
   shortest value of an eighth note in it would mean eight targets in the overlay. A single whole note, one. Two half
   notes, two. Tuplets verbatim."* **Desk amendment, accepted by him 13:15: one target per PRINTED EVENT, note or
   rest, rather than per quantized slot**, which gives the same counts in all his examples, keeps tuplets verbatim,
   avoids a bar with one short value subdividing the whole bar at that resolution, and places each target where the
   print spaced it (`CONTRACT.md` §0.2). **This is what closes Fable's remaining blocker 1:** every position in a bar
   becomes tappable, rests included, so the Loupe has an anchor wherever he enters, and `barXs`, which is derived
   from sounding notes and is absent on all-rest bars (`underlay-prepare.ts:211`, `kept-bands.ts:63-67`), stops being
   the window's only anchor. **NOT ESTABLISHED: whether the overlay lives on the drawn page, in the Loupe, or both,
   and whether page-scale targets can meet the 44 px touch floor (N.55b).**
5. **The window follows the BAR**, not the note, with a stated fallback where a bar has no extent: the nearest
   earlier extent, else the system's start, opened with a lead-in that absorbs the 1.5-space error. **"Guaranteed to
   open on the active bar's left bound" is struck** (Fable). Fable's tether-19 condition for departing from the
   18:08 barline ruling is therefore met in lane B and not in lane A, and this design says so.
6. **One scale for the song**, in CSS pixels per staff space (`spacePx` already exists per strip,
   `loupe-print.svelte.ts:152`). **Unresolved and owed: what gives way when a per-page ceiling collides with a
   song-wide scale.**
7. **Zoom moves content inside the fixed aperture and never resizes the panel** (his, 12:52). **Owed before a brief,
   and the desk's not his:** the Loupe's minus button against "zoom only goes up", tap-to-enlarge
   (`LoupePrintStrip.svelte:99-102`), and JOINING item 14's one-zoom-for-both.
8. **The label.** r2 drafted "As printed"; Fable reads it as possibly a print-styled redraw and as asserting
   fidelity. Alternative draft: **"From your scan"**. Taste, and his.

## Still open after r3, in the order it has to happen

1. Read whether `LETTER_OF_SPACE` means body height or x-height, which decides measurement 1's meaning.
2. Measure how often the scan's own resolution binds before a legible size is reached, across the stored scans.
3. Desk: the non-picture states Fable listed, none of which r2 covered: page render pending
   (`band-strip.ts:12-14`, `:61`), render or cut failure (`loupe-print.svelte.ts:149`, `:151`), no `OffscreenCanvas`
   (`band-strip.ts:39`), the too-coarse state, **and the persisted-open region vanishing mid-walk on a system with no
   band, which is a height change she did not cause.**
4. Desk: the to-check row inside the strip's container (`LoupePrintStrip.svelte:134-143`, `:62-68`) and its
   self-opening (`loupe-print.svelte.ts:165-176`), which a closed region would hide. **The 2026-11-04 13:52 ruling
   that the print is shown for every bar of a scanned song (`band-strip.ts:3`) is superseded by default-closed and
   is added to the departures below.**
5. Desk: read the Corrections mode and specify the route.
6. Dann: the label, then its French.

## Departures from Dann's own rulings, under `CONTRACT.md` tether 19

2026-11-25 18:08 (barline to barline), 18:10 (arrows walk measures), 17:50 rule 1 as the desk worded it (one bar
fits), 18:14 (one-measure clip), and **2026-11-04 13:52 (the print shown for every bar), newly named here.**
**Lane A ships the repair with no barline work and no stamp bump; lane B defers the active-bar marker** and is where
barline-derived extents and the stamp bump live, the latter being Dann's since it re-reads every stored scan.

## MEASUREMENT 3, 2026-11-28: THE FLOOR-AGAINST-CEILING CONFLICT IS AN ARTIFACT OF THE WRONG CONSTANT

`LETTER_OF_SPACE`'s own comment reads *"A lyric letter's height as a share of the staff space (x-height to
ascender). JUDGEMENT, not measured."* (`loupe-print.svelte.ts:188-189`, read 2026-11-28). **That is what
measurement 1 measured, so 0.80 against a measured 1.59 is a factor-of-two error and not a definition mismatch.**

`stripScale` (`:197-203`) computes `letters = LETTER_OF_SPACE * spacePx * (windowPx / stripWidth)`, then
`open = MIN_LETTER_PX / letters` on a phone, then `scale = min(native, max(1, open * zoom * pinch))` with
`native = stripWidth / windowPx`. **A letter share that is half the truth makes `letters` half, so `open` doubles.
On a phone Ilya has been magnifying about twice as far as its own floor asks for.** That is a second magnification
fault, distinct from the desktop one, where `open` is 1 because the floor is gated on `o.phone` and the strip is
simply drawn to the panel's width.

**Run on p4's figures (staff space 19.25 px, page-wide slice 4400 px, median bar about 550 px):**

| case | assumed 0.80 | measured 1.59 |
|---|---|---|
| system slice, 320 px window | needs 16.1x, cap 13.8x, **ceiling binds** | needs 8.1x, cap 13.8x, floor reachable |
| system slice, 390 px window | needs 13.2x, cap 11.3x, **ceiling binds** | needs 6.6x, cap 11.3x, floor reachable |
| system slice, 700 px window | needs 7.4x, cap 6.3x, **ceiling binds** | needs 3.7x, cap 6.3x, floor reachable |
| one bar, 320 px window | needs 2.0x, cap 1.7x, **ceiling binds** | needs 1.0x, floor already met |
| one bar, 390 px window | needs 1.7x, cap 1.4x, **ceiling binds** | letters already 21.7 px at scale 1 |

**So the ceiling binds in five of six cases on the wrong constant and in none on the measured one. The dilemma r2
handed Dann was manufactured by a bad number, not by a real tension**, which is the second half of his challenge of
13:11 and strengthens it.

**Two consequences for the design.** (1) The too-coarse state is rare on this edition rather than routine, so the
desk's default of drawing at native and saying so costs little; how often it binds on other editions is still NOT
ESTABLISHED. (2) **The system extent is viable on a phone:** at the measured share a 390 px window holds about 34
staff spaces, roughly the active bar with a little either side, which is the context the extent exists to give.

## THE ROUTE TO CORRECTIONS ALREADY EXISTS, AND THE DESIGN'S JOB IS NOT TO BREAK IT

Read 2026-11-28. **Corrections is a MODE of the Loupe, not a separate place:** `MODES = ['syllables', 'corrections']`
(`Loupe.svelte:2239`) and the foot carries a pill for each (`:2511`, `:2260`). The desk saw both pills at the panel's
foot in Dann's Chrome this session. **So a singer who doubts a syllable in the snapshot reaches Corrections with one
tap, on the same note, without leaving the panel.** r2 called this an unmet obligation; it is met. **The design's
obligation is narrower and is now stated: the mode pills sit OUTSIDE the disclosure region and are never hidden by
closing it.** They do today, being in the Loupe's foot rather than the print block.

## WHAT THE DISCLOSURE REGION MAY AND MAY NOT CONTAIN, settling Fable's blocker 5

**Read 2026-11-28, `LoupePrintStrip.svelte`:** the whole print block is gated on `bar !== null &&
loupePrint.hasScan()` (`:99`), so **a song with no scan already renders nothing**, which is the honest absence the
design wants and is not new work. **But the to-check row is INSIDE that block** (`:120-143`): the Previous and Next
step buttons over the bars Ilya itself flagged, the "Fill from the poem" action, and the hidden focus twin that takes
focus when the Loupe opens itself (`:62-68`, with `loupe-print.svelte.ts:165-176`).

**So the rule: the disclosure region holds the picture and nothing else.** The to-check row, its focus twin, and the
mode pills live outside it and survive a closed region. **A closed region must never cost a singer the ability to
walk the bars Ilya has flagged**, which is what folding the component wholesale into it would do. Fable found this;
the desk had not read the component.

## EVERY STATE WHERE THERE IS NO PICTURE, and an empty frame is not one of them

**Fable's "nowhere does an empty frame appear" objection is upheld against r2, from the code.** `.print` renders
whenever there is a bar and a scan, and the `<img>` is guarded separately by `{#if strip}` (`:107`), so a null strip
draws an empty box today. The design states an outcome for each, and **none of them names her scan, her page, or her
song as the problem**:

| state | where | what the region does |
|---|---|---|
| no scan behind the song | `:99`, already true | the region does not exist |
| the system has no kept band | `strip` resolves null | the region is offered but says the page was not photographed here; it never draws an empty box |
| the page render is pending | `band-strip.ts:12-14`, `:61` | the region holds its height and says it is fetching the page, so nothing jumps |
| render or cut failed | `loupe-print.svelte.ts:149`, `:151` | as for no kept band |
| no `OffscreenCanvas` | `band-strip.ts:39` | the region does not exist, as for no scan |
| the scan is too coarse to enlarge | measurement 3 | the picture is drawn at the scan's own resolution with one line saying it cannot be shown larger |

**The height question Fable raised is answered by the row above: the region keeps its height across all of them.**
A region that vanished mid-walk when she stepped onto a system with no band would be a height change she did not
cause, which is the behaviour this design removes.

## OPEN ITEMS CLOSED BY THIS PASS

r3's list of six is now four: item 1 (the constant's meaning) is read and answered; item 5 (the route to
Corrections) is read and needs no design. **Still open: how often the scan's resolution binds on other editions; the
three zoom affordances (tap-to-enlarge at `LoupePrintStrip.svelte:95-102`, the pinch, and the Loupe's plus and minus)
and whether they are one control or three; the song-wide scale against a per-page ceiling; and Dann's label with its
French.**

## THE COURTESY MESSAGES. Asked for by Dann 2026-11-28 14:16; the wording approach ratified 14:17

**His ask, transcribed as written:** *"can we share that with the user in a squircle courtesy message in that space?
E.g. this measure has no snapshot because the source file was a [x, y, z], not a .pdf, scan, or photograph."*

**Desk amendment, accepted by him 14:17 ("Yes to your instincts on the wording"), on two grounds.**

**(1) The message appears only where the absence is LOCAL.** A song imported as a music file has no photograph for
any bar, so that message would sit in the region on every bar of the piece, which is the mark that appears on
everything and therefore says nothing (`CONTRACT.md` §8, his own rule). **There the region does not exist at all**,
which is already this design and already what `LoupePrintStrip.svelte:99` does. A message is drawn only where the
rest of the song does have pictures and this one does not, so the absence is surprising and worth explaining.

**(2) No file format in a singer's sentence.** "The source file was a .musicxml" is the code talking
(`CONTRACT.md` §5, his rule of 2026-11-19, said three times). The sentence names what she can see.

**Four English drafts, the desk's. THE FRENCH IS DANN'S.** None names her scan, her page, or her file as the
problem, and the first three put the failure on Ilya where it belongs.

| state | English draft |
|---|---|
| the system has no kept band | **"Ilya did not find the words on this line, so there is nothing to show here."** |
| the page is still being fetched | **"Ilya is finding this part of your score."** |
| the render or the cut failed | **"Ilya could not open this part of your score."** |
| the scan is too coarse to enlarge | **"This is as large as your scan goes."** |

**The fourth is shown BESIDE the picture, never instead of it**, since withholding a small sharp picture leaves her
worse off than showing one (measurement 3 makes this state rare on this edition).

**Not settled: whether the messages take the squircle** Dann named. The squircle is Ilya's marker for an active
syllable, so reusing it for a courtesy line may read as a mark on the music rather than a note to her. Desk flag,
not resolved, and it is taste.

**Carried: "page" is reserved for the Paper** (`CONTRACT.md` §1 item 6a), so none of these says "page" of the scan;
they say "your score" or "this line".

## THE THREE ZOOM AFFORDANCES BECOME TWO CONTROLS ON ONE VALUE. DESK DEFAULT, his to overrule

**Read 2026-11-28.** Three things write to the magnification today and they multiply into one number in
`stripScale`'s `open * zoom * pinch` (`loupe-print.svelte.ts:203`):
1. **Tap to enlarge** (`LoupePrintStrip.svelte:95-102`): a tap sets `pinch` to 2 and a second tap returns it to 1.
2. **The pinch itself**, by pointer events, and by control-wheel on a trackpad (`:103-115`).
3. **The Loupe's plus and minus**, shared with the notes under Dann's JOINING item 14.

**Three ways in, no visible state, and they multiply.** That is the unpredictability this design exists to remove:
a singer cannot tell what the panel will look like when it opens, because two of the three are invisible and one of
them is written by an ordinary tap.

**The decision: one magnification value, two controls, and the tap retires.** Pinch on touch and the plus and minus
everywhere; both move the same number, and the number is visible in neither today, which is acceptable because the
floor now makes the opening view readable without touching it. **The tap goes** because it writes the same value
from a third place with no control to see, and because a tap inside a picture is better spent on nothing at all than
on a hidden toggle.

**Dann's JOINING item 14 stands and is not departed from:** one zoom for the strip and the notes. Under the fixed
aperture that becomes a reason rather than a constraint, since she is comparing the two halves and they should move
together.

## THE SONG-WIDE SCALE AGAINST A PAGE'S OWN LIMIT. DESK DEFAULT, his to overrule

**The conflict Fable named:** one scale for the song keeps type from jumping between pages, but each page has its
own resolution limit and a coarse page may not reach the song's scale.

**The decision: the song-wide scale is a TARGET, not a floor on every page.** A page that cannot reach it draws at
its own limit and says so, with the fourth courtesy message. The other pages keep the song scale.

**The cost, stated rather than hidden:** type does jump on that one page. The alternative is dragging every page
down to the worst page in the song, which makes a whole score less legible because one sheet was scanned badly.
**Measurement 3 says this is rare on the one edition measured; how rare on others is still NOT ESTABLISHED**, and if
it turns out common the decision is worth revisiting rather than defending.

## OPEN AFTER THIS PASS: TWO, AND ONE IS DANN'S

1. **Desk:** how often a page's own resolution binds before a legible size, across the stored scans and other
   editions. The cross-edition sweep of 2026-11-28 failed its instrument check and no figure from it is used.
2. **Dann:** the region's label, "As printed" or "From your scan" or his own, then its French. The four courtesy
   messages above are drafted in English and their French is his.

**Everything else Fable raised against r1 and r2 is now answered in this file.**
