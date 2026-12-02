# Code: a carried word counts the folds the reader already made

Written by the desk 2026-12-01 21:4x, from Fable's as-built read of `cloud-lane-93`
(`review-fable-as-built-lanes-93-94_r1_2026-12-01.md`, the one blocking finding) and from the
desk's own reading of the lines on that branch. Lane 93 is BUILT and PUSHED at `ab6d62a7`
and is NOT merged. This lane lands on top of it.

**Branch: cut from `cloud-lane-93` at `ab6d62a7`, not from `Shane`.** `Shane` has moved since
the lane was cut and now carries the merge of `cloud-lane-94` as well.

## What this is for

A singer opens a scanned song. The reader could not seat one of the printed words, and lane 93
exists so that the word's letters reach her Lyrics instead of being thrown away, where she can
see them and put them right. **This lane is about where that word lands.** A word that comes
back in the wrong place is not a repair: she then has two faults to find instead of one, and the
second one Ilya introduced.

## The fault, read on `ab6d62a7`, not run

The reader fuses a vowelless clitic into its host with a no-break space, and that fused pair is
ONE word of the text Ilya writes (`underlay-clitics.ts:128`, the unit's text becomes
`в мир`). Three places count the words of that text, and they do not agree:

1. **The writer counts the pair once.** A left-out word's place is the number of words pushed so
   far (`underlay-words.ts:160`, `:162`), and the page offsets add `page.words.length`
   (`underlay-song.ts:127-128`).
2. **The guard counts the pair once.** `countLyricWords` counts one for each `<lyric>` that is
   `single` or `begin` (`carried-words.ts:66-68`), so the guard at `:79` sees no mismatch and the
   field is written.
3. **The reader counts the pair twice.** `withCarried` adds one more for every no-break space in
   a word's `raw` (`vowel-resolver.ts:352`). Its own comment at `:338-342` says why: the ARRIVAL
   seam fuses a vowelless word into its neighbour after the text was written, so the compensation
   restores the reading's count. **The reader's own fold happens before the text is written, and
   nothing takes it back off.**

**The failing case, traced by hand on those lines.** A page whose text is `в мир` then `дом`,
with a left-out word that stood after `дом`, writes that word's place as 2. At arrival the count
reaches 2 before `дом` is pushed, so the carried word is placed BEFORE `дом` instead of after it.
One word early, and one word earlier again for every fold before it.

**«Средь шумнаго бала случайно,» has such a fold**, so this reaches the song the lane was built
for. NOT ESTABLISHED by execution: no test and no run has exercised it. Step 1 settles that
before anything is changed.

## Step 1: the settling test, and it may end the lane

Beside the tests at `carried-words-ingest.test.ts:151-175`, add a test in the shape of the
`seatPage` tests at `:225-257`: a layout whose `Seams` supplies a `clitics` call
(`underlay-page.ts:110-114`) that calls a vowelless word a proclitic, so the READER folds it,
plus a later token the reader leaves out, taken through `writeLyrics`, `markCarriedWords`, and
`lyricsOf` to her text.

**Expect the carried word to stand where the print put it.** Run the test against
`ab6d62a7` unchanged and report what it prints.

- **If it passes as built, STOP. Write no fix.** Report that the desk's reading was wrong, say
  which of the three counts above does not behave as read, and the lane is MERGE as it stands.
- **If it fails, keep the test and go to step 2.** It is the done-when of the fix.

## Step 2: the fix, only if step 1 failed

`apps/web/src/lib/omr/underlay-song.ts:122-129`. Weight each carried word's `at` by the no-break
spaces standing in the page's words before it, so the place is a count of the words as the
ARRIVAL will read them. **Leave `given` raw**: it is compared against `countLyricWords`, which
counts a fused pair once (`carried-words.ts:79`), and weighting it would make the guard refuse
every song that has a fold.

Keep the test at `:169` passing. It covers the other half of the same seam, where the fusing
happens at arrival rather than in the reader, and the compensation at `vowel-resolver.ts:352` is
right for that half. **A fix that breaks it has moved the error rather than removed it.**

## The sites that count this number (`CONTRACT.md` §4)

The number is "the place of a left-out word among the words of the text Ilya writes". It is
computed at `underlay-words.ts:160` and `:162`, offset at `underlay-song.ts:127-128`, checked
against `carried-words.ts:66-68` through the guard at `:79`, and read back at
`vowel-resolver.ts:345-355`. They depended on agreeing, and the fault above is exactly their
disagreement. Any change names what it does to all four.

## The search this brief ran

`git grep -n NBSP` over `apps/web/src/lib/omr` on `ab6d62a7`: the only writer of a no-break space
into a unit's text is `underlay-clitics.ts:128`; the rest are tests and the constant at `:60`.
`git grep -n "function countLyricWords"`: one definition, `carried-words.ts:66`. Nothing already
weights a place by folds, so this is not work the tree already does.

## Constraints

- Add no line to `apps/web/src/routes/+page.svelte` or `packages/score-parser/src/types.ts`: both
  sit at their ceiling, which lane 93's step 0 proved it could respect.
- Raise no ratchet ceiling. Write no `.bak` file.
- Coin no string a singer reads, and no French. This lane needs neither.
- Change no note's seating and no vowel rule. `CONTRACT.md` section 0.1 binds every path that
  writes text to notes: one vowel per note, no more and no less.
- **NOT ESTABLISHED beats a complete invented answer.**
- House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no
  `simply`, `just`, `easy`, no exclamation marks.

## Done when

1. The step 1 test exists and its result is reported, whichever way it went.
2. If it failed: it passes, and the test at `carried-words-ingest.test.ts:169` still passes.
3. Gate 4 and gate 5 are run on the branch and both figures are reported, with and without scipy
   stated.
4. The report says what the number is at each of the four sites above, after the change.

## What the desk could not establish

- Whether the fault reproduces when run. Step 1 is there to settle it.
- Whether `textOf` keeps an inner no-break space on every path that reads a word's raw (Fable's
  open question).
- What a singer sees for a carried word in the running app. I have not looked, because no build
  of lane 93 exists; this is owed before the lane is walked.
