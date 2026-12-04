# Brief: the summary names a reading outside its own oval (A5, r3, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane **cut after lane 106 merges** (`brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`), because this note compares readings against the ovals that lane makes honest. **r3 applies Fable's delta review of r2 in full** (`review-fable-brief-reading-outside-its-zone_r2_2026-12-04.md`, findings A to F, two blocking); it needs no further delta review once Dann rules item 5. **r2 applied Fable's review r1 in full** (`review-fable-brief-reading-outside-its-zone_r1_2026-12-04.md`, findings 1 to 10) and the scope of Fable's chart advice (`advice-fable-vowel-chart-areas_r1_2026-12-04.md` §5). **Two strings and two matters wait on Dann** (change item 5); the desk's measure in done-when 4 runs before the lane is cut.

Tree: `Shane` at `0b94e97f`, read by the desk this session; the lane re-reads every cited line on its own base, which will include lane 106. Paths under `apps/web/src/lib/voice/` unless given in full.

## What this is for

A singer finishes calibration on YOUR VOWEL SPACE: a note on any unstable reading, the far-off [ɨ]'s note where it applies, then the chart with an oval for each vowel and a dot where she sang it (`CalibrationWizard.svelte:862-870`). When a dot lands outside its own oval, nothing says so.

**Dann, 2026-11-18 23:45, transcribed as written** (`../memory/INBOX.md:899`, carried at `OPEN.md:4096`): *"I'm an experiecnes acoustics person so If I saw that [o] I would likely retake it. I don't think a newbie has the background to evaluate that so they need our help"*. **Ruled: the judgement is owed.** The card, with Keep and Re-take (`OutsideNote.svelte`), is the desk's default for the how, which he took up at 23:49 without changing it. The note DESCRIBES and never demotes, discards, or blocks a reading (`../memory/PRODUCT.md:1328`, in the section at `:1322-1329`).

**And 23:49, transcribed as written** (`INBOX.md:902`, carried at `OPEN.md:4098`): *"Any excursion outside the expected ovoid is worthy of mention. It will most likely be user error, but on the off-chance that it is legitimate and somehow the user's values truly sit outside the expected arfea, that is noteworthy for this special outlier"*. No tolerance band.

**Dann, 2026-12-04 18:15** (`INBOX.md:1097`), on errors in a scanned score: *"We do want Ilya to signal the user to known or likely errors."* INFERENCE: the desk reads it as a principle that reaches this note.

**Scope set by today's chart rulings** (Dann 18:54 to 19:39, `INBOX.md`; Fable's advice §5): the note fires **only for the six core vowels [i e ɛ ɑ o u] of a voice with a declared type**, whose ovals' height is Bozeman's bands widened by Ilya. **Their place and width along the second resonance are Ilya's estimate from one bass's values, and the note fires there too** (change item 5; Fable r2, finding B). No note for a voice with no type (lane 106 draws it no ovals), and **no note for the four lavender vowels** [ɪ ɨ a ʌ], whose ovals rest on ratios fitted to one bass (`../memory/INBOX.md:950-951`; Dann 18:57, *"we can't acssume bass values stand for every singer"*). [ɨ] keeps its own ratified far-off note. This narrows his 23:49 "any excursion"; it goes to him with the strings (change item 5).

## What exists, read

- **The notes.** `CalibrationWizard.svelte:865` shows the far-off [ɨ]'s note (`farOffIgh`, `outside.ts:35-43`, comment `:29-34`); `:866` shows the unstable readings' note (`outsideVowels`, `outside.ts:18-27`, comment `:17`), with Keep (`keepOutside`, `:662-672`, calling `keepReading`, `engine/plausibility.ts:324-326`, setting `plausibilityOverride`) and Re-take (`retakeFromSummary`, `:683-689`). One note per vowel (`outside.ts:24`).
- **The retired comparison.** Dann retired the summary's comparison with reference values 2026-11-17 23:21 to 23:38 (`INBOX.md:857-863`; the comment at `i18n.ts:1339` records it as the summary no longer comparing a reading with reference values). The new note's strings do not revive it. **INFERENCE, said plainly:** on fR1, for the six core vowels, the new note's window is the retired comparison's own window under a new sentence; his rulings of 2026-11-18 came later and govern.
- **Two sites already judge a reading.** `checkPlausibility` (`engine/plausibility.ts:234-262`, stored at `CalibrationWizard.svelte:294-295`, displayed nowhere; read only in a test grid, `analysis/adapter-grid.ts:30`) and `applyIghDivergence` (`engine/divergence.ts`). The zone test reads its window from `computeZones`, never from the stored `plausibility`, because the anchors can have moved since the take.
- **The drawn shape.** `zoneEllipse` (`chart/tap.ts:30-39`) and `project` (`chart/geometry.ts:139-141`): `(x - cx)/rx = (ln f2Centre - ln f2) / (halfSpan x ln 2 / 12)` and `(y - cy)/ry = (ln f1 - (ln f1Low + ln f1High)/2) / ((ln f1High - ln f1Low)/2)`. The view cancels. `ChartLayers.svelte:52-61` draws the same ellipse.
- **The type.** `CalibrationWizard.svelte:238`, the active voice's Tier 1 id; the same value reaches the chart (`:867`).
- **The ratchet.** `CalibrationWizard.svelte` is 1126 lines against a ceiling of 1126 (`scripts/ratchets.json:14`). This lane adds no line to it.
- **A pin.** `apps/web/src/lib/analysis/every-sung-reading-counts.test.ts:97-101` reads the wizard's source and expects `outsideVowels(profile, ALL_VOWELS)`.

## The change

1. **The test.** `outsideOwnZone(dot, zone)`, in `chart/zones.ts` or a module beside it, takes the `SungDot` the chart plots (`sungDots`, `chart/zones.ts:130-138`), so the note and the dot cannot disagree. Outside where the normalised distance by the formula above is over 1; exactly 1 is inside (the squared form avoids a square root). A dot with no `f2` is the bar: outside where fR1 is below `f1Low` or above `f1High`. `f2Quality` takes no part, as it takes none in the drawing. Pure, with its own tests.
2. **The list.** `outsideZoneVowels(profile, order, voiceType)` in `outside.ts`: the sung readings (`isSung`) not kept (`plausibilityOverride`), **of the six core vowels only**, whose zone from `computeZones(profile, voiceType)` exists, has `basis: 'guard'`, and does not contain the reading; in `order`. **It also requires `bucketFor(voiceType) !== 'union'`**, so that option B's ovals from her own vowels get no zone note until Dann rules one. A voice whose `computeZones` gives no zones yields an empty list. **One note per vowel:** a vowel the unstable note names, or [ɨ] when `farOffIgh` holds, is left out. **DESK DEFAULT**: the take's own instability is the likelier cause, so the unstable note names it first.
3. **The note.** `OutsideNote.svelte` takes a third `kind`, `'zone'`, with Keep and Re-take exactly as the unstable note has them: Keep calls `keepOutside` on the vowels named, Re-take calls `retakeFromSummary` with them.
4. **No line added to the wizard.** The three notes move into one new component (`SummaryNotes.svelte`, the lane's call) taking `profile`, `voiceType`, `language`, `vowelTag`, `order` (the wizard passes `ALL_VOWELS`, `:104-106`), and the three callbacks; it derives the three lists and renders the notes in today's order ([ɨ], unstable, then the new one). A snippet passes as a prop where needed (`OutsideNote.svelte:18` already takes one). `:331-332` go, `:865-866` become one line, the import at `:60` changes name, and `:61` keeps `markUseEstimate` for `:682`; `keepOutside`, `retakeFromSummary`, and `useIghEstimate` stay in the wizard. The lane lowers the ratchet to the new length.
   - **The pin.** Point `every-sung-reading-counts.test.ts:97-101` at the new component and keep its second assertion. Retitle it "the notes read the stored profile as it is, and the zone test changes no reading". Add one case beside `:90-95`: a reading outside its zone and the same reading kept give the same `buildVoiceProfileSnapshot`.
5. **Strings and one narrowing, which wait on Dann.** Two keys, singular and plural, parallel to `calib.summary.unstableOne` and `calib.summary.unstable` (`i18n.ts:1352-1354`), naming the oval as the legend now names it (lane 106, "Coloured ovals"), written to his positive-pedagogy rule (19:32) and with no "hold" (19:22). Desk drafts:
   - EN one: "This reading lands outside its vowel’s coloured oval: {vowels}. Another try may help."
   - EN many: "These readings land outside their vowels’ coloured ovals: {vowels}. Another try may help."
   - The second sentence follows the ratified unstable note (`i18n.ts:1352`, 2026-11-18 10:49). "A re-take may bring it in" is withdrawn: it made the oval the target, against the legend's "guides, not measurements of your voice" (Fable r2, finding E). Alternative with action verbs, if he wants the buttons named: "Re-take it to check the reading, or keep it as it stands." (plural: "Re-take them to check the readings, or keep them as they stand.")
   - FR drafts follow the ruled English. Buttons reuse `calib.summary.keepOne`, `calib.summary.keepAll`, and `calib.common.retake`; « La garder » for a feminine « lecture » is still open (`OPEN.md:4125`).
   - **The narrowing, put to him with the strings:** a reading both unstable and outside has only the unstable note, and Keep there quiets both; and the four lavender vowels and untyped voices get no zone note (scope above).
   - **The second resonance, put to him with the strings** (Fable r2, finding A). The note fires on fR2 alone (his [o], 334 and 2241 Hz, is caught only there). The oval's fR2 centre is one bass's values scaled by Ilya and its width is Ilya's estimate (`sheet.provenance`, ruled). His own [i] of 2026-11-13, 267 and 1990 Hz (`OPEN.md:3817`), would be named under `bass`, 1.07 half-spans out. His to rule: ship as drawn, or widen the half-span first (the chart's number, a separate lane).
6. **Console.** DESK ADDITION: one `console.info('[voice] zone excursion', …)` per vowel newly named, with the reading, the zone's window and centre, and the normalised distance, written in the new component in an effect that runs when the zone list changes. No line goes in the wizard.

## Scope

The calibration summary only. Not the chart's drawing, the zones' numbers, the guard, the VOICE pane, INSIGHTS, or MELODY, and no demotion. `print-sheet.ts:29`, `SummarySheet.svelte:13`, and `VowelCapture.svelte:110` need nothing.

## Done when

1. **Tests**, beside `outside.test.ts` and `chart/zones.test.ts`:
   - On `outsideOwnZone`, with zones from `computeZones` under `bass`: the memo's eight readings (`memo-sonnet-readings-against-zones_r1_2026-12-03.md`) are all inside, and [u] at (289, 702) is inside.
   - On `outsideZoneVowels`, built with the memo's confidences (so `coreCount` 2, and lane 106 draws [a] and [ʌ] as `'placeholder'`), `ALL_VOWELS` order, under `bass`: the six core results gate and give an empty list; [a] and [ʌ] are reported, not gated.
   - No type, `not-sure`, and an unknown id (`basso-cantante`, a Tier 2 label that never routes, `voiceTypes.ts:42`) give an empty list; a countertenor's list equals a tenor's.
   - His stored [o], fR1 334 Hz and fR2 2241 Hz (`OPEN.md:4130`), built `confidence: 'high'`, alone in a profile under `bass`, is named.
   - A declared soprano with stable [i] and [u] set one semitone past their ovals' fR1 ceilings, fR2 at each zone's `f2Centre`, gives [i, u] in that order; the same values under `bass` give [i, u].
   - A declared soprano's stable [e] with fR1 at its window's centre and fR2 3 semitones above `f2Centre` is named.
   - A lavender vowel sung far off its oval is never named; a far-off [ɨ] is named by its own note only; an [ɨ] with `useEstimate` is not named.
   - A kept reading is not named; an unstable reading outside its zone is named by the unstable note only.
   - A dot with no `f2` is named only when its fR1 leaves the window; a reading with `f2` above zero and `f2Quality: 'absent'` is tested as the dot it is drawn as.
   - A point on the ellipse is inside; if the constructed point does not compute to exactly 1, the lane reports the figure and adds no tolerance without saying so.
   - At function level (the server render presses no button, `outside-igh.test.ts:117`): Keep (`keepReading`) quiets the note and changes no number; Re-take (`retakeFromSummary` → `openRetake`) opens a pass over the vowels named.
2. **Gates**, each measured on the lane's own base first: gate 3 `pnpm --filter @ilya/web check`, gate 4 `pnpm --filter @ilya/web test` (baseline plus this lane's tests), gate 5 `pnpm --filter @ilya/score-parser test`, the build, `node scripts/ratchets.mjs` (the wizard's ceiling lowered, not raised), and `pnpm exec playwright test --project=chromium` (`.github/workflows/ci.yml:168`). The stub's readings (`engine/stub.ts:34-45`; [i] at 300 and 2200 Hz is 1.77 half-spans from the `bass` centre) may now raise the zone note on a summary: report every Playwright test whose screen or result changes, and change no stub value to quiet it.
3. **Pictures**, desktop and phone, English and French, of the summary with no note, the note naming one vowel, the note naming two, and the [ɨ], unstable, and zone notes together, from a seeded profile the lane names (`apps/web/e2e/calibrate-new.test.ts:13-18` seeds `shane.profiles.v2`). The three-notes picture needs a personal voice (`farOffIgh`, `outside.ts:37`): five stable core vowels, one of them outside, one unstable reading, and a far-off [ɨ]; seed it once. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).
4. **The desk's lines, not the lane's.** Before the lane is cut, the desk runs every repeat take on record for [i] and [e] against the `bass` ovals and reports to Dann how many would be named (Fable r2, finding A). After it builds: on Dann's own profile in his browser, the summary shows no zone note (the memo's finding); one re-take sung deliberately off, then Keep and Re-take, each on the device.

## What could not be established

- Whether Dann's stored readings carry the confidences the memo built (`memo:83`).
- Whether a stored profile holds a positive `f2` with `f2Quality: 'absent'`.
- Whether any Playwright test fails with the new note; nothing was run. Whether Playwright's summaries carry a declared type; with none, the stub's readings raise no note after lane 106.
- Whether any repeat take of [e] is on record; Fable found two of [i] (1990 Hz at `OPEN.md:3817`; 1658 Hz in the memo).
- Whether « La garder » is ruled.
- NOT ESTABLISHED beats a complete invented answer.
