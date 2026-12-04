# Review: brief-code-reading-outside-its-zone_r1_2026-12-04 (Fable, pre-send)

Filed by the desk 2026-12-04 as returned by Fable (subagent, 223,758 tokens, 30 tool uses, 6.6 minutes). Read on `Shane` at `f316a7d0`. **Its amendments are not yet applied: A5 is held for Dann's ruling on what the chart's coloured areas represent (his messages of 18:37 and 18:41), and r2 is written after that ruling, so the zone the note compares against is settled first.**

**Verdict: SEND WITH AMENDMENTS.** The reading of the code is right and the test is the shape the chart draws. Six amendments are blocking: a pinned test the plan breaks, two done-when tests that contradict the brief's own precedence rule, the no-fR2 test, the Playwright suite, two gaps in the ratchet plan, and one sentence in quotation marks that is not Dann's.

Read on `Shane` at `f316a7d0`. `git status` showed `docs/memory/INBOX.md` modified and the brief untracked; no source file was dirty. No test, server, or project code was run. The one computation is hand arithmetic in Python from constants read in the tree (finding 2 and answer 2). Paths are under `apps/web/src/lib/voice/` unless given in full.

## Answers in brief

1. **What exists:** right, with line slips (finding 9). `CalibrationWizard.svelte` is 1126 lines against a ceiling of 1126 (`scripts/ratchets.json:14`). The voice type is the Tier 1 id (`:238`, `profileStore.ts:101-110`) and the same value reaches the chart (`:867`).
2. **Same shape:** yes, SOURCED.
   - `project` (`chart/geometry.ts:139-141`) and `zoneEllipse` (`chart/tap.ts:31-39`) give `(x - cx)/rx = (ln f2Centre - ln f2) / (halfSpan x ln 2 / 12)` and `(y - cy)/ry = (ln f1 - (ln f1Low + ln f1High)/2) / ((ln f1High - ln f1Low)/2)`. The view cancels.
   - The fR1 semi-axis is half the window in log units. The axis directions (fR2 high on the left, fR1 low at the top, `geometry.ts:6-8`) do not matter to containment.
   - `ChartLayers.svelte:52-61` draws the same ellipse, rounded to 0.1 unit.
   - **The memo reproduces.** My arithmetic gives all eight of its Ell figures to three decimals under `bass` ([u] 0.9922), and under `basso-cantante` the ellipse trips the same five as its box test ([ɑ] is the nearest inside, 0.946).
   - "Exactly 1 is inside" matches the containment test the tree held until `66ada33d` (`inside`, `<= 1`) and the guard's inclusive edges (`engine/plausibility.ts:251`).
3. **Other sites:** two the brief does not name (findings 1 and 7). The VOICE pane, INSIGHTS, `SummarySheet.svelte`, and `printVowelSheet` show no note today and need none.
4. **One note per vowel:** holds with the code as it is (`outside.ts:24-25`, `:37`). It also empties two of the brief's own tests (finding 2).
5. **Ratchet plan:** workable; the wizard falls to about 1123 lines. It needs two additions (finding 5).
6. **Done-whens:** 1 and 2 are not executable as written (findings 1, 2, and 4). 3 is executable by a cloud lane: `apps/web/e2e/calibrate-new.test.ts:13-18` seeds `shane.profiles.v2` by `addInitScript` and `:364` opens the summary. 4 is the desk's.
7. **Strings:** no broken rule. Canadian spelling, no em dash, agentless, U+2019, French marked draft. One case where the sentence and the chart can disagree is finding 3.
8. **Rulings:** nothing overreaches. One default narrows "any excursion", and the card itself was a desk default (finding 8).

## Findings

**1. BLOCKING. Change item 4 breaks a test that pins the wizard's source, and the brief does not name it.**
- `apps/web/src/lib/analysis/every-sung-reading-counts.test.ts:97-101` reads `CalibrationWizard.svelte` and expects the text `outsideVowels(profile, ALL_VOWELS)`. Moving `:331-332` into a new component fails it.
- Its title is "the wizard hands the note the stored profile as it is: no verdict is computed for it". The zone note does compute a verdict for the note. The lane should not decide alone what that test becomes.
- Amendment, added to change item 4: "`apps/web/src/lib/analysis/every-sung-reading-counts.test.ts:97-101` pins `outsideVowels(profile, ALL_VOWELS)` in the wizard's source. Point it at the new component and keep its second assertion. Retitle it: 'the notes read the stored profile as it is, and the zone test changes no reading'. Add one case beside `:90-95`: a reading outside its zone and the same reading kept give the same `buildVoiceProfileSnapshot`."

**2. BLOCKING. Done-when 1's first two tests contradict change item 2.**
- The memo built six of the eight readings as `confidence: 'low'`; only [ɛ] and [o] are stable (`memo:25`). Change item 2 leaves out any vowel the unstable note names.
- So under `bass` the empty list passes trivially for six vowels, [u] included. Under `basso-cantante` the list is [o] alone, not five.
- The order is also wrong. Roster order is `ALL_VOWELS`, i e ɛ a ɑ o u ɨ ɪ ʌ (`CalibrationWizard.svelte:104-106`), so five stable readings come out as [i, a, o, u, ʌ]. The brief's [i, a, ʌ, o, u] is `VOWELS` order (`engine/types.ts:26`).
- Amendment, replacing the first three bullets of done-when 1:
  - "On `outsideOwnZone`, vowel by vowel, with zones from `computeZones`: the memo's eight readings under `bass` are all inside, and [u] at (289, 702) is inside; under `basso-cantante`, [i], [a], [ʌ], [o], and [u] are outside and [e], [ɛ], and [ɑ] are inside."
  - "On `outsideZoneVowels`, with all eight built stable (`confidence: 'high'`) and `ALL_VOWELS` order: `bass` gives an empty list; `basso-cantante` gives [i, a, o, u, ʌ]."
  - "With the memo's own confidences (six unstable, `memo:25`): `basso-cantante` gives [o] alone, and the unstable note names the other six."
  - "His stored [o], fR1 334 Hz and fR2 2241 Hz (`OPEN.md:4130`), alone in a profile under `bass`, is named."

**3. BLOCKING. The no-fR2 test is not the chart's.**
- The chart draws a dot whenever `f2` is a number above zero (`chart/zones.ts:135`, `ChartLayers.svelte:72`). It does not read `f2Quality`.
- The brief also sends `f2Quality === 'absent'` to the fR1-only branch. The older picker can store a positive `f2` with `'absent'` (`engine/analyze.ts:90-96`, `:180`). For that reading the chart draws a dot, the dot can sit outside on fR2, and no note appears. The brief's sentence "the chart draws such a reading as a bar" is false of it.
- Amendment, replacing the second and third sentences of change item 1: "`outsideOwnZone(dot, zone)` takes the `SungDot` the chart plots (`sungDots`, `chart/zones.ts:130-138`), so the note and the dot cannot disagree. A dot with no `f2` is the bar: outside where fR1 is below `f1Low` or above `f1High`. `f2Quality` takes no part, as it takes none in the drawing." Change the matching test bullet to "a reading with no `f2` is named only when its fR1 leaves the window; a reading with `f2` above zero and `f2Quality: 'absent'` is tested as the dot it is drawn as."

**4. BLOCKING for done-when 2. CI runs Playwright, and the stub's readings trip.**
- `.github/workflows/ci.yml:168` runs `pnpm exec playwright test --project=chromium`. The done-when names gates 4 and 5 only, and gives no command for either.
- The stub session returns [i] at 300 and 2200 Hz (`engine/stub.ts:34-45`). Under `bass` that is 1.77 half-spans from the centre of 1705 Hz. Every summary the suite reaches after a stub take will carry the new note.
- Established for one path: `apps/web/e2e/calibrate-new.test.ts:361-368` re-takes [i] from the summary and returns to it. Its `.first()` Re-take still finds the unstable note only because that note stays above the new one. I found no assertion that must fail; none was run.
- Amendment, replacing done-when 2: "Gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test`, gate 5 `pnpm --filter @ilya/score-parser test`, the build, `node scripts/ratchets.mjs`, and `pnpm exec playwright test --project=chromium`, each measured on the lane's own base first. Gate 4 is at baseline plus the tests this lane adds. The stub's readings (`engine/stub.ts:34-45`) fall outside the `bass` zones, so the suite's summaries now show the zone note: report every Playwright test whose screen or result changes, and change no stub value to quiet it. `CalibrationWizard.svelte`'s ceiling is lowered, not raised."

**5. BLOCKING. The ratchet plan needs the order, and the console line contradicts it.**
- `ALL_VOWELS` is a constant inside the wizard (`:106`), not exported. The new component's prop list in change item 4 omits it, so the component cannot give roster order.
- Change item 6 puts the console line "beside" `:668`, which is in the wizard. Change item 4 says no line is added there. A derived list also cannot log once: it would log on every render.
- Amendment to change item 4: add "`order` (the wizard passes `ALL_VOWELS`)" to the props. Amendment replacing change item 6's placement: "The line is written in the new component, in an effect that runs when the zone list changes, once for each vowel newly named. No line goes in `CalibrationWizard.svelte`."
- With those, the count works: `:331-332` go, `:865-866` become one line, the import at `:60` changes name, and `:61` keeps `markUseEstimate` for `:682`. `keepOutside`, `retakeFromSummary`, and `useIghEstimate` stay in the wizard. A snippet passes as a prop (`OutsideNote.svelte:18` already takes one).

**6. BLOCKING. One sentence in quotation marks is not Dann's.**
- "What exists, read" gives *"the summary no longer compares a reading with reference values"* in quotation marks after "Dann retired that 2026-11-17 23:21 to 23:38". Those are the code comment's words (`i18n.ts:1339`). His messages of that span are `INBOX.md:857-863` and do not contain the sentence. `CONTRACT.md` §0.0a forbids this.
- Amendment: "Dann retired that 2026-11-17 23:21 to 23:38 (`INBOX.md:857-863`; the comment at `i18n.ts:1339` records it as the summary no longer comparing a reading with reference values)." No quotation marks.
- The other three quotations are verbatim: `INBOX.md:899` and `:902` (as `OPEN.md:4096` and `:4098` carry them), and `INBOX.md:1097`. Add the `INBOX.md:1097` citation to the 18:15 quotation; the brief gives none.

**7. NON-BLOCKING. Name the two sites that already judge a reading against a window.**
- `checkPlausibility` runs at capture (`CalibrationWizard.svelte:294-295`) on the same `windowFor`, and stores `plausibility` on the reading. Nothing displays it: a grep of `apps/web/src` finds the field read only in a test grid (`analysis/adapter-grid.ts:30`). For a reading with no `f2`, the new test is that verdict recomputed with today's anchors.
- `applyIghDivergence` is a second, different test of [ɨ] (50 Hz and 100 Hz off a formula, `outside.ts:31`). The precedence rule already settles which note speaks.
- Amendment to "Searched": "Two sites already judge a reading: `checkPlausibility` (`engine/plausibility.ts:234-262`, stored at `CalibrationWizard.svelte:294-295`, displayed nowhere) and `applyIghDivergence` (`engine/divergence.ts`). The zone test reads its window from `computeZones`, never from the stored `plausibility`, because the anchors can have moved since the take."
- INFERENCE: on fR1, for the six Bozeman vowels, the new note is the retired comparison's own window under a new sentence. Dann's rulings of 2026-11-18 came later and govern. The brief's "does not revive it" is true of the strings, not of the arithmetic; say so.
- Sites checked that need nothing: `print-sheet.ts:29` mounts `VowelSpaceSheet` alone, so the printed sheet shows a dot outside its area with no words, as today. `SummarySheet.svelte:13` is a wrapper. `VowelCapture.svelte:110` draws the same model during capture and asks nothing. The table's marks stay two (`every-sung-reading-counts.test.ts:103-106`).

**8. NON-BLOCKING. Label what is the desk's.**
- **The card.** `INBOX.md:899` records Dann's ruling as "a singer who cannot judge a reading is owed the judgement" and the card as "DESK DEFAULT for the how, his to overrule". He then answered a question framed on the card at 23:49 (`INBOX.md:902`). The brief's "Ruled there: the one recovery path ... extends" gives him the mechanism. Write: "Ruled: the judgement is owed. The card is the desk's default, which he took up at 23:49 without changing it."
- **The precedence narrows "any excursion".** A reading that is both unstable and outside never has its excursion named: the unstable note speaks, and Keep there quiets both (`plausibilityOverride`). On the memo's build of his own profile that covers six of eight readings. The brief marks it DESK DEFAULT; add "this narrows his 23:49 words for a reading that is both, and goes to him with the strings."
- **The 18:15 quotation.** `INBOX.md:1097` is about errors in a score. "Stated as a principle" is the desk's reading; mark it INFERENCE.
- **The console line** is a desk addition; mark it.
- The no-fR2 default and the summary-only scope are already labelled or sourced (`PRODUCT.md:1331`, "met once at the summary").

**9. NON-BLOCKING. Citation slips.**
- `PRODUCT.md:1269-1273` is the wrong passage (it is "What Ilya watches for depends on the voice"). "Never demotes, discards, or blocks a reading" is `PRODUCT.md:1328`, in the section at `:1322-1329`. The brief inherits the stale number from `OPEN.md:4096` and `engine/sung.ts:7`. It appears twice in the brief.
- `outside.ts`: `outsideVowels` is `:17-27`, not `:17-25`; `farOffIgh` is `:35-43` with its comment at `:29-34`, not `:27-35`; "one note per vowel" is `:24`, not `:22`; the retired form is `:10-11`, not `:8-9`.
- `chart/tap.ts`: `zoneEllipse` is `:30-39`. `keepOutside` is `:662-672`. `sung.ts` is `engine/sung.ts`.
- The plan dates the 23:49 ruling 2026-11-23 (`plan-desk-road-to-the-walk_r2_2026-12-02.md:75`). `INBOX.md:902` says 2026-11-18, as the brief does. The plan is the one to correct.

**10. NON-BLOCKING. The edge test and floating point.** "A point exactly on the ellipse is inside" may compute as 1 plus a rounding error. Add: "If the constructed point does not compute to exactly 1, the lane reports the figure and adds no tolerance without saying so." The squared form the old `inside` used avoids one square root.

## What I could not establish

- Whether any Playwright test fails with the new note on its summaries. One path is shown to reach such a summary; nothing was run.
- Whether Dann's stored readings carry the confidences the memo built. The memo could not establish it either (`memo:83`), and finding 2 turns on it.
- Whether a stored profile in the field holds a positive `f2` with `f2Quality: 'absent'`. The code path exists; no count does.
- What `components/Drawer/VoicePane.svelte` and `insights/InsightsPane.svelte` show, beyond the greps: neither file was opened. No file outside the wizard imports `outside.ts` or `OutsideNote.svelte`.
- Whether the new component's server render can be tested for Keep and Re-take as done-when 1's last bullet asks. `outside-igh.test.ts:117` renders `OutsideNote` with `svelte/server`, which presses no button; the bullet is executable at function level (`keepReading`, `openRetake`), and the brief should say which it means.
- Whether « La garder » is ruled. `OPEN.md:4125` and `INBOX.md:905` are the only hits, both as a draft.
- The union template figures behind the `basso-cantante` run are my arithmetic from `engine/stand-ins.ts:105-114` and `engine/plausibility.ts:50-106`, not a run of the code.
