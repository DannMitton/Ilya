# Review: brief for Code, N.204 item 7, Finish leads (r1, 2026-11-30)

By Fable, 2026-11-30. Actual: 144,775 tokens, 18 tool uses, 3.8 min, against a cap of 260k; the quoted range was 150k to 260k and the actual sits just under it. Filed by the Opus desk from Fable's hand-back, verbatim.

## Verdict: SEND WITH AMENDMENTS

The move fits in two lines. I wrote them, applied the whole step as a trial in `/home/claude/lane92`, ran the ratchet script, `svelte-check`, and three test files, then restored the tree (`git status --short` empty, wizard back to 1,124 lines). Seven amendments follow. Amendments 1 and 2 correct claims in the brief that the tree contradicts. Amendment 3 is a taste question the brief hides inside a done-when.

Control: every file the brief touches is byte-identical between `lane92` at `54de90e` and a fresh clone of `origin/Shane` at `c94f7947` (`cmp` on `CalibrationWizard.svelte`, `VowelSpaceSheet.svelte`, `SummarySheet.svelte`, `print-sheet.ts`, `VowelSpaceSheet.test.ts`, `ratified-strings.test.ts`, `wizard-begin.test.ts`, `ratchets.json`, `ratchets.mjs`, `OPEN.md`, `CONTRACT.md`).

## The five checks

### 1. Two lines: it fits, with zero spare

The two lines, as trialled:

- After `CalibrationWizard.svelte:48`: `import { printVowelSheet } from '$lib/voice/chart/print-sheet';`
- After `CalibrationWizard.svelte:867`: `<button type="button" class="wizard-secondary" onclick={() => printVowelSheet({ profile, voiceType, language, voiceName: activeVoice?.name })}>{T('sheet.print')}</button>`

Results of the trial:

- The wizard is 1,126 lines. `scripts/ratchets.mjs:66` breaches on `lines > ceiling`, so 1,126 against 1,126 passes. The script reported no breach for the wizard. (It does report `Loupe.svelte` at 3,043 over 3,008 on this lane; that is lane 92's own and not on `Shane`.)
- `svelte-check`: 0 errors, 12 warnings. I did not measure the warning count on the untouched tree.
- `T` is `t(key, language)` (`CalibrationWizard.svelte:219`); the sheet uses `tv('sheet.print', language)`, and `tv` with no variables returns `t` unchanged (`i18n.ts:2712-2715`). Same string, both languages.
- `profile`, `voiceType`, `language`, and `activeVoice?.name` are the same four values the wizard hands `SummarySheet` at `:866`.
- No formatter config exists in the repo root or `apps/web` (no `.prettierrc*`), and the file already holds lines up to 544 characters, so one long markup line stands.

No handler function is needed; the inline arrow is the handler. If Code finds it needs a third line anyway, a fallback exists that I did NOT run: re-export `printVowelSheet` from a `<script module>` block in `SummarySheet.svelte` and extend the wizard's existing import at `:48`, for a net of one line in the wizard.

### 2. The printed page: not broken

- `print-sheet.ts:28` mounts `VowelSpaceSheet` with `forPrint: true` and passes no `onprint` (its input type at `:16-21` has no such field). The print instance never drew the button and still will not.
- With the trial applied, a server render of the sheet contains zero `<button` in print mode, with or without `onLearnNote`. On screen it contains one only when `onLearnNote` is passed (the ⓘ at `VowelSpaceSheet.svelte:117-119`, guarded on `!forPrint`).
- The wizard's new button cannot reach paper: `VowelSpaceSheet.svelte:476` hides every body child except the print root while printing.

### 3. `wizard-begin.test.ts:39`: safe, but not for the reason the brief gives

The query takes the first `.wizard-phase .wizard-primary` in the document. The test opens a voice with no formants and asserts on the welcome phase (`:22`, `:31`). The wizard's phases are exclusive branches (`CalibrationWizard.svelte:793`, `:813`, `:842`, `:861`), so the summary phase is not mounted when that query runs. The test passes whatever class Print carries. The brief's sentence "If you make it a primary, that test breaks" is false.

No other test or selector depends on the sheet holding the print button. `sheet-print-btn` appears in tests only at `VowelSpaceSheet.test.ts:78-80`. The e2e tests that press summary buttons find them by role and name (`e2e/voice-pane.test.ts:143`, `:145`, `:163`; `e2e/calibrate-new.test.ts:283`), and none names Print. The other `.sheet-print-btn` (`+page.svelte:4453`, `:4965`) is a different, scoped button and is untouched. `plausibility-keeps-status.test.ts:12-14` reads the wizard's source by text search for `withPlausibility`; two added lines do not disturb it.

### 4. `VowelSpaceSheet.test.ts:78-80`: cannot move; one line comes out, and a stronger pin replaces it

- The wizard has no component test (`plausibility-keeps-status.test.ts:3` says so), so there is nowhere for the assertions to move to.
- In the trial only `:79` failed. `:78`, `:80`, and `:81` still passed.
- Replacement that tests the contract directly: in print mode the sheet holds no control at all, for example `expect(html({ forPrint: true, onLearnNote: () => {} })).not.toContain('<button')`, plus `expect(html({})).not.toContain('<button')` for the screen copy with no handler. Both hold on the trial tree (probe counts: screen 0, screen with learn note 1, print 0, print with learn note 0).
- What then tests that Print exists on the summary at all: nothing, unless the lane adds a Playwright assertion. See amendment 5.

### 5. The cause: confirmed, with one layer under it

Confirmed. The button is drawn inside the sheet's `<section>` at `VowelSpaceSheet.svelte:166-167`; the sheet is mounted at `CalibrationWizard.svelte:866`, before Finish at `:867`. Its left alignment is `align-self: flex-start` at `VowelSpaceSheet.svelte:420`.

The layer under it: `SummarySheet.svelte:2-3` records why the button lives there: "The wizard is at its line ceiling, so the sheet and its print control live here and the wizard carries one line for it." The order on screen is a side effect of the ratchet, not a design choice.

## Amendments

1. **"What must not break", first bullet.** Strike "If you make it a primary, that test breaks and the design is wrong." Replace with the true reason: Finish stays the only filled button because the 2026-09-10 ruling says so (`brief-n114b-pills-over-the-drawer_r1_2026-09-10.md:122-126`, cited in the comment at `CalibrationWizard.svelte:862`). State that `wizard-begin.test.ts:39` runs on the welcome phase and is unaffected either way.

2. **"Done when", tier 4 bullet ("The expected set is the order of three controls on the summary phase and nothing else").** The behaviour baseline cannot see this change where the brief expects it. Its ten families (`report-code-n204-baseline_r1_2026-11-23.md:59-91`) hold no capture of the wizard's summary; family 4 prints TEXT, MELODY, and INSIGHTS only (`:75`). The differences that will appear are in families 7 and 8 (hashed chunk names and `sw.js` in the build list), and in family 10 if a test is added. Rewrite the bullet to name those, and move the singer's-words account to the measured rects in the first done-when bullet.

3. **"The step", third bullet, and "What is ruled" ("Print this sheet keeps its outlined weight").** As a `wizard-secondary` the button does not keep its look, and Code cannot make it keep it without style lines the wizard has no room for. Today (`VowelSpaceSheet.svelte:419-437`): 1.5 px lavender border, lavender ink, inherited font size, left-aligned, 44 px minimum height on every pointer, its own `focus-visible` outline. As `wizard-secondary` (`CalibrationWizard.svelte:1002-1040`, `:1049-1054`): 1 px stone border, secondary ink, 0.9375rem, centred, 44 px only on a coarse pointer (the comment at `:1042-1048` measures 43.5 px otherwise), and no `focus-visible` rule in the wizard. A singer sees Print turn from a lavender outline to a grey one and move to the centre. That is a second visible change beyond order. It matches its two neighbours, which is a defensible default, but it is taste and Dann's to see. Say it in the brief as a named DESK DEFAULT and list it in the expected differences.

4. **"What the desk read", last bullet.** `print-sheet.ts:11` is the import. The mount is `print-sheet.ts:28`.

5. **"What must not break", second bullet.** Replace "move with the button or come out with it" with the finding of check 4: `:79` comes out, `:78` and `:80` are replaced by the no-`<button` assertions, `:81` stays, and the test's title changes to match. Add one Playwright assertion in `e2e/voice-pane.test.ts` or `e2e/calibrate-new.test.ts` on the summary: the three buttons' order by `getBoundingClientRect().top`, found by role and name. That gives the done-when a permanent pin and moves gate counts by a number Code can name.

6. **The closing constraint paragraph ("do not cut a comment to pay for code").** Add: the comment at `CalibrationWizard.svelte:862` must be amended in place, on its one line, because the move makes part of it false. It says the sheet holds "the sources, and Print (`VowelSpaceSheet.svelte`)". Three other comments go stale and need the same care: `SummarySheet.svelte:2-3`, `VowelSpaceSheet.svelte:12` ("without its screen control"), and `VowelSpaceSheet.svelte:42` (removed with the prop). The 2026-09-10 sentence and "Finish writes nothing" stay word for word. Also replace "Whether two lines are enough" in "What could not be established" with the two lines from check 1, and state that the file lands at 1,126 with zero spare.

7. **"The step", second bullet, and "What could not be established", second item.** Settle it in the brief: nothing but `SummarySheet.svelte:14` passes `onprint`. The only other readers are `VowelSpaceSheet.svelte:34`, `:43`, `:166` and the test at `:79-80`. (`RootPanel.svelte:51` mentions a different, long-removed prop in a comment.) So the prop goes, the pass-through goes, and the `printVowelSheet` import at `SummarySheet.svelte:9` goes with it. The trial removed all three with 0 type errors.

## Line references in the brief, checked

Correct as written: `VowelSpaceSheet.svelte:166-167`, `:34`, `:43`, `:419`, `:431`, `:434`; `SummarySheet.svelte:14`; `CalibrationWizard.svelte:862`, `:866`, `:867`, `:868`; `ratchets.json:14`; `ratified-strings.test.ts:86`; `OPEN.md:4105` (the quotation matches the record character for character); `CONTRACT.md` section 8 (`:222`, "Do not put a control on the paper"); the tier 4 done-when (`plan-code-audit-maintainability_r8_2026-11-23.md:373`; r10 exists and I did not read it). Wrong: `print-sheet.ts:11` (amendment 4).

## NOT ESTABLISHED

- How the three controls look in a browser after the move, at any size. I rendered nothing in a browser; the trial was type-check, ratchets, and server-render tests only. The 390 by 844 question in the brief stays open.
- Whether the browser's default focus ring on the moved button is visible against the takeover's ground. The wizard's styles carry no `focus-visible` rule; I did not look at one drawn.
- The `svelte-check` warning count on the untouched tree, so I cannot say the trial's 12 is unchanged.
- The full eight gates and both Playwright projects with the change applied. I ran three vitest files (`VowelSpaceSheet.test.ts`, `ratified-strings.test.ts`, `i18n-keys.test.ts`): 23 passed, 1 failed, the failure being `VowelSpaceSheet.test.ts:79` as expected.
- The `<script module>` re-export fallback in check 1. Not run.
- Whether `5594904b` is the merge of the behaviour baseline. I read the baseline's report, not the merge commit.
- Whether the tier 4 done-when wording changed between plan r8 and r10.
- What the deployed build `4ab979da` shows. The desk's look is the desk's; I compared source at `c94f7947` only.
