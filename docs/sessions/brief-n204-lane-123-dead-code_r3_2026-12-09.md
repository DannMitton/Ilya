# Brief: N.204 lane 123, dead code (Code, cloud lane), r3

Written by the audit lead (Opus 5.5), 2026-12-09. **r3 applies Fable's delta review** (`review-fable-lane-123-brief_r2-delta_2026-12-09.md`, SEND WITH AMENDMENTS, items 1 to 9 applied as written, so it goes without a further review). The list is `lane-123-dead-code-rows_r3_2026-12-09.tsv`: 62 rows in five groups, each row with its note in the last column. Before that, r2 applied Fable's review of r1** (`review-fable-lane-123-brief_r1_2026-12-09.md`, BLOCK, seven blocking items and six amendments). It does that by splitting the lane in two:
- **This lane is dead code only.**
- **Copy and the Node pin moved to lane 124** (`brief-n204-lane-124-copy-and-node-pin_r1_2026-12-09.md`).


**Cut only after lane 122 is merged,** from the `Shane` tip that carries it.

## What this is for

Dann, 2026-12-09: *"I'm hoping that your work results in a smaller footprint for Ilya with logical, well-organized modules and calls."* He also ruled that Claude deletes dead code itself. This lane removes code that nothing in the shipped app runs. **It changes nothing a singer meets,** and the behaviour capture proves that.

## The lane

Branch `cloud-lane-123`. **First git commands:** `git fetch origin`, then `git checkout -B cloud-lane-123 origin/Shane`. Do not use `git reset --hard`. Report the base's full hash first.

**Your first commit** copies this brief and its r3 row list from `/mnt/project-files/audit/briefs/` into `docs/sessions/`, unchanged. If you cannot read that folder, stop and say so.

**One commit per ledger row** (or per merged group, named below). Push to `cloud-lane-123` only. Dann merges. Stage by explicit path; never `git add -A` or `git add .`.

**Model and cost.** Sonnet. Cap 400,000 tokens (new input, cache creation, and output; cache reads reported apart). No subagents. Never read a capture file into context.

**Stop rule.** At 280,000 tokens spent, take no new row. Run the A3 proof on what is committed, mark every remaining row NOT DONE in the report, and push. **If you cannot read your own spend, stop taking rows at the end of group 3.** The five groups are in order of sureness: A1; large and sure removals; unused imports, CSS rules, props, locals, and write-only fields; test-only code; and rows that need judgement.

## Fences (from the record; they win over anything below)

- `score/reconciliation/` is untouched (CONTRACT §8).
- **`apps/web/src/lib/voice/engine/` is untouched** (CONTRACT.md:260, N.49).
- `VocalLineEvent`, `analyzePerVerse`, and `underlay-donor.ts` are untouched (CONTRACT.md:257).
- **No i18n key is deleted.** A key whose last reader this lane removes is marked in place, in the form `i18n.ts` already uses: "UNUSED SINCE lane 123 (<reason>). Kept and marked in place, with its ratified French." **Before marking a key, grep its prefix for built keys** (for example, `insights.flag.${flag}`).
- No stored-format change. A field written to IndexedDB or a binder is not dead even if nothing reads it back.
- No ratchet ceiling raised. **Record the ratchet script's list of lowerable ceilings before row 1** (it names eight today). At the end, lower every ceiling it names, in one commit, and say which ones the lane caused.
- **The baseline files hash what they hash.** If a removal moves `insights-blocks-baseline.json`, `strophic-byte-baseline.json`, or any approval or golden file: restore the code, mark the row "kept, hashed by <file>", and go on. Never regenerate one in this lane.
- **Tests that read source as text** (about 37 do): if a removal breaks one, restore the code, mark the row "kept, read as text by <test>", and go on.

## A1. The tessituragram (Dann, 2026-12-09 14:13 UTC: "Sigh. Yes."), rows 1 to 4 (group 1)

- **Remove** `apps/web/src/lib/insights/Tessituragram.svelte`, `FitTable.svelte`, `cycle-dose.ts`, and `cycle-dose.test.ts` (ledger N204-l-L1, N204-t-S4-unreached for FitTable only).
- **In `tessituragram-layout.ts`, keep exactly `Measure`, `GlyphBox`, `GlyphOf`, and `STAVE_LINES`.** Their live importers are `compass-stave.ts:17`, `CompassStave.svelte:16`, and `compass-stave.test.ts:10`. Rewrite the file's header to say what it now holds. Do not rename the file.
  - The import between this file and `insights.ts` runs from this file to `insights.ts`, not the other way.
- **Remove** `tessituragram-layout.test.ts` and `tessituragram-finding.test.ts`, keeping any test of the four surviving exports.
- **Row N204-l-L2, narrowed by Fable:**
  - **Keep** `halfMass`, `centre`, `cycles`, `halfMassBand`, and `centreOfGravity`. The INSIGHTS baseline hashes them, inside the `pitches` block. **Keep also** `NoteComment`'s `phraseTop`, `ceiling`, `leap`, and `descent` (ledger N204-l-L10, out of this lane): each block holds the whole comment (`singer-blocks.ts:267-269`), so they are hashed too.
  - **Remove** `PAGE_ONE_FINDINGS`.
  - Treat `vowelChartRows` and `crossings` under the test-only rule below.
- N204-l-T-CC (the comments on the dead figure) and N204-l-TOK-N8 close with the removed files. There is no `--font-ipa` token to remove: the `'Lato IPA'` literal goes with `Tessituragram.svelte`.
- **Every i18n key whose last reader A1 removes is marked in place**, including:
  - ten `insights.figure.*` keys;
  - eighteen `insights.fit.*` keys;
  - `insights.flag.noThreshold`, and the `insights.flag.*` family read through a built key.

  List them all in the report.
- **Correct the two comments that A1 makes untrue:** `i18n.ts:47` (the key index) and `:104-108` (FitTable's note, N204-t-F13). Then run `i18n-index.test.ts`, `french-italics.test.ts`, `ratified-lines.test.ts`, and `key-strings.test.ts`. `french-italics.test.ts:67` pins a key that stays, so that test stays.
- Row 4 (N204-l-D-delta3) is lane 120's leftovers in the same folder. Its row note names the four citation ids.

**Pacheco's credit must survive.** After A1, grep `insights.footnote.tessitura`, `pacheco2013`, and `pachecoTessitura`, and report each one's reader. Fable found that none passes through the removed files.

## A2. The rest of the list, rows 5 to 62 (groups 2 to 5)

Take the rows in order. **Read every row against today's tree before acting.** Line numbers move, and "open" in the list does not mean verified: Fable found two rows whose evidence the tree contradicts.

**What counts as a reader.** **Use `git grep`,** which skips untracked build output (after the first build, `apps/web/.svelte-kit/output` holds every surviving symbol) and `node_modules`. Search `apps/`, `packages/`, `scripts/`, `tools/`, the root `tests/` folder (the tests of `scripts/`), and `docs/sessions/`. **In `docs/sessions/`, only a `.ts`, `.mjs`, or `.py` file is a reader;** a mention in a `.md` file is not. The grep must include:
- `.svelte` markup, not only script blocks. A name interpolated in a template is read.
- String uses and built keys.
- Dynamic imports.
- Re-exports from an `index.ts`.

**Claims a grep cannot prove.** Some rows, or parts of rows, say that a branch cannot run, that a test is redundant, or that two arms are equal. A grep does not prove that. Act on such a part only where the lines themselves show it with no reasoning about data: two arms with the same text, or a function that returns a constant. Otherwise leave that part, mark it "to the unreachable-branch lane", and go on. A part that is dead because no data sets it (for example `vowelOverrides`, `frenchOwed`, and `notableRare`) is provable by grep: grep the data files and the tests, and say what you found.

**Where a row names fewer symbols than its title promises,** grep its `read_id` in the unit's read (`docs/sessions/read-fable-n204-unit-<unit>_*.md`; for units c, i, n, o, and t, `/mnt/project-files/audit/read-n204-unit-<unit>_r1_2026-12-09.md`) and read that entry only. Never read a whole read file.

**When a removal leaves a local with no reader,** remove that too, in the same commit, one level only.

**Each row's note (last column of the list) wins over its title and evidence.** The notes carry Fable's rulings and corrections.

Each row gets exactly one outcome, recorded in the report:
- **Removed.** Nothing in shipped code reads it.
- **Kept, with the reason.** A reader the row missed, a fence, a hashed baseline, or a text-reading test.
- **Test-only code.** Choose one of three:
  - **Remove both,** only where every non-test function the test executes is removed in the same commit, or where each surviving function it executes has its own direct test of the same behaviour. Name that test.
  - **Re-point, then remove.** Where the dead code wraps or aliases live code, change the tests to call the live function, run them, commit, then remove the wrapper. The test count does not fall. Row N204-a-K1 is this case: `normalizePreReform` wraps the live `modernisePreReform`, and `tests/pre-reform-normalizer.test.ts:19-125` is the only cover for «ѵ», «і», the soft sign, and hyphenated compounds. `toEqual(['x'])` becomes `toBe('x')`, and `toEqual([])` becomes `toBeNull()`.
  - **Keep, and report.** Where neither holds.

  For every test removed, the report gives the file, the `it` name, the rule it pinned, and where that rule is still tested (or "nowhere, because the rule is gone").
- **A field written but never read:** remove the write as well, unless the field is stored (a fence).

**Two row notes in prose, because they shape a whole group:** row 2 (N204-l-L2) is narrowed as A1 says. Rows that edit `scripts/ratchets.mjs` must leave its output identical (their notes say how). N204-g-1.5: remove the rules, and rewrite the comment at `IntakePanel.svelte:770-783`, which says they stay on purpose. N204-d-T1.2: `paperBreathClass` is interpolated at `+page.svelte:4284`; removing it changes a `class` attribute by one space, which is the one whitespace-only difference A3 accepts.

**After each commit,** run families 1, 2, and 6 of lane 122's harness (they take seconds), and `pnpm exec vitest related <the files you touched> --run` in the touched package, or the package's whole suite where that is under a minute. A failure is fixed, or the row restored, before the next row starts. Run the full A3 proof at the end.

## What this lane leaves out, and why (the selection rule)

The list is every ledger row with tier 1, kind `dead-code`, and status open or unchecked (92 rows; 2 more are disputed), minus the rows below. The report reconciles the count. Name each excluded row in the report's last table, so the ledger stays whole.
- **Not deletions, or needing a ruling** (Fable): N204-a-K16, N204-k-S7, N204-f-F1-5 (keep: a reachable guard), N204-f-F1-8 (keep: `barAnswers` is stored), N204-f-D-delta8 (a possible defect; file it), N204-f-D-delta11, N204-t-F04, N204-m-S19 (waits on D1), N204-e-D-delta9 (a desk choice pending), N204-n-T1-18, N204-k-S5 (a move, not a deletion), N204-h-T1-1 (print CSS; a later lane with its own print proof), N204-t-S1a-probes, N204-l-L10 (hashed inside the INSIGHTS blocks), and N204-b-DEAD-fields (`carriesPrintedSlurs` is live at `staff-renderer.ts:2298` and `page-layout.ts:264`; `wordContext` is inside the fenced `VocalLineEvent`).
- **Unreachable branches** need a separate method (state why the branch is impossible, then probe with a `throw`). They go to their own later lane: N204-a-K6, K7, K8, K9, K10, K11 (reasoned, and its title names a defect), K12, K13, N204-j-F14, and N204-f-F1-7.
- **Removing an `export` keyword alone** belongs to the framework step: N204-c-T1-2, N204-e-1.11, N204-b-DEAD-barrel, N204-b-D-delta6. Also knip's 347 unused exports.
- **Fenced:** N204-i-F13 (`voice/engine/`).
- **Not dead as described** (Fable ran it): N204-o-TOOLS-spike (pinned by `tools/e16-harness/verify_toolchain.py:200-201` and `:294`) and N204-o-TOOLS-png (opened by `gate07_scan_page1.py:34`). Both are re-opened in the ledger. The same holds for N204-t-S1b-fixtures under `tools/`.

## A3. The proof, at the last commit

- **Stop first** if anything other than lane 122's step 1 files differs between lane 122's reference base and this lane's base, under `apps/`, `packages/`, or `scripts/`.
- Use the `VERCEL_GIT_COMMIT_SHA`, `TZ`, and Node version that lane 122's `REFERENCE.md` records, and its comparison rules for files that are not byte-stable.
- **Families 1 to 6 and 10 must equal the reference.** The one exception is the `paperBreathClass` whitespace in any capture that holds that element. Families 7 to 9 may differ because chunks shrink: report the totals before and after.
- **Gates:** `pnpm test` (counts before and after, per package; they fall only by the tests removed, each listed), svelte-check at 0 errors and no more than 12 warnings, the ratchets, and the build.
- Say where a row's proof rests on grep and unit tests alone. The captures cannot see every path.
- **If a family differs,** find the commit by halving, running that family alone. Revert that row's commit with `git revert`, mark the row "reverted, differs in family N", and run the proof again. **Two reverts are the limit:** after that, stop and report what differs.
- **Record this lane's as-built capture** as the next rolling reference (r11 section 7, item 3), with a `REFERENCE.md` in the form lane 122 set.

## The report

`docs/sessions/report-code-n204-lane-123_r1_2026-12-09.md` (`ls docs/sessions/` first). It covers:
- The base.
- Per row: the outcome and the evidence.
- The keys marked in place.
- The tests removed or re-pointed.
- Lines removed per area and in total.
- Ceilings lowered.
- Pacheco's three readers.
- The A3 proof.
- The excluded-rows table.
- Token spend.
- **"What I could not establish."**

## Must not

- Touch a fence.
- Rename, move, or extract anything.
- Fix a defect it finds: file it in the report.
- Change any string a singer reads.
- Edit `docs/memory/`.

## Style

Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no `simply`, `just`, or `easy`, and no exclamation marks.
