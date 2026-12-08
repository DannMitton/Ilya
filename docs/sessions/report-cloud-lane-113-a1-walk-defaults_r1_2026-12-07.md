# Report: cloud lane 113, A1 walk defaults and text batch (r1, 2026-12-07)

Brief: `docs/sessions/brief-code-a1-walk-defaults-and-text-batch_r2_2026-12-07.md`, with the Fable review it cites (`docs/sessions/review-fable-brief-a1-walk-defaults_r1_2026-12-07.md`), both placed on this branch.

Base: `Shane` at `2c1fd864`, clean. Branch: `cloud-lane-113` (also the session's auto branch `claude/project-thread-cv31mo`). Nothing was pushed to `Shane` or `main`, and no pull request was opened. Head commit: see the last section.

Every item is a DESK DEFAULT, Dann's to overrule. Every new or changed French string carries the comment `French: the desk's DRAFT, NOT RULED.`

## Outcome

All nine items are built as the brief words them. Every done-when check passes, and every measurement asked for was taken in the running app (Vite dev server, `?capture=stub`, Chromium, 1440 by 900 and 390 by 844). One finding goes beyond the brief: the voice-stations Playwright test still said "no intro is drawn" for the INSIGHTS station; it passed by accident (it looks for "quick questions"), so the lane renamed it and pinned the new sentence.

## Gate lines, before and after

Run in this cloud sandbox. Read the pair, not the absolute numbers, which differ from the Mac's.

| Gate | Base (`2c1fd864`) | After |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | `svelte-check found 0 errors and 12 warnings in 5 files` | `svelte-check found 0 errors and 12 warnings in 5 files` |
| 4, `pnpm --filter @ilya/web test` | `Test Files 388 passed (388)`, `Tests 7277 passed \| 5 skipped (7282)` | `Test Files 389 passed (389)`, `Tests 7299 passed \| 5 skipped (7304)` |
| 5, `pnpm --filter @ilya/score-parser test` | `Test Files 46 passed (46)`, `Tests 916 passed \| 5 skipped (921)` | `Test Files 46 passed (46)`, `Tests 916 passed \| 5 skipped (921)` |
| `node scripts/ratchets.mjs` | `950 source files checked.` ... `ratchets: OK.` | `951 source files checked.` ... `ratchets: OK.` |

Gate 4 rose by 22: three in `voice-pane.test.ts`, twelve in `note-picker.test.ts` (six fields, no field, five box cases), and seven in the new `voice/walk-defaults-strings.test.ts`. The new file is the 951st source file. The ratchet script printed the same seven "can be lowered" lines before and after; `ratchets.json` is not edited. No file at its ceiling was touched (`CalibrationWizard.svelte` is untouched). `NotePicker.svelte` is 429 lines and `note-picker.ts` 275, both under the new-file limit of 1,000.

The i18n parity and index tests pass. The key count goes from 1,376 to 1,377 (`calib.` from 132 to 133), stated in the header of `i18n.ts:19` and `:30`. **Known overlap:** lane 112 also changes that count. Whichever lane merges second takes `origin/Shane`, sets the count to the merged figure, and re-runs its i18n tests.

## Playwright

| Run | Result |
|---|---|
| `e2e/voice-pane.test.ts` and `e2e/melody-no-score-count.test.ts` (done-when 5) | 27 passed |
| Neighbours, chromium: `voice-stations`, `voice-links`, `insights-links`, `calibrate-new`, `insights-no-score`, `borrowing-with-score`, `singer-paths` | 85 passed (before the rename below), then `voice-stations` alone 8 passed after it |
| Neighbours, phone: `e2e-phone/voice-stations`, `e2e-phone/insights-links` | 11 passed |

The full Playwright suite was not run (about 1.2 hours); the files above are every suite that names the voice pane, its stations, the pickers, the intake, or MELODY's count.

## The work, item by item

### 1. The voice type row keeps its name and shows the type as its state

- `components/Drawer/voice-pane.ts:100`, `voiceTypeRowHeader(choice, language)`: returns `{ label: t('voiceType.heading'), status: typeControlLabel(choice) ?? t('calib.pane.chooseType') }`. Pure, unit-tested for a chosen type, "Not sure", no type, « Mezzo-soprano colorature », "Seriöser baß", and a 40-character Other value.
- `VoicePane.svelte:81-87`: `label={typeRow.label}`, `status={typeStatus}`, `{#snippet typeStatus()}{typeRow.status}{/snippet}`. Comments rewritten at `:6-7` and `:15-16`; `sections.svelte.ts:57` too.
- `StationHeader.svelte`: the status may wrap. `.station-status` was `flex-shrink: 0`; it is now `flex: 0 1 auto; min-width: 0; overflow-wrap: anywhere; text-align: right;` (`:261-265`). Beside a status, the name keeps its own width: `.station-name.beside-status { flex: 1 0 auto; }` (`:251`), set by `class:beside-status={status !== undefined}` (`:148`). A header with no status is unchanged, so a long name still wraps. The prop comment now names the slot's two occupants (NOTATION's changed line and this row), as Fable B2 asked.
- `e2e/voice-pane.test.ts`: the `.station-name` assertion now reads "Voice type", and a new one reads `.station-status` as "Bass". The three lookups by the accessible name "Choose a voice type" now match `/^voice type\s*choose a voice type$/i`.

Measured (the row's button, 452 px wide on the desk and 322 px on the phone):

| State | Desktop EN and FR | Phone EN and FR |
|---|---|---|
| No type | one line; status "Choose a voice type" / « Choisir un type de voix » | one line |
| Bass | one line | one line |
| « Mezzo-soprano colorature » (FR) and "Coloratura mezzo" (EN) | one line, status 130.3 px | one line, status 130.3 px, name 157.7 px |
| 40-character Other, "Basse chantante, profonde et très sombre" | one line, status 208.3 px | one line, status 208.3 px, name 79.7 px |
| 82-character Other (added to prove the wrap) | two lines, row 52 px tall | EN two lines, FR three lines, row 70 px tall |

In every case the status was not cut (`scrollWidth <= clientWidth`), sat between the name and the chevron, and the name was not cut. Before the lane, the whole type sat in the name slot (430 px on the desk, 300 px on the phone), and the 82-character value wrapped the name to a row 61.6 px tall.

NOTATION's changed line, before and after, with one toggle changed: identical. Desktop EN name 333.7 px, "1 of 7 changed" 84.3 px at x 379.7; FR 326.6 px and 91.4 px at x 372.6; phone EN 203.7 px and 84.3 px at x 249.7; phone FR 196.6 px and 91.4 px at x 242.6. Heights 22.8 and 20 px in both trees.

Seen and kept (N 3): with the row open, "Voice type" reads in the header and again as the fieldset's legend. Pictures `1-voice-type-open-*`.

### 2. Each range picker's preview sizes to what it draws

- `voice/note-picker.ts:183`, `previewBox(input)`: the union of the stave, the clef, and, when a note is set, the notehead, its ledger lines, and its accidental, plus one staff space (8 px) above and below, in every state. Extents come from the font's `glyphBBoxes` (`bBoxNE[1]`, `bBoxSW[1]`), or from the primitive fallback's own shapes (`PRIMITIVE`, documented beside it; the fallback accidental's extent is a JUDGEMENT, since no metrics exist on that path). It returns the box's top and height in the drawing's own coordinates, so the middle line stays at y 68 and only the `viewBox` changes (`NotePicker.svelte:239-241`).
- `NotePicker.svelte:356`: `.np-row` aligns to the top (`align-items: flex-start`), so the controls do not move. The geometry comment, and the header comment at `:25-28`, now say the box follows the note.
- `VISIBLE_STEPS = 15` stays and still decides `clefFor`'s fallback; its comment now calls it a legibility bound of about five ledger lines, not the box's edge (`note-picker.ts:102-110`). `note-picker.test.ts`'s fallback tests stand unchanged.

Measured, the Describe-your-voice station's height (a bass, the station open):

| | Before | After, empty | After, six notes set |
|---|---|---|---|
| Desktop EN | 2,205.8 px | 1,689.8 px | 1,772.8 px |
| Desktop FR | 2,477 (empty), 2,603 (six) | 1,961 px | 2,170 px |
| Phone EN | 2,594.3 px | 2,078.3 px | 2,161.3 px |
| Phone FR | 2,827.7 px | 2,311.7 px | 2,394.7 px |

Six notes set: F4, D2, D4, G2, C♯4, A3. Each preview was 136 px before; after, 50 px empty on the bass clef (the F clef sits inside the stave), 77 px empty on the treble clef, and 54 to 74 px with those six notes.

Clipping, measured from the pixels of every preview (desktop, EN): bass, soprano, and no type, with the font and with the font blocked (the primitive fallback), at the empty state and at C1, C𝄫1, C𝄪1, B6, B𝄪6, B𝄫6, D3, B4, G♯4, C2, and C6. 72 previews. **None clipped:** the nearest ink to the box's top was 9 px and to its bottom 8 px. The controls' top stayed at 25 px from the fieldset's top in all 72, so the controls never moved. Picture `6-picker-octave-ends-en-desktop.png`.

### 3. The octave a bass-clef picker opens on follows its field

`note-picker.ts:74`, `UPPER_FIELDS = ['rangeHigh', 'tessituraHigh', 'passaggioSecondary']`; `:97`, `emptyPickerStart(voiceType, field?)`: on the bass clef the upper fields open on octave 4 and the lower fields, or no field, on octave 3. The treble clef returns octave 4 for every field. The comment records that octave 5 for the other treble types' upper fields is NOT ESTABLISHED. `NotePicker.svelte` takes a new optional `field` prop, passed from `DescribeVoice.svelte`'s `picker` snippet (`{field}`). Measured in the app: an empty bass station's octave controls read 4, 3, 4, 3, 4, 3 (before: 3 in all six).

### 4. On a phone the vowel-sheet legend is one column

`VowelSpaceSheet.svelte:375-379`, inside the `@media (max-width: 430px)` block: `.vowel-sheet:not(.for-print) .legend { grid-template-columns: 1fr; }`.

| | Before | After |
|---|---|---|
| Phone EN, screen | 2 columns; items 228, 228, 88 px tall | 1 column (322 px); items 18, 88, 35 px |
| Phone FR, screen | 2 columns; 246, 246, 88 px | 1 column; 35, 105, 35 px |
| Desktop EN and FR, screen | 2 columns | 2 columns (unchanged) |
| Printed sheet (mounted by "Print this sheet", read under print media), phone and desktop, EN and FR | 2 columns (352 px each) | 2 columns (352 px each) |

### 5 to 9. The text

| Key | English before | English after | French before | French after | French status |
|---|---|---|---|---|---|
| `calib.insights.lede` (new) | | These answers shape what INSIGHTS comments on and how it presents each comment. Change them anytime. | | Ces réponses déterminent ce que les APERÇUS commentent et la présentation de chaque commentaire. Modifiez-les à tout moment. | DRAFT |
| `voiceIntake.notSure` | Not sure | Not sure. | Je ne sais pas | Je ne sais pas. | DRAFT |
| `profile.statusSetMeasuredSingular` | Your profile is now set with {count} vowel measured. | Your profile is now set with {count} vowel recorded. | Votre profil est maintenant établi, avec {count} voyelle mesurée. | Votre profil est maintenant établi, avec {count} voyelle captée. | DRAFT |
| `profile.statusSetMeasuredPlural` | Your profile is now set with {count} vowels measured. | Your profile is now set with {count} vowels recorded. | Votre profil est maintenant établi, avec {count} voyelles mesurées. | Votre profil est maintenant établi, avec {count} voyelles captées. | DRAFT |
| `calib.characteristics.lede` | ... where a value is missing, the analysis simply stays broad for that dimension. | ... where a value is missing, the analysis stays broad for that dimension. | ... Là où une valeur manque, l’analyse demeure simplement générale pour cette dimension. | ... Là où une valeur manque, l’analyse demeure générale pour cette dimension. | DRAFT |
| `voiceIntake.appear.count` | How many suggestions should each comment show? | How many suggestions would you like in each comment? | Combien de suggestions chaque commentaire doit-il afficher? | Combien de suggestions aimeriez-vous dans chaque commentaire? | DRAFT |

Every English string is a DESK DEFAULT. The voice-type picker's own "Not sure" (`voiceType.type.not-sure`) is unchanged, and a test pins that. The French question mark takes no space, as the tree's neighbours do (`voiceIntake.topics.stem`) and as `i18n.test.ts`'s OQLF test allows.

- Item 5: `InsightsShares.svelte:30`, `<p class="intake-lede">`, styled by a copy of `.dv-lede` at `:71-78`, not `:global`. The header comment that said "No intro" is rewritten (`:7-9`).
- Item 7: the DRAFT comment at `melody/profile-status.ts:27` is rewritten. Tests updated: `melody/profile-status.test.ts`, `melody/blank-notes.test.ts`, and `e2e/melody-no-score-count.test.ts` (header and case).
- Items 5 to 9 are pinned as literals in English and French in `voice/walk-defaults-strings.test.ts`.

## Pictures

Phone (390 by 844) and desktop (1440 by 900), English and French, at 2×, in `/mnt/project-files/lane-113/` (`before/` holds the base's):

- `1-voice-band-{none,bass,mezzoColoratura,longOther,wrapOther}-{en,fr}-{desktop,phone}.png`: the VOICE pane, with no type, a type, « Mezzo-soprano colorature », the 40-character Other value, and the 82-character one.
- `1-closed-stations-{en,fr}-{desktop,phone}.png`: the whole screen with the voice type row beside the other closed stations (N 10), so Dann rules the pair once.
- `1-voice-type-open-*`: the row open, "Voice type" twice (N 3).
- `2-notation-status-*`: NOTATION's changed line, after (`before/` has the base's).
- `3-describe-{empty,six}-*`: Describe your voice, empty and with six notes, after and before.
- `4-legend-*`: the vowel-space sheet's legend, phone and desktop.
- `5-insights-shares-*`: the INSIGHTS station with its new first sentence.
- `6-picker-octave-ends-en-desktop.png`: the pickers at the octave ends, font and primitive, bass and treble.

## Not measured

- The full Playwright suite (see above).
- The pickers' clipping on the phone; clipping depends on the SVG box, not the viewport, and the desktop sweep covers every state.
- The base's previews were not swept for clipping; the brief's own reading (fixed 136 px box) is the before.
- Safari and Firefox.
- The GUIDE's own "simply" (`GuideContent.svelte:401`, "the analysis simply stays broad") is outside the brief and untouched.

## Commits

See `git log 2c1fd864..cloud-lane-113`.
