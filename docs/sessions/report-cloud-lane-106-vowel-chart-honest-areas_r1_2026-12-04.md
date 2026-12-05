# Report: lane 106, the vowel chart draws only what it can stand behind

Brief: `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, the copy attached to the lane (md5 `e6aa6ee4536ddb313795294609ea9c2a`, 70 lines), not the older copy committed at `0b94e97f`. Branch `cloud-lane-106`, cut from `0b94e97f` (N.270), Shane's tip. Read from a fresh clone, working tree clean at the start. Shane and main are untouched. No pull request.

## In plain words

With no voice type, "Not sure", or a type this build does not know, the chart used to draw ten ovals and ten hollow dots from the average of five staves. That average is nobody's voice. Now it draws only the vowels the singer has recorded, and the legend and the capture screen say plainly that choosing a voice type brings in the ovals. The guard still checks every take on those wide bands; it just draws nothing for them.

For a declared voice that is not yet personal (fewer than five stable core vowels), the four lavender ovals [ɪ ɨ a ʌ] are now drawn round their own placeholder dots, so a dot can no longer sit outside its own oval. Before, the oval followed her sung vowels and the dot did not, so they drifted apart. On my measure, 2,652 of 19,872 dots sat outside on the base; now none do.

A countertenor now uses the tenor-mezzo staff for both its ovals and its placeholders, as it already did for its placeholders. The English strings Dann ruled are in; the French drafts sit in a DRAFT block, not shipped as ruled.

Every declared type except countertenor draws exactly the same ovals and dots as before when nothing is sung (compared number by number against the base).

## What changed (one commit)

- **`chart/zones.ts`.** The header now states the three rules and why (item 4). `computeZones`:
  - returns no zones and no placeholders when `bucketFor` gives `union` and the voice is not personal (item 1);
  - for a personal voice with no type, draws no zones and keeps its placeholders, scaled from her own tract (the brief's DESK DEFAULT);
  - for an unsung lavender vowel of a voice not yet personal, skips the guard's window and draws the oval round the placeholder, `basis: 'placeholder'` (item 2, see below).
- **`engine/plausibility.ts`.** `bucketFor('countertenor')` gives `tenor-mezzo` (item 3). Comment updated at `note-picker.ts:51`.
- **Readers of zones, each per vowel (item 1a):**
  - `VowelCapture.svelte` `targetFor`: no longer throws; with no zone it takes the full view.
  - `chart/tap.ts`: `vowelForTap` loops over the vowels, zone or not, so a sung dot with no zone is still a target. New `barAcross` and `NO_ZONE_BAR_UNITS = 24`.
  - `ChartLayers.svelte`: a reading with no fR2 draws as a bar across its zone, or, with no zone, as a 24-unit bar centred on the frame at its fR1. Never at fR2 = 1 Hz.
  - `chart/geometry.ts` `fullView`: never narrower than the extractor's own ranges (fR1 150 to 1200 Hz, fR2 500 to 3000 Hz). DESK DEFAULT, as the brief set it.
  - No voice-type test added to `tap.ts` or `geometry.ts`; `basis` stays the only branch.
- **Where no placeholder is drawn, nothing says one exists (item 1b):**
  - `screen-logic.ts`: a new button state, `open`, for an unsung vowel with no placeholder; its spoken name adds no state word. The hint for a vowel with no zone is `capture.hint.noZones` (after the re-take sentence when the vowel is sung).
  - `VowelSpaceSheet.svelte`: the table lists recorded vowels only; the legend drops its placeholder entry and shows `sheet.legend.noZones` in place of the zones entry; the sources note shows only when ovals are drawn.
- **Strings (item 6), `lib/i18n.ts`.** Ruled English in, French drafts verbatim, for `sheet.legend.zones`, `sheet.provenance`, `pacifier.singFirst`, `capture.firstTime`, and `calib.welcome.fryAnswer`, plus the new `sheet.legend.noZones` and `capture.hint.noZones`. Header index updated (1,362 keys). In `ratified-strings.test.ts` those keys, plus `capture.hint.toGo`, `sheet.provenance.undeclared`, and `capture.hint.placed.untyped`, moved out of `RATIFIED` (now 66 keys) into a DRAFT block (10 keys). No key sits in both.
- **Not changed:** `resolve-values.ts` and its `'always'` flag, the guard's bands and margins, the fR2 half-span, the derivation ratios, the fR2 template, the tract scale, the summary notes, INSIGHTS, MELODY, and every string the brief did not name.

### Item 2: which change, and why it is the narrowest

For a voice not yet personal, an unsung vowel in `DERIVE_ANCHORS` ([ɪ ɨ a ʌ]) no longer asks `windowFor` for its oval. It takes the `else` branch that already existed (the oval round `ground`, the template's value, with the guard's margins, `basis: 'placeholder'`). Below five stable core vowels, the dot is derived from the template's anchors too, so the oval and the dot come from the same anchors. One condition in one loop; the guard itself is untouched and still centres its window on her sung anchors when it judges a take.

## Tests

Gate 4 moves by +34 (7,170 to 7,204 passed). No test was deleted.

### Rewritten, as the brief listed

| Test | What it now asserts |
|---|---|
| `zones.test.ts:44-64` | Every area with `basis: 'guard'` is the guard's window; with no type no area is drawn, while the guard still uses the union bands (its [e] and [o] share one window). |
| `zones.test.ts:77-81` | The lavender areas draw round their placeholder until the voice is personal, anchor sung or not, then take the guard's window. |
| `zones.test.ts:184-195` | Contralto, countertenor, and bass-baritone: ten zones and ten placeholders with nothing sung. "Not sure", no type, and an unknown id: none. |
| `model.test.ts:24-27` | Ten placeholders for a declared type with nothing sung; none for no type or "Not sure". |
| `VowelSpaceSheet.test.ts:62-67` and `:83-88` | A placeholder for every declared type; none for no type or "Not sure". |
| `VowelCapture.test.ts:159` | The new `capture.firstTime` text. |
| `VowelCapture.test.ts:233` | The button rows for an undeclared voice: no "placeholder" in any name. |
| `stand-in-borrowing.test.ts:210-221` (test 11) | In both languages, "Not sure", no type, and an unknown id draw no zone, so the hint is `capture.hint.noZones` and the sheet prints no sources note; a declared type keeps `capture.hint.placed.typed`. |
| `plausibility.test.ts:29` | `bucketFor('countertenor')` is `tenor-mezzo`; an unknown id (`castrato`) is still `union`. |
| `voiceTypes.test.ts:40` | Countertenor's bucket is `tenor-mezzo`. |
| `window-for.test.ts:83-99` | `windowFor` and `standInBucket` differ for no type and "Not sure", and agree on every declared Tier 1 type, countertenor included. |

### Other tests the change moved (not on the brief's list)

- `stand-in-borrowing.test.ts` tests 9, 13, and 14: test 9 takes the new strings; test 13 reads the "scaled by Ilya to the" clause of the new provenance; test 14 exempts a colon inside an italic English title.
- `i18n.test.ts`: the French spacing test exempts the English title *Singing: The Mechanism*; the index counts follow the new keys.
- `readings.test.ts`: "Not sure" and no type list the sung vowels only.
- `geometry.test.ts`: the Bozeman test now uses one zone, so the floor does not hide what it checks.
- `grid-numbers.test.ts`: `viewsOf` takes the full view where a vowel has no zone.
- `screen-logic.test.ts`: the new `singFirst` and `firstTime` text.

### Added

- `zones.test.ts`: item 1 for no type, "Not sure", and an unknown id, with nothing sung and with four core vowels sung; a personal untyped voice draws no zones; every declared type except countertenor matches the base numerically (fixture `zones-base-0b94e97f.fixture.json`, made on the base, 7 types × 10 zones and their placeholders); item 3, a countertenor's zones equal a tenor's with nothing sung, two core vowels sung, and five; item 2's containment over every case the brief named.
- `tap.test.ts`: a sung dot with no zone is a target; a reading with no fR2 and no zone is a short bar at the frame's centre, and a tap there focuses it.
- `geometry.test.ts`: the view is never narrower than the extractor's ranges.
- `VowelCapture.test.ts`: the screen opens without a throw for a voice with no zone, says `capture.hint.noZones`, and draws a no-fR2 reading as a short bar.
- `VowelSpaceSheet.test.ts`: item 1b's table, legend, and sources note, in English and French.
- `screen-logic.test.ts`: the `open` state and the `noZones` hint.
- `ratified-strings.test.ts`: the DRAFT block pins all ten keys in both languages, checks the copy rules, and checks French punctuation.

## Gates, measured on the base first

The baselines were measured at `0b94e97f` in a clean second checkout (a `git worktree`), before any change reached it.

| Gate | Base `0b94e97f` | After |
|---|---|---|
| 4, `apps/web` vitest | 7,170 passed, 5 skipped (7,175), 383 files | 7,204 passed, 5 skipped (7,209), 383 files |
| 5, `packages/score-parser` vitest | 913 passed, 5 skipped (918), 45 files | 913 passed, 5 skipped (918), 45 files |

Type check: `svelte-check` 0 errors, 12 warnings in 5 files, before and after. Build: `pnpm build` in `apps/web` exit 0 (it fetched the OMR models). `pnpm ratchets` exits 0, no ceiling raised. It lists eight ceilings that could be lowered, all in files this lane did not touch, so they predate it; I lowered none. Playwright tests were not run; Playwright was used only for the pictures.

## Pictures (done-when 3)

All in `docs/sessions/lane106-pictures/`: 48 screen pictures (four cases × English and French × desktop and phone × summary, sheet, and capture screen), and the print sheet for (b) and (c) in both languages, as PDF and as a picture. `counts.txt` records, for every screen, how many ovals, placeholder dots, sung dots, and short bars the page drew, the capture hint, and the print page count. File names read `case-language-device-step`.

| Case | Ovals | Placeholder dots | Sung dots | Print |
|---|---|---|---|---|
| (a) no type, four vowels sung | 0 | 0 | 4 | not asked |
| (b) soprano, nothing sung | 10 | 10 | 0 | one page, English and French |
| (c) bass, Dann's eight readings | 10 | 2 | 8 | one page, English and French |
| (d) countertenor, nothing sung | 10 | 10 | 0 | not asked |

The new `sheet.provenance` fits the one-page print in both languages, so no words changed for fit. I looked at a sample across every case, both languages, and both devices (among them a-en desktop summary and capture, a-fr phone sheet, b-en print, c-en phone capture and desktop and phone sheets, c-fr print, d-en sheet, and d-fr desktop capture), and they look right: in (c), the [ɪ] and [ɨ] dots sit inside their ovals. I did not open all 52. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).

How they were made: the dev server in headless Chromium, with the profile, language, and the welcome-seen flag seeded in local storage, and `window.print` stubbed. The script is `lane106-pictures/shots.cjs.txt`. Two tall pages (the sheet, and the phone capture screen) were shot with a 3,400-pixel viewport and their containers' clipping turned off for the shot only, so the whole page shows.

## Item 2: placeholder dots inside their own ovals (done-when 4)

**How it was measured.** Six voices, all from Dann's bass values: scaled by 0.85, 1, 1.15, and 1.35; with fR1 a fourth up; and with fR2 a fourth up. Every one of the eight declared types. Every set of core vowels sung of each size. A dot is outside when its distance from its own ellipse's centre, by `chart/tap.ts`'s formula, is over 1. The script is `lane106-pictures/item2-measure.test.ts.txt`.

| Case | Base | After |
|---|---|---|
| Nothing sung to four core vowels sung (gated) | 2,652 of 19,872 outside | **0** |
| Dann's eight readings as a bass, [ɪ] | 1.495 (outside) | 0.20, in every type |
| Dann's eight readings as a bass, [ɨ] | 1.105 (outside) | 0.20, in every type |

**A difference from Fable's numbers.** My dot count matches Fable's (19,872), but on the base I count 2,652 outside, where Fable counted 1,820. The voices Fable used are not in the brief, so the cause is NOT ESTABLISHED. The after count is 0 either way.

**Personal voices, measured and reported, not gated.** These ovals are the guard's window (rule 1), which this lane does not change, so the numbers barely move:

| Core vowels sung | Base | After |
|---|---|---|
| Five | 736 of 1,440 outside | 737 of 1,440 |
| Six | 96 of 192 | 96 of 192 |

The one more is countertenor's new routing (item 3). Fable computed 581 and 75; the same unknown about voices applies. With five sung, outside out of 180 per type: soprano 82, mezzo 89, contralto 89, countertenor 89, tenor 89, baritone 81, bass-baritone 109, bass 109. With six sung: 12 of 24 for every type. Dann's own readings, all marked stable, as a personal bass: [ɪ] 0.254 and [ɨ] 0.583, both inside. Whether a personal voice's lavender fR2 centre should follow her derivation is option B's question.

## Item 3: the two-staff finding (done-when 4)

Countertenor now uses `tenor-mezzo` in both places, and the sheet names it through `{borrowed}`. **Reported, not fixed:** `bucketFor('mezzo soprano')` (with a space) gives `tenor-mezzo`, while `standInBucket` gives `middle` (`window-for.test.ts:102-103`). Such a voice draws its ovals from one staff and its placeholders from another. It is not on the union bands, so it still draws ovals and dots.

## Item 5: where a bass stands in for another voice (done-when 4)

A list, nothing changed. Starting from Fable's audit, plus my own grep of the voice module, `resolve-values.ts`, and the INSIGHTS and MELODY adapters:

1. `engine/derivations.ts:21-24` and `:31-34`: the derivation ratios, fitted to one bass.
2. `engine/divergence.ts:22`: a threshold taken from the same bass.
3. `engine/stand-ins.ts:46` (`MITTON_FR2`) and `:110-112`: every staff's fR2 template is the bass's values, scaled.
4. `engine/stand-ins.ts:119-128`: the tract scale measures a voice against that bass pattern.
5. `engine/plausibility.ts:113-125`: the 3-semitone floor margin, set from Dann's [u].
6. `engine/closed-phase.ts`: tuned on a bass voice.
7. `engine/extract.ts:6-8`: the Mitton priors, used at `:55`, `:84`, and `:141`, only behind `?measure=shipped`.
8. `engine/resolve-values.ts:156-157`: once one vowel is sung, an untyped voice fills from `template('middle')`, so MELODY and INSIGHTS compute on the average the chart no longer draws.
9. `analysis/adapter-grid.ts:10-12`: test-like grid data from the bass values.

I found no path where an unknown type falls back to the bass staff itself.

## Readers of the retired keys (done-when 4)

Both keys keep their text, because something still reads them:

- `sheet.provenance.undeclared`: read by `sheetProvenance` in `screen-logic.ts`. The sheet shows a sources note only when ovals are drawn, so in practice it is reached only for a voice whose type is a "mezzo" or "mezzo soprano" form that `bucketFor` routes to a staff but that is not a Tier 1 id.
- `capture.hint.placed.untyped`: read by `hintsFor` in `screen-logic.ts`, for those same ids.

`capture.hint.toGo` is still read, on every declared type's capture screen.

## "Hold" in singer-facing instructions

Only `pacifier.pause`, "Stop. Hold that shape, silently.", tells the singer to hold. The brief did not give it a new wording, so it is unchanged and is the desk's. Other matches ("This bar holds…") describe the screen and do not instruct.

## Where the tree and the brief disagreed

- **French spacing before a semicolon.** The brief asks for a no-break space before « ; ». The tree's French test (`i18n.test.ts`, the OQLF rule) requires no space before « ; ». I followed the tree, so the drafts in `i18n.ts` differ from the brief's text by that one space at each semicolon. Every other character is verbatim. The desk rules which is right.
- **An English title with a colon inside French.** *Singing: The Mechanism and the Technic* failed the rule that wants a no-break space before every colon. I exempted English titles in the two tests that check it rather than change the title.
- **`capture.hint.toGo`.** The brief lists its pin among those that move to the DRAFT block, so it moved, though its text is ratified and unchanged.

## Things the desk may want to know

- `capture.chartAlt` and `sheet.chartAlt` (the chart's text for screen readers) still speak of zones and hollow dots, even when none are drawn. Not on the brief, so not changed.
- With no type and nothing sung, the capture hint is only `capture.hint.first`; `noZones` appears once a vowel is selected that has no zone.
- A personal voice with no type keeps its placeholder rows in the sheet's table but gets no sources note, since no ovals are drawn.
- The DESK DEFAULT bar for a reading with no fR2 and no zone is 24 chart units wide, at the frame's centre.

---

## r2, 2026-12-05: delta 1, a sung lavender oval keeps the template's place

Brief: `brief-code-vowel-chart-honest-areas_r2-delta-1_2026-12-04.md`, the copy attached to the lane, after Fable's `review-fable-lane-106-as-built_r1_2026-12-04.md`, finding 1. One more commit on `cloud-lane-106`, on top of `e3b99d22`. No pull request; Shane and main untouched.

### In plain words

Fable was right. Before five core vowels, once the singer recorded [a], [ʌ], [ɪ], or [ɨ], that vowel's lavender oval moved to follow her own vowels. The ruled sources note says the ovals follow the staff's values until she has recorded five core vowels. Now they do, sung or not. Her own dot for that vowel stays where she sang it, and may sit outside the oval; that is allowed, and the numbers are below.

### The diff

`apps/web/src/lib/voice/chart/zones.ts`, one condition and two comments:

```ts
// Rule 2: below five stable core vowels a lavender vowel's placeholder comes from the template's anchors, so its area does too,
// sung or not (delta 1): the ratios follow her own values only once the voice is personal. A sung dot may sit outside this guide.
const onPlaceholder = !personal && vowel in DERIVE_ANCHORS;
```

It was `!personal && !sungHere && vowel in DERIVE_ANCHORS`. The comment on the `else` branch now says "Round the template's value" in place of "Round the placeholder", since a sung lavender vowel has no placeholder dot. No string changed. The guard is untouched: it still centres its window on her sung anchors when it judges a take.

### The test

`zones.test.ts`, in the item 2 block: "a sung lavender vowel of a voice not yet personal keeps the template's oval: [a] and [ʌ] sung, as unsung (delta 1)". It uses Dann's eight readings (two stable core vowels, [a] and [ʌ] sung) for a declared bass, then for every declared type. For [a] and for [ʌ], the zone has `basis: 'placeholder'` and equals, field for field, the zone drawn from the same readings with that one vowel left out.

- On `e3b99d22`: fails, "bass a: expected 'guard' to be 'placeholder'".
- After: passes.

### What the change does to sung lavender dots (delta step 3)

**How it was measured.** The same six voices and eight declared types as item 2. Every set of zero to four core vowels sung, times every non-empty set of the four lavender vowels sung: 41,040 voices, none personal, 87,552 sung lavender dots. A dot is outside when its distance from its own oval's centre, by `chart/tap.ts`'s formula, is over 1. Script: `lane106-pictures/delta1-sung-lavender-measure.test.ts.txt` (it ran from `apps/web/src/lib/voice/chart/` and is not in the tree).

| Case | Before (`e3b99d22`) | After |
|---|---|---|
| All 41,040 voices | 58,744 of 87,552 outside | 69,768 of 87,552 outside |
| A declared bass sung with the bass's own values (scale 1) | 0 of 1,824 | 0 of 1,824 |
| Dann's eight as a bass, [a] | 0.348 (inside) | 0.224 (inside) |
| Dann's eight as a bass, [ʌ] | 0.755 (inside) | 0.724 (inside) |

Most of the count is a voice sung on a staff that is not its own (a bass's values on a soprano's chart, or values scaled 15 to 35 percent), so it says more about the test voices than about singers. After, by vowel: [ɪ] 18,696, [ɨ] 17,328, [a] 15,960, and [ʌ] 17,784, each of 21,888. By type, each of 10,944: soprano 7,752; mezzo-soprano, contralto, countertenor, and tenor 9,120 each; baritone 8,208; bass-baritone and bass 8,664 each. Dann's eight on the other staves: [a] 1.779 and [ʌ] 2.271 as a soprano; 1.512 and 1.993 as a mezzo-soprano, contralto, countertenor, or tenor; 0.785 and 1.291 as a baritone. So on Dann's own staff both of his sung lavender dots sit inside the guide.

The change moves the count up by 11,024, because before, a sung lavender oval was centred on her own anchors and so sat nearer her sung dot.

### Pictures

Case (c) retaken: English and French, desktop and phone, summary, sheet, and capture screen, and the print sheet for both languages. They replace the earlier (c) files in `docs/sessions/lane106-pictures/`; `counts.txt` updated. Both prints are still one page. Counts unchanged: 10 ovals, 2 placeholder dots, and 8 sung dots. I compared the old and new (c) English desktop sheet: only the [a] and [ʌ] ovals changed. They are now the lighter placeholder lavender and sit a little lower on the chart (higher fR1), with both of Dann's dots inside. I looked at that one picture closely; the desk looks at every picture before Dann sees one.

### Gates

| Gate | After r1 (`e3b99d22`) | After r2 |
|---|---|---|
| 4, `apps/web` vitest | 7,204 passed, 5 skipped (7,209), 383 files | 7,205 passed, 5 skipped (7,210), 383 files |
| 5, `packages/score-parser` vitest | 913 passed, 5 skipped (918) | 913 passed, 5 skipped (918) |

Gate 4 moves by +1, the new test. Type check: `svelte-check` 0 errors, 12 warnings in 5 files. Build: `pnpm build` in `apps/web` exit 0. `pnpm ratchets` OK, no ceiling moved.

### A correction to r1

Fable's finding 5 is right. The base fixture `zones-base-0b94e97f.fixture.json` holds zones only, not placeholders, and its test compares zones only. r1 says "7 types × 10 zones and their placeholders": that is wrong. That placeholder dots are unchanged for those types with nothing sung holds by reading (the placeholder code is the base's), but no test pins it.
