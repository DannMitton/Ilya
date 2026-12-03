# Brief for Fable: read lane 99 as built

r1, written by the desk 2026-12-03 03:4x, from the lane's own hand-back read in Dann's Chrome. **Cap
300k. Expect about 30 minutes, most of it waiting on gates.**

**NOT ESTABLISHED beats a complete invented answer.**

## What you are reading

`cloud-lane-99`, cut from `Shane` at `f775c536`, Sonnet 5.5, built against
`brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md` (md5 `5d188365`), which you cleared at
r3 with amendments after refusing r1 and r2. **Two commits on the branch:** the work as `c45cb7f`,
and the report as a second commit, `report-code-loupe-zoom-and-row-e_r1_2026-12-03.md`.

Read, in this order: the lane's report; then the branch's own tree; then r4. **The tree beats the
report and the report beats this brief.**

Return one of MERGE, MERGE WITH FIXES, or DO NOT MERGE, with every blocker named by `path:line`.

## What this lane was ruled to deliver

**Row E, ruled by Dann 2026-11-30 20:34 and amended 2026-12-01 09:15:** the 44 px caret floor binds
under a coarse pointer only, so a desktop draws the bar at the page's own spacing, and the bar is
centred on the x axis so she can compare it with the print. **Amended again 2026-12-02 23:08 and
23:10:** the engraving takes no zoom on any surface. **With the foot pair's scan gate ratified
23:35.** `OPEN.md`, ROW E, carries the first two; the brief carries all four.

## The figures the lane reports, for you to confirm against the tree and your own runs

| | before | after |
|---|---|---|
| gate 3 | 0 errors, 12 warnings | 0 errors, 12 warnings |
| gate 4 | 7123 passed, 1 skipped (7124) | 7136 passed, 1 skipped (7137) |
| gate 5 | 913 passed, 5 skipped (918) | 913 passed, 5 skipped (918) |
| Playwright chromium | 357 passed, 6 failed, 2 skipped (365) | 359 passed, 5 failed, 2 skipped (366) |
| Playwright phone | 71 passed, 4 failed, 1 skipped (76) | 72 passed, 5 failed, 1 skipped (78) |
| `wc -l Loupe.svelte` | 2,992 | 2,987 |

**The desk has already checked the two stop conditions and both hold**, so do not spend tokens
re-deriving them: r4's step 1 figure is "at or under 2,983" (`:105`) and the lane reports 2,980 at
that point; r4's done-when 18 is "at or under 2,992" (`:215`) and the final is 2,987.

## Eight things to check that the report cannot settle for itself

1. **WHERE THE EXTRA LINE CAME FROM.** r4's own arithmetic at `:105` predicts 2,980 after step 1
   plus 2 and 4 in later steps, which is 2,986. The lane landed 2,987. **One line, and the desk wants
   it named, not excused.** It is a blocker only if it is a joined statement or a deleted comment,
   both of which r4's done-when 18 forbids by name.

2. **THE RING CLAUSE STILL WIDENS 11 OF 16 MEASURES UNDER A FINE POINTER**, nine of them at minGap
   16.34 against 29 to 58 under a coarse pointer at 768 by 1024. The lane calls this the open
   question r4 left. **Read r4 and say whether what shipped meets Dann's ruling that a desktop draws
   the bar at the page's own spacing.** His ruling is about the page's spacing; a ring pair that
   still forces a wider gap under a fine pointer may defeat it. **Say plainly whether this is a
   defect against the ruling, a defect against the brief, or neither.** This is the one finding the
   desk expects to decide whether the merge waits.

3. **THE PHONE FAILURE COUNT WENT FROM 4 TO 5, AND THE FLAKE CLAIM RESTS ON ONE RE-RUN.**
   `insights-links.test.ts:32` is the new one. The lane re-ran it alone, it passed, and it called it
   flaky under two concurrent Playwright runs. **One passing re-run is not a control.** Check whether
   anything this lane changed is reachable from that spec at all. If nothing is, say so and the
   claim stands on structure rather than on the re-run.

4. **TWO CHROMIUM FAILURES ARE LOUPE SPECS AND THE LANE DID NOT INVESTIGATE THEM.**
   `loupe-aperture.test.ts:42` and `loupe-header.test.ts:47`. The lane says both fail on the clean
   base. **Verify that on the base yourself**, because a Loupe lane reporting that Loupe specs were
   already broken is the claim most worth a control.

5. **A MID-BASELINE EDIT WAS STASHED, AND THE LANE OWNS IT.** It edited `Loupe.svelte` while the
   first gate baselines were running, killed those runs, stashed the edit, and re-took every
   baseline on a clean tree. **Check the tree for what a stash and a re-apply can leave**: a
   duplicated block, a lost hunk, or a file that carries an edit twice. `git --no-optional-locks
   stash list` on the branch, and read `Loupe.svelte` around every hunk the diff touches.

6. **THE FIGURES COME FROM A SYNTHETIC RIG, NOT FROM A SCAN.** Dann's Jurgenson scan is not in the
   repository. **Read the rig and say which of r4's done-whens are proved against a synthetic page
   only**, as you did for lane 92. The desk expects the print figures and the widening counts to be
   among them.

7. **THE `isPhone` CELL WAS MOVED TO A DIFFERENT WINDOW SIZE.** The lane reports that fine plus
   `isPhone` cannot be pressed at 1440 by 700 because the foot pair sits below the viewport, so the
   spec uses 700 by 1000, which makes `isPhone` true by width. **`isPhone` is a smallest-side test**
   (`ENVIRONMENT.md`). Say whether the substituted size still exercises the cell r4 asked for, or
   whether it exercises a different one.

8. **THE 13 NEW TESTS.** They are in `loupe-row-e.test.ts` and they account for gate 4's whole
   movement. **Read every one and say what it would catch and what it would miss**, in particular
   whether any of them would pass with the row E condition removed.

## What is NOT yours to decide

**The ratchet.** `scripts/ratchets.json` still says 2992 and the lane called lowering it Dann's
call. **It is not his and it is not yours: it is the desk's, and the desk has taken it.** DESK
DEFAULT: the ceiling stays at 2,992 until the Loupe's mid-word hyphen lane (plan item A3, briefed
and cleared) has merged, because A3 edits the same file and a ceiling lowered now would block it for
no gain. Report the figure if it differs from 2,987; do not recommend a ceiling.

**Anything about what the bar should look like.** That is taste and it is Dann's.

## What you owe in the report

Your verdict; every blocker by `path:line`; the eight answers above, each marked read, measured, or
NOT ESTABLISHED; and a section headed "What I could not establish". **Do not report a token count for
yourself.** House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings.

Write to `docs/sessions/review-fable-lane99-as-built_r1_2026-12-03.md`.
