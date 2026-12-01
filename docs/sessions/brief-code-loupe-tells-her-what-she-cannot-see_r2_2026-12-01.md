# Code: a syllable that continues a word carries a hyphen in the Loupe

r2, written by the desk 2026-12-01 02:4x. Fable reviewed r1 and returned SEND
WITH AMENDMENTS (`../sessions/review-fable-lanes-1-and-2_r1_2026-12-01.md`,
md5 `368e5b4c`); its four blocking amendments on this lane are applied, and one
of them halves the brief.

## What r2 changes about r1

**r1 carried two steps and r2 carries one.** Fable's first blocking amendment:
r1 asked the lane both to draw a count on the Loupe's line and to ship no string,
and a lane cannot meet both. **Step 1, the count of unplaced syllables and the
walk to the next run, leaves this brief** and returns as its own once Dann has
ruled its three strings at the French sitting, with the ratified values in it.
Fable recommended that over putting the strings to him first, and the desk took
it, because the hyphen needs no string and no ruling and can ship now. **DESK
DEFAULT.**

**The IPA row is out.** r1 said the IPA row takes the same treatment. It cannot:
the page draws hyphens at one height, `hyphenY = cyrY - 4`
(`packages/score-parser/src/staff-renderer.ts:3309`), taken from the Cyrillic
baseline, so **the IPA row carries no hyphen anywhere in Ilya**, between
syllables or otherwise. **RULED BY DANN 2026-12-01 02:40**, transcribed as
written: *"We fdon't use hyphens in IPA"*. That is a convention of the field, not
a choice about this lane, so it is not the desk's to default and not a question to
put to him again. **Dann's example of 01:15 was the Cyrillic**, which he confirmed
at 02:39: *"I couldn't be bothered opening my Cyrillic keyboard, I was hoiping you
could understand what I mean with Latin charaters."* So «бя», not «ˈbʲa».
**Cyrillic row only.**

**Nothing in `staff-renderer.ts` changes**, because that file stands at 3,413
lines against a ceiling of 3,413. r1 did not name that ceiling. The mark is drawn
by the Loupe on its own render instead.

Tree: `Shane` at `f96bc638`. Every line below was read by the desk from that tree
this session.

## What this is for

The Loupe shows a singer one bar, large, with the print above it. Everything
outside the bar is invisible from inside it, and that includes the first half of a
word.

**Looked at, 2026-12-01 01:15 and again 02:0x**, the Loupe on m. 17 of «Средь
шумнаго бала случайно,»: the engraved measure reads «бя  я  у-», with a trailing
hyphen on «у» and nothing before «бя». The print above it reads
«те - бя я у - ви - дѣлъ».

**Dann, 01:15, transcribed as written:** *"When the Loupe offers a bar whose
syllable is mid-word, there should be an initial hyphen to let the user know that
the syllbale is not word-initial, it is mid-word. Cna Ilya do that? Notice the
difference that wouyld make here for a user unaccustimed to Russian, and who
doens' tknow any better than to assume that \"bja\" is a word, as opposed to tthe
very comomon tebja"*.

**SCOPE, narrowed by him at 01:18, transcribed as written:** *"I\"M only talking
about how Loupe shows its information."* **This lane changes the Loupe's drawing
and nothing else:** not the page, not the underlay, not the transcription, not any
seating, and no string in either language.

**His own ruling that bears on it:** *"I don't want Ilya dropping hyphens"*
(2026-09-14, `OPEN.md:1396`). This adds one the Loupe's one-measure slice loses; it
removes none.

## Why it is absent, read this session

The page's hyphens are drawn between consecutive syllables of one word, in the
drawing loop at `staff-renderer.ts:3314-3330`, over the underlay entries the
renderer placed. In a full system a word's left-hand neighbour is in the same
slice, so a leading hyphen never comes up there. The Loupe renders one measure
alone, `renderLoupeMeasure` calling `renderSystemSlice` for `m, m`
(`loupe-render.ts:85-98`), so its first underlay entry can be `middle` or `end`
with no previous entry in the slice. (`:941` and `:944`, which r1 cited, are
`joinsWord`, the COLUMN SPACER's test that a gap must hold a hyphen, not the
drawing.)

**The mirror case is built and is the model for the geometry:** the hyphen at a
system's end where the word carries on, N.155 at `staff-renderer.ts:3332-3346`,
with `LINE_END_HYPHEN_OFFSET_PX` for how far right of the last syllable's ink its
centre sits.

## The change

**The Loupe draws the mark on the string the renderer returned, and no line of
`staff-renderer.ts` changes.**

**Step 1.** In `renderLoupeMeasure` (`loupe-render.ts:85-98`, 280 lines, no
ceiling), where the measure's first underlay entry that carries Cyrillic has the
syllable type `middle` or `end`, read as the renderer reads it
(`bundle.sylTypePreview` over the file's own type, `staff-renderer.ts:3148`), add
one `<line data-hyphen>` to the returned string:

- at the renderer's own hyphen height, `cyrY - 4` (`:3309`);
- centred `LINE_END_HYPHEN_OFFSET_PX` to the left of that syllable's ink, by the
  renderer's own `leftEdgeOf` (`:3306-3307`);
- with the stroke the renderer's hyphens carry (`:3345`:
  `stroke="#1a1612" stroke-width="1"`), and `HYPHEN_HALF` either side of its
  centre.

The syllable's `x`, `y`, and anchor are read from the string's first Cyrillic
`<text>` (`:3247-3248`), found by its font size, the way `loupe-hold.ts:186` finds
that row. **The string's `viewBox` does not change.**

**Step 2.** Export `estimateCyrillicWidthPx`, `HYPHEN_HALF`, and
`LINE_END_HYPHEN_OFFSET_PX` from `packages/score-parser/src/index.ts` (225 lines,
no ceiling), so the Loupe measures the mark the way the renderer measures its own.
**Measured this session: none of the three is exported today**, so these are new
export lines and nothing else in that package changes.

**Not this.** No change to `Loupe.svelte` (2,992 of 2,992, no spare) and none to
`loupe.ts` (990 against the 1,000-line limit for a file with no ceiling, ten lines
of room). Where the work does not fit in `loupe-render.ts`, it goes in a new
module beside it, not in either of those.

## Done when

- In the Loupe, a measure whose first Cyrillic underlay entry is `middle` draws a
  raised hyphen before it, and so does one whose first entry is `end`. A test on
  each.
- A measure whose first entry is `start` or `single` draws no leading mark.
- **No mark is added to the IPA row.** A test asserts the IPA row's marks are
  unchanged.
- The mark's `x1` is not negative, and the `viewBox` is identical with and
  without the mark. A test asserts both.
- **No file under `packages/score-parser/src` changes but `index.ts`, and there
  only export lines.** The report carries `git diff --stat`.
- A page render is unchanged: nothing this lane does runs on the page's path, and
  the report says which call sites it touched.
- `pnpm ratchets` exits 0. **`staff-renderer.ts` (3,413 of 3,413) and
  `Loupe.svelte` (2,992 of 2,992) have no spare line, and this lane adds none to
  either.** Where it cannot, the lane stops and says which file.
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. **The lane measures both baselines on its own base before
  it starts** rather than taking them from this brief.
- Type check 0 errors, build exit 0.
- **A desk line, not the lane's:** open m. 17 of «Средь шумнаго бала случайно,» in
  the running app after the merge and look at «бя».

## What could not be established

**Whether a leading hyphen has room on every measure.** The mark sits left of the
first syllable's ink, and a measure whose first syllable starts at the clef's edge
may have none. The `x1`-not-negative test is the floor; what the mark does when
the room is tight is NOT ESTABLISHED, and the lane reports the narrowest case it
found.

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Add no line to `staff-renderer.ts` or `Loupe.svelte`, and raise no ratchet
  ceiling. Stop and say so instead.
- Coin no string and no French. This lane needs neither.
- Change nothing outside the Loupe's own drawing.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## What left this brief, and where it went

**The count of unplaced syllables and the walk to the next run** are their own
brief, not yet written, held until the French sitting rules its three strings. The
design as it stood in r1, plus Fable's blocking amendment 4, which replaced the
desk's target rule with one that reads `pairings` and skips a note already
decided, is recorded in `../sessions/review-fable-lanes-1-and-2_r1_2026-12-01.md`
and is the starting point for that brief. **The measured ground stays true:** 134
syllables, 119 placed, 15 unplaced in six runs, taken in the running app
2026-12-01 01:2x.

## Source

Dann's words of 01:15, 01:18, and 02:39, copied from `INBOX.md` and from the
session. Fable's review of r1,
`../sessions/review-fable-lanes-1-and-2_r1_2026-12-01.md` (md5 `368e5b4c`), whose
four blocking amendments on this lane are applied. The plan,
`../sessions/plan-desk-what-the-singer-can-put-right_r1_2026-12-01.md`
(md5 `194235ca`). N.155, N.147, and N.114 ruling 4.
