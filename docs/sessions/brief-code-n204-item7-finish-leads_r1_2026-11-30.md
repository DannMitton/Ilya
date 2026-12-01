# Brief for Code: FINISH leads the button group, with Print this sheet after it

r1, 2026-11-30, by the Opus desk. N.204 item 7. **Tier 4**, a behaviour a singer sees, so it waits only on the behaviour baseline, which merged on 2026-11-24 in `5594904b`.

**NOT ESTABLISHED beats a complete invented answer.**

## What the singer gets

She finishes mapping her ten vowels and reaches the summary. The action that ends the task, FINISH, is the first thing under the sheet. Printing is offered after it, for the singer who wants the sheet on paper, and the way back to the ten vowels stays last.

Today she meets them in the opposite order: Print this sheet sits at the bottom of the sheet itself, and FINISH is below it.

## What is ruled

**Dann, 2026-11-29 23:47, transcribed as written, copied from `OPEN.md:4105`:** *"Yes to: \"Finish leads the button group with Print this sheet after it, rather than standing under Print.\" thank you Claude"*, at the foot of the vowel-space sheet.

**The desk's wording inside it, Dann's to strike:** that Print this sheet keeps its quiet weight rather than becoming a second filled button, and that Back to the ten vowels stays last. He named two controls; there are three.

## What the desk looked at, this session

Opened the newest READY build of `Shane`, `4ab979da`, at `ilya-kuzi4yb25-dannmittons-projects.vercel.app`, in Dann's Chrome at 1316 by 903, with a bass-baritone voice type and no recorded vowels, so the sheet drew from generic bass values. **Seen at the foot of the sheet, top to bottom:** `Print this sheet`, outlined and left-aligned; `Finish`, filled and centred; `Back to the ten vowels`, outlined and centred.

## What the desk read, this session, on `cloud-lane-92` at `54de90e8` (these files are identical to `Shane`)

- `apps/web/src/lib/voice/chart/VowelSpaceSheet.svelte:166-167`, the button, guarded `{#if onprint && !forPrint}`; its prop at `:34` and `:43`; its styles at `:419`, `:431`, `:434`.
- `apps/web/src/lib/voice/chart/SummarySheet.svelte:14`, which passes `onprint={() => printVowelSheet({ profile, voiceType, language, voiceName })}`.
- `apps/web/src/lib/voice/CalibrationWizard.svelte:866`, `<SummarySheet …/>`; `:867`, Finish as `wizard-primary`; `:868`, Back to the ten vowels as `wizard-secondary`; then Start over, conditional.
- **The cause of the order is the component boundary, not a style rule:** the button lives inside the sheet, and the sheet renders before the wizard's two buttons.
- `apps/web/src/lib/voice/chart/print-sheet.ts:11` renders a second `VowelSpaceSheet` for printing. `VowelSpaceSheet` has exactly one other parent, `SummarySheet.svelte`.

## The step

**Move the Print this sheet button out of the sheet and into the wizard's group, immediately after Finish and before Back to the ten vowels.**

- `CalibrationWizard.svelte` renders it between `:867` and `:868`, as a `wizard-secondary`, calling `printVowelSheet` with the same four arguments `SummarySheet.svelte:14` passes today.
- `VowelSpaceSheet.svelte` loses the button at `:166-167` and its three style rules. **Whether the `onprint` prop goes too is yours to decide from the tree:** if nothing else reads it, remove it and remove the pass-through at `SummarySheet.svelte:14`; if something does, say what.
- **Print this sheet keeps its outlined weight.** Finish stays the only filled button in the group. Desk wording, Dann's to strike.

## What must not break

- **`e2e-phone/wizard-begin.test.ts:39` finds `.wizard-phase .wizard-primary`.** Print this sheet joins as a `wizard-secondary`, so that query still finds Finish alone. **If you make it a primary, that test breaks and the design is wrong.**
- **`VowelSpaceSheet.test.ts:78-80` pins the button's presence against `onprint` and `forPrint`.** Those three assertions move with the button or come out with it. Say which you did.
- **`ratified-strings.test.ts:86` pins `sheet.print` as "Print this sheet" and « Imprimer cette feuille ». The string does not change and that pin stays untouched.**
- **No control reaches the printed page** (`CONTRACT.md` section 8). Today `forPrint` guards it; once the button lives in the wizard, `print-sheet.ts`'s instance never renders it at all. Confirm that by printing and say what you saw.

## Done when

- At 1316 by 903 on the summary, the three controls read top to bottom: Finish, Print this sheet, Back to the ten vowels. Report each one's `getBoundingClientRect().top`.
- Print this sheet still prints the sheet, and the printed page carries no button.
- The eight gates at baseline with every count change named.
- **Tier 4 done-when, from the audit plan's item 3:** the behaviour baseline re-captured and compared, **and because this is a tier 4 lane the differences are the point**: name each one in a singer's words. The expected set is the order of three controls on the summary phase and nothing else.
- Every ratchet ceiling at or below its start.

**THE RECEIVING FILE HAS TWO LINES SPARE, AND THAT IS THE BINDING CONSTRAINT.** Read by the desk this session on the lane: `CalibrationWizard.svelte` is 1,124 lines against a ceiling of 1,126 (`scripts/ratchets.json:14`). The button is one line of markup and the `printVowelSheet` import is one more, which is exactly two. **If the move cannot be made in two lines, stop and report it. Do not raise the ceiling, and do not cut a comment to pay for code**: the comment at `:862` carries Dann’s 2026-09-10 ruling and the reason Finish writes nothing.

## What this does not touch

The chart, its taps, and its zones, which are N.204 item 6 and a separate lane. The sheet's table, legend, or sources. The Start over button and its confirmation. Any string, in either language.

## What could not be established

- Whether two lines are enough once the handler is written. The desk counted the markup and the import; it did not write them.
- Whether anything besides `SummarySheet.svelte` passes `onprint`.
- How the three controls sit on a phone at 390 by 844. The desk looked at 1316 by 903 only.
