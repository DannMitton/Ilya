# Review: lane 92, step 6, as built

r1, 2026-11-30, by Fable. Read at `cloud-lane-92` `db2f3a1e` (report commit) over `dbc471d2` (6f) and `bf88a71a` (6a to 6e), against `54de90e8`. Read in a shallow clone in Fable's own container; nothing was written, fetched, or committed in Dann's clone, and no `.bak` file was made.

Filed verbatim by the Opus desk from Fable's hand-back, 2026-12-01 00:2x.

## Verdict

**MERGE.** No blocking fix. The blocker from the as-built review is closed, the move changed no value, and every gate the lane reported passes on the lane's tree when Fable runs it. Three non-blocking fixes are listed at the end; none needs to land before the merge.

## What Fable ran, so the tree speaks and not the report

All on the lane's HEAD `db2f3a1e`, in Fable's container, on a server started from that tree (port 5173 confirmed free first).

| Gate | Lane's report | Fable's run |
|---|---|---|
| `node scripts/ratchets.mjs` | exit 0 | exit 0, "ratchets: OK." |
| Five named unit files | 103 pass | 103 of 103 pass |
| `pnpm check` | 0 errors, 12 warnings in 5 files | 0 errors, 12 warnings in 5 files |
| `e2e-phone/loupe-appliance-phone.test.ts` | 3 of 3 | 3 of 3 |
| `e2e/loupe-appliance.test.ts` | 20 of 20 | 20 of 20 (8.7 min) |
| Full unit suite | 374 files, 7,001 passed, 5 skipped | 374 files, 7,005 passed, 1 skipped |
| `pnpm build` | exit 0 | exit 0 |

The full-suite totals agree at 7,006 tests. Four tests the lane's sandbox skipped ran and passed in Fable's. Which four: NOT ESTABLISHED.

Rig figures from Fable's run (RIG, not the Jurgenson scan): card width 920 and card height 878.45 at both viewports; aperture 882 by 440.95 over 13 press readings; far end 0.24458 with client width 880; two plus presses back to scale 1; bar 5 opens at 0.84648 against 0.84648 expected at client width 590; fresh load at 800 x 800 gives 220.91 at open, 152.42 after 2,003 ms, 152.42 stable, 152.42 at bar 3, 152.42 after foot plus. The phone's seven readings are value for value the control's: print 3,598, 2,878.39, 2,302.72, 2,878.39, 3,598, 3,598, 3,598; window 102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64; card 299.25 throughout.

## Question 1. Is the blocker closed?

**Yes. Confirmed, and the ceiling equals the measured count.**

- `wc -l apps/web/src/lib/score/Loupe.svelte` returns 2,992 on the lane's tree.
- `scripts/ratchets.json:11` reads `"apps/web/src/lib/score/Loupe.svelte": 2992`. The `bf88a71a` diff shows that line going from 3008 to 2992 in the same commit as the move, and nothing else in the file changing.
- The parent's file (`54de90e8`) is 3,043 lines, so the fall is 51.
- `node scripts/ratchets.mjs` exits 0 on the lane's HEAD in Fable's run.

The desk's second measurement also holds: in Dann's clone at `f277288c`, `git --no-optional-locks diff --stat 0e2d6b35 f277288c -- . ':(exclude)docs/'` prints nothing.

## Question 2. Did anything start computing differently?

**No value changed. The report's one named difference in evaluation is accurate, and it is slightly wider than the report words it.**

The three expressions, old (`54de90e8`, from the `bf88a71a` diff) against new:

- **`cardWidth`.** Old: `isPhone ? Math.min(maxWidth, Math.max(MIN_WIDTH, stripWidth + FRAME_SIDES)) : Math.min(maxWidth, APPLIANCE_WIDTH)`. New: `loupe-hold.ts:309-311`, the same expression with `contentWidth` in place of the sum, called at `Loupe.svelte:1883` with `stripWidth + FRAME_SIDES`. `MIN_WIDTH` is 280 at `loupe-hold.ts:306` and `APPLIANCE_WIDTH` is 920 at `:269`, as before. `FRAME_SIDES` stays at `Loupe.svelte:298` and is still read at `:2038`.
- **`fitRoom`.** Old: `isPhone ? maxWidth : Math.min(maxWidth, APPLIANCE_WIDTH)`. New: `loupe-hold.ts:314-316`, identical, called at `Loupe.svelte:1919`.
- **`heldWindow`.** Old phone key `${measure}|${maxWidth.toFixed(1)}|${unitPx.toFixed(3)}|${factor.toFixed(3)}` with `windowHeight`; old desktop key ending `|fit${songSizes.get(fitKey).toFixed(3)}` with `cropHeight * unitPx * baseMagnification * songSizes.get(fitKey)`. New: `loupe-hold.ts:323-335` builds the shared prefix once and returns the same two keys and heights. The call is `Loupe.svelte:1911-1912`; `heightHold.hold(held.key, held.height)` and the `derive` arm stay at `:1961`.

**Changed inputs: none.** Every input at `:1912` is a `const` in the scope the old expression stood in: `measure` (`:569`), `maxWidth` (`:648`), `baseMagnification` (`:856`), `cropHeight` (`:1051`), `windowHeight` (`:1678`), `unitPx` (`:535`), `fitKey` (`:541`), and the `factor` parameter (`:559`). The call moved from inside the returned literal to the statement before it, and no binding can change in between.

**The evaluation difference.** `songSizes.get(fitKey)` and `heldWindow` now run on every pass through `attempt`. Before, that read ran only when `derive` was false and the form factor was the desktop. So the new evaluations are the `derive` passes, as the report says, and also the phone's passes, which the report covers only by "every pass". It costs nothing in either case:

- `songSizes.get` is a pure read that answers a number, 1 when the key is absent (`loupe-fit.svelte.ts:17`), so nothing throws and nothing is written.
- The same effect already reads `songSizes.get(fitKey)` at `Loupe.svelte:542` on every run, on both form factors, so no new subscription exists.
- On the phone `fit` and `atFit` are computed and discarded; `a.fit.toFixed` is reached only on the desktop branch (`loupe-hold.ts:334`).

**One thing the report does not mention: a shadowed name.** `const held` at `Loupe.svelte:1912` sits inside `attempt`, whose default parameter is `h: MeasureHold = held` (`:558`), meaning the effect's own `held` (`:554`), which is read again at `:2021`. A default parameter resolves in the enclosing scope, so `:558` still reads the `MeasureHold`. This is proved three ways and not argued: the type check passes (the inner object is not a `MeasureHold`), 20 of 20 desktop and 3 of 3 phone tests pass through `attempt(derived.minGap, false)` at `:2022`, and no other line between `:554` and `:1969` reads `held` except a block-local at `:893-894`. It computes the same. It is a trap for the next editor, since the comment at `:551` says "`held` IS WHAT THE EFFECT HOLDS". See fix 1.

## Question 3. Did the seven amendments land?

| # | Amendment | Status | Where |
|---|---|---|---|
| 1 | Three phone checks in place of the byte-identical check | **Applied, all three** | `git diff 54de90e HEAD -- …/LoupePrintStrip.svelte` is empty (Fable ran it). Literal `0e2d6b35` expressions at `loupe-hold.test.ts:124-128` (phone width), `:154-159` (phone key and `drawn`). The seven-reading sequence is asserted at `e2e-phone/loupe-appliance-phone.test.ts:76` onward and passes in Fable's run. |
| 2 | Repair 6 fenced, and not stubbed | **Applied as its fallback** | Nothing was stubbed: `loupe-appliance-rig.ts:77` still reads `toCheck: () => []`, and a grep of the rig and both test files for `poemJoin` returns nothing. `.fill` is reported NOT ESTABLISHED and unbuilt. |
| 3 | The three inputs defined | **Applied** | `fit` at `Loupe.svelte:1911`; `drawn: windowHeight` and `atFit` computed in the component at `:1912`; `contentWidth` is `stripWidth + FRAME_SIDES` at `:1883`; `FRAME_SIDES` stays at `:298`. |
| 4 | Comments travel, reworded only where they point at a neighbour that stayed | **Applied** | Fable diffed the moved comment lines against `54de90e8` with whitespace normalised. One reword: "`stripWidth` below" became "`stripWidth` in the component" (`loupe-hold.ts:281`). The only other differences are the two `export` keywords. One new line in the component (`Loupe.svelte:1881`) and one doc line over `cardWidth` (`loupe-hold.ts:308`) are additions, not rewordings. |
| 5 | Three more assertions in 6e | **Applied** | `fitRoom` on both branches at `loupe-hold.test.ts:142-149`; heights `drawn` and `atFit` at `:158` and `:165`; the phone key moves with the zoom at `:174-178`. |
| 6 | `raiseFresh` at 800 x 800, poll about 10 s | **Applied** | `e2e/loupe-appliance.test.ts:150-172`: viewport at `:151`, `raiseFresh` at `:152`, the three assertions at `:169`, `:171`, `:172`, plus a stability read. Passes in Fable's run with the figures above. |
| 7 | Two wordings in the brief | **Applied in brief r2** | r2 reads "the figures the lane's report names" and records "three weeks ago" as the desk's error. A brief change, with nothing to build. |

**Was leaving `.fill` unbuilt avoidable?** Fable finds no evidence that it was. `canFill` needs `fillable` to find a plan (`poem-join.svelte.ts:242-245`, `:230-239`); the plan has one writer, `run()` at `:142`; and `run()` returns early without a published poem and a ready scan state (`:116-118`), which the module says exists only for a song read from a scan (`:10-12`). Supplying that on the rig is fabricating the join's inputs, which is the stub the amendment ruled out. What Fable did not test: the lane's stated reason that the OMR models returned HTTP 404 in its sandbox. NOT ESTABLISHED, and not needed for the conclusion.

The other repairs, for completeness: repair 1 at `test.ts:391`; repair 2 at `rig.ts:97` and `:122` (reading `.print .strip`, the element bound at `LoupePrintStrip.svelte:236-241`), used at `test.ts:442`, `:461`, and tightened to three places at `:465`; repair 4 at `test.ts:46`; repair 5 at `test.ts:303-307` with the assertions at `:314-315`; repair 7 as amendment 1.

## Question 4. Does the process slip cost anything?

**No.** `git diff --stat dbc471d HEAD` lists one file, the report. So the code and test tree at the lane's HEAD is `dbc471d2`'s tree, and Fable's runs above cover it in full: both e2e files, the type check, the build, the ratchets, and the unit suite.

Whether the lane's own reported run was on that tree cannot be read from git: NOT ESTABLISHED. The timestamps are consistent with it (`dbc471d2` at 03:12:38 UTC, the report commit at 03:28:19 UTC, the e2e run at 7.8 minutes). It no longer matters, because the same tree passes independently. `dbc471d2` touches only `e2e/` and `e2e-phone/` files, and the unit suite excludes `e2e/**` (`apps/web/vite.config.ts:46-47`), so the unit result could not depend on that commit in any case.

What stays: the commit message says "WIP, repairs not yet run" in history. That is a record, not a defect.

## Fixes

None blocks the merge.

1. **Not blocking.** Rename the inner `held` at `Loupe.svelte:1912` and its two reads at `:1961` (for example to `heldWin`), so the name keeps the meaning the comment at `:551` gives it. No line count change, so the ceiling is unaffected. It can ride with any later Loupe lane.
2. **Not blocking.** `e2e-phone/loupe-appliance-phone.test.ts:74-75`: the comment says the expected figures are "read from the lane report". Their source is Fable's measurement on a control whose two Loupe components are byte-identical to `0e2d6b35`. One clause to correct.
3. **Not blocking, and not this lane's.** The ratchets script, while exiting 0, prints ceilings it asks to have lowered on files this lane did not touch, among them `pairings.ts` 1422 to 1372, `pipeline.ts` 901 to 896, `LearnContent.svelte` 4099 to 4097, `ScoreUploader.svelte` 867 to 865, and `CalibrationWizard.svelte` 1126 to 1124. Fable read only the last five lines of that output, so the full list is NOT ESTABLISHED. A desk chore on `Shane`.

## Notes

- The report's body says "written 2026-12-01" under a filename dated 2026-11-30. The commits are 03:10 to 03:28 UTC on 1 December, which is 30 November in Toronto.
- The report gives the lane's unit baseline as 6,989; the as-built review quoted the lane's earlier figure of 6,993. Fable did not reconcile the two.
- The lane did not re-run the older desktop e2e files (`loupe-aperture`, `loupe-head-caret`, `loupe-header`, `loupe-rest-bars`) after step 6, and neither did Fable.

## NOT ESTABLISHED

- **Anything on the Jurgenson scan.** Every figure here is the rig's. Dann's walk is where they meet a real scan.
- **`.fill` in the row**, on the desktop or the phone. Never drawn on the rig; left for the walk.
- **The four older desktop e2e files after step 6**, including whether `loupe-header.test.ts:47` still fails as at baseline.
- **Which four tests the lane's sandbox skipped** that ran in Fable's.
- **Whether the lane's reported run was on `dbc471d2`'s tree.** Superseded by Fable's run on that tree.
- **WebKit and a real finger.** All touch results are Chromium emulation.
- **Whether CI on GitHub passes.** Fable ran the script CI runs, not CI.

## For the estimates table

Fable cannot read its own meter, so the token figure is an estimate: about 130,000 tokens. Tool uses: 22 (2 on the bridge, 19 in the container, 1 hand-back). Elapsed: about 32 minutes, of which about 23 were waiting on the e2e run, the full unit suite, and the build.
