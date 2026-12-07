# Review: brief A1, the walk's desk defaults and its text batch, r1 (Fable, 2026-12-07)

Brief reviewed: `docs/sessions/brief-code-a1-walk-defaults-and-text-batch_r1_2026-12-07.md`.

Read at: branch `Shane`, commit `2c1fd864`. The working tree was dirty in documents only (`docs/memory/ENVIRONMENT.md`, `OPEN.md`, `QUEUE.md` modified; nine untracked files in `docs/sessions/`). No file under `apps/` or `packages/` differed from the commit. Nothing was run in a browser and no dev server was started; every finding below is from reading code, the font's metadata, and the record. Paths without a prefix are under `apps/web/src/lib/`.

Tags: SOURCED (code or record quoted with file and line), MEASURED (computed from a file's data), INFERENCE, JUDGEMENT.

## Verdict: SEND WITH AMENDMENTS

Six blocking amendments, B1 to B6. Items 4, 5, 6, 8, 9, and 10 are implementable as written with small notes. Items 1, 2, 3, 7, and 11 each need a change before a lane can build them without guessing or without contradicting the record.

## Blocking amendments

### B1. Item 11 rests on a false statement about a ruling: Dann ratified « Le garder » with the unstable sentence, by name

SOURCED, `docs/memory/INBOX.md:883`: *"Yes! I ratify “This reading was unstable: [e]. Another try may help.” with “Keep it”, and « Cette lecture était instable : [e]. Une reprise pourrait aider. » with « Le garder »."* (2026-11-18 14:00).

SOURCED, `i18n.ts:1369`: `// Lane 68 (Dann 2026-11-18 14:00, RATIFIED): the note for one unstable reading. Its button is `calib.summary.keepOne`.`

The brief says « Le garder » "was ratified 2026-11-18 10:49 for the far-off [ɨ]" and treats its use on the unstable note as something lane 68 added without him. `OPEN.md:4148` says the same ("it did not cover the second use, which lane 68 added later"). The 14:00 message ratifies that exact pairing. The grammar point stands as a question (« lecture » is feminine; « Le garder » can also be read as « garder le [e] », a vowel named alone, which is the reasoning he ratified at 10:49), and it is his to rule, but it is a question about a pair he ratified, not a gap in a ratification.

Amend:
- State the 14:00 ratification in item 11, with the quote.
- Either hold item 11 out of the lane and put « La garder » to him with his own words beside it, or build it and mark the row in the report's table "replaces a pair ratified 2026-11-18 14:00", never plain DRAFT. JUDGEMENT: hold it; a one-line French question costs less than a lane change he may strike.
- The desk corrects `OPEN.md:4148`, and `OPEN.md:4147` ("the desk default drafted 2026-11-18 12:2x and never ratified by him"), which `INBOX.md:883` also contradicts. The brief's "Not in this lane" paragraph is right about the sentence and should say that `OPEN.md`'s bullet is superseded.

Citation fix in the same item: `calib.summary.unstableOne` is at `i18n.ts:1370`, not `:1371`.

### B2. Item 1: "Seriöser baß" is not in the tree, and the status slot does not wrap

SOURCED: `grep -rni "seri.ser"` over `apps/web/src` returns nothing. The name came from the walk (`INBOX.md:898`: "a specific voice type prints in the row's name slot (\"Seriöser baß\")"), so it was typed into the Other field. `voiceTypePrint` returns that text as typed (`voice/voiceTypes.ts:86-88`: `const own = choice?.voiceTypeOther?.trim(); if (own) return own;`), and the field has no length limit (`voice/VoiceTypeIntake.svelte:118-124`, no `maxlength`).

So "the longest type name in the tree" is wrong twice. The longest built label is « Mezzo-soprano colorature » (`i18n.ts:2318`, 24 characters), and the true bound is whatever the singer types.

SOURCED, `components/Drawer/StationHeader.svelte:243-251`: `.station-status { flex-shrink: 0; ... }`. INFERENCE: a flex item that cannot shrink takes its max-content width, so a long status does not wrap; it pushes the name to zero width and then overflows the row. "It may wrap, and it is never cut" therefore needs a rule change in the shared header.

SOURCED, `components/Drawer/NotationFields.svelte:121`: `status={changed === '' ? undefined : changedStatus}`. The slot's occupant today is NOTATION's changed line, with its own `white-space: nowrap` (`:262-269`). The brief's "today holds only SHIFT LYRICS's counter" repeats the header's stale comment (`StationHeader.svelte:111`).

Amend:
- Say the name is typed into Other. Done-when 3 measures three cases at 390 px, English and French: "Seriöser baß" typed, « Mezzo-soprano colorature » chosen, and one long Other text (the brief names the length, for example 60 characters).
- Say the lane may change `.station-status` so a long status wraps, and that NOTATION's status line is measured before and after and does not move.
- Correct the occupant sentence, and have the lane correct `StationHeader.svelte:110-112`.

### B3. Item 1 and done-when 1: name the test seam, and the test that breaks

SOURCED, `apps/web/e2e/voice-pane.test.ts:59`: `await expect(page.locator('[data-vp-row="voiceType"] .station-name')).toHaveText(/bass/i);`. After item 1 the name reads "Voice type" and this fails in gate 5.

SOURCED, `voice/note-picker.ts:6-7`: the unit suite runs "under vitest's node environment". INFERENCE: "Tests pin: the voice-type row's label is `voiceType.heading` and its status is..." cannot be a unit test of `VoicePane.svelte` as it stands; it is testable only through a pure function or Playwright.

Amend: a pure function in `components/Drawer/voice-pane.ts` (beside `typeControlLabel`, `:88-92`) returns the row's label and status for a choice and a language, unit-tested; `e2e/voice-pane.test.ts:59` is rewritten to read `.station-name` as "Voice type" and `.station-status` as the type.

Also name the comments item 1 makes false, so the lane updates them: `VoicePane.svelte:6` and `:15` ("They have no state line when closed: no words for one are ratified"), and `components/Drawer/sections.svelte.ts:57`.

### B4. Item 2 as worded clips the treble clef

MEASURED from `apps/web/static/fonts/finale-maestro/FinaleMaestro.json`, `glyphBBoxes.gClef`: `bBoxNE [2.732, 4.68]`, `bBoxSW [0.0, -2.76]`, in staff spaces. `NotePicker.svelte:226` draws it with its baseline on the G line (`y={MID + L}`) at 8 px a space, so the clef reaches 13.4 px above the top line and 14.1 px below the bottom line. The brief's box, when a note is set, is "the stave plus the drawn note's ledger lines and accidental, plus a margin equal to one staff space above and below", which is 8 px beyond the stave for a note on the stave; "the clef's own extent" is counted only "when no note is set". A treble picker holding a note on the stave would lose about 5 px of clef at the top and 6 px at the bottom. The bass clef fits (`fClef` `[−2.344, 1.0]` on the F line: inside the stave).

Amend: the box is the union of the stave, the clef, and, when a note is set, the notehead, its ledger lines, and its accidental, plus the margin, in every state. With the font absent, the primitive clef's extent (`NotePicker.svelte:232-242`) is used the same way.

Three dependants of the fixed box, to name in the brief:
- SOURCED, `voice/note-picker.ts:87-92`: `const VISIBLE_STEPS = 15;` under "the picker's drawing box shows a note (150 by 136 at an 8 px line gap, middle at y 68). Past this a note would be clipped." `clefFor` (`:106-111`) falls back to the pitch rule past it. Once the box follows the note, nothing clips, and the constant loses its stated reason. The brief says whether the fallback stays (JUDGEMENT: keep it at 15 as a legibility bound of about five ledger lines, and reword the comment) and whether `note-picker.test.ts:71-74` stands.
- SOURCED, `NotePicker.svelte:25-26`: "The preview's box is sized for C1–B6 (the octave controls' span), so no legal note ever clips." This comment goes stale with `:117-119`.
- SOURCED, `NotePicker.svelte:318-323`: `.np-row { display: flex; align-items: center; ... flex-wrap: wrap; }`. INFERENCE: where the controls sit beside the staff, a taller box re-centres the three selects, so the octave control moves under the singer's finger each time an octave adds a ledger line. The brief says how the row is anchored (JUDGEMENT: top-aligned, the stave at a fixed distance from the row's top where it can be) and asks the lane to report how far the controls move across C1 to B6.

### B5. Item 7 does not say where the step sits, what its button does, or how it meets the visit and the stub

What the code has today:

- SOURCED, `voice/CalibrationWizard.svelte:814-817`: a first journey already stops on a screen before anything listens: `{#if readinessStep === 'before'}` ... `<p class="wizard-lede">{T('calib.readiness.intro')}</p>` and a Start button, with the comment "Nothing listens until Start", copy ratified 2026-11-16 (`i18n.ts:1315-1317`). The brief does not mention it. A lane cannot tell whether the microphone step is a new screen before it, after it, or lines added to it.
- SOURCED, `voice/seam.ts:65-66`: `if (kind === 'record') return hasReadings ? 'capture' : 'welcome';`. A returning singer skips the test fry and lands on the capture screen, where the first `getUserMedia` comes from the first take. Dann's walk was this path (ten stored readings). The brief names one moment; there are two entry paths, and `retakeFromSummary` (`CalibrationWizard.svelte:680-686`) is a third way into `capture`.
- SOURCED, `voice/engine/live.ts:266`: "start() itself runs later, from a timer", and `voice/engine/session.ts:100-101`: "openVisit() is idempotent and acquires nothing: the first start() or startReadiness() of the visit does." INFERENCE: a button that only advances the screen does not move the prompt; the prompt still arrives inside the take's arc. For "the browser's prompt follows the button" to be true, the button itself must acquire.
- SOURCED, `voice/engine/live.ts:358-359`: "Acquire the microphone and stand up the graph. Shared by both drivers: one owner of getUserMedia, which is the whole reason Option A was ruled." The button cannot call `getUserMedia` from a component.
- SOURCED, `voice/CalibrationWizard.svelte:523`: `wanted: () => takeoverVisible && ((phase === 'readiness' && readinessStep !== 'before') || phase === 'capture')`, and `session.ts:97-98`: "Outside a visit every run acquires and releases as before." INFERENCE: if the step acquires outside an open visit, the stream is released and the first take asks again; Firefox and Safari can then prompt a second time. The step must be inside the visit.
- SOURCED, `scripts/ratchets.json:14`: `"apps/web/src/lib/voice/CalibrationWizard.svelte": 1123`, and the file is 1,123 lines. The wizard cannot grow by one line.
- SOURCED, `voice/chart/stub-switch.ts:15-17` and a grep of the suites: eight Playwright files drive the wizard with `?capture=stub`. INFERENCE: a step gated on `navigator.permissions.query` reads `prompt` in a fresh headless Chromium, so it would appear in front of those tours and they would need a new click, or fail.

Amend item 7 to say:
1. Where the step sits on each path: first journey (relative to the `before` screen, without changing its ratified words), returning singer from the pane's door, and re-take from the summary.
2. The button acquires through the session: a new method on `CaptureSession` (`engine/session.ts`), implemented in `live.ts` through `acquire` and in `stub.ts`, called inside the tap, with the visit open (the step is added to `wanted`), so the stream it opens is the one the first take uses.
3. Whether the step shows is asked through an injectable seam (the session, or a small module), not read from `navigator` in a component. The stub answers "granted" unless a test scripts otherwise, so the eight stubbed tours are untouched and done-when 4 becomes a unit test of the three states plus one scripted Playwright test.
4. What "once per visit" means. `voice/visit.ts:15` closes the visit when the page is hidden, and the next take then acquires again. Say whether the step returns then, or whether it is once per page load.
5. What the singer sees when the permission is already `denied` ("Your browser asks for permission next" is then false: the browser asks nothing), when `permissions.query` throws (treat as unsupported), and when the singer refuses in the prompt (JUDGEMENT: the existing paths, `calib.readiness.noMic` and the capture screen's microphone errors, with no new copy).
6. The new work goes in a new component and module; `CalibrationWizard.svelte` ends at or under 1,123 lines.
7. The two key names (the brief gives none), and "one sentence and one button" corrected to three sentences.

### B6. Done-when 2, the no-network test, would fail on the tree as worded, and it does not prove the sentence

False positives, SOURCED: `voice/engine/capture-file.test.ts:98` and `:100` hold `'fetch'`, `'XMLHttpRequest'`, `'sendBeacon'`, `'WebSocket'`, and `'EventSource'` as string literals, the file is under `apps/web/src/lib/voice`, and the new test would hold the same words. "No file under" those folders must exclude `*.test.ts`. With test files excluded and comments stripped, the production files are clean today: the only hits are comments (`voice/NotePicker.svelte:16`, "fetch failed"; `voice/chart/SagittalDrawing.svelte:6`, "never fetched"). The comment stripper must handle `<!-- -->` in `.svelte` files; the precedent's `stripComments` (`capture-file.test.ts:17`) handles only `/* */` and `//`. Do not copy the precedent's word list whole: it bans `postMessage`, and `voice/engine/live.ts:159` uses `this.port.postMessage(this.buf.slice(0))` for the worklet, legitimately.

What the test misses, SOURCED: `voice/DescribeVoice.svelte:21` imports `loadNotationFont` from `$lib/score/notation-fonts`, a module outside both folders that loads a font over the network. It sends no sound, but it shows that "no file in these folders calls fetch" is not "this code makes no network call". The list also omits `RTCPeerConnection`, `FormData`, `navigator.serviceWorker`, and `importScripts`.

What would prove the sentence, INFERENCE from SOURCED facts: the samples never leave `engine/live.ts` except to the recorder. `grep -n "Float32Array\|samples"` over `voice/engine/session.ts`, `voice/engine/types.ts`, `voice/takes.ts`, and `voice/seam.ts` returns nothing, so the session's contract hands out numbers, never audio. The only other holder is `holdCapture` (`live.ts:743`, `:748`), behind `__ILYA_RECORDER__`, which the precedent test already guards.

Amend done-when 2 to two pins:
1. No non-test file under the two folders, comments stripped (HTML comments included), matches `\bfetch\s*\(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `RTCPeerConnection`, or `FormData`.
2. The audio's exits are closed: `session.ts`, `types.ts`, `takes.ts`, and `seam.ts` name no `Float32Array`, and `live.ts` imports nothing outside `voice/engine/` and `@ilya/*` except by an allowlist the test states.

The report states what this proves (the voice code opens no channel and passes no audio out) and what it does not (a browser extension, or the operating system).

## Non-blocking amendments

N1. **Item 3, the tenor.** JUDGEMENT, from general voice pedagogy and not from a source in the repository: a tenor takes the treble clef (`note-picker.ts:61-63`) and the picker's octave is the sounding one (`:98`, "by SOUNDING pitch"), and a tenor's secondary passaggio and working ceiling lie in octave 4 (near G4), with only the top C in octave 5. "Treble clef 5" suits soprano, mezzo-soprano, contralto, and countertenor and is one octave high for most tenor notes. Either tenor keeps octave 4 for the three upper fields, or the brief records it as NOT ESTABLISHED, as `note-picker.ts:79-80` does for the baritone. The brief should also say what an undeclared voice and "Not sure" get (they draw treble by `emptyPickerStart`, `:83`).

N2. **Item 3, citations.** The test table is `note-picker.test.ts:80-98`, and the D3 test is `:100-103`; the brief's `:96-101` cuts both. The comment is `note-picker.ts:69-81`. `emptyPickerStart` has one caller, `NotePicker.svelte:75`, so `NotePicker` needs a new prop for the field; say so. Keep the field optional, so `note-picker.test.ts:101` (`emptyPickerStart('bass')`) stands.

N3. **Item 1, the name twice.** SOURCED, `voice/VoiceTypeIntake.svelte:67`: `<legend class="vt-legend">{T('voiceType.heading')}</legend>`. With the row open, "Voice type" reads in the header and again one line below as the fieldset's legend. Allowed by `interface-text.md` §3 ("The same name may appear twice on one screen"), but the brief should say it is seen and kept, and put it in the pictures.

N4. **Item 4, scope the rule.** SOURCED, `voice/chart/VowelSpaceSheet.svelte:362-389`: the 430 px block scopes one rule with `.vowel-sheet:not(.for-print)` (`:372`) and leaves the rest unscoped. Write the new rule as `.vowel-sheet:not(.for-print) .legend`, so "the print rules are untouched" holds by construction and `.vowel-sheet.for-print .legend` (`:463`) is never reached by it. Done-when 3 adds: the printed sheet's legend is still two columns.

N5. **Item 5.** `voice/InsightsShares.svelte:7` says "No intro: the station's name says what it holds (DESK DEFAULT, brief r3 section 3 Step 1)"; the lane rewrites it. `.dv-lede` is scoped to `DescribeVoice.svelte:112-118`, so "in the lede's own style" means a copy of that rule in `InsightsShares.svelte`; say so, or a lane may reach for `:global`.

N6. **Item 8, write the strings whole.** SOURCED, `i18n.ts:1526`: `fr: 'Votre profil est maintenant établi, avec {count} voyelle mesurée.'`. The French carries a comma before « avec » and the English does not; the brief's « ... avec {count} voyelle captée. » hides whether the comma stays. Write all four strings in full. Name the tests that pin the old words: `melody/profile-status.test.ts:16-22`, `melody/blank-notes.test.ts:31` and `:35`, and `apps/web/e2e/melody-no-score-count.test.ts:37-39` (and its header, `:5`).

N7. **Item 8, "one verb" overstates.** SOURCED, `i18n.ts:1470` (ratified 2026-11-18): "You have sampled {n} of the 6 core vowels so far". The VOICE pane uses "sampled" / « échantillonné » below five and "recorded" / « capté » from five (`:1462-1474`). `statusLineFor` reaches the two MELODY strings only when the profile is personal (`melody/profile-status.ts:39`), so "recorded" is the right neighbour. Retitle the item "MELODY's count takes the VOICE pane's verb", so no reader thinks "sampled" is to be hunted down.

N8. **Line numbers will move.** Three lanes are queued ahead (`QUEUE.md`, 2026-12-07 evening), and the CONTROLS and IPA rename edits `i18n.ts`. Say once that every citation is at `2c1fd864` and that the key name governs.

N9. **Done-when 6.** `i18n.ts` is exempt from the ratchets (`scripts/ratchets.json:4-6`); `CalibrationWizard.svelte` is the one file in this lane at its ceiling. Name it there too.

N10. **The closed stations.** `OPEN.md:4140` says the closed-station question "travels with the voice-type row as one decision". The brief builds the row and leaves the rest "not defaulted". That is consistent with the defaults list, but the report should put the row and the other closed stations side by side in one picture, so he rules the pair once.

## English copy

- **"Ilya needs your microphone to hear your vowels."** Within the tree's ratified voice. SOURCED: `i18n.ts:1470`, "Ilya needs at least 5 stable fry samples" (ratified 2026-11-18); `i18n.ts:1316`, "Ilya listens to the room for a moment ... to check that the microphone hears you" (ratified 2026-11-16). `interface-text.md` does not define "agentless"; `AGENTS.md` does ("The app never speaks as an agent"), and the tree reads that as no first person, with Ilya named in the third person throughout. No conflict.
- **"Your browser asks for permission next."** True only when the state is `prompt` (B5, point 5).
- **"The sound stays on this device."** Matches the tree's "on this device" (`i18n.ts:1452`, `:1278`). Positive, and true on B6's evidence.
- **Button, "Allow the microphone".** JUDGEMENT: the button does not allow anything; the browser's own Allow follows it, so the singer meets two Allows, and `interface-text.md` §4 asks for a line "true enough to act on". "Continue" (`calib.common.continue`, built) or "Ask for the microphone" says what the tap does. Dann's taste.
- **Item 5.** "INSIGHTS comments" takes the singular, as §3 rules ("INSIGHTS forecasts"). JUDGEMENT: "Change them anytime." matches the tree's own word (`i18n.ts:1366`, "anytime"; « à tout moment »).
- **Item 9.** The lede still says "where a value is missing" (`i18n.ts:1491`), against §4's "says what is there". JUDGEMENT only; the batch asked for "simply" and nothing more.
- Canadian spelling, the Oxford comma, em dashes, "sustain" and "hold": nothing to correct in any drafted string.

## French drafts

- **Spacing.** The tree sets U+00A0 before a colon (`i18n.ts:1368`, `:1370`, `:2273`) and no space before a question mark or a semicolon (`:2238` « secondaire? », `:2276` « commentent? », `:1529` « provisoire; »). The drafts follow it: « ... dans chaque commentaire? » is right as written. No draft holds a colon or guillemets. The apostrophes are U+2019, as the tree's are.
- **Item 5.** Grammar and agreement are sound (« les APERÇUS commentent », plural, as `:2276`). The two objects are unlike in form (a clause, then a noun phrase), which reads well and echoes the ratified « Présentation des commentaires » (`:2283`). JUDGEMENT: « Modifiez-les à tout moment. » for the same reason as the English.
- **Item 6.** « Je ne sais pas. » Sound.
- **Item 7.** Sound, and « Ilya a besoin de » is the ratified turn (`:1470`). One mismatch: the English is present ("asks ... next") and the French is future (« vous demandera ensuite »). The tree's nearest ratified line is present (`:1316`, « Puis il vous demande »). JUDGEMENT: « Votre navigateur vous demande ensuite l’autorisation. » « Autoriser le microphone » is an infinitive like its neighbours (`:1475`, « Capter vos voyelles »), and carries the English button's problem.
- **Item 8.** « voyelle captée », « voyelles captées »: agreement sound, matching « capté » (`:1462`). See N6 for the comma.
- **Item 9.** « ... l’analyse demeure générale pour cette dimension. » Sound.
- **Item 10.** « Combien de suggestions aimeriez-vous dans chaque commentaire? » Sound, and parallel with `:2276`.
- **Item 11.** « La garder » agrees with « lecture ». See B1.

## Citations checked

Right at `2c1fd864`: `VoicePane.svelte:79`; `StationHeader.svelte:110-113` and `:142`; `i18n.ts:2290`, `:2236`, `:1462-1474`, `:1526-1527`, `:1491`, `:2284`, `:2276`, `:1378`, `:1373-1374` (and `:1373` as the DRAFT comment's model); `NotePicker.svelte:115-127` and `:117-119`; `note-picker.ts:82-85`; `DescribeVoice.svelte:76`, `:85`, `:94`; `VowelSpaceSheet.svelte:261-271` and `:362`; `IntakeScale.svelte:24`; `OutsideNote.svelte:42`; `live.ts:387`; `capture-file.test.ts:98-100`; `melody/profile-status.ts:27`.

Wrong or loose: `i18n.ts:1371` for `calib.summary.unstableOne` (it is `:1370`); `note-picker.test.ts:96-101` and `note-picker.ts:75-81` (N2); `CalibrationWizard.svelte:204` is a comment about where the microphone is requested (`:204-205`), not the request; "the longest type name in the tree" (B2); "today holds only SHIFT LYRICS's counter" (B2).

## Against `OPEN.md`

- The seven defaults and the one item not defaulted are all accounted for. The text batch's six bullets are accounted for; the fourth is stale (B1).
- `OPEN.md:4139` held the microphone sentence until the claim was "confirmed in code". The desk's grep lifts the hold in good faith; B6 is what makes the confirmation hold up.
- No later ruling in `OPEN.md`, `QUEUE.md`, or the three briefs queued tonight changes any string or file this brief touches (grep for each key and file name; the rename brief touches `i18n.ts` elsewhere).

## What I could not establish

- Anything measured in the running app: the 151 px columns, the 228 px legend item, the station's 2,550 px, and whether "Voice type" beside « Mezzo-soprano colorature » fits one line at 390 px. My width reasoning in B2 is from the CSS, which this project does not accept as a measurement.
- Which browsers answer `navigator.permissions.query({ name: 'microphone' })`, and with what on iOS. The brief's fallback covers a browser that lacks it; B5 asks it to cover one that throws.
- Whether Firefox or Safari prompts a second time when a stream is released and reopened in one page load. B5's point 2 removes the question by keeping the stream.
- Whether a bass has "published defaults" for the six notes (item 2's measurement); I did not look for them.
- The tenor octave (N1) against Mitton (2020) or any source in the project knowledge; it is JUDGEMENT.
- Why `OPEN.md:4147` says the singular pair was never ratified when `INBOX.md:883` records it. I read the two lines and did not trace the edit.
