# Brief for Code: FINISH leads the button group, with Print this sheet after it

r2, 2026-11-30, by the Opus desk. N.204 item 7. **Tier 4**, a behaviour a singer sees, so it waits only on the behaviour baseline, which merged on 2026-11-24.

**r2 applies all seven amendments of Fable's review of r1** (`review-fable-brief-item7-finish-leads_r1_2026-11-30.md`, SEND WITH AMENDMENTS, no blockers). **Three of the seven corrected claims of the desk's that the tree contradicts**, and they are marked where they fall. No further Fable review is owed.

**NOT ESTABLISHED beats a complete invented answer.**

## What the singer gets

She finishes mapping her ten vowels and reaches the summary. The action that ends the task, FINISH, is the first thing under the sheet. Printing is offered after it, for the singer who wants the sheet on paper, and the way back to the ten vowels stays last.

Today she meets them in the opposite order: Print this sheet sits at the bottom of the sheet itself, and FINISH is below it.

## What is ruled

**Dann, 2026-11-29 23:47, transcribed as written, copied from `OPEN.md:4105`:** *"Yes to: \"Finish leads the button group with Print this sheet after it, rather than standing under Print.\" thank you Claude"*, at the foot of the vowel-space sheet.

**Desk wording inside it, Dann's to strike:** that Back to the ten vowels stays last (he named two controls; there are three), and the change of look named under "The second visible change" below.

## Why the order is what it is, and it was never a design choice

`SummarySheet.svelte:2-3` says so in its own words: the wizard is at its line ceiling, so the sheet and its print control live in the sheet and the wizard carries one line for it. **The order on screen is a side effect of the ratchet.** Found by Fable, 2026-11-30.

## What the desk looked at, this session

The newest READY build of `Shane`, `4ab979da`, at `ilya-kuzi4yb25-dannmittons-projects.vercel.app`, in Dann's Chrome at 1316 by 903, with a bass-baritone voice type and no recorded vowels, so the sheet drew from generic bass values. **Seen at the foot of the sheet, top to bottom:** `Print this sheet`, outlined in lavender and left-aligned; `Finish`, filled and centred; `Back to the ten vowels`, outlined and centred.

## What was read, on `cloud-lane-92` at `54de90e8`

Fable confirmed by `cmp` that every file below is byte-identical between that clone and a fresh clone of `origin/Shane` at `c94f7947`.

- `VowelSpaceSheet.svelte:166-167`, the button, guarded `{#if onprint && !forPrint}`; its prop at `:34` and `:43`; its styles at `:419-437`, including `align-self: flex-start` at `:420`.
- `SummarySheet.svelte:14`, which passes `onprint`, and its own `printVowelSheet` import at `:9`.
- `CalibrationWizard.svelte:866`, `<SummarySheet …/>`; `:867`, Finish as `wizard-primary`; `:868`, Back to the ten vowels as `wizard-secondary`.
- `print-sheet.ts:11` is the import and **`:28` is the mount**, which passes `forPrint: true` and no `onprint`; its input type at `:16-21` has no such field. **r1 cited `:11` as the mount and that was the desk's error.**
- **Nothing but `SummarySheet.svelte:14` passes `onprint`.** The only other readers are `VowelSpaceSheet.svelte:34`, `:43`, `:166` and the test at `:79-80`. **r1 left this open; it is settled.**

## The step, with the two lines written out

Fable trialled these in `/home/claude/lane92`, ran the ratchets, `svelte-check` and three test files, then restored the tree.

- After `CalibrationWizard.svelte:48`: `import { printVowelSheet } from '$lib/voice/chart/print-sheet';`
- After `CalibrationWizard.svelte:867`: `<button type="button" class="wizard-secondary" onclick={() => printVowelSheet({ profile, voiceType, language, voiceName: activeVoice?.name })}>{T('sheet.print')}</button>`

**The file lands at 1,126 lines against a ceiling of 1,126, which passes:** `scripts/ratchets.mjs:66` breaches on `lines > ceiling`. **Zero spare.** `T` is `t(key, language)` (`:219`) and the sheet's `tv('sheet.print', language)` returns the same string in both languages (`i18n.ts:2712-2715`). The four values are the ones the wizard already hands `SummarySheet` at `:866`. No formatter config exists in the repo, and the file already holds lines up to 544 characters, so the long markup line stands.

**If a third line turns out to be needed, there is a fallback Fable did not run:** re-export `printVowelSheet` from a `<script module>` block in `SummarySheet.svelte` and extend the wizard's existing import at `:48`, for a net of one line in the wizard. **Do not raise the ceiling.**

**Remove from the sheet:** the button at `:166-167`, its styles at `:419-437`, the `onprint` prop at `:34` and `:43`, the pass-through at `SummarySheet.svelte:14`, and that file's now-unused import at `:9`. Fable's trial removed all three with 0 type errors.

## The second visible change, which is a DESK DEFAULT and Dann's to strike

As a `wizard-secondary` the button does not keep its look, and it cannot be made to without style lines the wizard has no room for. **A singer will see Print this sheet turn from a lavender outline to a grey one and move from the left to the centre.** Measured by Fable from the two rule sets: today `VowelSpaceSheet.svelte:419-437` gives a 1.5 px lavender border, lavender ink, inherited font size, left alignment, a 44 px minimum height on every pointer, and its own `focus-visible` outline; `CalibrationWizard.svelte:1002-1040` and `:1049-1054` give a 1 px stone border, secondary ink, 0.9375rem, centred, 44 px only under a coarse pointer (`:1042-1048` measures 43.5 px otherwise), and no `focus-visible` rule.

**The default is that it matches its two neighbours**, which is why it is defensible. It goes in the expected differences below, so it reaches Dann's walk as a named change and not as a surprise.

## What must not break

- **Finish stays the only filled button in the group**, because Dann ruled it on 2026-09-10 (`brief-n114b-pills-over-the-drawer_r1_2026-09-10.md:122-126`, cited in the comment at `CalibrationWizard.svelte:862`). **r1 gave a test as the reason and that was the desk's error:** `e2e-phone/wizard-begin.test.ts:39` runs on the welcome phase, and the wizard's phases are exclusive branches (`:793`, `:813`, `:842`, `:861`), so the summary is not mounted and the query is unaffected whatever class Print carries.
- **`ratified-strings.test.ts:86` pins `sheet.print` in both languages. The string does not change and that pin stays untouched.**
- **No control reaches the printed page** (`CONTRACT.md:222`). `print-sheet.ts:28` passes no `onprint`, so the print instance never drew the button and still will not; and `VowelSpaceSheet.svelte:476` hides every body child but the print root while printing, so the wizard's new button cannot reach paper either.
- **No other test or selector depends on the sheet holding the button.** `sheet-print-btn` appears in tests only at `VowelSpaceSheet.test.ts:78-80`. The summary's e2e tests find buttons by role and name (`e2e/voice-pane.test.ts:143`, `:145`, `:163`; `e2e/calibrate-new.test.ts:283`) and none names Print. The `.sheet-print-btn` at `+page.svelte:4453` and `:4965` is a different, scoped button and is untouched.

## The tests

- **`VowelSpaceSheet.test.ts:79` comes out.** In Fable's trial only that line failed; `:78`, `:80` and `:81` passed. The wizard has no component test (`plausibility-keeps-status.test.ts:3`), so the assertions have nowhere to move to.
- **Replace `:78` and `:80` with the contract itself:** in print mode the sheet holds no control at all, `expect(html({ forPrint: true, onLearnNote: () => {} })).not.toContain('<button')`, and for the screen copy with no handler, `expect(html({})).not.toContain('<button')`. Both hold on the trial tree. Retitle the test to match.
- **Add one Playwright assertion** on the summary, in `e2e/voice-pane.test.ts` or `e2e/calibrate-new.test.ts`: the three buttons found by role and name, asserted in order by `getBoundingClientRect().top`. Without it nothing pins that Print exists on the summary at all. Name the gate-count change it causes.

## The comments that go stale, and they are amended in place

The move makes part of `CalibrationWizard.svelte:862` false: it says the sheet holds "the sources, and Print (`VowelSpaceSheet.svelte`)". Amend that clause on its one line. **Dann's 2026-09-10 sentence and "Finish writes nothing" stay word for word.** Three others need the same care: `SummarySheet.svelte:2-3`, `VowelSpaceSheet.svelte:12` ("without its screen control"), and `:42`, which goes with the prop. **Do not cut a comment to pay for a line of code.**

## Done when

- At 1316 by 903 on the summary, the three controls read top to bottom: Finish, Print this sheet, Back to the ten vowels. **Report each one's `getBoundingClientRect().top`, and describe the change in a singer's words.**
- Print this sheet still prints the sheet, and the printed page carries no button.
- The eight gates at baseline with every count change named. `svelte-check` read 0 errors and 12 warnings on Fable's trial; **measure the untouched tree's warning count too, because Fable did not and so cannot say 12 is unchanged.**
- **The behaviour baseline re-captured and compared. r1 said the expected difference is the order of three controls, and that was the desk's error:** the baseline's ten families hold no capture of the wizard's summary, and family 4 prints TEXT, MELODY and INSIGHTS only. **The differences to expect are in families 7 and 8, hashed chunk names and `sw.js` in the build list, and in family 10 if the Playwright assertion is added.** Name each one.
- Every ratchet ceiling at or below its start, with the wizard at exactly 1,126.

## What this does not touch

The chart, its taps, and its zones, which are N.204 item 6 and a separate lane. The sheet's table, legend, or sources. The Start over button. Any string, in either language.

## What could not be established

- How the three controls look in a browser after the move, at any size. Fable's trial was type check, ratchets, and server-render tests; it rendered nothing in a browser. **The 390 by 844 question is open and belongs to the walk.**
- Whether the browser's default focus ring on the moved button is visible against the takeover's ground. The wizard's styles carry no `focus-visible` rule.
- The `svelte-check` warning count on the untouched tree.
- The full eight gates and both Playwright projects with the change applied.
- The `<script module>` fallback above. Not run.
- Whether the tier 4 done-when wording changed between plan r8, which Fable read, and r10, which governs.
