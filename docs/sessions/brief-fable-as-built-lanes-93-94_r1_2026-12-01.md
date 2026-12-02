# Fable: the as-built read of two lanes, 93 and 94

Written by the desk 2026-12-01 19:2x, at the close. **Both lanes are built, pushed, and
waiting only on this read before Dann merges.** One read covers both: the actuals make a
read of two built lanes 300k to 400k against roughly 230k to 350k each
(`ENVIRONMENT.md`, ESTIMATES BY KIND OF JOB).

Tree: `Shane` at `b3fdf9f4`. Lane 93 at `ab6d62a7`, cut from `0ab7d1fd`. Lane 94 at
`66ada33d`, cut from `0ab7d1fd`. Neither has been merged and neither may be: **you write
nothing and push nothing.**

## What each lane is

**LANE 93, the carrier.** Brief `brief-code-the-words-the-reader-threw-away_r2_2026-12-01.md`
(md5 `050da213`), report `report-code-the-words-the-reader-threw-away_r1_2026-12-01.md`.
Six commits, one per step. It carries the letters of a syllable token the reader leaves
unseated into the score's words, so they reach her Lyrics instead of being thrown away.
The lane's own figures: gate 4 7001 to 7103, gate 5 unchanged, type check 0 errors and 12
warnings as at base, build exit 0, `+page.svelte` 5,533 and `types.ts` 1,000 at both ends.

**LANE 94, N.204 items 7 and 6.** Briefs `brief-code-n204-item7-finish-leads_r2_2026-11-30.md`
(md5 `449bac5a`) and `brief-code-n204-item6-chart-taps-the-dots_r2_2026-11-30.md`
(md5 `2e097b2e`). Item 7 puts FINISH at the head of the button group; item 6 makes the
chart's taps target the dots. Its figures: gate 4 7001 to 7012 WITHOUT scipy, gate 5
unchanged, `CalibrationWizard.svelte` 1,124 to 1,126 which is exactly its ceiling,
ratchets exit 0, build exit 0.

## THREE FAULTS ALREADY FOUND. Do not spend tokens re-finding them; check the desk's reading of each

A Sonnet scout checked lane 93's report against its brief on 2026-12-01 18:2x, read-only,
and found these. **Your job on them is to say whether the desk's disposition is right**, not
to rediscover them.

1. **Done-when item 9 has no answering sentence in the report.** The brief asks that a
   layout with no left-out token proves the ingested score unchanged from today. The nearest
   thing in the lane is a test in `carried-words.test.ts` named for having "no carried field
   where nothing was left out". **NOT ESTABLISHED whether that test discharges item 9.** The
   desk had not read the branch when this brief was written; read the test and say.
2. **Four citation slips in the report, none of which changes a result**, and the desk
   cannot correct them because the report lives on the lane branch and no agent writes with
   git. (a) l.117 explains the `vowel-resolver.ts` shift as 19 lines of step 0 when the shift
   is 43 and step 0 added 25. (b) l.55 cites «шумного» at `underlay-page.test.ts:60`, which
   holds `expect(dash(1)).toEqual([''])`; the layout is the test at `:64`. (c) l.129 cites
   `+page.svelte:2367` as a `lyricsInPoemLines` reader; `:2369` is the reader. (d) l.126
   lists `+page.svelte:2874` under `seatScoreWords`; it holds `seatCliticFolds`.
3. **Lane 94 could not name the behaviour differences its briefs expect in families 7, 8 and
   10**, because it did not re-capture the behaviour baseline. NOT ESTABLISHED.

## What to read, and what to answer

1. **Each lane's diff against its own base**, read from the branch rather than from a report.
   **Ignore the Claude Code change panel's figures entirely**: it reports +27,267/-394 for
   lane 93 and +27,149/-394 for lane 94, and lane 93's real diff is +1,316/-12 across 15
   files, measured 2026-12-01 18:2x. The identical -394 on two unrelated branches shows the
   panel compares against a stale base.
2. **Every claim each report makes about a line**, against that line on its own branch.
3. **Whether either lane did what its brief forbade:** a line added to
   `apps/web/src/routes/+page.svelte` or `packages/score-parser/src/types.ts`, a raised
   ratchet ceiling, a `.bak` file, a coined singer-facing string or French, a changed note's
   seating or vowel rule (lane 93); a raised ceiling, a `.bak`, a coined string or French
   (lane 94). A read of lane 93's diff on 2026-12-01 found none of these; confirm it.
4. **Whether the two lanes conflict with each other or with `Shane` at `b3fdf9f4`.** They
   were cut from the same commit and `Shane` has moved three commits since, two of them
   documents and one a merge touching `Tessituragram.svelte`, a component nothing imports.
   **N.248 changed `apps/web/src/lib/i18n.ts` and two test files**; say whether either lane
   touches them.
5. **Gate 4 on each merge.** Three machines and three bases are in play: the lanes measured
   7103 and 7012 on `0ab7d1fd`, lane 94 without scipy, and Dann's Mac reads 7008 with scipy
   on `b3fdf9f4`. **Do not derive it. Measure it, or say NOT ESTABLISHED and what measuring
   would cost.**
6. **A verdict per lane:** MERGE, MERGE WITH FIXES, or DO NOT MERGE, with each blocking fix
   named by file and line.

## Constraints

- Read-only. No commit, no push, no pull request, no branch.
- Quote rather than paraphrase when you report a mismatch.
- **NOT ESTABLISHED beats a complete invented answer.**
- Where a figure is the answer to a question asked here, measure it or mark it
  NOT MEASURED with its reason and its cost (`CONTRACT.md`, the occasion of 2026-11-30 20:53).
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case headings, no
  `simply`, `just`, `easy`, no exclamation marks.

## What the desk could not establish

- Whether lane 93's done-when item 9 is discharged by the test named above.
- The behaviour differences in families 7, 8 and 10 for lane 94.
- Gate 4 on either merge.
- Fable's own remaining weekly allowance, which is NOT ESTABLISHED: the only reading is
  Dann's screenshot of 2026-12-01 09:03, Fable at 34 per cent of its allowance and the week
  at 35 per cent.
