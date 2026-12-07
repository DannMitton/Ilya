# Review: lane 106 as built (Fable, r1, 2026-12-04)

Read from: GitHub `DannMitton/Ilya`, branch `cloud-lane-106`, tip `e3b99d2279508aced1f54e75be7feba30adfb7f9`, one commit, parent `0b94e97f` (confirmed through `gh api .../branches/cloud-lane-106`). 86 files: 26 under `apps/`, 52 pictures, 4 PDFs, 3 text files, 1 report. Base read from the local checkout, branch `Shane`, tip `65dc47ac`, working tree clean; `git diff --stat 0b94e97f 65dc47ac -- apps packages` is empty, so the local app code is the lane's base. Brief md5 `e6aa6ee4536ddb313795294609ea9c2a`, the same the report names. Line numbers below are on `cloud-lane-106` unless marked "base". Paths are under `apps/web/src/lib/voice/` unless given in full.

**I ran no test, no type check, and no build.** Everything here is from reading the code and from two small scripts that compare strings and fixture numbers.

## Verdict

**Do not merge until finding 1 is settled; then merge with follow-ups.** The lane built items 1, 1a, 1b, 3, 5, and 6 as the brief specified, the English strings match the ruled text character for character, the French sits in a DRAFT block, and nothing outside scope was touched. One thing is not as specified: item 4 says a lavender area of a voice not yet personal is drawn round its placeholder, and the ruled `sheet.provenance` tells the reader the same, but the code does this only while that lavender vowel is unsung. Once she records [a], [ʌ], [ɪ], or [ɨ] with its anchor recorded, that oval moves to her own anchors, before five core vowels. Dann's own eight readings (case c, the sheet he would show Bozeman and Howell) take that path for [a] and [ʌ]. It is a one-condition fix, or a ruling that the narrower reading stands and the words change. Either is the desk's and Dann's, not mine.

## Findings

### 1. BLOCKING. A sung lavender vowel's oval follows her own anchors below five core vowels; item 4 and the ruled provenance say it does not

Brief, item 4 (line 31): "A lavender area of a voice not yet personal is drawn round its placeholder and carries `basis: 'placeholder'`."

Ruled English, `apps/web/src/lib/i18n.ts:2615`: "The lavender ovals: ratios Ilya fitted to the same bass’s values, applied to the staff’s values until you have recorded five core vowels, and to your own after that."

The lane's own header, `chart/zones.ts:15`: "A LAVENDER AREA OF A VOICE NOT YET PERSONAL IS DRAWN ROUND ITS PLACEHOLDER AND CARRIES `basis: 'placeholder'`."

The code, `chart/zones.ts:113-114`:

```ts
const onPlaceholder = !personal && !sungHere && vowel in DERIVE_ANCHORS;
const w = onPlaceholder ? null : windowFor(vowel, voiceType, anchors);
```

With `sungHere` true and the voice not personal, `windowFor` runs, `expectedF1` (`engine/derivations.ts:20-26`, base) answers from her sung anchor, and the zone is pushed with `basis: 'guard'` (`zones.ts:117-128`). So the ratios are applied to her own values before five core vowels.

Dann's eight readings (`zones.test.ts:283-285`): [ɑ] 586 Hz, [a] and [ʌ] sung, `coreCount` 2. By the code, his [ʌ] oval is centred on 586 Hz and his [a] oval on 1.15 × 586 = 673.9 Hz, both `basis: 'guard'`. Round the bass placeholder they would be centred on about 604.5 and 695.2 Hz. The gap is about half a semitone, and `ChartLayers.svelte:61` paints a guard lavender oval at opacity 0.30 against 0.15 for a placeholder one, so on his sheet [a] and [ʌ] should look darker than [ɪ] and [ɨ]. I derived this by reading, not by running; the desk can confirm it in `c-en-desktop` by the two opacities.

Why the tests did not catch it: `zones.test.ts:156-165` is titled "draw round their placeholder until the voice is personal, an anchor sung or not" but only ever checks a lavender vowel that is unsung. The loop at `:66-71` accepts any `placeholder` basis for a voice not personal and never requires one. The containment test (`:300-317`) sings core vowels only. No test sings a lavender vowel below five core vowels.

The lane's report is candid about the mechanism ("an unsung vowel in `DERIVE_ANCHORS`"), and item 2 as worded ("where the dot is derived from the template's anchors, so is the area") permits it, since a sung vowel has no placeholder dot. Item 4 and the ruled sentence do not.

Two ways out, both small:
- Drop `!sungHere` from `zones.ts:113`, so every lavender oval of a voice not yet personal is round the template's value. Her sung dot may then sit outside its oval, which a sung dot is allowed to do. Add the missing test. Pictures (c) change slightly.
- Or the desk rules that the narrower reading stands, and the header rule 2, the test title, and the provenance sentence are reworded. The English is Dann's ruled text, so that is his.

### 2. FOLLOW-UP. `fullView`'s floor is one "no zones" flag, not per vowel

Brief, item 1a (line 27): "Every reader of `zones` tolerates a vowel with no zone, per vowel, not by one 'no zones' flag (B draws partial sets)" and "`fullView` (never narrower than a stated floor; DESK DEFAULT the extractor's own fR1 and fR2 ranges)".

`chart/geometry.ts:68-71`:

```ts
if (zones.length === 0) {
	take(L(EXTRACTOR_FR2_HZ.low), L(EXTRACTOR_FR1_HZ.low));
	take(L(EXTRACTOR_FR2_HZ.high), L(EXTRACTOR_FR1_HZ.high));
}
```

This is right for lane A: a declared type's view is unchanged, and with no zone the view is the extractor's ranges (I traced the clamps at base `geometry.ts:74-84`; the result is exactly 150 to 1200 Hz and 500 to 3000 Hz). It adds no voice-type test, as asked. But it is the single flag the brief warned against: with one zone in a partial set, no floor applies. Harmless today, since A never draws a partial set. B must revisit it; say so in B's brief.

The other three readers are per vowel, as specified: `VowelCapture.svelte:169-171` (`if (!zone) return model.full;`, no throw), `chart/tap.ts:73-86` (loops `VOWELS`, zone or not), `ChartLayers.svelte:90` and `:99-106` (`barAcross`, never fR2 = 1 Hz for the x position; `tap.ts:47` states the width, `NO_ZONE_BAR_UNITS = 24`, tagged JUDGEMENT).

### 3. FOLLOW-UP. `mezzo soprano` (with a space) and bare `mezzo` still draw from two staves, and now carry the only remaining average dots

Confirming the desk's item and adding to it. `engine/plausibility.ts:144` routes `'mezzo'`, `'mezzo-soprano'`, and `'mezzo soprano'` to `tenor-mezzo`. `engine/stand-ins.ts:58` (base, untouched) routes `'mezzo-soprano'` and `'mezzo'` to `tenor-mezzo` and lets `'mezzo soprano'` fall to `middle`. The lane reported this and did not fix it, as the brief told it to.

What the lane's change makes of it:
- `'mezzo soprano'`: `bucketFor` is not `union`, so `computeZones` draws. Its six core ovals are the tenor-mezzo bands; its four lavender ovals and all ten placeholder dots come from `template('middle')`, the five-staff average. So the average the lane removed for "no type" is still drawn for this one id.
- `'mezzo'` and `'mezzo soprano'`: neither is a Tier 1 id, so `borrowedStaffLabel` is `undefined` (base `voiceTypes.ts:126-130`), and the sheet prints `sheet.provenance.undeclared`, old vocabulary ("Zones", "Placeholder values", "scaled to the middle of Ilya’s five staves"). For bare `'mezzo'` that last clause is false: its values are the tenor-mezzo staff's.

Whether any stored voice holds either string is NOT ESTABLISHED. `VoiceType` is `string` (`engine/types.ts:35`, base), and the pickers write Tier 1 ids. The cheap fix is one spelling in `standInBucket`, plus a decision on what the sheet says for a non-Tier-1 id that routes.

### 4. NOTE. A personal voice with no type: placeholders drawn, and three places speak as if they were not

DESK DEFAULT territory, and the report raises part of it. For five stable core vowels and no type, `computeZones` returns no zones and keeps the placeholders (`zones.ts:115-116`, `:142-145`). Then:
- `VowelSpaceSheet.svelte:146-167`: the legend shows the placeholder entry and `sheet.legend.noZones`, "The chart shows the vowels you have recorded", beside hollow dots she did not record.
- `VowelSpaceSheet.svelte:174-177`: no sources note, so the placeholder dots have no stated source.
- `screen-logic.ts:69-73`: the hint is `capture.hint.noZones` while the unsung buttons read "placeholder".

None of this is wrong by the brief. B replaces the case. Worth a line in B's brief.

### 5. NOTE. The report says the base fixture holds placeholders; it holds zones only

Report: "fixture `zones-base-0b94e97f.fixture.json`, made on the base, 7 types × 10 zones and their placeholders". The fixture is a map of seven types to ten zones each, with no placeholder in it, and the test compares zones only (`zones.test.ts:239-251`). The brief asked for the six core zones, so the done-when is met. The report's "draws exactly the same ovals and dots as before" is true of the dots by reading (the placeholder path at `zones.ts:142-145` is the base's), but no test pins it.

I checked the fixture against the base constants by hand for [i], [ɨ], and [ɑ] in all seven types: for example soprano [i] 277.18 to 493.88 Hz is E4 less 3 semitones to A4 plus 2 (`CORE_BANDS`, base `plausibility.ts:51-52`), and bass [ɨ] 357.1 to 476.7 Hz is 1.365 × 311.1 with the margins. They agree. That the file was generated on the base is the lane's word; the numbers are consistent with it.

### 6. NOTE. Tests: what they prove and what they do not

Would fail on the base, by reading:
- Item 1 (`zones.test.ts:215-225`): the base returned ten zones and ten placeholders for no type.
- Item 3 (`:254-259`): the base routed countertenor to `union`.
- Item 1a (`VowelCapture.test.ts`, "opens without a throw"; `tap.test.ts`, "a sung dot with no zone"): on the base there was always a zone, so these cases did not exist; `targetFor` had a non-null assertion.
- Item 1b (`VowelSpaceSheet.test.ts`, `screen-logic.test.ts`, `readings.test.ts`).
- Item 2 containment (`zones.test.ts:300-326`): the count is pinned (`8 * 6 * 414` = 19,872), so it cannot pass by checking nothing. That it fails on the base (the report's 2,652) I did not run.

Weak spots:
- `zones.test.ts:58`: `expect(z.basis).toBe('guard')` inside `if (z.basis === 'guard')`, a tautology. Harmless.
- `zones.test.ts:66-71`: the else branch is satisfied by any voice not personal. See finding 1.
- The base-fixture test passes by construction for nothing sung, since that path was not edited. It is a sound regression pin, not evidence of the change.
- `geometry.test.ts`, "holds fR2 to Bozeman’s F5 to D7": rewritten to pass a zone, because `fullView([], points)` now means the floor. The rewrite keeps what the test checked.

The gate numbers (7,170 to 7,204; 913 unchanged) are the lane's. NOT ESTABLISHED by me.

### 7. NOTE. `capture.hint.toGo` is ratified, unchanged text, now in the DRAFT block

`chart/ratified-strings.test.ts:103`. The brief's list of pins to move includes `:124-125`, which on the base is the `toGo` test, so the lane did as told and said so. The DRAFT block's comment (`:86-92`) states the text is ratified. The desk may want it back in `RATIFIED`; no draft would sit there if it went back.

### 8. NOTE. Strings: English verbatim; French verbatim but for spacing; all drafts in DRAFT

By script, each English string in `i18n.ts` appears in the brief between its quotation marks, character for character: `sheet.legend.zones` (`:2606`), `sheet.legend.noZones` (`:2608`), `capture.hint.noZones` (`:2674`), `sheet.provenance` (`:2615`), `pacifier.singFirst` (`:1402`), `capture.firstTime` (`:2655`), `calib.welcome.fryAnswer` (`:1295`). No em dash, no straight apostrophe, no "hold", Canadian spelling ("Coloured").

French, diffed against the brief's drafts: five are identical. `sheet.provenance` and `capture.firstTime` differ only in spacing: U+00A0 before each colon (the brief's file has a plain space where its own instruction says U+00A0), and no space before each semicolon (the tree's OQLF test; the base's ratified strings also write "10; pour"). No word differs. The report discloses the semicolon choice.

All seven, plus the three kept keys, are in `DRAFT` (`ratified-strings.test.ts:93-104`); `:121-124` asserts no key is in both blocks. Each changed line in `i18n.ts` carries a comment saying the French is "the desk's DRAFT, NOT RULED".

Confirming the desk's filed item: the French provenance writes “Levels of Acoustic Registration” with English quotation marks. That is the brief's draft verbatim, and the base's ratified French `.undeclared` does the same for the same title.

Test exemptions for the English title's colon (`i18n.test.ts`, `stand-in-borrowing.test.ts` test 14, `ratified-strings.test.ts:194`) are narrow: one strips the literal "Singing: The Mechanism", the others strip text between asterisks.

### 9. NOTE. `pacifier.pause` and "hold"

The brief did not touch it. Its copy rule says: "The lane lists every singer-facing string that instructs with 'hold' and changes none it was not given." `i18n.ts:1404` still reads "Stop. Hold that shape, silently." and is still pinned as ratified at `ratified-strings.test.ts:133`. The lane listed it and no other; my grep of the English values agrees that it is the only instruction (the other matches, such as "This bar holds %k bars", describe). It now sits beside the new `capture.firstTime`, which says "maintain that shape without sound" for the same moment. The wording is Dann's to give.

### 10. NOTE. `capture.chartAlt` and `sheet.chartAlt` still say "zones"

Confirmed. `i18n.ts:2683`: "Chart of the vowel zones." `i18n.ts:2687`: "Each vowel is a coloured zone, a filled dot where you sang it, or a hollow dot where Ilya has placed it for now." Both are pinned as ratified (`ratified-strings.test.ts:76`, `:80`). For a voice with no type the second is false to a screen-reader user: there is no zone and no hollow dot. Not in the brief; the lane flagged it.

### 11. NOTE. The phone ⓘ wrap

The lane's change to `VowelCapture.svelte` is 8 lines added and 4 removed, all in the script block (`targetFor`, `states`, `hint`). No markup and no style changed there. That is consistent with the wrap being older than the lane. I did not compare against a base picture.

### 12. NOTE. Scope: what changed that the brief did not name

All harmless, by reading:
- A third button state, `'open'` (`screen-logic.ts:20`), and the optional `placed` and `zoned` arguments. Needed for 1b; both default to the old behaviour when absent.
- The sources note is hidden when no oval is drawn (`VowelSpaceSheet.svelte:174`). The brief retired `.undeclared` "where item 1 removes what they describe"; this is how.
- `.swatch-space` CSS for the legend entry with no swatch.
- The three test exemptions in finding 8.
- `docs/sessions/`: the report, the pictures, three text files. The cloud lane may commit to its own branch.
- `zones.ts:114` computes `windowFor` for a personal untyped voice and discards it. No effect.

Not changed, confirmed from the file list: `resolve-values.ts`, `stand-ins.ts`, `derivations.ts`, `sung.ts`, `readings.ts`, `model.ts`, INSIGHTS, MELODY, `packages/`.

## The CONTRACT rule: every other site that computes the same number

`CONTRACT.md:179`: "A Code brief that changes how a number is computed names every other site that computes the s[ame number]". Sites found by grep of the base tree (non-test), and whether each agrees after the lane:

| Number | Site | After the lane |
|---|---|---|
| Voice-type bucket, guard | `engine/plausibility.ts:141-149` `bucketFor` | countertenor now `tenor-mezzo` |
| Voice-type bucket, placeholders | `engine/stand-ins.ts:55-62` `standInBucket` (base) | Agrees for every Tier 1 id. Differs for no type and "Not sure" (`union` against `middle`, by design) and for `'mezzo soprano'` (finding 3). Pinned at `engine/window-for.test.ts:86-103`. |
| Borrowed staff label | `voiceTypes.ts:103-107`, `:126-130` (base) | countertenor to the mezzo and tenor staff: agrees with both buckets now |
| Clef for the note picker | `note-picker.ts:55-66` `clefForVoiceType` | Reads `bucketFor`; countertenor was named first and still is, treble either way. Comment updated. No change in result. |
| The guard's window | `plausibility.ts:208-232` `windowFor`, read by `checkPlausibility` and `zones.ts:114` | One function. A countertenor's stored verdicts were judged on union bands; the brief accepts that (verdict "read by nothing"). |
| Lavender oval centre, voice not personal | `zones.ts:131` `applyMargins(ground.fR1[vowel], …)` | Same value as the dot: `stand-ins.ts:184` (base) derives from `round1(shape.f1[a])`, and `ground` and `now` both pass through it. The dot sits 0.5 semitone above the oval's log centre (margins 3 below, 2 above), distance 0.2 of the half-height, which matches the report's "0.20". |
| Lavender oval centre, sung vowel, voice not personal | `zones.ts:114` to `expectedF1` | Her own anchors. Finding 1. |
| Lavender centre, personal | `windowFor` to `expectedF1` (`derivations.ts:20-26`); dot from `deriveFrom` to `derive` (`:29-37`) | Same fR1 ratios in both. The oval's fR2 centre stays on the template and the dot's fR2 is derived from hers, which is the report's 737 of 1,440; carried to B by the brief. |
| `computeZones` callers | `chart/model.ts:26` only (non-test) | One caller |
| `buildChartModel` callers | `VowelCapture.svelte:110`, `VowelSpaceSheet.svelte:55` | Both updated |
| `zoneEllipse` callers | `tap.ts:81` only (non-test) | Guarded by `z ?` |
| The ellipse, second copy | `ChartLayers.svelte:53-63` | Same formula as `zoneEllipse`, written twice since before the lane, rounded to 0.1. Unchanged. |
| `fullView` callers | `model.ts:28` only | One caller; finding 2 |
| `zoomTarget` callers | `VowelCapture.svelte:173` | Guarded by `if (!zone)` |
| `hintsFor`, `buttonStates`, `sheetProvenance` callers | `VowelCapture.svelte`, `VowelSpaceSheet.svelte` | Both updated |

## Brief items and done-whens, one line each

| Item | Brief | Code | As specified? |
|---|---|---|---|
| 1 | "`computeZones` returns no zones and no placeholder dots" | `zones.ts:100-101`: `if (union && !personal) return { zones: [], placeholders: [] };` | Yes |
| 1, DESK DEFAULT | "a personal untyped voice also gets no areas … Its placeholders stay" | `zones.ts:115-116`, `:142-145` | Yes |
| 1 | "`resolve-values.ts` and its `'always'` flag are untouched" | Not in the file list | Yes |
| 1a | four readers, per vowel; "add no voice-type test to `tap.ts` or `geometry.ts`" | Finding 2 | Yes, with the `fullView` caveat |
| 1b | table, legend, buttons, hint | `VowelSpaceSheet.svelte:146-167`; `screen-logic.ts:25-33`, `:69-73`; `VowelCapture.svelte:225`, `:227` | Yes |
| 2 | "A placeholder dot of a voice not yet personal is never outside its own area" | `zones.ts:113-114`, `:129-140` | Yes, by reading |
| 3 | "Countertenor follows its placeholder staff"; "Update the stale comment at `note-picker.ts:51`" | `plausibility.ts:144`; `note-picker.ts:50-53` | Yes |
| 4 | "Rewrite the header of `zones.ts` to say all three, and why" | `zones.ts:6-25` | Header yes; its rule 2 is not what the code does for a sung lavender vowel (finding 1) |
| 5 | "a list, not a fix" | Report, nine entries | Listed; completeness not audited |
| 6 | "English ruled, French drafted" | Finding 8 | Yes |
| Done-when 1 | tests named; "Rewrite, do not delete" | Each named test is present and rewritten; the report's table matches the diffs I read | Yes, with finding 1's gap |
| Done-when 2 | gates, type check, build, ratchets | Report only | Not established by me |
| Done-when 3 | pictures, print sheets | 52 pictures and 4 PDFs in the commit; `counts.txt` shows one print page for (b) and (c) in both languages | Present; I opened none |
| Done-when 4 | four report sections | All four present | Yes |

## Not established

- Whether any test passes or fails, on the lane or on the base. I ran nothing. The 7,170 to 7,204 count, the 0 type errors, the build, and `pnpm ratchets` are the lane's report.
- The base counts 2,652 of 19,872 and 736 of 1,440, and why they differ from my earlier 1,820 and 581. The lane's six voices are stated; mine were not in the brief, as the lane says.
- Finding 1 in pixels. It is derived from the code; I did not open `c-en-desktop` or measure an oval.
- Whether any stored profile holds `'mezzo soprano'`, `'mezzo'`, or `'countertenor'`.
- Whether item 5's list is complete. I did not repeat the grep.
- Whether the phone ⓘ wrap is on the base.
- Whether the one-page print fit holds on a real printer; `counts.txt` records headless Chromium's page count.
- How the `'open'` button looks; it takes neither the `sung` nor the `placed` class (`VowelCapture.svelte:356-357`).
- NOT ESTABLISHED beats a complete invented answer.
