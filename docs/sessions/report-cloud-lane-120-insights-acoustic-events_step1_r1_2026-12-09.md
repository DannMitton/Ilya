# Report: cloud lane 120, Step 1, INSIGHTS acoustic events (r1, 2026-12-09)

Brief: `docs/sessions/brief-code-insights-acoustic-events_r3_2026-12-08.md`, with the desk's answers to Step 0 and Dann's two rulings of 2026-12-08 (21:48 "yes"; 21:50 the moved mezzo zone). Branch `cloud-lane-120`, on Shane `a48d1ff5` (merge `3c58db1c`). No pull request.

## The outcome

Items 4 to 9 print in INSIGHTS, in squircle 1 ("Where this piece meets your voice"), as acoustic facts plus questions, consolidated per cue, with the pointer and the pencil once per section. Every ruled English line is in `i18n.ts` exactly as ruled, and a test holds each one. All French is DRAFT. The citations are not yet in: every slot prints nothing until the desk's `citations-lane-120_r1_<date>.md` arrives (answer 6).

## What changed

- `packages/score-parser/src/index.ts`: exports `CROSSING_TOLERANCE_CENTS` (answer 9).
- `apps/web/src/lib/insights/acoustic-events.ts` (new): the tests for items 4 to 9, the voice-type table, the mezzo zone, precedence, and `withoutReplaced` (no place carries two cues). Constants: `ACOUSTIC_CLOSE_VOWELS` [i, u, ɨ], `SUSTAINED_QUAVERS_NO_TEMPO` 3, `HANDOFF_SPAN` D5 to F5, `MEZZO_ZONE` E♭4 to G4, `MEZZO_ZONE_SHARE_THRESHOLD` 0.25 (provisional-judgement comment), `LONG_CLIMB_SEMITONES` 7, `ON_TURN_CENTS` = `CROSSING_TOLERANCE_CENTS`. The moved-zone comment says the move is Ilya's adaptation, not Bozeman's statement; the citation slot stays on his E♭4 to G4.
- `acoustic-event-text.ts` (new): the words. "Here" becomes "In bar 15," or "In bars 15, 31, and 39," (Dann 21:48). Item 6's places group by vowel. Item 9 joins a comment at its arrival note, else prints as its own note.
- `acoustic-event-sources.ts` (new): one citation slot per line, all owed, each with what the brief's table names.
- `acoustic-event-page.ts` (new): one call for the pane: comments, events, replacement, words, then the budget (5 minus each non-whoop event note).
- `comment-sources.ts`: `pages` may be `null`, with an optional `locator` printed in its place; `shortCitations` puts several works in one parenthesis.
- `further-reading.ts`, `singer-blocks.ts`, `SingerBlock.svelte`, `InsightsPane.svelte`: the `event` block, the topics, the mezzo share line in the key lines, and the comment's `extra` (item 9 joined). `InsightsPane.svelte` is 648 lines (ceiling 668).
- `i18n.ts`: 32 new keys (header 1,408 keys; insights 224, placeholder 15).
- Tests: `acoustic-events.test.ts` (55 tests). The INSIGHTS baseline test now runs the pane's own chain (`commentsWithEvents`, with the voice type).
- Harness: `tools/lane-120-song-test/` gains a Step 1 table from the built code (`out/step1-counts.md`).

## Two fixes the pictures found

1. Item 6's place repeated the share line's question on the same page. The place now drops it where the share line prints (Dann 15:31, consolidate). Tested.
2. The pointer and the pencil sat inside the last note's dashed rule, above its placeholder sentence, so they read as part of a placeholder finding. They now print after the last note, outside the rule (pictures show it).

## The baseline (answer 7)

- (a) `none`: all 426 hashes unchanged.
- (b) `bass` and (c) `sung`: 24 each moved, 48 in all. Every change ADDS `event` blocks; no block left, and no comment moved behind "more". The file `report-cloud-lane-120-insights-acoustic-events_step1_r1_2026-12-09/baseline-diff_step1.txt` lists each key with the added blocks. The baseline file is retaken.

## Counts with the dictionary (answers 3, 8, and 10)

From `acousticEvents` itself; declared type, placeholder fR1, nothing typed, keys as §13. Places (notes).

| Song | Voice | Sustained heads | 4 whoop | 5 hand-off | 6 place | 6 share | 7 colour | 8 tenor | 9 leap | Under one cent: ring / turn / leap |
|---|---|---|---|---|---|---|---|---|---|---|
| Sunless 1 (engraved) | soprano | 15 | 5 (6) | 1 (1) | 0 | none | 0 | 0 | 0 | 6 / 0 / 0 |
| Sunless 1 (engraved) | mezzo | 15 | 1 (1) | 0 | 1 (1) | 36% | 0 | 0 | 0 | 5 / 11 / 0 |
| Sunless 1 (engraved) | tenor | 15 | 0 | 0 | 0 | none | 2 (2) | 1 (1) | 0 | 1 / 7 / 0 |
| Sunless 1 (engraved) | baritone | 15 | 0 | 0 | 0 | none | 2 (2) | 0 | 0 | 0 / 8 / 0 |
| Sunless 1 (engraved) | bass | 15 | 0 | 0 | 0 | none | 1 (1) | 0 | 0 | 0 / 1 / 0 |
| Sunless 1 (lone V) | soprano | 15 | 4 (4) | 4 (4) | 0 | none | 0 | 0 | 0 | 9 / 0 / 0 |
| Sunless 1 (lone V) | mezzo | 15 | 1 (1) | 0 | 0 | 38% | 0 | 0 | 0 | 0 / 11 / 0 |
| Sunless 1 (lone V) | tenor | 15 | 0 | 0 | 0 | none | 2 (2) | 2 (2) | 0 | 1 / 7 / 0 |
| Sunless 1 (lone V) | baritone | 15 | 0 | 0 | 0 | none | 1 (1) | 0 | 0 | 0 / 9 / 0 |
| Sunless 1 (lone V) | bass | 15 | 0 | 0 | 0 | none | 0 | 0 | 0 | 0 / 0 / 0 |
| Tchaikovsky 38/3 | soprano | 6 | 8 (9) | 0 | 0 | none | 0 | 0 | 4 (4) | 26 / 6 / 0 |
| Tchaikovsky 38/3 | mezzo | 6 | 14 (14) | 0 | 1 (1) | 30% | 0 | 0 | 4 (4) | 18 / 3 / 0 |
| Tchaikovsky 38/3 | tenor | 6 | 4 (4) | 0 | 0 | none | 1 (1) | 1 (1) | 4 (4) | 7 / 22 / 0 |
| Tchaikovsky 38/3 | baritone | 6 | 0 | 0 | 0 | none | 1 (1) | 0 | 2 (2) | 1 / 18 / 0 |
| Tchaikovsky 38/3 | bass | 6 | 0 | 0 | 0 | none | 3 (3) | 0 | 2 (2) | 0 / 10 / 2 |

- Sustained: Step 0 found `held` false on every note; the no-tempo rule now gives 15 sustained heads in each Sunless and 6 in Tchaikovsky. Item 5 now fires for the soprano (1 and 4 places), and item 6 names one place in two of three songs.
- Under one cent (answer 8): many notes sit within one cent of the ±50-cent edge, because the placeholder fR1 values fall on quarter tones (Step 0 finding). Example: on Tchaikovsky, 26 of the soprano's notes sit within one cent of the ring's edge, and 22 of the tenor's within one cent of "on the turn". A rounding change in fR1 would move these counts. Out of scope as ruled; named for the desk.

## Gates

- Gate 3 (`pnpm check`): 0 errors, 12 warnings (base: the same).
- Gate 4 (`pnpm test`, apps/web): 7470 passed, 5 skipped, in 396 files. The run before the last fixes failed one test: `french-italics.test.ts` read "plus forte" in the hand-off's French as the Italian *forte*. The French draft now says « la plus puissante »; that test passes.
- Gate 5 (packages): score-parser 986 passed, 5 skipped; phonology 462; dictionary 248; blurb 178.
- Ratchets: OK.
- Playwright, desktop (`insights-page`, `insights-key-lines`, `insights-links`, `insights-no-score`): 58 passed, 2 failed. Both failures are on the base list: `insights-key-lines:780` and `insights-page:224`.
- Playwright, phone (`insights-label`, `insights-links`): 9 passed.

## Pictures

Project files, `lane-120/pics-step1/` (not in the repo): Tchaikovsky 38/3 in the §13 keys, soprano, mezzo, tenor, and bass, English and French, desktop, one picture per page. The scores were transposed for the pictures by a script (accidentals left to the app); not a fixture.

## Every DRAFT and DESK DEFAULT string

| Key | English | French | Status |
|---|---|---|---|
| `insights.event.whoop.bass.fact.many` | These notes also sit near the top of your range. | Ces notes se situent aussi près du sommet de votre étendue. | DESK DRAFT (ruled line, plural) |
| `insights.event.mezzo.moved` | This span starts at your own primo passaggio; the span Bozeman publishes is {low} to {high}. | Cette zone part de votre propre *primo passaggio*; la zone que publie Bozeman va de {low} à {high}. | DESK DRAFT (Dann 21:50 asked for the note) |
| `insights.event.leap.lead.one` | In bar {bars}, the leap crosses a resonance change for the vowel. | À la mesure {bars}, le saut franchit un changement de résonance pour la voyelle. | DESK DRAFT (ruled line, placed) |
| `insights.event.leap.lead.many` | In bars {bars}, each leap crosses a resonance change for its vowel. | Aux mesures {bars}, chaque saut franchit un changement de résonance pour sa voyelle. | DESK DRAFT |
| `insights.event.barRange` | {a} to {b} | {a} à {b} | DESK DRAFT |
| `insights.event.readingTopic.one` | Bar {bars}: | Mesure {bars} : | DESK DRAFT (Further reading topic) |
| `insights.event.readingTopic.many` | Bars {bars}: | Mesures {bars} : | DESK DRAFT |
| `placeholder.event.many` | This finding rests on placeholder values for {vowels}. To replace them with your own values, sample these vowels in vocal fry. | Ce constat repose sur des valeurs par défaut pour les voyelles {vowels}. Pour obtenir vos propres valeurs, échantillonnez ces voyelles en friture vocale. | DESK DRAFT |
| `placeholder.event.many.generic` | This finding rests on placeholder values for {vowels}. | Ce constat repose sur des valeurs par défaut pour les voyelles {vowels}. | DESK DRAFT |
| `insights.event.whoop.treble.fact` | (ruled) | Ici, la hauteur atteint la première résonance de la voyelle. | French DRAFT |
| `insights.event.whoop.treble.question` | (ruled) | Qu’est-ce qui aide la voyelle à s’ouvrir à mesure que la hauteur monte? | French DRAFT |
| `insights.event.whoop.men.fact` | (ruled) | Ici, la hauteur atteint la première résonance de la voyelle, et le son tend à s’arrondir (une sonorité « hululante »). | French DRAFT |
| `insights.event.whoop.men.question` | (ruled) | Qu’est-ce qui aide la voyelle à garder ici sa propre couleur? | French DRAFT |
| `insights.event.whoop.bass.fact` | (ruled) | Cette note se situe aussi près du sommet de votre étendue. | French DRAFT |
| `insights.event.whoop.close` | (ruled) | Pour les voyelles fermées comme [i] et [u], ce point survient à une hauteur plus grave que pour les voyelles ouvertes. | French DRAFT |
| `insights.event.handoff.fact` | (ruled) | Ici, la voyelle soutenue se situe là où la partie la plus puissante du son passe de la deuxième résonance de la voyelle à la première. | French DRAFT (« puissante », not « forte », for the italics test) |
| `insights.event.handoff.question` | (ruled) | Qu’est-ce qui aide le son à rester égal à travers ce changement? | French DRAFT |
| `insights.event.mezzo.share` | (ruled; {low} and {high} follow a typed primo) | Dans cette mélodie, environ {share} de votre temps chanté se situe entre {low} et {high}, là où votre registre change et où la couleur de vos voyelles change aussi. | French DRAFT |
| `insights.event.mezzo.question` | (ruled) | Qu’est-ce qui vous aide à traverser cette zone avec aisance? | French DRAFT |
| `insights.event.mezzo.place` | (ruled) | Ici, un {vowel} soutenu se situe là où votre registre change et où la hauteur atteint la première résonance de la voyelle. | French DRAFT |
| `insights.event.colour.fact` | (ruled) | Ici, l’octave au-dessus de la hauteur chantée atteint la première résonance de la voyelle, et la couleur de la voyelle tend à s’assombrir. | French DRAFT |
| `insights.event.colour.question` | (ruled) | Qu’est-ce qui aide la couleur à changer en douceur? | French DRAFT |
| `insights.event.tenorClose.fact` | (ruled) | Ici, une voyelle fermée se situe au-dessus de sa première résonance, là où les voyelles deviennent plus difficiles à distinguer. | French DRAFT |
| `insights.event.tenorClose.question` | (ruled) | Qu’est-ce qui aide le mot à rester clair? | French DRAFT |
| `insights.event.leap.fact` | (ruled) | Ce saut franchit un changement de résonance pour la voyelle. | French DRAFT |
| `insights.event.leap.question` | (ruled) | Qu’est-ce qui aide la voyelle à porter à travers le saut? | French DRAFT |
| `insights.event.pointer` | (ruled) | Explorez ces questions dans votre travail personnel et avec votre professeur. | French DRAFT (the method line elsewhere says « professeure ou professeur ») |
| `insights.event.pencil.many` | (ruled) | Marquez ces notes dans votre partition. | French DRAFT |
| `insights.event.pencil.one` | (ruled) | Marquez cette note dans votre partition. | French DRAFT |
| `insights.event.lead.one` | (ruled 21:48) | À la mesure {bars}, | French as Dann's message gave it |
| `insights.event.lead.many` | (ruled 21:48) | Aux mesures {bars}, | French as Dann's message gave it |

DESK DEFAULTS in behaviour (not strings):

1. The voice-type table: item 5 also for a mezzo, item 6 also for a contralto, countertenor and bass-baritone rows by analogy.
2. Item 9 applies to every voice type, and the "not sure" voice.
3. Item 4 for "not sure" with no typed secondo: the treble fact, and no question.
4. Event notes never go behind "more"; the whoop note is outside the budget.
5. The mezzo share line prints among "What another key would change" (the key lines' reasons). The pictures show it under that heading even with no range typed, where the heading does not fit the sentence. The desk may want another home for it.
6. The ruled English keeps a straight apostrophe in "vowel's", as the brief gives it. The page sets curly ones elsewhere ("doesn’t"); the tree mixes both. Typography for the desk.

## For the desk

- Citations: 15 slots owed (`OWED_EVENT_CITATIONS`). Once the desk's file arrives, its rows go into `ROWS` and the slots; no logic changes.
- Ringed places in a song's written key (baseline case b, bass placeholder, no transposition) run high: Tchaikovsky prints a whoop note over 8 bars for a bass. In the §13 key it prints none. Memo §10 says this is rare for basses; it is the written key that is out of a bass's range.
