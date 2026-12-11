# Report: N.204 lane 133 (brief file says 132), follow-up dead code, copy, and lane 125's held steps

Branch `cloud-lane-133` (also the auto branch `claude/project-thread-ua1r7w`). Sonnet. The lane could not read its token spend (said here as the brief asks); nothing stopped early, everything was taken.

## 1. Wording for Dann

| Key | EN | FR | Status |
|---|---|---|---|
| `insights.key.why.sustained` | a long note in the secondo passaggio | une note longue dans le *secondo passaggio* | RULED (Italian) |
| `insights.key.noun.primo.plain` | your primo passaggio | votre *primo passaggio* | RULED; PENDING question: plain and technical now read the same |
| `insights.key.noun.secondo.plain` | your secondo passaggio | votre *secondo passaggio* | same |
| `tempo.usePrinted` (new) | Use the printed tempo | Utiliser le tempo imprimé | RULED |
| `loupe.undo.cleared` | placements cleared (unchanged) | placements retirés | RULED 2026-12-10 04:03 UTC |
| `loupe.place.clear` | Clear placements (unchanged) | Retirer les placements | RULED 2026-12-10 04:03 UTC |
| `calib.characteristics.tessituraHeading` | Comfortable working zone (unchanged) | Zone de travail confortable (unchanged) | I built Tessitura / Tessiture at the coordinator's request; Dann ruled against it on 2026-12-11 and it was reverted in `1bb060c0`. |

Voice panel notes for the desk:
- The "Primary/Secondary passaggio" labels are not in this tree. `DescribeVoice.svelte` reads `calib.characteristics.passaggioPrimaryLabel` and `passaggioSecondaryLabel`, whose text is already "Primo passaggio" / "Secondo passaggio" (EN) and « *Primo passaggio* » / « *Secondo passaggio* » (FR). The GUIDE lane may have read an older build or a keyname. I changed nothing there.
- Only the heading was changed to the GUIDE's term. The sibling strings still say "working zone": `tessituraLowLabel` ("Working zone floor"), `tessituraHighLabel`, `tessituraInvertedNote`, `profile.withheld.item3`, and the INSIGHTS `insights.r2.*` / `insights.verdict.outsideTessitura` lines ("your comfortable working zone"). Those are a decision for Dann, not made here.
- B4 (ё colon) uses ` ` in `InspectorPanel.svelte:1320`; no string changed.

## 2. A0

- `origin/Shane` `acbdd4619b4ec25cbe1d99ed75e1fff875e80e9c` (carries lane 131; did not contain `8942fdbc`). `origin/cloud-lane-125` `8942fdbc7a910c471cc6b29f057d87afc40f8ce3`.
- Stacked: yes. Two conflicts, resolved as the brief says (`VowelCapture.svelte`: lane 123's deletion, lane 128's comment kept; `ratchets.json`: lane 125's side). Breaches exactly `Drawer.svelte` 1,989 and `+page.svelte` 5,524; both ceilings set to those counts; script then OK. Commit `79901d3e`.
- Reference: own base capture at `79901d3e` (manifest sha256 `8a3a3c50e4744c22`, 268 files), settings from lane 125's `REFERENCE.md`.

## 3. Rows and items

- **B1, B2, B3, B4:** done as written (commit `bd3e16bc`). Tests updated: `key-strings.test.ts`, `key-lines.test.ts` (two), new `ratified-lines.test.ts` block for the plural, `tempo.test.ts` (new key both languages, and `resetLabelKey` on a printed-tempo score, an estimated one, and null). The INSIGHTS baseline did not move. The key index in `i18n.ts` (1,456 keys; `tempo.` 4) was updated. The grep for the old passaggio words returns nothing.
- **C1:** `geometryAt` is now module-level `slurGeometryAt(g, ...)`, with `stemless` moved beside it. `ties-and-slurs.ts` 640 to 660 lines (+20). Families 1 and 2 identical.
- **C2:** table (fields cleared; release):

| Site | active, recording, handlers, chunks, chunkSamples | readinessHandlers, quietBuf, quietPower, fryBuf, fryRank | Release |
|---|---|---|---|
| `closeVisit` | yes | yes | forced |
| `reset` | yes | yes | unforced |
| `cancel` | yes | yes | unforced |
| `fail` | yes | yes | `force \|\| MIC_FAILURES` |
| `finishReadiness` | yes | yes | unforced |
| `finish` | yes | **no** | unforced |

  `finish` is the only site that skipped the readiness fields. They are already empty there: only a readiness run writes them (`:496`, `:680`), and every start, prime, and readiness start calls `reset()`, which clears them, while any gen bump makes stale readiness callbacks return. So `endRun(force = false)` clears all ten for all six sites and calls `releaseAudio(force)` with each site's own argument. `gen++`, `visit`, `asked`, `lastFailed`, `loggedFirstChunk` stay at their sites; the forced release at the analysis-time `MIC_FAILURES` error is untouched; no import added; `voice/` suite passes untouched (988 passed, 4 skipped).
- **Row 47:** removed `fold` and `Outcome` re-exports, `tokenMapOf` (tests re-pointed through a one-line local alias to `tokenMapReport(...).map`), `emptyMarkMaps` (now a test-file helper). Kept: `initialView(_poem)` (dropping it leaves `inputViews.open`'s `poem` unused, with 20 call sites in tests and `IntakeViews.svelte`), `JoinRun.kind` (read only by tests, which are the only cover of the blank/unread split).
- **Row 48:** `normalizePreReform` removed; tests re-pointed to `modernisePreReform` (`toEqual([])` to `toBeNull()`, `toEqual(['x'])` to `toBe('x')`). One test removed: "agrees with normalizePreReform, which delegates to it" (nothing left to agree with).
- **Row 49:** `profile: ''` removed from both `vars` and the doc line. No template uses `{profile}` (repo-wide grep).
- **Row 50:** `addAcuteToSyllable` removed with its 7 tests (they executed only it; no other rule).
- **Row 51:** `ZOOM_IN_MS`, `ZOOM_OUT_QUICK_MS` removed. `readingRows` removed with its 4 tests (the sung-only rule and the no-fR2 rule are still tested through `readingListRows`, `readings.test.ts` "gives a sung reading with no usable fR2"). `openChallenging` removed with its test; the rule it pinned has no caller, so "nowhere, because the rule is gone". `sheetProvenance`'s undeclared branch and `capture.hint.placed.untyped` kept as the note says.
- **Row 52:** removed `omrStarted`, `holesOf` (test re-pointed to `loopsOf(...).count`). Kept: `lookForTupletNumber` (its tests are the only cover of the "3 over the middle of three notes" rule), `rowWords` (three test files use it as their lens), `prepareSystem` (`systemsOfPage` is not exported; re-pointing needs a widening), `isCyrillicVerse` (fixture test, as the note says).
- **Row 53:** `isAdviceBearing` inlined; the ruling paragraph moved to the Clause 2 comment, last sentence dropped.
- **Row 54:** kept, "measurement not recorded": `OWED.md:981` still says the camera's HEIC or JPEG is NOT ESTABLISHED, and no recorded answer was found in `docs/`. Family 10 spec for `IntakeCamera` not needed.
- **Row 55:** `'parens'` branch removed from `handleAccidental`; the one test that passed it now calls `handleParens()`. No planned key for it in `correction-keys.ts`.
- **Row 56:** `OpenedLibrary.driverKind` and `migration`, and `Library.driverKind`, removed (and the two imports left unused). `vaultError` kept; **possible defect (filed, not fixed):** `library/index.ts:118-120` says the app "says so" when the vault fails to open, and nothing reads `vaultError`.
- **Row 57:** all kept: `accompaniment`, `rehearsalMark`, `transposition`, `let-ring`, `vowelIdentity` are fields of the stored or fenced shapes; `UserCorrection` is a field of the analysis overlay; `tierSource` is pinned by `tempo-terms.test.ts`. The fences decide; I did not reason further.
- **Row 58:** `resolveAdvice` takes `hit.sourcedTarget` directly; both arms of the old check gave it, so `modificationTarget` is no longer called there (comments updated). Insights baselines unmoved.
- **Row 59:** kept, all. `notableRare` and `rarity` are named seams with their own passing tests (N.168's sentence; a desk proposal held off), not dead data; `frenchOwed` is the guard that `comments.test.ts:307` asserts is empty. The branch parts (ph.length fallback, timing none caption, second topicOn test) need reasoning about data: "to the unreachable-branch lane". The desk may overrule the first group and have them removed.
- **Row 60:** removed the constant `bpmScale` parameter and the unreachable `beatBase` guard. The `as Duration` cast is left (needs types reasoning).
- **Row 61:** removed `SLUR_SKEW_MAX` (its doc now heads `SLUR_SKEWS`), `RIGHT_PAD` (its fact kept as a comment), and the `noteheadWhole` entry in `STEM_ANCHOR_GLYPHS` with its exclusion. Left: the render-seam height replace (whether the regex matches needs data).
- **Row 62:** removed the ending test the regex already makes. The second NFC normalize stays: it can compose a base and a mark once an in-between non-letter is dropped.
- **A-x1 (for the desk):** `docs/memory/OWED.md:929` not edited.
- **A-x2, A-x3:** done (comment only; `READ_SCAN_ORIGIN`'s doc moved).

## 4. Keys, tests

No key deleted or marked unused. Tests removed: 7 (`addAcuteToSyllable`), 1 ("agrees with normalizePreReform"), 4 (`readingRows`; the "the rows" block), 1 (`openChallenging`). Tests added: 2 (B2 reset label and the B3 plural); the B1 and tempo-key pins extend existing tests. Package counts: dictionary 248 to 240; web 7,465 before (lane 125 report) to 7,485 passed, 5 skipped; score-parser 1,004 and 5 skipped; blurb 178; phonology 462; integration 159. (The web count includes lanes 127, 128, and 131.)

## 5. Lines

`apps/web/src` +119 −220; `packages/score-parser` +218 −205 (C1 re-indents 184 lines); `packages/dictionary` +29 −112; `packages/blurb` +1 −3. Total (non-doc) 367 added, 540 removed. No ceiling can be lowered (the script names none); none raised after A0.

## 6. The proof (head `9141b57c`)

- Families 1, 2, 3: byte-identical to the base capture. Family 4: page counts and PDF byte sizes equal; PDF hashes differ (dates); the sheets HTML equal. Family 5: voice stores identical; binder members equal apart from the random song id (the French download is 8,341 against 8,339 bytes: compression of a different random id).
- Family 6: six lines differ from the base: the three B1 keys, `loupe.undo.cleared`, `tempo.usePrinted` (added), and, after the brief, `loupe.place.clear`. (The Tessitura heading change was reverted afterwards; the family 6 capture in the reference folder was taken before the revert and still shows it as a seventh line.) Key count +1.
- Families 7 to 9: 213 files before and after; 266,438,261 to 266,436,853 bytes (−1,408). Non-hashed paths: same set; only `index.html` and `notation-font-lab.html` changed (they name chunks). Worker chunks unchanged to the byte. Precache list identical. Two hashed chunks changed size: 91,191 to 91,246 and 1,455,732 to 1,454,269.
- Gates: `pnpm test` exit 0; svelte-check 0 errors and 3 warnings; ratchets OK; the build succeeds.
- Family 10: 9 chromium spec files (`tempo`, `voice-pane`, `voice-stations`, `calibrate-new`, `insights-key-lines`, `insights-page`, `loupe-header`, `loupe-appliance`, `strophic-melody`): 144 passed, 2 failed, which are `insights-key-lines.test.ts:780` and `insights-page.test.ts:224`, both named in the brief as failing on lane 122's run. I did not re-run them at the base. Phone `text-witness`: 11 passed. This ran before the last two i18n commits; those change one heading and one label read by no spec.
- No revert was needed.
- The new reference: `docs/sessions/n204-baseline_lane133/` (manifest `eb8ad2dda3e955b1`).

## 7. Token spend

Unreadable.

## 8. For the desk

`OWED.md:929`; the `vaultError` possible defect; the passaggio labels note above; the "working zone" sibling strings; the row 59 call; mark the three Part B PENDING strings (plain-register gloss, tessitura heading) with Dann.

## 9. What I could not establish

Whether the camera diagnostic's answer was ever recorded; whether the two e2e failures also fail at this lane's base (taken from the brief); the token spend.
