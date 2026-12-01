# Code: the Loupe says what the bar does not show

r1, written by the desk 2026-12-01 01:5x. NOT SENT. Fable review owed before it
goes to a lane (`CONTRACT.md` section 1 item 19). It carries draft strings in
both languages that are Dann's to rule (`CONTRACT.md` section 7).

Tree: `Shane` at `f96bc638`. Every line below was read by the desk from that tree
this session.

## What this is for

The Loupe shows a singer one bar, large, with the print above it. That is its
whole value and it is also its blind spot: **everything the bar does not contain
is invisible from inside it.** Two things she needs are outside it, and tonight's
walk met both.

**One. A syllable with no note is findable only by reading the whole song.**
Measured in the running app on Dann's Mac, 2026-12-01 01:2x, `localhost:5173`, on
«Средь шумнаго бала случайно,», counted off `.loupe-syl-slot` and its
`is-placed` class: 134 syllables, 119 placed, **15 unplaced, in six runs** spread
across the song. Dann found the first by eye on the walk. Ilya already draws them
grey against black (N.114 ruling 4, Dann 2026-09-07), and she already has the
repair: select the note, tap the grey syllable, which is N.147's inverted Finale
gesture (Dann 2026-09-17). **What she does not have is any way to know they
exist, or where.** Six runs across 91 bars are found by reading the song against
the print, bar by bar.

**Two. A syllable that begins mid-word reads as a word.** Looked at, 2026-12-01
01:15, the Loupe on m. 17: the engraved measure reads «бя  я  у-», with a trailing
hyphen on «у» and nothing before «бя». The print above it reads «те - бя я
у - ви - дѣлъ». Dann, 01:15, transcribed as written: *"When the Loupe offers a bar
whose syllable is mid-word, there should be an initial hyphen to let the user
know that the syllbale is not word-initial, it is mid-word. Cna Ilya do that?
Notice the difference that wouyld make here for a user unaccustimed to Russian,
and who doens' tknow any better than to assume that \"bja\" is a word, as opposed
to tthe very comomon tebja"*. **The singer most helped by the Loupe is the one
least able to recover «тебя» from «бя».**

**SCOPE, narrowed by Dann at 01:18, transcribed as written:** *"I\"M only talking
about how Loupe shows its information."* **Nothing in this brief changes the
page, the underlay, the transcription, or any seating.** Both steps change what
the Loupe draws and says, and nothing else.

## Step 1. The Loupe's own line carries the count, and steps her to the next run

**What she sees.** The line under the aperture that today reads
`m. 17 · system 2 of 12` (`i18n.ts:472`, `loupe.measureTag`) gains a second
clause while any syllable in this song is unplaced: the count, and a control that
takes her to the next run of them. Pressing it moves the Loupe the way the
chevrons do, so she arrives with the bar under the print and the grey syllables in
the row below, and her repair is the tap she already has.

**Why the line and not the strip.** Dann ruled the navigation strip's two ends on
2026-11-30 00:34, chevrons flush left and zoom flush right (`OPEN.md:5489`). A
count is information before it is a control, and the identification line is
already where the Loupe says where you are. **DESK DEFAULT**, his to overrule;
the close of 2026-12-01 early left this one open for the desk to settle at
drafting.

**Where she is sent, and this is the part that needs care.** An unplaced syllable
sits on no note, so it has no bar of its own. For each run of unplaced syllables
in the queue, take the last placed syllable before the run and the first placed
syllable after it. The target bar is the bar of the first sung note after the
earlier of those two that carries no syllable; where there is none, the bar of
the first placed syllable after the run. **Report what the rule returned for each
of the six runs in «Средь шумнаго бала случайно,»**, as a table of run, target
bar, and which arm of the rule chose it. If a run returns no target, say so and
leave that run out of the walk rather than sending her nowhere.

**The queue is already song-wide.** `LoupeSyllables.svelte:25-28` records that the
row is read-only and derived from the transcription on every render; the desk's
count of 134 was taken with the Loupe open on one bar, so the whole song's
syllables are in hand.

**Not this:** the syllable tap. The desk's first proposal repurposed it for
navigation and Dann's question struck it, because N.147 already gives that tap its
meaning. The tap is untouched by this brief.

**Strings, DRAFT FOR DANN, not ratified.** English is the desk's. French is built
from this file's own words: « syllabe » from `loupe.undo.placed` (« syllabe
placée », ratified), « Mesure suivante » from `loupe.stepNext`, and the
`loupe.*` family's shape.

| key | EN draft | FR draft |
|---|---|---|
| `loupe.unplacedCount` | `%n syllables have no note` | « %n syllabes sans note » |
| `loupe.unplacedCountOne` | `1 syllable has no note` | « 1 syllabe sans note » |
| `loupe.unplacedNext` | `Go to the next one` | « Aller à la suivante » |

**Open choices, his:** whether the count reads "have no note" or names the act
(«sans note» against « non placées », where « placée » is the ratified verb in
`loupe.undo.placed`); and whether the control's label says "the next one" or "the
next bar", since the two differ when a run spans a system break. **The desk
recommends "no note", because it describes what she can see on the page rather
than what Ilya did.** No string lands until he rules, and the French is a draft
for his sitting, not a translation to ship.

## Step 2. A syllable that begins mid-word carries a leading hyphen, in the Loupe only

**What she sees.** Where the first syllable drawn in the Loupe's measure continues
a word that began before it, a raised hyphen stands before it, so «бя» draws as
«-бя». The mark is the one the page already uses between syllables: raised, not a
baseline dash (`packages/score-parser/src/staff-renderer.ts:3293-3294`), at the
same half-width and pad (`HYPHEN_HALF`, `HYPHEN_PAD`, `:989-992`). The IPA row
takes the same treatment as the Cyrillic row.

**Why it is absent today, read this session.** The hyphen is drawn between
consecutive underlay entries (`staff-renderer.ts:941`, and `joinsWord` at `:944`,
which reads each event's `syllable.type`). In a full system a word's left-hand
neighbour is always in view, so a leading hyphen never arises. The Loupe renders
one measure alone through `renderSystemSlice` (`loupe-render.ts:26`,
`:81-90`), so its first event can be `middle` or `end` with no previous event in
the slice.

**How.** An option on `StaffRenderOptions` that the Loupe passes and the page
never does: where it is set and the slice's first underlay event is `middle` or
`end`, draw the leading hyphen. **No page call site changes, and a render without
the option draws exactly what it draws today**, proved by a test that renders the
same slice with and without it and compares the strings.

**The mirror case is already built and is the model for the geometry**: a hyphen
at a system's END where the word carries on, `LINE_END_HYPHEN_OFFSET_PX`
(`staff-renderer.ts:1003-1009`, N.155), whose own comment gives the pad and half
the mark. Read it before choosing the leading mark's offset, and say in the report
which of the two offsets you used and why.

**No string, no French.** The hyphen is a notation mark, not text.

**Dann's own ruling that bears on it:** *"I don't want Ilya dropping hyphens"*
(2026-09-14, `OPEN.md:1396`). This adds one the Loupe's slice loses; it removes
none.

## Done when

- With any syllable in the song unplaced, the Loupe's identification line shows
  the count, and the control moves the Loupe to a bar holding, or adjacent to, a
  run of unplaced syllables. Proved by a test over a fixture with a known run.
- With every syllable placed, neither the count nor the control is drawn.
- The report carries the six-run table for «Средь шумнаго бала случайно,».
- The syllable tap's behaviour is unchanged, asserted by a test.
- In the Loupe, a measure whose first underlay event continues a word draws a
  raised hyphen before it, on both the Cyrillic and the IPA row. Proved by a test
  on a slice whose first event is `middle` and one whose first event is `end`.
- A page render is byte-identical with and without the new option, asserted by a
  test that compares the two strings.
- No string ships: the three draft keys are present and unused, or absent, at the
  lane's choice, and the report says which. **The lane coins no French.**
- Gate 4 and gate 5 at their baselines plus the tests this lane adds, with the
  figures in the report. Baselines at this writing:
  `7005 passed | 1 skipped (7006)` with scipy, `913 passed | 5 skipped (918)`.
- `pnpm ratchets` exits 0. **`Loupe.svelte` carries a ceiling and lane 92 moved
  it; read `scripts/ratchets.json` before step 1 and say in the report what spare
  that file has.**
- Type check 0 errors, build exit 0.

## What could not be established

**Whether the send-her-there rule is right on any song but one.** The six-run
table is the test, and it is taken on «Средь шумнаго бала случайно,» alone.

**Whether a run that spans a system break wants one target or two.** The desk's
rule gives one. Dann's walk found «вътре- вогѣмірс- кой» at a system break, so
this case is real and is not measured.

**Whether the IPA row's leading hyphen wants the same offset as the Cyrillic
row's.** The desk read the page's hyphen constants and did not measure the two
rows against each other.

**NOT ESTABLISHED beats a complete invented answer.**

## Constraints

- Create no `.bak` file; the bridge cannot delete one.
- One commit per step, each with its own report section.
- Push the lane branch only. Never `Shane`, never `main`, no pull request.
- Change nothing outside the Loupe's own drawing and its line. No change to the
  page, the underlay, the transcription, or any seating.
- Coin no French. Ship no string without Dann's ruling.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.

## Source

The walk of 2026-12-01 and the measurement above, taken by the desk in Dann's
Chrome. Dann's words of 01:15 and 01:18, copied from `INBOX.md` where they were
transcribed as he wrote them. The navigation strip's ruling, `OPEN.md:5489`
(Dann 2026-11-30 00:34). N.147, Dann 2026-09-17. N.114 ruling 4, Dann 2026-09-07.
