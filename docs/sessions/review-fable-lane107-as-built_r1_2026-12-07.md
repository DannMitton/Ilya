# Review: cloud lane 107 as built, the summary names a reading outside its own oval (A5), r1

By Fable 5.2, 2026-12-07 UTC (2026-12-06 evening, Eastern), for the desk. Read-only.

**Verdict: MERGE WITH FOLLOW-UP.** Blocking findings: none. Follow-ups: five, all small, none touching what a singer reads or what a reading counts for.

## What I read, and where

- **The lane:** `cloud-lane-107` at `859f30a2` (two commits on base `68900f8e`: `70f19678`, then the follow-up `859f30a2`), read through GitHub (`gh api`, repo `DannMitton/Ilya`): the whole compare diff, and the twelve changed files in full at `859f30a2`. The branch is not fetched locally.
- **Local `Shane`:** `2f0f1087` (the merge of `cloud-lane-109` on `a6ae4644`). The working tree was dirty: `docs/memory/QUEUE.md` modified, one untracked report in `docs/sessions/`. Neither touches this lane's files.
- **The brief:** `brief-code-reading-outside-its-zone_r4_2026-12-06.md`, with item 5 as ruled at `docs/memory/INBOX.md:1118-1121`.
- **The lane's report**, r1, which covers `70f19678` only.
- **CI on GitHub** for `68900f8e`, `70f19678`, and `859f30a2` (check runs and the two end-to-end job logs of `70f19678`).
- I ran no test and built nothing. Every line number below is in the lane's file at `859f30a2` unless it says `Shane`.

## Findings

### The rule, as coded

1. **CHECKED. The note describes and changes no reading** (`PRODUCT.md:1328`). `zoneExcursions` (`voice/outside.ts:69-88`) and `outsideOwnZone` (`voice/chart/zones.ts:189-192`) are pure: they read `profile`, build new arrays, and write nothing. `SummaryNotes.svelte` takes `profile` as a plain prop (`:28`) and assigns to it nowhere. The lane touches no engine file, no resolver, and no adapter: the twelve files are the two modules, three components, the string table, five test files, and the ratchet. The pin proves it at function level (`analysis/every-sung-reading-counts.test.ts:99-105`: a reading outside its zone and its kept twin give the same `buildVoiceProfileSnapshot`, untyped and under `bass`; `:115-117`: the call leaves its input equal).

2. **CHECKED. Core vowels only.** `outside.ts:81`, `!CORE_VOWELS.includes(vowel)` skips, with `CORE_VOWELS` from `engine/sung.ts` (`['i','e','ɛ','ɑ','o','u']` on `Shane`). The test that would catch its removal exists: a personal voice gives [a] a `guard` zone and a far-off [a] is still not named (`outside-zone.test.ts`, "a lavender vowel far off its oval is never named").

3. **CHECKED. Declared type only.** `outside.ts:74` returns an empty list where `bucketFor(voiceType) === 'union'`; `:84` requires `zone.basis === 'guard'`. No type, `not-sure`, and `basso-cantante` are tested empty. No invitation string was added; `sheet.legend.noZones` stands, as the brief's desk default says.

4. **NOTE. Both of those guards are redundant today, so no test can tell them from their absence.** On the union bands `computeZones` already returns no zone (`chart/zones.ts:100-101` for a voice not yet personal, and the empty `if (union)` branch for a personal one), and `outside.ts:76` returns on an empty zone list. A core vowel never takes `basis: 'placeholder'` (`zones.ts`: `onPlaceholder` needs `vowel in DERIVE_ANCHORS`). The brief asked for both (item 2), and they are the right belt for option B. **FOLLOW-UP 1:** when option B gives a personal untyped voice zones, the first line of its brief should be a test that `outsideZoneVowels` stays empty there, since nothing pins `outside.ts:74` until then.

5. **CHECKED. One note per vowel, the unstable note first.** `outside.ts:77` builds the unstable set from `outsideVowels(profile, order)`, the same call the unstable note makes (`SummaryNotes.svelte:31`), and `:81` skips its members. [ɨ] is not a core vowel, so the far-off [ɨ] can only have its own note. Tested: an unstable reading outside its oval is named by the unstable note only, and Keep there quiets both.

6. **CHECKED. A kept reading is never named.** `outside.ts:81`, `profile[vowel]?.plausibilityOverride` skips. `keepReading` (`engine/plausibility.ts:331-333` on `Shane`) sets that flag and changes no number; for a stable reading it changes nothing else, so Keep on the zone note moves no count (`stableCore` reads `confidence` and the flag). A fresh take replaces the reading object, so a re-take that still lands outside is named again, as it should be.

7. **CHECKED. The window comes from `computeZones`, never the stored plausibility.** `outside.ts:75`. Neither `outside.ts` nor `SummaryNotes.svelte` reads `plausibility`, `windowLow`, or `windowHigh`. The pin holds the call (`every-sung-reading-counts.test.ts:112`).

8. **CHECKED. The dot is `sungDots`'.** `outside.ts:78`, a map of `sungDots(profile)`; a vowel with no sung dot is skipped at `:84`. So `isSung` gates it (an estimate, or an [ɨ] on `useEstimate`, has no dot), and a positive fR2 marked `absent` is judged as the dot it is drawn as (tested in both new files).

9. **CHECKED. The formula is the drawn ellipse.** `zones.ts:169-176` against `zoneEllipse` (`chart/tap.ts:32-39` on `Shane`): centre at the geometric middle of the fR1 window and at `f2Centre`; half-widths half the log span and `f2HalfSpanSemitones × ln 2 / 12`. The test "agrees with the drawn ellipse in pixels" compares the two through `project` at five points. A dot with no fR2 is judged in hertz on fR1 alone (`zones.ts:190`).

10. **FOLLOW-UP 2. The edge tolerance is credited to a "ruling" by the desk.** `zones.ts:179` reads "the desk's ruling 2026-12-07"; `zones-outside.test.ts:39-40` reads "The desk ruled (2026-12-07) that the edge counts as inside"; the commit message of `859f30a2` says the same. Every ruling is Dann's (`AGENTS.md`, Roles). The substance is sound: the brief said "exactly 1 is inside", the measured error is 2.2e-15, and `1e-9` on the squared distance is 5e-10 of a half-width, far below any reading's precision, so it is floating point's allowance and not a band. But `outside.ts:57` still quotes Dann's "no tolerance band" two files away from a constant named `EDGE_TOLERANCE`. Reword both comments to "DESK DEFAULT, 2026-12-07: floating point's allowance, not a tolerance band (brief item 1, exactly 1 is inside)". Comment only.

### The strings

11. **CHECKED. English verbatim as ratified.** Both English values at `i18n.ts:1360-1361`, with `’` decoded, are found character for character in `INBOX.md:1120` (the 00:47 UTC ruling) and in the brief's item 5. No straight apostrophe, no em dash. Both are pinned whole in `chart/ratified-strings.test.ts:209-221`.

12. **CHECKED. French marked draft, in three places.** The comment at `i18n.ts:1356-1359` ("French: the desk's DRAFT, NOT RULED"), the test's `ZONE_NOTE_FR_DRAFT`, and the block's title. The French differs from the brief's text in one character: the brief has a plain space before each colon, the lane wrote U+00A0. That is the house convention and the lane's own test enforces it (the regex's excluded character is U+00A0, read by code point).

13. **NOTE. Where the pin sits.** The brief said RATIFIED block for English and DRAFT block for French; the lane made a block of its own because each existing row holds both languages and RATIFIED checks its count. The pins are whole and the labels are right. I would leave it.

14. **CHECKED. The note renders its vowels where `{vowels}` stands.** `OutsideNote.svelte:39`, `kind !== 'igh'`; the string opens with the placeholder, so `parts.before` is empty. Buttons reuse `calib.summary.keepOne`, `keepAll`, and `calib.common.retake` (`OutsideNote.svelte`, the actions block, unchanged).

### The wiring

15. **CHECKED. Keep and Re-take are the unstable note's own actions.** The wizard passes `keepOutside` and `retakeFromSummary` themselves (`CalibrationWizard.svelte:863`), unchanged at `:660` and `:681`. `SummaryNotes.svelte:50` and `:51` call them in the same shape, `onkeep(list)` and `onretake(list[0], ...list.slice(1))`, once with the unstable list and once with the zone list. The [ɨ] note keeps its three (`:49`).

16. **CHECKED. No line added to the wizard; the ratchet lowered.** The file is 1123 lines at `859f30a2` (counted); `scripts/ratchets.json` goes 1126 to 1123. `:331-332` are gone, the two note lines are one, and `markUseEstimate` is still imported for `useIghEstimate`. The notes were direct children of `.wizard-phase` and still are (a Svelte component adds no wrapper), so the layout's parent is unchanged.

17. **CHECKED, with a NOTE. The console line.** `SummaryNotes.svelte:35-46`: one `console.info('[voice] zone excursion', …)` per vowel newly named, carrying the reading, the window, both centres, the half-span, the distance (square-rooted), and the voice type. Nothing in the wizard. NOTE: `logged` lives in the component instance, and the summary is unmounted whenever the phase changes, so the line prints again each time the singer returns to the summary with the vowel still named. That reads as a fair meaning of "newly named" and is useful in a trail; say so if the desk wants once per session instead.

### The tests

18. **CHECKED by reading; I did not run them. They fail on the base where they should.** The two new test files import `outsideOwnZone`, `zoneDistanceSquared`, `EDGE_TOLERANCE`, `zoneExcursions`, `outsideZoneVowels`, and `SummaryNotes.svelte`, none of which exists at `68900f8e`, so both fail whole there. The string block fails there (the keys are absent). The pin's two cases fail there (no `outsideZoneVowels`, no `SummaryNotes.svelte`). Rule by rule, a removal the tests would catch: the core filter (finding 2), the unstable skip and the kept skip (`outside-zone.test.ts`, "a kept reading is not named…"), and `sungDots` (the `absent` case). Not caught: the two redundant guards (finding 4).

19. **CHECKED. The brief's done-when 1, item by item, is present** in `outside-zone.test.ts` and `chart/zones-outside.test.ts`: the memo's eight readings (the fixture's values match `memo-sonnet-readings-against-zones_r1_2026-12-03.md:34-43`), [u] at 0.992, his [o] at 334 and 2241 Hz (`OPEN.md:4153`), the soprano cases, the no-fR2 bar, Keep and Re-take at function level, and the three notes in order.

20. **FOLLOW-UP 3. No end-to-end test looks for the zone note, and four now show one.** The lane reports, by inference, that `calibrate-new.test.ts:50`, `:146`, `:361`, and `:370` now render the note (the stub's [i] at 300 and 2200 Hz under `bass`). On `Shane`, `:365` and `:374` click `getByRole('button', { name: /^re-take$/i }).first()`: that stays the unstable note's Re-take only because the unstable note renders before the zone note. They pass, and the order is the brief's. One assertion in one of them (the note's text after the pass returns to the summary) would turn the inference into a record, and would name which note's Re-take is meant.

### The merge onto current `Shane`

21. **CHECKED. One conflict, the known one, and nothing else.** Between `68900f8e` and `2f0f1087`, of the lane's twelve files only `i18n.ts` changed on `Shane` (`git diff --stat`). A three-way merge of the three versions (`git merge-file -p`, on scratch copies) conflicts in one hunk: the header total, 1,374 on `Shane` against 1,364 on the lane. The answer is 1,376; `i18n-index.test.ts:53` checks it, so a wrong resolution fails gate 4. The `calib.` count (132) and the two string rows merge clean. No name the lane adds (`SummaryNotes`, `EDGE_TOLERANCE`, `zoneDistanceSquared`, `outsideOwnZone`, `outsideZone*`) exists on `Shane`.

22. **CHECKED. CI on `70f19678`:** "Test, type-check, and build" passed, twice. "End-to-end (desktop)" failed, twice, on `insights-key-lines.test.ts:780`, `insights-page.test.ts:224`, `loupe-aperture.test.ts:42`, and `loupe-header.test.ts:47`; the second run also flaked on `repertoire-recedes.test.ts:13` and three `time-signature-card` tests. All four hard failures are on the lane's own list of failures it measured on the base. No calibration or voice test failed or flaked in either run. On `68900f8e` and `a6ae4644` the end-to-end job was cancelled, so CI holds no base to compare against; the lane's container run is the only one.

23. **FOLLOW-UP 4. No gate is on record for `859f30a2`.** The report's table is `70f19678`'s. The follow-up changes a comparison in `zones.ts` and rewrites one test, so gate 4's count stays 7232 if the lane's figure holds, but nobody has shown it. CI on `859f30a2` was still running when I finished (four check runs, all `in_progress`, started 03:25 UTC). The desk's gates on the trial merge settle it.

### Housekeeping

24. **FOLLOW-UP 5. A path that does not resolve.** `zones.ts:187` cites `../memory/PRODUCT.md:1328`, a path that is right from `docs/sessions/` and wrong from `apps/web/src/lib/voice/chart/`. `outside.ts:58` has it right: `docs/memory/PRODUCT.md:1328`.

25. **NOTE. The report and the sixteen pictures are not on the branch.** The tree at `859f30a2` holds no `lane-107` or `lane107` path. The desk places them.

26. **NOTE, for the item already with the desk (the wording names the voice type).** For every type but bass, a core zone's fR2 centre is the bass's own fR2 (Mitton 2020, Table 5.3) times one scale factor (`engine/stand-ins.ts:110-112` on `Shane`), and the half-span is Ilya's 2.5 semitones (`zones.ts:41`). The brief ruled that the note fires there. So for a treble voice named on fR2 alone, "the range Ilya expects for this vowel in your voice type" rests on one bass, scaled. Nothing for the lane to change; it bears on Dann's later ruling and on the far-off tier at `INBOX.md:1121`.

27. **CHECKED. Nothing else.** No change to the chart's drawing, the zones' numbers, the guard, the VOICE pane, INSIGHTS, MELODY, the stub, or any `docs/` file. No commit beyond the lane's own branch, and no pull request found.

## The follow-ups, in one list

1. At option B: a test that an untyped personal voice with zones gets no zone note (`outside.ts:74`).
2. Reword "the desk's ruling" and "The desk ruled" to a desk default, and square it with "no tolerance band" (`zones.ts:179`, `zones-outside.test.ts:39-40`, against `outside.ts:57`).
3. One end-to-end assertion on the zone note (`apps/web/e2e/calibrate-new.test.ts:361` or `:370`).
4. Gates on `859f30a2`, or on the trial merge.
5. The path at `zones.ts:187`.

## What I could not establish

- **Whether the tests pass, on the lane or on the merge.** I ran none. The evidence is the lane's own table and CI's unit job on `70f19678`. Nothing covers `859f30a2` yet.
- **Whether the end-to-end failures on `70f19678` are all the base's.** The four match the lane's base list, but CI cancelled its end-to-end job on `68900f8e` and on `a6ae4644`.
- **What the pictures show.** I did not look; the desk has.
- **Whether the lane's inference about the four Playwright summaries is right** (which vowels the note names in each). I checked only the brief's own figure for the stub's [i], not the lists for the other types.
- **Whether a stored profile anywhere holds a kept reading from before lane 64** that a singer would now expect to see named. By the code it is never named; whether one exists is unknown.
- **Whether the two redundant guards behave as intended**, since today no input reaches them (finding 4).
