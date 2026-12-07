# Fable: as-built read of `cloud-lane-108` (A6, the singer's marks in Corrections' Length group)

r1, 2026-12-07. FARM-OUT: as-built read -> Fable. 1 agent, cap 240k tokens. Dann 2026-12-07 02:06 UTC: "Yes".

## Question

Is `cloud-lane-108` safe to merge into `Shane` (`f111a03b`), and is it what brief r2 specified? Answer MERGE or BLOCK. List blockers, non-blocking findings, and matters of taste for Dann separately.

## What to read

- Brief: `docs/sessions/brief-code-singers-marks-in-length_r2_2026-12-07.md` (md5 `34ec45741c411bf2daafbfc22c472524`). Your own review of r1: `docs/sessions/review-fable-brief-singers-marks-in-length_r1_2026-12-07.md`.
- Lane head `b8369fe8` (code commit `6b30eb79`, parent `f111a03b`). Ref `origin/cloud-lane-108` is fetched in Dann's tree: read with `git --no-optional-locks show` / `git diff f111a03b origin/cloud-lane-108`, or `git archive` into a new scratch directory. Never check it out.
- Report at that ref: `docs/sessions/report-cloud-lane-108-singers-marks_r1_2026-12-07.md`, pictures beside it. Copies: `/private/tmp/claude-502/s/331548199049/scratchpad/l108/`.

## What the desk already saw in the pictures (verify or refute; do not just repeat)

1. A fermata on a rest bar: the Loupe's box sits on the key signature, the rests vanish, and the fermata is not drawn in the Loupe, though the page draws it. In the before picture the box already sat beside the rest. Is any of this caused by the lane?
2. Bar 12 Loupe crops: the key signature's second sharp collides with the 3/8. Cause unknown; is it the lane?
3. A tenuto on a stem-up note sits above the stem tip; the score's printed accent sits there too. Confirm it is the existing printed-mark placement, not new code.
4. Staccato drawn above an accent on one note. Stacking order: cite `gould-vocal-engraving-rules_v6` only if you can read it; otherwise NOT ESTABLISHED.

## Check

1. Each done-when in r2: met, not met, or not established. Verify; do not take the report's word.
2. The readers table in r2 (conditions.ts, sustain.ts via overlay-engine.ts, watchlist.ts, gates.ts): does each read her marks as specified? phrase-ends.ts is out of scope; confirm it is untouched.
3. Ratchets: line ceilings in `scripts/ratchets.json` never raised; +page.svelte at its ceiling; the CorrectionSurface comment join.
4. Strings: EN and FR exactly as r2 gives them; FR with U+2019; the undo labels.
5. The rename `slashDefault` -> `readScan`: every call site.
6. Undo, prune at correction.ts:384-396, rebar keeping marks on the first piece, compound marks doubling, `heldBasis` 'fermata-only' unreachable.
7. Gate 4 count: the lane says base 7205; Dann's Mac measured 7209 at `f111a03b`. Say what you can about the difference without running on the Mac.
8. What the lane did not run (the full Playwright suite). In a scratch copy you may run vitest and the type check; say what you ran.

## Constraints

No git writes in Dann's tree (no fetch, commit, checkout, stash). No push anywhere. Do not start a server on port 5173 or 4173. The one file you write in Dann's tree is `docs/sessions/review-fable-lane108-as-built_r1_2026-12-07.md`. House style: Canadian spelling, Oxford comma, no em dashes. Quote code with file and line, on the branch.

## What you could not establish

Include this section. NOT ESTABLISHED beats a complete invented answer.
