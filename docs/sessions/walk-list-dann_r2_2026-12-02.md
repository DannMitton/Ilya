# Walk list for Dann, r2, 2026-12-02 (the split)

Supersedes `walk-list-dann_r1_2026-11-04.md`, which walked every control. This one walks only
what the nine open group A items of `plan-desk-road-to-the-walk_r2_2026-12-02.md` do not change,
so every stop can be struck off and none is paid for twice.

**The cut is by QUESTION, not by screen. DESK DEFAULT, Dann's to overrule.** A screen-level cut
puts almost everything in group D, because A7 and A8 change the staff and the staff is on every
MELODY screen. A question is walkable when no open group A item changes the thing it asks about.

**Build:** `61b2233e` (N.253), the newest READY `Shane` deployment, served at
`https://ilya-git-shane-dannmittons-projects.vercel.app/`. `Shane` is at `8a50a784` (N.254),
which is documents only, so nothing a singer sees has moved since that build.
Never walk `ilya.dannmitton.com`; it serves a 2026-09-21 build off `main`.

**Songs named below were measured in Dann's own library, read-only, 2026-12-02.**

---

## THE SHORT WALK: six stops

### Mac, Chrome

**1. The Drawer's order (lane 54, N.201).**
Look for: REPERTOIRE first, and that it folds. ANALYSIS as its own band, with NOTATION as its
first row. Tap a word on the page: ANALYSIS opens.
Stable because: no group A item changes the order of the bands. A2 changes the drawer's own
handle word (`i18n.ts:237`), which is one word and not the order.

**2. A key change on MELODY (lane 50, N.192).**
Song: **3. Средь шумного бала**, which changes from two sharps to three (`<fifths>` 2 and 3,
measured). **song2** is a bigger change if you want one, three sharps to one flat.
Look for: a key change drawn at the bar where the print changes key. Before lane 50 only the
first key was drawn.
Stable because: A7 changes accidentals inside a bar and the key card in Corrections, not whether
a key change appears.

**3. Grace notes on MELODY (lane 50, N.187).**
Song: **со ло нен мо**, which carries 42 of them (measured).
Look for: they are drawn, and the bar still adds up without counting them.
Stable because: A7 and A8 change accidentals and slur arcs, not whether a grace note is drawn.
**Do not judge collisions here.** Three grace engraving collisions already owe a brief, and the
tie through a grace notehead is group A's conditional item.

**4. A strophic song on MELODY (lane 56).**
**No song in the library is strophic** (every stored reading carries one lyric verse and no
repeat, measured). Drop this file:

`~/Desktop/ilya-rewrite/packages/score-parser/src/fixtures/strophic-volta.musicxml`

It has two verses, two repeats, and four endings.
Look for: the verses come out in the order they are sung, and the volta endings go where the
print puts them.
Stable because: A7 and A8 change the marks on the staff, not which bar follows which.

### iPhone

**5. The take, three iOS questions (lane 59).**
Look for: a second take works after a first (does iOS suspend the held audio context between
takes); whether the ticks sound while capture is live; whether a tap on the chart registers at
all (a click on a transparent SVG rect in iOS WebKit).
Stable because: A1 moves where the microphone prompt sits; it does not touch any of these three.

**6. The take, the permission prompt (lane 59, the fourth iOS question).**
Look for: where the microphone prompt lands, and whether the first take survives it. If the
prompt sends the page to hidden, `visit.ts:68-72` cancels that take.
**This one is walked now on purpose, and it is not double payment.** A1's microphone default is
the proposed repair for prompt timing; this look is the evidence that shapes it rather than the
thing it undoes.

---

## HELD IN GROUP D, each with the item that holds it

| owed screen | held by |
|---|---|
| Lane 60, the VOICE pane | A1 (voice-type row, preview staff, octave start), A2 (`voice-pane.ts:15` draws the placeholder line) |
| Lane 61, Describe your voice; What INSIGHTS shares, and how | A1 (the intro line, `IntakeScale.svelte:24`, the lede) |
| Lanes 52 and 55, the recorder and the Calibrate screen | A1 (the vowel sheet's legend), A5 (the far-off card is drawn at `CalibrationWizard.svelte:865-866`) |
| Every INSIGHTS screen | A2 (`InsightsPane.svelte:62`), A9 (`analyze-per-verse.ts:36` has no caller, so a multi-verse song reports verse 1) |
| Lane 69's French, MELODY with no score | A2 (`belowCoreText` through `melody/profile-status.ts:12`) |
| Corrections' cells and the key card, inside lane 50 | A6 (the four singer's marks), A7 (N.190) |
| The Loupe | A3 (the mid-word hyphen), A4 (row E) |
| MELODY's slurs and accidentals | A7, A8 |

---

## NOT HIS, AND THE DESK IS TAKING THEM BACK

`SCHEDULE.md` §7's own line reads: *Dann: the walks a singer's eye needs; the desk does format
and print.* So these three leave his list: print in English, print in French, and the French
INSIGHTS print. They are the desk's and they are owed.

---

## ONE THING SEEN WHILE LOOKING, NOT A WALK STOP

On INSIGHTS page 1 of 6, the footer sets the version as `2026B` in small capitals where the
citation form is `2026b`. That is QUEUE row 209, open with no lane, ruled 2026-11-25 17:20.
It is visible on every page of every document, in both languages.

---

## WHAT THE RECORD GOT WRONG, CORRECTED HERE

- `QUEUE.md` carries `cloud-lane-48` as NOT in `Shane`. All ten owed lanes (48, 50, 52, 54, 55,
  56, 59, 60, 61, 69) are ancestors of `Shane`, measured 2026-12-02.
- `OPEN.md`'s desk default cites `voiceIntake.notSure` at `i18n.ts:2201`; it is at `:2213`.

---

**ADDED 2026-12-03 00:3x, ONE CHECK, NOT A SCREEN. Row 137, and Dann asked for it himself:** *"Am I correct in assuming thatb the user always has manual control and can overwrite what ism, until they ratify it, suggesstion text for the filename? Is the user's agency still protected this way?"* (transcribed from the live thread, not a grep).

**What to do:** with a song open, print or save one page and look at the save dialogue before confirming. **What to report:** whether the proposed name is an editable field, and what the browser did to the spaces, the dashes and the parentheses.

**Why it is yours and not a gate:** Playwright cannot drive an operating system's save dialogue, and the desk will not open a print dialogue through browser automation because a modal freezes the session. `brief-code-row137-page-name_r3_2026-11-27.md` marks it NOT ESTABLISHED in its own words: *"What any browser proposes from `document.title`, what it does to `/`, `:` or length, and whether it reads the title when the dialogue opens or when the file is saved."*
