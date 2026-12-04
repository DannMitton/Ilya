# Brief: the vowel chart draws only what it can stand behind (option A, r1, 2026-12-04)

Written by the desk (Opus 5.5) 2026-12-04, for a cloud lane. **Not yet reviewed by Fable; it does not go to a lane before that review's amendments are applied** (`../memory/CONTRACT.md` §1 item 19). **Strings wait on Dann** (change item 6); the lane builds with the keys and the desk's drafts, and swaps in the ratified words before it reports.

Tree: `Shane` at `f316a7d0`. Paths under `apps/web/src/lib/voice/` unless given in full. Every line cited was read by the desk this session.

## What this is for

The calibration summary and the VOICE sheet draw a coloured area for each of the ten vowels. Dann, 2026-12-04 18:37, transcribed as written: *"I will be shoing this to Bozeman and to Howell, so I want to be throughtulf about the scoustics representations we use. It will be embarrassing to show them something confidently wrong."* Fable's advice (`advice-fable-vowel-chart-areas_r1_2026-12-04.md`) and critique (`critique-fable-vowel-chart-design_r1_2026-12-04.md`) found the areas overclaim in three ways: with no type they are the union of all staves, which fit no voice; Ilya's own placeholder dots for [ɪ] and [ɨ] can sit outside their own areas; and the legend says "a voice like yours" and credits Bozeman for parts that are Ilya's.

**Ruled.** Dann 18:54: *"a resounding yes form me: "Make it honest and consistent""*; 18:55: *"A then B"*; 19:09: B's nearest-staff pick is replaced by areas placed from her own vowels (*"yes, replace it"*), and calibration asks for a comfortable low or middle pitch before the fry (*"yes, this may have an effect on the fry that follows (i don't know for sure), so I agree: why not :)"*). 18:57, binding on every part: *"we can't acssume bass values stand for every singer: that is laughably unwise."* (all in `../memory/INBOX.md`, 2026-12-04).

**This lane is A only.** B (areas from her own vowels, the fR2 template off Mitton's bass data, the interior vowels placed relationally) waits on real soprano and tenor fry sets, which Dann is arranging with Howell; it gets its own brief. Nothing in this lane may make B harder.

## What exists, read

- **One window.** `chart/zones.ts:86-127`: each zone's fR1 extent is `windowFor(vowel, voiceType, anchors)` (`engine/plausibility.ts:202-226`), the plausibility guard's own window; its fR2 centre is the type's template with nothing sung (`ground`), half-span `FR2_HALF_SPAN_SEMITONES` 2.5 (`:41`).
- **Union.** `bucketFor` (`plausibility.ts:135-143`) routes no type, "not sure", countertenor, and any unknown id to `union`, whose bands are the widest floor and ceiling over all staves (`:96-108`).
- **Placeholders always.** `computeZones` asks `resolveVowelValues(…, { placeholders: 'always' })` (`zones.ts:90-92`), so the chart shows placeholder dots for "Not sure" and no type, from `template('middle')`, the five-staff average (`engine/stand-ins.ts:100-112`). Dann ruled 2026-11-19 11:55 to 11:57 that no voice takes the average as its starting profile, "because an average of five staves corresponds to no vocal tract" (`stand-ins.ts:73-80`).
- **Dot and area apart.** For the four derived vowels the area follows her sung anchors (`windowFor` → `expectedF1`) while a not-yet-personal voice's dot derives from the template's anchors alone (`stand-ins.ts:184`). Fable measured [ɪ] 1.24 and [ɨ] 0.28 semitones past their ceilings on Dann's sheet (advice, finding 1).
- **Countertenor.** `bucketFor` sends it to `union`; `standInBucket` sends it to `tenor-mezzo` (`stand-ins.ts:55-62`). Its areas and its placeholders come from two different staves.
- **Strings.** `sheet.legend.zones` (`../i18n.ts:2603`), `sheet.legend.placeholder` (`:2602`), `sheet.provenance` and `.undeclared` (`:2609-2610`, chosen at `chart/screen-logic.ts:81`), `capture.hint.placed.untyped` (`:2662`, chosen at `screen-logic.ts:65`), the capture cue `capture.firstTime` (`:2647`), and `calib.welcome.fryAnswer` (`:1294`, "comfort matters more than pitch here").

## The change

1. **No union areas, no average dots.** When `bucketFor(voiceType)` is `union` and the voice is not personal (`isPersonal`, `engine/sung.ts`), `computeZones` returns no zones and no placeholder dots. Her sung dots still draw. The guard keeps its union bands untouched: it catches mis-extractions and draws nothing (`plausibility.ts:1-27`). **DESK DEFAULT**: a personal untyped voice also gets no areas in this lane; B gives it areas from its own vowels. Its placeholders stay as today (`stand-ins.ts` step 2, `middle` × k), since they are scaled from her own tract, not averaged.
2. **A placeholder dot is never outside its own area.** For the four derived vowels, the area and the dot come from the same anchors: where the dot is derived from the template's anchors, so is the area. The lane picks the narrowest change in `zones.ts` (or a helper beside it) and says which. Test: for every Tier 1 type and for no type, with nothing sung, with one to four core vowels sung, and with Dann's eight readings (the memo `memo-sonnet-readings-against-zones_r1_2026-12-03.md`), every placeholder dot lies inside its own drawn ellipse (`chart/tap.ts:29-38`'s formula).
3. **Countertenor follows its placeholder staff.** Zones for a declared countertenor use the staff `standInBucket` names, `tenor-mezzo`, and the page says so as it already does for the borrowed staff (`borrowedStaffLabel`, `voiceTypes.ts`). **DESK DEFAULT**: the guard's routing in `bucketFor` changes with it, so the one-window rule still holds for every area drawn; if the lane finds a reason to keep the guard on `union`, it reports it and the zone alone moves.
4. **The one-window rule, restated.** Every area drawn is the guard's window. Where no area is drawn, the guard still runs. Rewrite the header of `zones.ts` to say both, and why (this brief, Dann 18:54).
5. **No bass anywhere by default.** The lane greps the voice module for any path that falls back to `bass` or to `MITTON_FR2` values for a voice that is not a declared bass or bass-baritone, and lists what it finds in the report. It changes nothing it finds beyond items 1 to 3; the list feeds brief B. (Fable's audit, critique §5, is the starting list.)
6. **Strings, which wait on Dann.** The lane adds or rewrites these keys with the desk's drafts below, marked draft in a comment, and replaces them with the ratified words before it reports. English and French; French marked draft until he rules it.
   - `sheet.legend.zones`, rewritten. EN draft: "Each coloured area shows where that vowel usually sits for a voice of your declared type, from published values. The lavender areas mark [ɪ], [ɨ], [a], and [ʌ], which Ilya works out from your other vowels. Overlap between areas is normal." FR draft: « Chaque zone colorée montre où cette voyelle se situe habituellement pour une voix du type que vous avez déclaré, d’après des valeurs publiées. Les zones lavande marquent [ɪ], [ɨ], [a] et [ʌ], qu’Ilya déduit de vos autres voyelles. Le chevauchement entre les zones est normal. »
   - New, `sheet.legend.noZones`, shown where item 1 draws none. EN draft: "Coloured areas appear once you choose a voice type. Without one, the chart shows only the vowels you have recorded." FR draft: « Les zones colorées apparaissent dès que vous choisissez un type de voix. Sans type, le graphique ne montre que les voyelles que vous avez captées. »
   - `sheet.provenance`, rewritten to say what is whose, behind the existing provenance line's place on the sheet (no new control in this lane). EN draft: "The areas’ height, along the first resonance: Bozeman’s approximate bands (*Kinesthetic Voice Pedagogy*, 2nd ed., 2021, Figs. 8 to 10; for baritones, “Levels of Acoustic Registration”), widened by Ilya by 3 semitones below and 2 above. Their placement along the second resonance: Mitton (2020), Table 5.3, one bass’s values, scaled by Ilya to the staff. Their width along the second resonance: Ilya’s own estimate. The lavender areas: Ilya’s own derivation from your other vowels." FR draft to follow the ruled English.
   - `sheet.provenance.undeclared` and `capture.hint.placed.untyped`: retired where item 1 removes what they describe. The lane reports every remaining reader of each; a key still read keeps its text and is listed.
   - `capture.firstTime`, the pitch clause. EN draft: "Start gives you a breath, then {v}. Sing it first as you usually do, on a comfortable low or middle note, to coordinate the shape of your vocal tract. Then stop, but keep that shape, and begin again, this time in vocal fry. Ilya measures the fry." FR draft: « …Chantez-la d’abord comme d’habitude, sur une note grave ou médiane confortable, pour coordonner la forme de votre conduit vocal… » (the rest unchanged).
   - `calib.welcome.fryAnswer`: "comfort matters more than pitch here" now half-contradicts the cue. EN draft: "A low, creaky voice register, easy to sustain and gentle on the voice. Ilya reads its resonances rather than your sung pitch, so comfort matters more than pitch in the fry itself."

## Scope

The chart's zones and placeholders, the countertenor's routing, and the strings above. **Not:** the guard's bands or margins, the fR2 half-span, the derivation ratios, the fR2 template, the tract scale, the summary notes (A5 waits on this lane), INSIGHTS, MELODY, or recording the sung pitch (B).

## Done when

1. Tests: item 1 for no type, "not sure", and an unknown id, with nothing sung and with four core vowels sung (no zones, no placeholders, sung dots present); a personal untyped voice draws no zones; item 2's containment over every case named there; item 3, a countertenor's zones equal a tenor's; every declared type with nothing sung draws exactly what it drew on the base (zones compared numerically).
2. Gates 4 and 5 at their baselines plus the lane's tests, measured on the lane's own base first; type check 0 errors; build exit 0; `pnpm ratchets` 0.
3. Pictures, desktop and phone, English and French: the summary and the sheet for (a) no type with four vowels sung, (b) a declared soprano with nothing sung, (c) a declared bass with Dann's eight readings, (d) a countertenor with nothing sung. **The desk looks at every picture before Dann sees one** (`CONTRACT.md` §5).
4. The report lists item 5's findings and every reader of the retired keys.

## What could not be established

- Whether any stored profile in the wild is a countertenor's (none known).
- Whether Bozeman's bands are sung values or untuned vowel values; the review packet's fifth question asks him.
- NOT ESTABLISHED beats a complete invented answer.
