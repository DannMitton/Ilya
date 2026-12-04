# Fable: as-built read of `cloud-lane-102` (CI runner pin)

r1, 2026-12-04. FARM-OUT: as-built read -> Fable. 1 agent, cap 150k tokens. Dann: "Yes, run Fable".

## Question

Is `cloud-lane-102` safe to merge into `Shane`? Answer MERGE or BLOCK, with blockers and non-blocking findings listed separately.

## What to read

- Brief the lane built against: `docs/sessions/brief-code-ci-runner-pin_r3_2026-12-03.md` (md5 `878ea51d`), and its review `docs/sessions/review-fable-brief-ci-runner-pin_r1_2026-12-03.md`.
- Lane head `3416a0f5c865fcc716f3e1a28dc024686a92535b`. It is NOT fetched on this Mac. Read it with `gh api` (repository `DannMitton/Ilya`), for example `gh api repos/DannMitton/Ilya/compare/e014a2593a7bcd8bd737d394ea35a64d84fd44da...3416a0f5c865fcc716f3e1a28dc024686a92535b`, and contents with `?ref=3416a0f5...` and `Accept: application/vnd.github.raw`.
- Report: `docs/sessions/report-code-ci-runner-pin_r1_2026-12-03.md` at that ref.
- Runs: 47237677997 and 47242123936. Logs: `gh api repos/DannMitton/Ilya/actions/jobs/<id>/logs` (job ids are in the report). Verify the report's figures against the logs; do not take them from the report.

## Check

1. The `ci.yml` diff does exactly what the brief asks and nothing else.
2. Each done-when of the brief: met, not met, or not established.
3. The five desktop failures: can any be caused by the pin or Node 22? Say what was read for each.
4. Anything in the merge (the branch is behind `Shane` by two commits).
5. Anything in the report that is claimed beyond its evidence.

## Constraints

Read only. No git writes (no fetch, commit, push, checkout). Do not run the desktop suite or start a dev server. Put downloads in a new empty directory under your scratchpad. The one file you write is `docs/sessions/review-fable-lane102-as-built_r1_2026-12-04.md`. House style: Canadian spelling, no em dashes.

## What you could not establish

Include this section. NOT ESTABLISHED beats a complete invented answer.
