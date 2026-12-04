# Brief: the summary names a reading outside its own zone (A5, r1, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. Road-to-the-walk plan item A5 (`plan-desk-road-to-the-walk_r2_2026-12-02.md`, group A). **Not yet reviewed by Fable; it does not go to a lane before that review's amendments are applied** (`../memory/CONTRACT.md` §1 item 19). **Two strings wait on Dann's ruling** (change item 5); the lane adds them only as ratified.

Tree: `Shane` at `f316a7d0`. Every line cited below was read by the desk from that tree this session. Paths under `apps/web/src/lib/voice/` unless given in full.

## What this is for

A singer finishes calibration on YOUR VOWEL SPACE: a note on any unstable reading, the far-off [ɨ]'s note where it applies, then the chart with one coloured area for each vowel and a dot where she sang it (`CalibrationWizard.svelte:862-870`). When a dot lands outside its own area, nothing says so. A singer with an acoustics background would re-take it; a newcomer cannot judge it.

**Dann, 2026-11-18 23:45, transcribed as written** (`../memory/OPEN.md:4096`): *"I'm an experiecnes acoustics person so If I saw that [o] I would likely retake it. I don't think a newbie has the background to evaluate that so they need our help"*. Ruled there: the one recovery path, the card with Keep it and Re-take (`OutsideNote.svelte`), extends from [ɨ] alone to any vowel whose reading falls outside its own drawn zone (`chart/zones.ts`). It DESCRIBES and never demotes (`../memory/PRODUCT.md:1269-1273`): the reading stays in use until she chooses, and no new mark goes on the chart.

**And 23:49, transcribed as written** (`OPEN.md:4098`): *"Any excursion outside the expected ovoid is worthy of mention. It will most likely be user error, but on the off-chance that it is legitimate and somehow the user's values truly sit outside the expected arfea, that is noteworthy for this special outlier"*. **No tolerance band.**

**Dann, 2026-12-04 18:15, transcribed as written, on the scan reader but stated as a principle:** *"We do want Ilya to signal the user to known or likely errors. To mymind, this serves the user instead of them hunting and pecking through the score for them, or worse, operating as if Ilya's output is correct, then discovering errors that copuld have been rectified with appropriate attention"*.

## What was measured before this brief

`memo-sonnet-readings-against-zones_r1_2026-12-03.md` (the measure `OPEN.md:4098` owed): Dann's eight sung readings, run through `zones.ts` and `sung.ts` from a clone at `26e1d367` with md5s matching his tree, under the Tier 1 id `bass`. **Zero of eight trip**, on the box test and on the drawn ellipse; the closest is [u] at 0.992 of the way to its edge. Under the id `basso-cantante`, which routes to `union`, five of eight trip on fR2 alone, so the result turns on the id the app passes; the desk read the chain (`profileStore.ts:101-107`, `CalibrationWizard.svelte:238`) and it passes the Tier 1 id. **So the no-tolerance rule does not fire on his own voice, and the fR2 half-span is not the work.**

**Looked:** NOT TAKEN by the desk this session for this brief: his stored profile lives in his own browser, not the desk's pane. The memo reports the placeholder dots it computed match the running app to the hertz. The lane's done-when 3 is the look.

**Searched:** `OPEN.md` for "far-off", "outside the zone", and "outside its zone" (hits at `:2763`, `:3819-3820`, `:4096-4098`, `:4125`); `docs/sessions/` for "zone" and "far" (the memo above, and the October working-zone briefs, which are about range, not vowels); the tree for `computeZones(` (one caller, `chart/model.ts:26`) and for an ellipse containment function (none; `chart/tap.ts:29-38` builds the drawn ellipse and tests no point against it).

## What exists, read

- **The notes.** `CalibrationWizard.svelte:865` shows the far-off [ɨ]'s note (`farOffIgh`, `outside.ts:27-35`); `:866` shows the unstable readings' note (`outsideVowels`, `outside.ts:17-25`), with Keep (`keepOutside`, `:662-669`, which calls `keepReading`, `engine/plausibility.ts:324-326`, setting `plausibilityOverride`) and Re-take (`retakeFromSummary`, `:683-689`). `outsideVowels` already leaves [ɨ] to its own note when it is far off, "so the summary holds one note per vowel" (`outside.ts:22`).
- **The retired comparison.** `outside.ts:8-9` and `i18n.ts:1339`, `:1344-1347`: before lane 67 the note compared readings with "the values Ilya draws on for {type} voices"; Dann retired that 2026-11-17 23:21 to 23:38 (`../memory/INBOX.md:857-863`; the comment at `i18n.ts:1339` records it as the summary no longer comparing a reading with reference values). **Corrected in place 2026-12-04: r1 put those words in quotation marks as his; they are the comment's (Fable, review r1, finding 6).** **This lane does not revive it.** Its keys stay unused; the new note names the coloured area on the chart she is looking at, which is what his 23:45 and 23:49 rulings name.
- **The zone.** `computeZones(profile, voiceType)` (`chart/zones.ts:86-127`): an fR1 window and an fR2 centre for each of the ten vowels, with `FR2_HALF_SPAN_SEMITONES` 2.5 (`:41`). The drawn shape is an ellipse in log fR1 and semitones of fR2 (`chart/tap.ts:29-38`): centre at the geometric mean of the fR1 window and the fR2 centre; semi-axes half the log fR1 window and the half-span.
- **The type.** `CalibrationWizard.svelte:238`, `voiceType` from the active voice's stored Tier 1 id; the same value goes to the chart (`:867`, `SummarySheet {voiceType}`).
- **The ratchet.** `CalibrationWizard.svelte` is 1126 lines and its ceiling is 1126 (`scripts/ratchets.json:14`). **This lane adds no line to it.**

## The change

1. **The test, in `chart/zones.ts` or a new module beside it.** `outsideOwnZone(reading, zone)`: true where the reading's point lies outside the drawn ellipse, by the formula `chart/tap.ts:29-38` draws, computed in the same log units (normalised distance over 1; exactly 1 is inside). A reading with no usable fR2 (`f2` absent or not above zero, or `f2Quality === 'absent'`) is tested on fR1 alone: outside where fR1 is below `f1Low` or above `f1High`. **DESK DEFAULT**: the chart draws such a reading as a bar across its zone at its fR1 (`chart/tap.ts`, the comment above `vowelForTap`), so only fR1 can be off. Pure, with its own tests.
2. **The list, in `outside.ts`.** `outsideZoneVowels(profile, order, voiceType)`: the sung readings (`isSung`) not kept (`plausibilityOverride`), outside their own zone from `computeZones(profile, voiceType)`, in roster order. **One note per vowel** (`outside.ts:22`): a vowel already named by the unstable note, or [ɨ] when `farOffIgh` holds, is left out. **DESK DEFAULT**: the take's own instability is the likelier cause, so the unstable note names it first. A placeholder never trips: it is not sung (`zones.ts:121-124`, `sung.ts:14`).
3. **The note.** `OutsideNote.svelte` takes a third `kind`, `'zone'`, with Keep and Re-take exactly as the unstable note has them: Keep calls `keepOutside` on the vowels named, Re-take calls `retakeFromSummary` with them. No third button. The [ɨ] note's estimate button stays its own.
4. **No line added to the wizard.** The three notes move into one new component (`SummaryNotes.svelte`, the name the lane's call) that takes `profile`, `voiceType`, `language`, `vowelTag`, and the three callbacks, derives the three lists itself, and renders the notes in today's order ([ɨ], unstable, then the new one). `CalibrationWizard.svelte:331-332` and `:865-866` become one derived value if one is still needed and one component line. The lane lowers the ratchet to the new length and says so (`pnpm ratchets` never raises a ceiling).
5. **The strings, which wait on Dann.** Two keys, singular and plural, parallel to `calib.summary.unstableOne` and `calib.summary.unstable` (`i18n.ts:1352-1354`), naming the area as the sheet's legend names it ("coloured area", « zone colorée », `i18n.ts:2603`). The desk's drafts, put to him before the lane is cut:
   - EN one: "This reading sits outside its vowel’s coloured area: {vowels}. Another try may help."
   - EN many: "These readings sit outside their vowels’ coloured areas: {vowels}. Another try may help."
   - FR one, marked draft: « Cette lecture se situe hors de la zone colorée de sa voyelle : {vowels}. Une reprise pourrait aider. »
   - FR many, marked draft: « Ces lectures se situent hors des zones colorées de leurs voyelles : {vowels}. Une reprise pourrait aider. »
   The buttons reuse `calib.summary.keepOne`, `calib.summary.keepAll`, and `calib.common.retake`. **Open in French and not this lane's to settle:** `keepOne` is « Le garder », ratified for « votre [ɨ] »; « lecture » is feminine and wants « La garder », the question already put for the unstable note (`OPEN.md:4125`). Whatever he rules there, the zone note follows. Apostrophes U+2019; the colon in French takes U+00A0 before it, as `:1352` does.
6. **Console.** One `console.info('[voice] zone excursion', …)` line per vowel named, with the reading, the zone's window and centre, and the normalised distance, beside the existing `plausibility override` line (`CalibrationWizard.svelte:668`), so a walk can see why a note appeared.

## Scope

The calibration summary only. Not the chart's drawing, not the zones' numbers, not the plausibility guard, not the VOICE pane, not INSIGHTS or MELODY, and no demotion: a reading outside its zone stays in use exactly as before (`PRODUCT.md:1269-1273`). The retired type-comparison keys stay unused.

## Done when

1. **Tests**, beside `outside.test.ts` and `chart/zones.test.ts`:
   - the memo's eight readings under `bass` give an empty list, and [u] at (289, 702) is inside;
   - the same eight under `basso-cantante` give [i, a, ʌ, o, u], the memo's contrast run;
   - his stored [o] of 2026-11-18, fR1 334 Hz and fR2 2241 Hz (`OPEN.md:4130`), is named;
   - a kept reading is not named; an unstable reading outside its zone is named by the unstable note only; a far-off [ɨ] outside its zone is named by its own note only; an [ɨ] with `useEstimate` is not named;
   - a reading with no usable fR2 is named only when its fR1 leaves the window;
   - a point exactly on the ellipse is inside;
   - Keep quiets the note and changes no number; Re-take opens a pass over the vowels named.
2. Gates 4 and 5 at their baselines plus the tests this lane adds, both measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` exits 0, with `CalibrationWizard.svelte`'s ceiling lowered, not raised.
3. **Pictures**, desktop and phone, English and French, of the summary with: no note; the new note naming one vowel; the new note naming two; and the [ɨ], unstable, and zone notes together. Built from a seeded profile the lane names. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).
4. **A desk line, not the lane's:** on Dann's own profile in his browser, the summary on the lane's build shows no zone note (the memo's finding); one re-take sung deliberately off, then Keep and Re-take, each on the device.

## What could not be established

- Whether any stored profile other than the memo's eight readings trips. **NOT ESTABLISHED beats a complete invented answer.**
- What wrote his stored [o] at 2241 Hz (`OPEN.md:4130`); the test uses it as a known outside point, not as a claim about the reader.
- Whether «La garder» is ruled; the lane carries whichever form stands when it is cut.
