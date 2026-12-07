# Fable review r2 (delta): brief A8, a slur's shape (QUEUE row 145)

2026-12-07. Fable 5.2 subagent, read only. Brief reviewed: `brief-code-a8-slur-shape_r2_2026-12-07.md`, untracked,
md5 `deb105afe8b72a9cc142ae825ce163d6`. Scope: the three questions the desk put, nothing else.

## Verdict: CLEAR WITH AMENDMENTS

Both r1 blockers are lifted. Findings 1 to 10 are all carried. Seven amendments follow, each with replacement text.
Amendment A needs Dann's word or the desk's stated default before the two files leave the Mac. Amendments B and C
correct facts a lane would copy into a provenance file or fail a done-when on. D to G are wording.

## What I read, and where

- **Tree:** branch `Shane`, HEAD `b22eb658`, dirty in `docs/` only (`QUEUE.md` modified; the two briefs and the r1
  review untracked). No writing git command was run. This file is the only file written.
- **Read in full:** r2; my r1 review; `fixture-rule.test.ts` (500 lines); `strophic-byte-baseline.test.ts` (100);
  `melody/markup-pages.test.ts` (96); `ties-and-slurs.ts:326-416`; `tuplet-bracket.ts:30-77`.
- **Read in part:** every source line r2 cites, by `git show b22eb658:`; the same lines on `origin/cloud-lane-111`
  (`5e9e833a`); lane 111's diff of the strophic baseline, its test header, and `ratchets.json`; the report's step 3
  table (`:128-142`); `QUEUE.md:378` (row 114); `CONTRACT.md:97`.
- **The two files, on this Mac:** `drops/song1.musicxml`, md5 `4f153ee6bb666f50fa3856c2147244da`, 28 bars, 60
  `<slur`, no `<lyric`, no Cyrillic. `truth/p02.musicxml`, md5 `d953b8d2b81206cef289f38195930531`, 14 bars, 27
  `<slur`, 38 `<lyric number="1">`, Cyrillic. Both prefixes in r2 match.
- **Not run:** no test, no gate, no render. Claims about what a test will do are read from its source and tagged
  INFERENCE where they rest on behaviour I did not run.

## 1. Findings 1 to 10 of r1: all carried

| r1 finding | in r2 | carried? |
|---|---|---|
| 1, song 1's inputs | `:12-19`, step 0, done-when 1 | yes, by another route (section 2 below) |
| 2, "with less air" | point 3 at `:36-37`, the constants at `:141-143`, done-whens 1 and 2 | yes |
| 3, one algorithm | `:145-179`, my words | yes |
| 4, the cubic | `:111-123`, `:127-128`, `:166-167` | yes |
| 5, the 9.5 sp target | `:131-137`, tagged | yes |
| 6, readers of the height | step 4, table rows for `drawPrintedSlurs`, `drawTies`, `grace-draw.ts:197`, `:3409` | yes |
| 7, tests and baselines | done-when 8, with test e added | yes |
| 8, Gould labels | `:57-68`, `:181-182` | yes |
| 9, ratchet and new module | step 1 (`:107-109`), step 4 (`:192`) | yes |
| 10, done-whens 3 to 6 and scaling | items 3, 4, 5, 6, and 9 | yes, bar one caveat (amendment D) |

The cubic's arithmetic re-checks: end slope `(4/3) * rise / (f * S)`, and the inner control offset gives `midThick`
at the middle.

## 2. Blocker 1 as the desk resolved it: sound, with three things to add

**The desk's reason is right.** `strophic-byte-baseline.test.ts:79-82` requires the baseline's keys to equal the
tracked `.musicxml` under `apps/`, `docs/`, `tools/`, and `packages/`, less ten named files. A fixture placed
without its entry turns that test red on `Shane`.

**What placing the two files under `packages/score-parser/src/fixtures/` does:**

| test | effect | what the lane must do |
|---|---|---|
| `melody/markup-pages.test.ts` | **none.** `trackedScores()` at `:62` filters to `apps`, `docs`, and `tools`; `packages/` is not read. Its only count is `> 50` (`:79`). | nothing |
| `strophic-byte-baseline.test.ts`, "names exactly" (`:79-82`) | **moves:** 209 keys after lane 111, 211 needed | two new keys in `strophic-byte-baseline.json`, in the first commit, as lane 111 did for `a7-printed-accidentals` (it did not use `FIXTURES_ADDED_BY_THE_LANE`) |
| same file, `:84-86` and `:92-97` | both run on each new key | INFERENCE: both pass. Neither file has a second Cyrillic verse, so `renderScoreOf` returns the parsed score. Not run. |
| `fixture-rule.test.ts`, the drop | **not read.** It has no `<lyric` and no Cyrillic, so it is in neither `withCyrillicLyrics` (`:181`) nor `tracked` (`:399`). | nothing |
| `fixture-rule.test.ts`, the truth page | **read by three blocks:** the raw rule (`:193`), after arrival with no allow-list (`:409`), and the no-syllable count (`:440`). The minimum at `:190` is `>= 7`, so no count moves. | nothing expected. I counted the vowels of all 38 lyrics: one each, no mark alone. After arrival was not run (INFERENCE: clean). If either block fails, the lane stops and reports; `ALLOWED` is for a breach a test needs, and this file has no such test. |
| `key-change.test.ts`, the approval SVGs, `names.test.ts` | fixed lists or path tokens; neither file is named | nothing |

No test checks that a `.provenance.md` exists. The existing name form is `<file>.musicxml.provenance.md`.

**The three things to add** are amendments A, B, and E.

## 3. Amendments

### A. The two files are from the sealed set (row 114). Tracking them is Dann's question, or a stated default

`QUEUE.md:378`: row 114 is "the sealed set for THE TARGET", and `truth/p02.musicxml` is its one page proofed by
Dann. `CONTRACT.md:97` lists "burning a held-out song for diagnosis" among the irreversible things he hears a
question for. Once the truth page and the drop are tracked, every later lane sees them, the reader's lanes included,
and git keeps them. Precedent exists but is narrower: `row126-song1-bars-9-10.musicxml` holds two bars, hand-typed.
r2 does not mention the seal. Whether this counts as burning song 1 is NOT ESTABLISHED and is not mine to rule.

Add to `:12-19`, after "from `_colleague-pages/truth/p02.musicxml`).":

> Both come from the sealed set (QUEUE row 114). **Dann ruled on <date and time> that song 1's first page and its
> drop may be tracked as fixtures** (`CONTRACT.md:97`); the desk hands nothing over before that line is filled in.

If he says no, the narrower route is a hand-cut excerpt as row 126 was: the drop's bars 4 to 10 and 15 to 20, and
the truth page's bars 4 to 10 with the lyrics removed. Step 0 and done-whens 1 to 3 still hold on those bars.

### B. Song 1 is not Sunless no. 1

`:12` and `:23`. The drop and the truth page are song 1 of the 1967 Mussorgsky collection (row 114). The truth
page's first lyric, at bar 4, reads «Где ты,». Sunless no. 1 is the tracked `sunless-01-engraved.musicxml`, which
begins «Комнатка тесная» and is a different song. The report loaded song 1 at `sunless.localhost`, which is an origin
name only. r1's brief had the slip once; r2 has it twice, and `:17` tells the lane to write "the above" into two
provenance files.

Replace `:12`'s first sentence:

> **Song 1's inputs.** The two renderings of song 1 that the report measured are not tracked. Song 1 is the first
> song of the 1967 Mussorgsky collection (QUEUE row 114), not Sunless no. 1, whose fixtures are a different song.

Replace `:23`'s opening, "She opens Sunless no. 1 and bar 5's slur":

> She opens song 1 of the 1967 Mussorgsky collection and bar 5's slur

### C. Done-whens 1 and 2 name one slur for two fixtures that hold different slurs

Report `:133` and `:138`: on the drop, bar 5's slur is `m4-0-1`, 15.60 sp, bound at `t` 0.919. On the truth page it
is `m4-1-4`, 4.78 sp, bound at `t` 0.573. "Both song 1 fixtures" was my r1 wording, and it is wrong for the second.
At `t` 0.573 step 3's middle-fifth rule lifts both ends. The 3.59 in done-when 2 is the scan's, which the lane does
not render.

Replace done-when 1's first sentence, through "by `SLUR_NUMERAL_CLEAR_SP`.":

> 1. **Song 1 bar 5: rise at or under 2.0 sp, above the numeral and clear of it by `SLUR_NUMERAL_CLEAR_SP`,** on the
>    drop (`m4-0-1`, sheet and Loupe, against 15.60 and 16.42 today) and on the truth page (`m4-1-4`, against 4.78
>    today; its Loupe figure is taken in step 0).

And its next sentence:

> **Both are expected in the exception list:** Fable's arithmetic gives a right-end lift of about 3.3 to 3.6 sp on
> the drop, and about 1.9 sp on both ends on the truth page (review r1, finding 2, INFERENCE).

In done-when 2, replace "against 3.59 to 4.32" with "against 3.89 (drop), 4.16 (truth page), and 4.32 (the row 126
fixture, slur `m1-1-4`)".

### D. Done-when 9 cannot be met on a tuplet slur

`tuplet-bracket.ts:30-33` and `ties-and-slurs.ts:500` are in px: the numeral's top stands 8 + 4.75 px above the
run's highest note at every `lineGap`, 2.32 sp at 5.5 and 1.06 sp at 12 (INFERENCE from the source). r2 lists this
under "Not this lane" but leaves done-when 9 unconditional, so the lane must either fail it or repair a file that is
out of scope. r1's note 13 carried the caveat; r2 dropped it.

Replace done-when 9:

> 9. **Scaling.** The same score at `lineGap` 12 draws the span, rise, and lift of every slur with no numeral or
>    bracket under it within 0.01 sp (JUDGEMENT) of its figures at 5.5. A slur over a numeral or bracket differs,
>    because `tuplet-bracket.ts` is in px; the lane reports each difference and does not repair it.

### E. The baseline is written twice, and done-when 8 says once

`:16-18` has the first commit add the two fixtures' hashes. Done-when 8 says the file is "re-taken once, on the
finished tree". Both are right, and the brief should say how they fit, and that the lane checks what it was handed.

Replace `:16-18`, from "**The lane's first commit places both**" through "as lane 111 did for its own.":

> **The lane's first commit places both** under `packages/score-parser/src/fixtures/`, after checking each md5
> against the prefix above (a mismatch stops the lane). Each gets a `<name>.musicxml.provenance.md` saying the
> above. The same commit adds their two keys to `strophic-byte-baseline.json`, with the slur code untouched:
> `UPDATE_STROPHIC_BASELINE=1` on that tree must change two lines and no other, or the lane stops and reports.
> `fixture-rule.test.ts` reads the truth page (it has Cyrillic lyrics) and must pass with no new `ALLOWED` entry;
> it does not read the drop. Step 0 is measured on this commit.

In done-when 8, replace "are re-taken once, on the finished tree" with "are re-taken once more, on the finished tree
(the two new keys move with the rest)".

### F. Three line numbers go stale at the cut

r2 is right at `b22eb658` for every line it cites; I checked each. The lane cuts after lane 111, which shortens
`staff-renderer.ts` by 81 lines and lengthens the `key-change.test.ts` baseline block. r1's brief cited no
`staff-renderer.ts` line; r2 cites two, taken from my review.

- `:190`, `:258`, and `:271`: after `staff-renderer.ts:3409` add "(`:3328` after lane 111)"; after `:3364` add
  "(`:3283` after lane 111)".
- Done-when 8: replace "`key-change.test.ts:186-193` md5s" with "md5s in `key-change.test.ts`'s `BASELINE` block
  (from `:186`)".

`ties-and-slurs.ts`, `arc-outline.ts`, `grace-draw.ts`, and the four test files named in done-when 8 are untouched
by lane 111 at the cited lines.

### G. Step 5 of the order says "hold the lifts" and "goes on lifting" in one breath

`:159-161`. This is my r1 text, not the desk's, and a lane would have to guess the order. Replace step 5:

> 5. **Past the cap.** First, for each unmet constraint whose shape value `3u(1 - u)` is under 0.5 (JUDGEMENT): its
>    nearer end goes on lifting in the same steps, past `SLUR_END_LIFT_MAX_SP`, until the constraint is met or the
>    stem bound stops it. Then hold the lifts, and raise the rise to the least value that meets every constraint
>    left. Listed in the report.

## 4. Nothing else found

- No contradiction between steps beyond E and G.
- Figures: the Gould section's "Every figure below is JUDGEMENT" covers the untagged ones in the done-whens (0.65 to
  1.0, 50 points, 0.01 sp). Amendment D tags the last in place.
- "(point 5)" at `:167` reads as Dann's point 5 and as step 5 alike; both are true, so no change.
