# Code: a carried word counts the folds the reader already made

r2, written by the desk 2026-12-01 21:5x, applying all three blocking amendments of
`review-fable-brief-carried-word-place_r1_2026-12-01.md` (md5 `3d5e9440`) and four of its
non-blocking ones. r1 (md5 `b521266817e8528d9049a2b35d3080d3`) is superseded: **its step 1 test
could have passed with the fault still on the page.**

**Branch: cut from `cloud-lane-93` at `ab6d62a7`, not from `Shane`.** Lane 93 is built and pushed
and is NOT merged. Dann's local `Shane` carries the merge of `cloud-lane-94` as of 21:28 tonight;
`origin/Shane` is `b7fa1b45` and does not, so a clone sees `66ada33d` outside `Shane` with
`0ab7d1fd` as the merge base. Nothing in this lane depends on either.

## What this is for

A singer opens a scanned song. The reader could not seat one of the printed words, and lane 93
exists so that the word's letters reach her Lyrics instead of being thrown away, where she can see
them and put them right. **This lane is about where that word lands.** A word that comes back in
the wrong place is not a repair: she then has two faults to find instead of one, and the second
one Ilya introduced.

## The fault, read on `ab6d62a7` and confirmed by Fable at the same commit, not run

The reader fuses a vowelless clitic into its host with a no-break space, and that fused pair is ONE
word of the text Ilya writes (`underlay-clitics.ts:128`). Three places count the words of that
text, and they do not agree:

1. **The writer counts the pair once:** a left-out word's place is the number of words pushed so far
   (`underlay-words.ts:160`, `:162`), offset per page by `page.words.length`
   (`underlay-song.ts:127-128`).
2. **The guard counts the pair once:** `countLyricWords` counts one per `<lyric>` that is `single` or
   `begin` (`carried-words.ts:66-68`), so the guard at `:79` sees no mismatch and the field is written.
3. **The reader counts the pair twice:** `withCarried` adds one more for every no-break space in a
   word's `raw` (`vowel-resolver.ts:350-352`). Its comment at `:338-342` says why, and the reason is
   the ARRIVAL seam's fold, which happens after the text is written. **The reader's own fold happens
   before, and nothing takes it back off.** An inner no-break space survives the parse:
   `musicxml-parser.ts:119-120` trims the ends only, lyric text read at `:885-886`.

**The failing shape, and it is narrower than r1 said.** The carried word lands early only when a
SEATED WORD STANDS BETWEEN the folded pair and the place the carried word belongs, which is
`at` at least the fold's index plus 2. A carried word directly after the pair, or a pair that is the
last seated word, lands correctly as built. **A test built on either of those passes and proves
nothing**, which is what r1 would have had you write.

## Step 1: the settling test, and it may end the lane

In `carried-words-ingest.test.ts`, add a test in the shape of `through` at `:190-195`, which takes
pages through `applyUnderlay`, `joinPages`, `markCarriedWords`, and `lyricsOf`. **Do not use the
shape at `:225-257`: those pass `at` and `given` by hand (`:238`, `:254`), so the production path
this lane fixes is never called.** `applyUnderlay` is that path's one production producer
(`homr-reader.ts:410`, `:427`).

Build the page with `seatPage`, with a `Seams.clitics` call (`underlay-page.ts:110-114`) that calls
a vowelless word a proclitic, so the READER folds it. The layout: the folded pair first, then at
least one more seated word, then a left-out token standing after that word.

**Assert the preconditions before the result, so a test that proves nothing fails loudly:**

- `seated.stats.clitics.folded` is 1.
- The seated word at the fold holds U+00A0.
- `carried[0].at` is at least 2.

**Then assert the whole text, not a fragment.** With seated `в мир`, `дом`, `ты` and a left-out
`ах` standing after `дом`, the text she should read is `в мир дом ах ты`. Fable's trace of the code
as built gives `в мир ах дом ты`.

Run it against `ab6d62a7` unchanged and report what it prints.

- **If it passes as built with all three preconditions met, STOP and write no fix.** Report which of
  the three counts above does not behave as read. Whether the lane then merges is the desk's call,
  not yours.
- **If it fails, keep the test and go to step 2.** It is the done-when of the fix.

## Step 2: the fix, only if step 1 failed

`apps/web/src/lib/omr/underlay-song.ts:122-129`. A carried word's place must be a count of the words
as the ARRIVAL will read them, so each page word counts as one plus the no-break spaces it holds.

**Two running numbers, not one.** The offset added to `c.at` is a WEIGHTED running total across the
pages; `given` stays the raw word count, because it is compared against `countLyricWords`, which
counts a fused pair once (`carried-words.ts:79`), and weighting it would make the guard refuse every
song that has a fold. **r1 said "the page's words before it" and that was wrong on its face:**
`:127` adds the raw `given`, so folds on EARLIER pages would have stayed uncounted.

Keep `carried-words-ingest.test.ts:169` passing. It covers the other half of the same seam, where
the fusing happens at arrival rather than in the reader, and the compensation at
`vowel-resolver.ts:352` is right for that half. **A fix that breaks it has moved the error rather
than removed it.**

Update the comments that state the old meaning of `at`, in the same pass:
`carried-words.ts:11-15`, `underlay-song.ts:67-68` and `:122`, and `vowel-resolver.ts:338-342`.

## The sites that count this number (`CONTRACT.md` §4)

The number is "the place of a left-out word among the words of the text Ilya writes". It is computed
at `underlay-words.ts:148`, `:160`, `:162`, and `:183`, offset at `underlay-song.ts:127-128`,
checked against `carried-words.ts:66-68` through the guard at `:79`, read at `ingest.ts:185`, and
read back at `vowel-resolver.ts:345-355`. They depended on agreeing, and the fault above is exactly
their disagreement. Any change names what it does to all of them.

## The search this brief ran

`git grep -n NBSP` over `apps/web/src/lib/omr` on `ab6d62a7`: the only writer of a no-break space
into a unit's text is `underlay-clitics.ts:128`; the rest are tests and the constant at `:60`.
`git grep -n "function countLyricWords"`: one definition, `carried-words.ts:66`. Nothing already
weights a place by folds, so this is not work the tree already does.

## Constraints

- Add no line to `apps/web/src/routes/+page.svelte` or `packages/score-parser/src/types.ts`: both sit
  at their ceiling, which lane 93's step 0 proved it could respect.
- Raise no ratchet ceiling. Write no `.bak` file.
- Coin no string a singer reads, and no French. This lane needs neither.
- Change no note's seating and no vowel rule. `CONTRACT.md` section 0.1 binds every path that writes
  text to notes: one vowel per note, no more and no less.
- **NOT ESTABLISHED beats a complete invented answer.**
- House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no
  `simply`, `just`, `easy`, no exclamation marks.

## Done when

1. The step 1 test exists, routes through `applyUnderlay`, asserts its three preconditions and the
   whole text, and its result is reported whichever way it went.
2. If it failed: it passes, and `carried-words-ingest.test.ts:169` still passes.
3. A two-page test exists, in the shape of `:197-204`, with a fold on the FIRST page and the left-out
   word on the second, and it passes.
4. Gate 4 and gate 5 are run on the branch and both figures are reported, each saying whether scipy
   was present.
5. The report says what the number is at each site listed above, after the change.

## What the desk could not establish

- Whether the fault reproduces when run. Step 1 settles it.
- Whether the real song, «Средь шумнаго бала случайно,», has the failing shape. It has a fold; whether
  a left-out word stands two or more words after one is not measured.
- Whether `joinPages` accepts a single `song([], n)` page, which the step 1 test may need to work
  around.
- Whether a left-out unit that itself holds a fold can be carried at all: `isCarriable`
  (`carried-words.ts:101`) rejects a no-break space, so such a unit stays in the field. Out of scope
  here, and owed as its own row.
- What a singer sees for a carried word in the running app. No build of lane 93 exists, so I have not
  looked; owed before the lane is walked.
