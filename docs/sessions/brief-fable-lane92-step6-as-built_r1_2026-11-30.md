# Fable: lane 92, step 6, read as built

Written by the desk 2026-11-30 23:4x. Cap 260000 tokens. One agent.
Branch: `cloud-lane-92`. `Shane` is at `f277288c`.

## Why this exists

You read lane 92 as built on 2026-11-30 and returned MERGE WITH FIXES with one
blocker: the ratchets gate, `Loupe.svelte` at 3,043 lines against a ceiling of
3,008. Step 6 was written to close that blocker on the lane, before Dann's merge
and not after, because CI runs the same script. You reviewed the step 6 brief as
a delta and returned SEND WITH AMENDMENTS with seven amendments. The lane has now
built it and reported. This read says whether it may merge.

## Read these

On `cloud-lane-92`, read whole:

1. `docs/sessions/report-code-loupe-appliance-step6_r1_2026-11-30.md`, the lane's
   own report of this step.
2. `apps/web/src/lib/score/loupe-hold.ts` and
   `apps/web/src/lib/score/Loupe.svelte`, the two files the move touched.
3. `apps/web/src/lib/score/loupe-hold.test.ts`, the step 6e unit tests.
4. `scripts/ratchets.json`.
5. The two commits: `bf88a71a` (6a to 6e) and `dbc471d2` (6f).

Your own two reviews are the baseline for the delta:
`docs/sessions/review-fable-lane92-as-built_r1_2026-11-30.md` and
`docs/sessions/review-fable-brief-step6-ratchet_r1-delta_2026-11-30.md`. The
brief the lane built from is
`docs/sessions/brief-code-loupe-appliance-step6-ratchet_r2_2026-11-30.md`.

## The four questions

1. **Is your blocker closed?** The desk measured it on the lane's own files, not
   from the report: `wc -l apps/web/src/lib/score/Loupe.svelte` returns 2,992 and
   `scripts/ratchets.json:11` reads 2992, lowered from 3008 and never raised.
   Confirm or refute, and say whether the ceiling equals the measured count.
2. **Did anything start computing differently?** The step was a move. The report
   claims three expressions moved unchanged and names one difference in
   evaluation rather than value: `heldWindow` now runs on the `derive` passes
   too, its result unused. Check that claim against the code, and check the
   `cardWidth`, `fitRoom`, and `heldWindow` call sites for a changed input.
3. **Did your seven amendments land?** Each one, by number, applied or not.
   Amendment 1 (the three phone checks in place of the byte-identical check),
   amendment 2 (repair 6 fenced, and not stubbed), and amendment 6 (`raiseFresh`
   at 800 x 800) are the ones that carried weight.
4. **Does the process slip cost anything?** Commit `dbc471d2` was pushed before
   its tests ran, because a stop hook asked for a push; its message says WIP. The
   report says the run it describes is what verified it. Say whether the reported
   run covers that commit's tree.

## What the desk already knows, so you need not re-derive it

- Nothing between the lane's cut at `0e2d6b35` and `Shane` at `f277288c` touches
  a file outside `docs/`. The desk measured this with
  `git diff --stat 0e2d6b35 f277288c -- . ':(exclude)docs/'`, which returns
  nothing. So the merge carries no code from `Shane`.
- Every figure in the lane's report comes from `e2e/loupe-appliance-rig.ts`, a
  synthetic page, and not from Dann's Jurgenson scan. His walk on his Mac is
  where they meet a real scan. Do not treat a rig figure as a scan figure.
- `.fill` (repair 6) is reported NOT ESTABLISHED and unbuilt. That is what your
  own amendment 2 asked for when `canFill` could not be made true without
  stubbing `poemJoin`. It is not a blocker unless you find it was avoidable.

## Permissions and constraints

- **Create no `.bak` file.** The bridge cannot delete one.
- **Check with `ls` before naming any report path**, because lane numbers are not
  unique across subjects.
- Read-only git, always `git --no-optional-locks`. Write nothing to the tree.
  Never commit, never push, never fetch into Dann's clone.
- Every claim about the code carries a `path:line` read in THIS session.
- House style: Canadian spelling, Oxford comma, no em dashes, sentence case
  headings, no `simply`, `just`, `easy`, no exclamation marks.
- **NOT ESTABLISHED beats a complete invented answer.**

## Return

A verdict of MERGE, MERGE WITH FIXES, or DO NOT MERGE, then the four questions
answered, then any fixes numbered and each marked blocking or not. Return the
whole review as your final message, as text; the desk files it at
`docs/sessions/review-fable-lane92-step6-as-built_r1_2026-11-30.md`. Report your
own token count, tool uses, and elapsed minutes at the end, for the estimates
table.
