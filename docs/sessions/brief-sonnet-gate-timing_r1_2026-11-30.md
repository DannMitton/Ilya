# Brief for Sonnet: where the test suites spend their time

r1, 2026-11-30, by the Opus desk. Cap 350k tokens. One agent. Runs in the desk's own cloud container, not on
Dann's Mac and not on any lane.

**NOT ESTABLISHED beats a complete invented answer.**

This measure keeps nothing: it changes no file in the repository, opens no pull request, and writes no commit.
Under `CONTRACT.md` section 1 item 19 a measure that keeps nothing may run before its review.

## Why this exists

Gate 4, the unit suite, read `959 passed (959)` on 2026-09-03 and reads `6993` tonight. Two recorded runs put
gate 4 alone at 498 s and at 641 s, the other seven gates together at 37 s, and the desktop browser suite at
17.6 minutes for 88 tests with one worker. Nothing in the records says WHERE that time goes. Dann asked
tonight whether this much time is justified for an app of Ilya's size, and the desk could not answer from the
record. This measure is the answer.

## Goal

Produce a per-file and per-test timing table for the unit suite and for both Playwright projects, on one
clean clone of `Shane`, so a later decision about the suite rests on figures rather than on impressions.

## Inputs

- `git clone https://github.com/DannMitton/Ilya` (plain HTTPS; `gh repo clone` fails in this workspace, which
  is a recorded fact and not a thing to retry).
- Measure `origin/Shane` at its tip. **Report the commit you measured, in full, in your memo.** Do not assume
  a commit; read it.
- `pnpm install --frozen-lockfile`.
- Playwright needs `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, from `apps/web`, with
  `./node_modules/.bin/playwright test --project=<project> --trace off`. Without it the first run fails every
  test as an environment error and not as a test result. It starts `pnpm dev` itself.

## Constraints that have bitten before

- **A foreground command here is capped at about 10 minutes and gate 4 alone has run past 580 s.** Run the long
  suites in the background and poll, or run them in slices. Do not report a suite as hung because a foreground
  call returned.
- **This workspace restarts without warning and kills background processes; files survive.** If a run dies,
  say so and re-run it rather than reporting a partial table as whole.
- **Three of the five homr model files have been absent from a cloud clone before.** Any test that reads a scan
  may fail for that reason. **A test that fails for a missing model is reported as NOT MEASURED with that
  reason, never as a slow test and never as a failure of the suite.**
- **A stored browser state pinned to port 5173 has blocked every test served on 5174.** If a Playwright project
  reports a wall of failures, check the port before you report anything about the tests.
- Do not change any file in the clone to make a run work, apart from what the two environment facts above
  require. If a run cannot be made to work without a change, stop and report that.

## Definition of done

Four tables, each with figures you ran yourself:

1. **The unit suite by file.** Every test file with its wall-clock duration and its test count, sorted slowest
   first. Use vitest's own JSON reporter rather than a stopwatch. Give the total, and give the share of the
   total held by the slowest ten files.
2. **The unit suite's slowest fifty individual tests**, with file, name, and duration.
3. **Each Playwright project by file**, desktop and phone separately: file, test count, wall-clock duration,
   sorted slowest first, with each project's total. The record says `calibrate-new` is 37 of 88 desktop tests
   and most of the time; confirm or correct that with your own figures.
4. **The other seven gates**, each with its own wall-clock duration, taken from the ship script's own commands
   (`grep -n '^gate \|^G4=' ~/Downloads/ilya-ship.sh` is Dann's copy and is NOT available to you; read the
   gate commands from the repository's own scripts and say which file you read them from).

Plus one short section, no more than ten lines: **what in these figures a person could act on.** Name the
files, not a recommendation about what to delete. You are measuring, not deciding.

## What you must not do

Do not propose cutting, skipping, or thinning any test. Do not change the suite. Do not open a pull request.
Do not push. Do not touch `Shane` or `main`. Do not write into Dann's Mac.

## Return format

**Return the whole memo as your final message, as text.** Subagent file writes have been refused in this
workspace before. The desk files it as `../sessions/memo-sonnet-gate-timing_r1_2026-11-30.md`.

End the memo with a section headed **NOT ESTABLISHED**, listing every figure you could not take and why.
NOT ESTABLISHED beats a complete invented answer.
