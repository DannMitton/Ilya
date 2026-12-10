# Brief: N.204 lane 132, follow-up: dead code rows 47 to 62, queued copy, and lane 125's held steps (Code, cloud lane), r2

Written by the audit lead (Opus 5.5), 2026-12-10. Lane number provisional: the coordinator assigns it. **r2 applies Fable's review of r1** (`review-fable-lane-132-brief_r1_2026-12-10.md`, SEND WITH AMENDMENTS, all 14 items applied as written), so it goes without a further review.

## What this is for

Dann, 2026-12-09: *"I'm hoping that your work results in a smaller footprint for Ilya with logical, well-organized modules and calls."* This lane finishes what lanes 123 and 125 left, and carries four small copy fixes Dann has ruled or will rule. **Part A and part C change nothing a singer meets.** Part B changes four strings, and nothing else.

## The lane

Branch `cloud-lane-132`. Push to `cloud-lane-132` only. Dann merges. Stage by explicit path; never `git add -A` or `git add .`. Do not use `git reset --hard`.

**Model and cost.** Sonnet. Cap 350,000 tokens (new input, cache creation, and output; cache reads apart). No subagents. Never read a capture file into context.

**Order:** A0, then part B (copy), then part C (lane 125's held steps, held twice already), then part A (dead code: group 4, then group 5), then the proof. **Stop at 260,000:** finish the item in hand, run the proof, and mark the rest NOT DONE. **If you cannot read your spend** (lanes 123 and 125 could not), do not stop early for that reason: do parts B and C and group 4 (rows 47 to 52), then take group 5 in order, and stop taking rows only when the session warns you that context is running short. Then run the proof and mark the rest NOT DONE. Say in the report that the spend was unreadable.

### A0. The base

1. `git fetch origin`. Report the full hashes of `origin/Shane` and `origin/cloud-lane-125`.
2. **If `origin/Shane` already contains `8942fdbc`** (`git merge-base --is-ancestor 8942fdbc origin/Shane`): `git checkout -B cloud-lane-132 origin/Shane`, and go on.
3. **Otherwise, stack:** `git checkout -B cloud-lane-132 origin/Shane`, then `git merge --no-edit origin/cloud-lane-125` (which carries lanes 123 and 124). The audit lead ran this merge on `cc9fe743` plus lane 131; it gives exactly two conflicts. Resolve them as follows and nothing else:
   - `apps/web/src/lib/voice/VowelCapture.svelte` (conflicts in both cases): take lane 123's deletion of the `.vowel-btn.placed { border-style: solid; }` rule, and keep lane 128's `/* MID ROSE, DARK TEXT, lane 128 … */` comment line.
   - `scripts/ratchets.json`: it conflicts only if Shane carries lane 131. If it conflicts, take lane 125's side for every ceiling. Then, conflict or not, run `node scripts/ratchets.mjs`. For each file it names as over its ceiling, set that ceiling to the file's line count as the script reports it. **Expected breaches, and no others:** `apps/web/src/lib/components/Drawer/Drawer.svelte` (1,989) always, and `apps/web/src/routes/+page.svelte` (5,524) only if Shane carries lane 131 (without it, 5,504, with no breach). Run the script again. It must say OK.
   - **A conflict in any other file, or a breach in any other file:** stop and report. Do not resolve it. A line count that differs from the ones above by a few lines, in these two files only, is not a stop: Shane may have moved. Report the counts.
   - Commit message: "Stack lanes 123, 124, and 125 on Shane for lane 132 (conflicts resolved as the brief says)". Report this commit's hash. If the desk merges 123, 124, and 125 first and resolves them the same way, this commit then adds nothing. The desk may instead merge `cloud-lane-132` alone, which lands all four.
4. Your first commit after A0 copies this brief from `/mnt/project-files/audit/briefs/` into `docs/sessions/`, unchanged. If the mount is not readable, say so and go on. The row list is already in the tree at `docs/sessions/lane-123-dead-code-rows_r3_2026-12-09.tsv`.
5. **The reference.** Take your own base capture at the A0 commit (or at `origin/Shane` if step 2 applied), with the settings in `docs/sessions/n204-baseline_lane125/REFERENCE.md`, before part B. Everything below compares against it. Lane 125's capture is not this lane's base, because Shane carries lanes 127 and 128 (VOICE colours), and perhaps lane 131 (the export format). Report the base's hash and the capture's manifest hash.

## Fences (from the record; they win over anything below)

- `score/reconciliation/` is untouched (CONTRACT §8).
- `VocalLineEvent`'s shape, `analyzePerVerse`, and `underlay-donor.ts` are untouched (CONTRACT.md:257).
- **`apps/web/src/lib/voice/engine/` is untouched** (CONTRACT.md:260, N.49), **except `live.ts` in step C2**, as lane 125's brief allowed. Inside `finish`, the lines from `dbg('sweep complete…')` to the `runCapture` call are the hand-off to the extractor. Do not touch them.
- **No i18n key is deleted.** A key whose last reader this lane removes is marked in place: "UNUSED SINCE lane 132 (<reason>). Kept and marked in place, with its ratified French." Grep its prefix for built keys first (for example, `insights.key.noun.${…}`).
- No stored-format change. A field written to IndexedDB or a binder is not dead, even if nothing reads it back.
- No ratchet ceiling raised, except in A0. At the end, lower every ceiling the ratchet script names, in one commit.
- **Baseline files hash what they hash.** If a removal moves `insights-blocks-baseline.json`, `strophic-byte-baseline.json`, or any approval or golden file, restore the code, mark the row "kept, hashed by <file>", and go on. Never regenerate one.
- **Tests that read source as text:** if a removal breaks one, restore the code, mark the row "kept, read as text by <test>", and go on.
- For part B and part C, a moved baseline file or a broken text-reading test is a stop for that item: restore it, report, and go on to the next item.

## Part B. Copy (four items; strings for Dann's one wording check)

**Rule for this part:** change exactly the strings below. B1 and B2 have tests that pin them: update those in the same commit. B3 and B4 have none: add one assertion for B3 (both languages) beside the B1 pins or in `insights/ratified-lines.test.ts`, and none for B4. A string marked PENDING is built with the wording shown, and the report lists it at the top for Dann's ruling. If he changes it, the desk edits the string before the ship.

**B1. The INSIGHTS passaggio lines in Italian** (Dann, 2026-12-10 03:04 UTC, on a card: "Yes, Italian here too"). `i18n.ts`, pinned in `apps/web/src/lib/insights/key-strings.test.ts:51`, `:57`, and `:60`. Two rendered-line tests also hold the old words: `key-lines.test.ts:84` and `:134` ("your first passaggio"). Update both to "your primo passaggio" in the same commit. `git grep -n -E "first passaggio|second passaggio|upper passaggio|premier \*passaggio|second \*passaggio|passaggio\* supérieur" -- apps packages` must return nothing afterwards. `insights-blocks-baseline.test.ts` runs with no intake, which is the `working` register, so it should not move. If it does move, stop B1 and report: do not regenerate it.

| Key | Now | New EN | New FR |
|---|---|---|---|
| `insights.key.why.sustained` | "a long note in the upper passaggio" / « une note longue dans le *passaggio* supérieur » | "a long note in the secondo passaggio" | « une note longue dans le *secondo passaggio* » |
| `insights.key.noun.primo.plain` | "your first passaggio" / « votre premier *passaggio* » | "your primo passaggio" | « votre *primo passaggio* » |
| `insights.key.noun.secondo.plain` | "your second passaggio" / « votre second *passaggio* » | "your secondo passaggio" | « votre *secondo passaggio* » |

**PENDING, one question for Dann (the audit lead raises it, not the lane):** the two `.plain` keys are the plain register, which `registerFor` (`comments.ts`) picks from the voice questions' seventh answer. After B1, `plain` and `technical` read the same ("your primo passaggio"), so the plain register keeps only its other differences. Build B1 as written. If Dann prefers to keep a plain gloss, the desk edits the two strings before the ship.

**B2. The tempo reset label follows what it does** (Dann, 2026-12-10 03:00 UTC: "yes :)"). `TempoControl.svelte:165` calls `tempoUi.choose(null)`. That returns the printed tempo when the score prints one, and *Ilya*'s estimate when it does not. Today the label always says "Use *Ilya*'s estimate".
- Add one key, `tempo.usePrinted`: EN "Use the printed tempo", FR « Utiliser le tempo imprimé ». RULED: Dann saw both wordings when he said "yes :)". « imprimé » matches the ratified `intake.tempo.printed`.
- Keep `tempo.useEstimate` ("Use Ilya's estimate" / « Utiliser l’estimation d’Ilya »), unchanged.
- The label is chosen by **the resolution that `choose(null)` would restore,** which is `tempoUi.withoutChoice` (`tempo-ui.svelte.ts:46`), not `cur`. Add one pure function to `singer-tempo.ts`: `resetLabelKey(r: Pick<TempoResolution, 'provenance'> | null): 'tempo.usePrinted' | 'tempo.useEstimate'`, which returns `'tempo.usePrinted'` when `r` is not null and `tempoSource(r) === 'printed'`, and `'tempo.useEstimate'` otherwise. `TempoControl.svelte:165` then reads `{T(resetLabelKey(tempoUi.withoutChoice))}`. This one new function is allowed. Update the three comments that quote the old label (`TempoControl.svelte:7` and `:22`, `tempo-ui.svelte.ts:51`). Leave the `use-estimate` class name.
- Tests: keep `tempo.test.ts:216`. In `tempo.test.ts`, add the new key in both languages, and `resetLabelKey` on two scores through `TempoUi` (the pattern at `tempo.test.ts:104-114`): one with a printed tempo, one without. `e2e/tempo.test.ts:104` and `:135` use a score with no printed tempo, so "Use Ilya's estimate" stays right there: leave them.

**B3. French plural** (grammar agreement, from the GUIDE thread via the coordinator). `loupe.undo.cleared` at `i18n.ts:546`: FR « placement retiré » becomes « placements retirés ». EN "placements cleared" stays. The comment at `:550` says the participle « retirée » was adopted from this key. That stays true, so leave the comment. No other key or test holds « placement retiré » (verified on `8942fdbc`). The block comment at `:538-540` calls this family RATIFIED: add one line under it, "`loupe.undo.cleared` made plural in lane 132 (grammar agreement), PENDING Dann." **PENDING for Dann** (French is his). Do not touch `loupe.place.clear` (« Retirer le placement »): the audit lead asks Dann about it separately.

**B4. The ё chooser's colon** (OQLF: a non-breaking space before « : »). `InspectorPanel.svelte:1320` writes `{t('inspector.yoToggle', language)}:`, a bare colon, so the French has no U+00A0. The file has no colon helper and no other label with a French colon, so do not search for one. Change line 1320 to `{t('inspector.yoToggle', language)}{language === 'fr' ? '\u00a0:' : ':'}`, with the non-breaking space written as the JavaScript escape `\u00a0` (six characters), never as a typed character. Add no line: `InspectorPanel.svelte` is on its ceiling (2,397). No i18n string changes.

**Not in this lane:** moving the import notices next to EXPORT AND IMPORT (queue row 15). That is a small UI lane of its own.

## Part A. Dead code, rows 47 to 62

**The list** is rows 47 to 62 of `/mnt/project-files/audit/briefs/lane-123-dead-code-rows_r3_2026-12-09.tsv`, in order: groups 4 (rows 47 to 52) and 5 (rows 53 to 62). **Each row's note (last column) wins over its title and evidence.** Lane 123 left them all NOT DONE, so none is half-taken.

**Take lane 123's rules unchanged.** Read these three sections of `docs/sessions/brief-n204-lane-123-dead-code_r3_2026-12-09.md` (it is in the tree after A0) and apply them as written:
- **"A2. The rest of the list"**: what counts as a reader (`git grep`, `.svelte` markup, built keys, dynamic imports, re-exports); claims a grep cannot prove; one level of orphaned locals; the three outcomes; test-only code (remove both, re-point then remove, or keep). Row 48 (N204-a-K1) is the "re-point, then remove" case that brief names.
- **"Style"**.
- Lane 123's "Must not" is replaced by this brief's own, at the end. Lane 123's rules govern part A only. Row 53's note (inline, and move the paragraph) is a ruling and is allowed.

**Rows with a ruling in their note** (read the note in full before acting): 51 (NARROWED), 53 (inline `isAdviceBearing` and move the ruling paragraph), 54 (the camera diagnostic: whether the desk recorded its answer is NOT ESTABLISHED; if you cannot find the record in `docs/`, keep the diagnostic and report it), and 56 (`vaultError` may be a defect: remove only what the note says). Row 57 has no note and touches `types.ts`: the fences decide. A field on `VocalLineEvent` stays. A field of a stored `ParsedScore` (a kept scan reading) stays, even with no reader. Report each as kept. If row 54 removes the diagnostic, add the Playwright spec that reaches `IntakeCamera.svelte` to family 10.

**Three more items, from lanes 123 and 125, under the same rules:**
- **A-x1 (report only).** `docs/memory/` is out of bounds, so do NOT edit `OWED.md:929`. List it in the report for the desk.
- **A-x2.** `apps/web/src/lib/omr/note-kinds.ts:8-13` says the score parser keeps cue notes as ordinary events. Since lane 125's step 1 that is false. Correct the comment for cue notes only: a cue note, and a note with `print-object="no"`, takes its time and adds no event (`isUnprinted`, read at `musicxml-parser.ts:350` and `:725`). A note in voice 2 or later is still kept as an ordinary event, so that half of the sentence stays. Comment only. Do not change what `skipOf` or `wouldSkipOf` return.
- **A-x3.** `packages/score-parser/src/printed-marks.ts`: lane 125 put the `escText`/`escAttr` block between `READ_SCAN_ORIGIN`'s doc comment and its `export`, so that comment now documents the wrong line. Move the one-line doc comment at `printed-marks.ts:14` down to sit directly above `export const READ_SCAN_ORIGIN` (`:23`). Move nothing else.

**After each commit,** run families 1, 2, and 6 of the harness (they take seconds) and `pnpm exec vitest related <files> --run` in the touched package. A failure is fixed, or the row restored, before the next row. After part B's last commit, run family 6 once and keep the result as the working copy for these per-commit checks. Parts A and C must leave it byte-identical. Families 1 and 2 compare with the base capture throughout.

## Part C. Lane 125's held steps (coordinator decision, 2026-12-10 03:07 UTC)

These are behaviour-neutral refactors. Lane 125's brief r2 (`docs/sessions/`, its "Step 2a and step 5a" section) holds their full text. Apply it as written, with these line references updated to the tree.

**C1 (was 2a).** Lift `geometryAt` (a closure of about 184 lines inside `planPrintedSlurs`, `ties-and-slurs.ts`) to module scope, with behaviour unchanged. Lane 125's step 2b changed the `ends` map inside it (`:486`), so read the current code first. Pass what the closure captures as one context argument: do not change what it computes. Do not touch `staff-renderer.ts` (it is on its ceiling). `ties-and-slurs.ts` (640 lines, no ceiling) may grow only by the argument plumbing: report the count. Family 1 must be byte-identical to the base capture after this commit, and family 4 at the final proof.

**C2 (was 5a).** In `voice/engine/live.ts`, extract `endRun()` for the six end-of-run sites (`closeVisit`, `reset`, `cancel`, `fail`, `finishReadiness`, `finish`). **Report first, in a table:** for each site, the fields it clears, and whether it releases forced, unforced, or not at all. **Lane 125's step 5b added a forced release** on an analysis-time `MIC_FAILURES` error (`live.ts:784`). That call is not an end-of-run site: leave it where it is. A site that does not clear a field today clears it after C2 only if you can show the field is already empty there. Otherwise that site keeps its own lines. `endRun()` holds only the clears that every site it serves already makes. `this.gen++`, `visit`, `asked`, `lastFailed`, and `loggedFirstChunk` stay at their own sites. Each site keeps its own `releaseAudio(...)` call with its own argument, unless `endRun` takes the argument as a parameter and the table shows each site passes what it passes today. In `finish` and `finishReadiness`, the locals are read before `endRun()` and the callbacks come after it, as now. C2 adds no import (`voice/no-network.test.ts:53-58` pins the import list). If any test that reads `live.ts` as text breaks, restore `live.ts`, mark C2 "not done, read as text by <test>", and go on. Keep "terminal before any callback". `live.test.ts` and `live-analysis-failure.test.ts` pass untouched.

## The proof, at the last commit

- Use the `VERCEL_GIT_COMMIT_SHA`, `TZ`, and Node version that lane 125's `REFERENCE.md` records, and its comparison rules for files that are not byte-stable.
- **Families 1, 2, 3, 4, 5, and 10 equal the base capture,** under the reference's comparison rules for files that are not byte-stable (PDF dates, the binder's random song id). **Family 6 differs by exactly five lines of `i18n-table.jsonl`** (and so its `.sha256`): the three B1 keys and `loupe.undo.cleared` changed, and `tempo.usePrinted` added. The key count rises by one. List the five lines. B4 changes no string and appears in no capture. If a family 3 or family 4 capture does show a B1 string, that is expected: list the line. Families 7 to 9 move with any source change: report the file count, the total bytes, the non-hashed paths, and the precache list, before and after. A new non-hashed path, or a worker chunk that grows by more than 2 KB, is a stop.
- **Any other difference:** halve to find the commit, `git revert` it, and mark the item "reverted, differs in family N". Two reverts and the lane stops.
- **Family 10 (Playwright):** run at least the specs that reach what you touched: `tempo`, `voice-pane`, `voice-stations`, `calibrate-new`, `insights-key-lines`, `insights-page`, `loupe-header`, `loupe-appliance`, `strophic-melody`, and the phone `text-witness`. Run each failing test alone at your head and at your base. A test that fails at both is not this lane's, but name it. Lane 122's run already failed `heic-offline:43`, `insights-key-lines:780`, and `insights-page:224`.
- **Gates:** `pnpm test` (counts before and after, per package: they fall only by the tests removed, each listed, and rise by the tests added), svelte-check at 0 errors and no more than 12 warnings, the ratchets, and the build.
- **Record this lane's as-built capture** as the next rolling reference, with a `REFERENCE.md` in lane 122's form.

## The report

`docs/sessions/report-code-n204-lane-132_r1_2026-12-10.md` (`ls docs/sessions/` first). Also copy it to `/mnt/project-files/audit/lane-132/` if you can write there. It holds, in this order:
1. **Wording for Dann:** every string part B changed or added, with key, EN, and FR in a table, each marked RULED or PENDING.
2. A0: the hashes, whether it stacked, and the reference used.
3. Per row and item: the outcome and the evidence.
4. Keys marked in place; tests removed, re-pointed, or added.
5. Lines removed and added per area and in total; ceilings lowered.
6. The proof.
7. Token spend.
8. Items for the desk (including `OWED.md:929`).
9. **"What I could not establish."**

## Must not

- Touch a fence.
- Change any string a singer reads beyond B1 to B4.
- Rename, move, or extract anything beyond C1, C2, and A-x3.
- Fix a defect it finds: file it in the report.
- Edit `docs/memory/`.

## Style

Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no `simply`, `just`, or `easy`, and no exclamation marks.
