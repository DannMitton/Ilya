# Report: cloud lane 120, INSIGHTS acoustic events, Step 0 (r1, 2026-12-08)

Brief: `docs/sessions/brief-code-insights-acoustic-events_r3_2026-12-08.md`. Base: `origin/Shane` at `974eee9e` ("Desk: INSIGHTS acoustic-events brief r3 and cue rulings"); the brief, the memo, the Miller check, and Fable's review are all present there. Branch: `cloud-lane-120`. Clean clone, `pnpm install --frozen-lockfile`. No app code changed. **Step 0 only: the lane stops here for the desk's answer.**

## What this lane committed

- `tools/lane-120-song-test/`: the memo's §13 harness, rebuilt (`song-test.run.ts`, its own `vitest.config.ts`, outside every gate), and its output in `out/` (with and without the dictionary).
- `apps/web/src/lib/insights/insights-blocks-baseline.test.ts` and `insights-blocks-baseline.json`: the INSIGHTS byte baseline (item 8).
- This report.

## Seven findings the desk needs before anything else

1. **§13 ran without the dictionary, so it undercounts the Tchaikovsky.** With no dictionary loaded, my harness reproduces every number in §13's table exactly (all ten rows, all columns, and §15's 36% and 30%). With the shipped dictionary loaded, as the app runs, the Tchaikovsky resolves 174 sung notes, not 136: the 38 extra notes are pre-reform spellings (*такъ*, *вѣ*, *смѣхъ*) that resolve no vowel without it. The counts rise: soprano ringed notes 9 in 8 places (§13: 6 in 5), mezzo 15 in 13 (§13: 12 in 10), tenor 4 in 4 (§13: 2 in 2). Sunless is barely affected. The fixture has not changed since `36ef037` (`git log` shows no commit to it). I did not tune either run.
2. **`NoteCondition.held` is false on every note of both songs.** Neither fixture states a metronome mark, so `held` uses the inferred tempo against §A.117's 2.5 s. The longest note lasts 1.44 s (Sunless) and 0.92 s (Tchaikovsky). The DESK DEFAULT "sustained = `held`" therefore makes item 5, item 6's named places, and item 7's sustained branch **silent on both test songs, for every voice.** §13's dotted quarter gives 0 to 5 per column instead. The desk must choose (see item 2 below).
3. **`CROSSING_TOLERANCE_CENTS` is not exported from `@ilya/score-parser`.** It is `export const` in `packages/score-parser/src/overlay-engine.ts:131`, but `packages/score-parser/src/index.ts` does not re-export it. The brief says "import `CROSSING_TOLERANCE_CENTS`, do not copy it", so Step 1 adds one export line to the package index. (My harness first imported `undefined` silently and counted zero notes on the turn; it now imports the module directly and throws if the value is not a number.)
4. **The placeholder fR1 values sit on quarter tones, so the ±50-cent band is decided by a fraction of a cent.** Most generic values are within 0.2 cents of a quarter tone (tenor [ɑ] 678.6 Hz is MIDI 76.5007; bass [ɛ] 538.6 Hz is 72.5005). A quarter tone is exactly 50 cents from both neighbouring semitones, so the ring (`overlay-engine.ts:173`, `<= 50`) marks exactly one of the two, chosen by that fraction: tenor [ɑ] rings F5 (+49.93 cents) and not E5 (−50.07 cents). The same knife edge governs "on the turn" if it reuses the band. This is the ring's behaviour today, not something this lane changes (the brief puts the ring out of scope); the desk may want a row for it.
5. **The ruled lines begin "Here", and consolidation lists several places under one line.** "Here the pitch reaches the vowel's first resonance" reads oddly after "bars 15, 31, 39, …". Step 1 needs one desk decision: a lead-in that names the places, then the ruled sentence exactly as quoted (my draft in item 5 below), or a DESK DRAFT of a plural form for Dann.
6. **Most new rows cannot be read from a cloud lane.** "Every value read from the source, never supplied": the imprints and quotations for nine new works live in Dann's library on the iMac. See "Citation rows" below. Step 1's copy and tests can be built with the rows stubbed only if the desk allows it; otherwise the desk (on the iMac) reads them first.
7. **Comments 1 to 3 never fire for a voice with no typed passaggi.** No placeholder profile types passaggi, so `isTreble` is `undefined` for every placeholder voice, and comments 1 to 3 need `toSecondo` or `treble === false` (`comments.ts:222`, `:242`, `:251`). On a generic profile today, INSIGHTS prints no note comments at all; the new items would be the only notes on the page.

## Step 0 item 1: where C2 and C3 are built today

Neither exists under those names. The draft challenge list (`draft-challenge-list_r2`) is in Dann's library on the iMac, which this lane cannot open. COULD NOT OPEN: `~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/draft-challenge-list_r2*`; opening it needs a device thread on the iMac and leaves nothing behind. What the repository has:

- **C2, share of time near the passaggi.** `PassaggioZones` (`apps/web/src/lib/insights/insights.ts:152`) holds below, between, and above the singer's typed passaggi as shares of phonation time, computed at `insights.ts:546` to `:556` from `aggregatePhonation(...).byPitch`. `shareAtOrAbovePrimo` and `shareAboveSecondo` (`singer-page.ts:47`, `:53`) read it. INSIGHTS prints it in two places, both in the conclusion: the reasons line `insights.r2.primo.some` / `.none` ("{n} percent of the singing lies at or above your primo passaggio, {p}, and {m} percent above your secondo passaggio, {s}.", `singer-blocks.ts:218` to `:226`), and inside the "unlikely" paragraph (`insights.r2.unlikely.share`, `.shareHeld`, `singer-blocks.ts:172` to `:174`). Both need typed passaggi. By zone, not by vowel. `key-suggest.ts:283` and `:284` reuse the shares.
- **C3, large leaps across a passaggio.** Computed, never printed as a sentence. `leapsAcrossPassaggio` (`apps/web/src/lib/analysis/gates.ts:160`) marks a leap of `leapSemitones` (8, a minor sixth, either direction) whose two notes straddle a typed primo or secondo; it adds the demand `transition` (`gates.ts:150`), which weights watch entries through the gates (MELODY's box and INSIGHTS' gated findings, `insights.ts:774`). Separately, comments 1 to 3 carry a `leap` clause (`comments.ts:326` to `:329`, ascending, `leapSemitones`, no passaggio test) worded by `comment.working.try.legato.*`, but only on a note that already fires a comment.

## Step 0 item 2: what computes items 4 to 9 today, and the terms

| Item | What exists | What is new |
|---|---|---|
| 4, the whoop note | The ring: `crossing` (`overlay-engine.ts:173`), on every analysed event, any voice. `insights.r2.fr1.one` / `.many` already count comments with a resonance clause in the conclusion. | Places (consecutive ringed chain heads), the ruled fact by voice, the close-vowel clause, the question, the pointer, the pencil. |
| 5, hand-off | Nothing. | D5 to F5 (MIDI 74 to 77), open vowel, sustained. |
| 6, mezzo | Shares by typed zone only (item 1). | The fixed zone share (MIDI 63 to 67), and named places for a sustained close vowel in it. |
| 7, colour change | Comment 2, non-treble (see map). `turningHz` and `semitonesFromTurning` in `NoteFacts` (`comments.ts:128`, `:130`). | 2fo meets fR1, sustained or on a long climb, men's types. |
| 8, tenor close vowel | Comment 1's resonance clause (front close vowels, within 200 cents under fR1 and above, `comments.ts:334` to `:343`), non-treble, needs typed passaggi. | The change into "above fR1" on a close vowel, outside the ring. |
| 9, C3 leap | `leapsAcrossPassaggio` (gates) and the comments' `leap` clause. | A leap that crosses the arriving vowel's turning pitch or fR1. |

**Comment 2 (non-treble) against item 7, condition by condition** (`comments.ts:228` to `:246`):

| Condition | Comment 2, non-treble | Item 7 as proposed |
|---|---|---|
| Vowel | `OPEN_VOWELS` only (ɑ, a, ɛ, ʌ) | any vowel with an fR1 |
| Pitch | at or above the turning pitch, no upper bound | 2fo within ±50 cents of fR1 |
| Duration | `held` or the top of its phrase | sustained, or the top of a long climb |
| Passaggi | needs typed passaggi; inside a window around the secondo set by Q3 | none needed |
| Voice | `treble === false` (typed secondo under B4) | declared tenor, baritone, bass-baritone, or bass |
| Topic | hidden by Q6 `passaggi` | proposal (d) below |

**Comment 3 against the men's whoop note:**

| Condition | Comment 3 (`comments.ts:249` to `:253`) | Men's whoop note |
|---|---|---|
| Vowel | [u] only | any vowel |
| Pitch | from 300 cents under fR1, no upper bound | ±50 cents of fR1 (the ring) |
| Duration | `held` or phrase top | any ringed note |
| Voice | `treble === false` (typed secondo) | declared men's type |
| Topic | none | none (proposal) |

**The terms, proposed** (counts from `tools/lane-120-song-test/out/song-test.md`, dictionary loaded; §13's counts in the no-dictionary file):

- **Open vowels:** reuse `OPEN_VOWELS` (`comments.ts:80`: ɑ, a, ɛ, ʌ). §13's set adds [ɔ], which is outside Grayson's inventory and can never occur, so the counts are identical. Hand-off notes D5 to F5 on an open vowel: Sunless soprano 12, Tchaikovsky soprano 27.
- **Close vowels:** two sets, because two ruled lines name different vowels. For item 4's "why first" clause and item 6's named places: a new `ACOUSTIC_CLOSE_VOWELS` = [i, u, ɨ], as item 6 rules and the clause's "[i] and [u]" implies. For item 8: reuse `CLOSE_VOWELS` (`comments.ts:82`: i, ɪ, ɨ, e, o, u), which covers the memo's [i], [u], [e], [o]. [ɪ] is ringed in two of the five soprano places on Sunless (bars 14 and 15); under the [i, u, ɨ] set it does not trigger the clause. Desk's choice.
- **Sustained:** the DESK DEFAULT (`held`) gives **0** on every column of both songs (finding 2). §13's dotted quarter or longer, over the tie chain, gives: hand-off 2 and 0 (soprano), zone close vowels 1 and 1 (mezzo), on the turn 2, 2, and 1 (Sunless tenor, baritone, bass) and 0 on the Tchaikovsky. **My proposal:** keep `held` as the test (it is tempo-aware and the page already uses it, `singer-page.ts:93`), and accept that these two test songs have no sustained notes. The alternative is a named constant `SUSTAINED_QUAVERS = 3` (JUDGEMENT), which is tempo-blind and disagrees with `held` on one page. A third: `held` OR a dotted quarter at or under a set tempo. Desk's choice; this decides whether items 5 to 7 ever show on these fixtures.
- **On the turn:** 2fo within `CROSSING_TOLERANCE_CENTS` of fR1, the ring's own band applied to 2fo. It reproduces §13's column exactly (Sunless tenor 2, baritone 6, bass 4; Tchaikovsky 1, 2, 9, 4, 9). With the dictionary: Sunless tenor 5, baritone 7, bass 3; Tchaikovsky tenor 13, baritone 6, bass 11. The knife edge of finding 4 applies.
- **A long climb:** consecutive rising notes in one phrase spanning at least a fifth (`LONG_CLIMB_SEMITONES = 7`, JUDGEMENT), ending on a note on the turn. Counts: Sunless tenor 1, baritone 1; Tchaikovsky tenor 1, baritone 1, bass 3. Since `held` is 0, **the long climb is the only branch of item 7 that fires** on these songs: 1 to 3 places per song and voice.
- **Item 8, reworded as the change:** a close vowel whose fo passes above its fR1 where the previous note of the phrase was not above its own fR1, and not ringed (a ringed note is item 4's). Tenor counts: Sunless 1 entry (outside the ring); Tchaikovsky 5 entries, 1 of them outside the ring (no dictionary: 1 and 3, with 1 outside the ring in each). For trebles the same test would fire 10 to 31 times, which is why item 8 is tenor only.

## Step 0 item 3: how the new items read the voice type

The pane already holds it: `voiceType?.voiceType` (`InsightsPane.svelte:100`, `:167`), a `TIER1` id (`voiceTypes.ts:19`). The new items take it through `singerBlocks`' inputs (a new `voiceType` field), not through `isTreble`. Comments 1 to 3 keep `isTreble`.

**Profiles the two would class differently**, measured in the harness:

- **The five placeholder profiles (soprano, mezzo, tenor, baritone, bass): 5 of 5 differ.** The voice type decides treble or not; `isTreble` is `undefined` for all five (no typed secondo).
- **The same five with Miller 1986's literature passaggi typed** (`tools/n168-frequency-run`'s citations): 0 of 5 differ.
- **The unit tests' profiles:** none of the profiles in `apps/web/src/lib/insights/*.test.ts` carries both a voice type and typed passaggi (grep of `secondo:` across 15 test files), so none can disagree.
- Where they can disagree on a real singer: a declared soprano or mezzo who types a secondo under B4, or a declared tenor or countertenor who types one at B4 or higher. Plausible for a countertenor; rare otherwise.

## Step 0 item 4: the base counts

The full tables are `tools/lane-120-song-test/out/song-test.md` (dictionary, as the app runs) and `song-test-no-dictionary.md` (as §13 ran). Run: `pnpm --filter @ilya/web exec vitest run --config ../../tools/lane-120-song-test/vitest.config.ts` from the repository root; set `LANE120_NO_DICTIONARY=1` for the second. About 5 s each.

**Which Sunless fixture:** both have 96 sung notes. `sunless-01-engraved.musicxml` reproduces §13 exactly; `sunless-01-finale-lone-v.musicxml` differs slightly (soprano 3 ringed notes in 2 places, not 3 in 3). §13 used the engraved one.

**Against §13 (no dictionary: identical; dictionary: as below).** Keys as §13: top note G5, E5, G4, E4, D4.

| Song | Voice | Ringed notes (places), §13 / app | Above fR1, §13 / app | Zone notes (close), §13 / app | On the turn, §13 / app |
|---|---|---|---|---|---|
| Sunless 1 | soprano | 3 (3) / 6 (5) | 30 / 28 | 18 (0) / 18 (1) | 0 / 0 |
| Sunless 1 | mezzo | 1 (1) / 1 (1) | 16 / 16 | 36 (3) / 36 (4) | 0 / 0 |
| Sunless 1 | tenor | 0 (0) / 0 (0) | 1 / 1 | 17 (5) / 17 (5) | 2 / 5 |
| Sunless 1 | baritone | 0 / 0 | 0 / 0 | 3 (1) / 3 (1) | 6 / 7 |
| Sunless 1 | bass | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 3 |
| Tchaikovsky 38/3 | soprano | 6 (5) / 9 (8) | 64 / 87 | 17 (5) / 23 (10) | 1 / 1 |
| Tchaikovsky 38/3 | mezzo | 12 (10) / 15 (13) | 42 / 56 | 49 (21) / 58 (29) | 2 / 3 |
| Tchaikovsky 38/3 | tenor | 2 (2) / 4 (4) | 3 / 5 | 38 (15) / 48 (17) | 9 / 13 |
| Tchaikovsky 38/3 | baritone | 0 / 0 | 0 / 0 | 3 (1) / 4 (1) | 4 / 6 |
| Tchaikovsky 38/3 | bass | 0 / 0 | 0 / 0 | 0 / 0 | 9 / 11 |

Two of §13's column definitions, read from the reproduction: "(close)" in the zone column counts every close vowel in the zone, not only sustained ones (§13's point 4 calls them sustained; §15's "1 and 1" is the sustained count). "Close vowel at or above fR1" counts ringed notes too (fo within 50 cents under fR1 included).

## Step 0 item 5: placement and budget, proposed

- **(a) Where they print.** In squircle 1, "the moments", in performance order among comments 1 to 3, as the desk default says. With one change that consolidation forces: identical lines print once, so **the whoop note is one block per page, not one per place**, listing every place under the one fact and question. Items 5, 7, and 8 are each one block in the same way. Each block sits at the performance position of its first place. Item 6's C2 sentence prints in the conclusion's reasons, under `insights.r2.primo.*` (where C2 lives today); its named places are a block in the moments. Item 9 joins the comment it leaps into, as the `leap` clause does today, or is its own block when no comment fires there: DESK DECISION.
- **(b) Budget.** The whoop note outside the budget (default, kept: the GUIDE promises every ring a description, `GuideContent.svelte:407`). Since it is one block, it costs one slot of space whatever the places. Items 5 to 9 inside `budget: 5`. On the two test songs the whole new set is at most four blocks for any voice (whoop, item 7, item 8, item 9), so the budget does not bite here.
- **(c) Two cues on one place.** Default kept: no place carries two cues. Where the whoop note and comment 3 both fire, the place prints in the whoop note and comment 3 is dropped for that note; the same for item 7 and comment 2's non-treble form. **Count of notes that would carry both, on the two songs:** 0 for every voice, with Miller's literature passaggi typed (with no typed passaggi, comments 2 and 3 cannot fire at all). The rule is still needed for real singers.
- **(d) Topics and registers.** Whoop note: no topic (as comment 3). Item 5 (hand-off) and item 6 places: `passaggi`. Item 7: `passaggi` (as comment 2). Item 8: none (as comment 3, its nearest). Item 9: `passaggi`, the topic C3 serves. Registers: the ruled lines are one wording, so every register prints them as ruled; `partKey`'s fallback to working (`comment-text.ts:280`) already behaves this way.

**The Tchaikovsky soprano page, before and after consolidation** (app counts, 8 ringed places; ruled English, with the short citations the cue register names):

- Before: 8 blocks, each "Here the pitch reaches the vowel's first resonance. What helps the vowel open as the pitch rises?" with 5 short citations (Miller 1986; Bozeman 2017; Howell 2025; Joliveau et al. 2004; Garnier et al. 2010), plus the close-vowel clause once (2 more), the pointer, and the pencil: **42 short citations.**
- After: one block, **7 short citations** (6 if Bozeman 2017, p. 4, is merged across the fact and the clause, as `shortCitation` merges rows of one work). Draft, with the lead-in as a DESK DRAFT (finding 5):

> The red rounded boxes in MELODY mark these notes: bar 15, on *е*; bar 31, on *такъ*; bar 39, on *мо*; bar 44, on *ра*; bar 45, on *кій*; bar 50, on *а*; bar 56, on *серд*; bar 82, on *вѣ*. Here the pitch reaches the vowel's first resonance (Joliveau et al., 2004, p. 2434; Garnier et al., 2010, pp. 3771 and 3777). For close vowels such as [i] and [u], this point comes at a lower pitch than for open vowels (Henrich et al., 2011, pp. 1030 to 1033). What helps the vowel open as the pitch rises? (Miller, *The Structure of Singing*, 1986, p. 74; Bozeman, "Studio Metaphors for Acoustic Pedagogy", 2017, p. 4; Howell, *Hearing Singing*, 2025, p. 206) Explore these questions in your practice and with your teacher. Mark these notes in your score.

The places are syllables as the score carries them; naming the word ("on *любовь*") needs the word assembly MELODY's watch list already does (`bareWord`, `watchlist.ts`). The close-vowel clause fires here under either set, because bar 45 is [ɨ]; bar 15's [ɪ] counts only under `CLOSE_VOWELS`.

## Step 0 item 6: C2's sentence for a mezzo

Generic mezzo, keys as §13. The fixed zone is E♭4 to G4; "anchored" is the typed primo to a major third above it (the same width).

| Song | Fixed zone share | Prints (≥ 25%) | Typed primo (Miller: E4) zone share | At or above typed primo |
|---|---|---|---|---|
| Sunless 1 | 36% | yes | 37% | 96% |
| Tchaikovsky 38/3 | 30% | yes | 30% | 89% |

- **Without typed passaggi:** the conclusion has no `insights.r2.primo.*` line, so only the ruled C2 sentence prints: "In this song, about 36% of your sung time falls between E♭4 and G4, where your register changes and the colour of your vowels changes too. What helps you move through this zone with ease?" Nothing on the page disagrees with it.
- **With typed passaggi (E4 and E5):** the reasons print both: "96 percent of the singing lies at or above your primo passaggio, E4, and N percent above your secondo passaggio, E5." then the C2 sentence naming E♭4 to G4. **They can disagree**: the page says her register changes at her primo, E4, and in the next sentence that it changes between E♭4 and G4. A semitone apart here; a mezzo who types D4 reads two different places. Anchoring the zone to the typed primo removes the clash and, on these songs, moves the share by at most a point. Not ruled; it would change the ruled sentence's pitch names to the typed ones.
- Naming both source ranges (Bozeman, E♭4 to G4; Miller 2008, C4 to D♭4) would add a second pair of pitches to the same sentence: three places on one page with typed passaggi. I recommend against printing both, and for the anchor, as the desk's call.

## Step 0 item 7: singer-facing strings that name open, close, or whoop, or describe the crossing

Not changed. INSIGHTS (`apps/web/src/lib/i18n.ts`):

- `:2173` `comment.working.consequence.resonance`: "Here the [{vowel}] tends toward *whoop* timbre on its own; …" (names whoop; against ruling 2).
- `:2175` `comment.working.consequence.closedU`: "… but keeping it closed tends toward *whoop* timbre" (names whoop).
- `:2174` `comment.working.consequence.turn`: "The colour tends to close here on its own; but keeping it open can nudge it toward a *yell*" (names "close", "open", and yell, Bozeman's open-timbre extreme).
- `:2159`, `:2160` `comment.working.where.above` / `.under`: "above / a little under the first resonance of your [{vowel}]" (describes the crossing; neutral).
- `:2163`, `:2165` `comment.working.where.turnJustPast` / `.turnPast`: "past where your [{vowel}] turns" ("turn": Fable's review of r3 notes a musician reads it as an ornament).
- `:2189` `comment.working.try.closePosture.action`: "keeping a fairly close vowel posture through the turn".
- `:2066`, `:2067` `insights.r2.fr1.one` / `.many`: "One note meets a vowel's first resonance (fR1)" (describes the crossing; neutral).
- `:2081` to `:2089` `insights.r2.vowels.*`, `:2121`, `:2122` `placeholder.turns.*`, `:2127` `insights.r2.sourcesLine`, `:2495` `insights.key.part.turn`, `:2499` `insights.key.why.passaggio`: "turn" for the turning pitch throughout the vowels figure and the key lines.
- `:1919` to `:1925` `insights.finding.crossing`, `.timbreOpenToClose`, `.timbreCloseToOpen`, `.sustain`: "turn full and heady, toward a whoop"; "turns open to close". **No caller found:** a grep of `apps/web/src` finds no reference to `insights.finding.` outside `i18n.ts`. They look unreached; worth a hygiene row.

MELODY (printed by `gatedLines`, `gates.ts:302`, through `watchEntryLine`, `watchlist.ts:637`):

- `:2369` `watch.line.crossing`: "your {vowel} meets your first resonance here, so the tone will want to turn full and heady, toward a whoop."
- `:2374` to `:2378` `watch.line.timbre*`, `.sustain`: "turns open to close inside the word"; "its pitch of turning".
- `:2372`, `:2373` `watch.line.passaggio*`: "expect the turn to want managing".
- `:2386` `watch.advice.openOCrossing`: "allowing the turn and letting the vowel open into that fuller, headier resonance".
- `:2388` `watch.advice.openTracking`, `:2389` `watch.advice.maleTurnover`: open-vowel and turn advice.
- `:1571` `profile.withheld.item1`: "no timbre turns".

For the same ringed note, MELODY says "full and heady, toward a whoop" and the ruled men's line says "rounder (a 'hooty' quality)". Different words for one event on two pages of one song.

## Step 0 item 8: the INSIGHTS baseline

`apps/web/src/lib/insights/insights-blocks-baseline.test.ts` hashes `singerBlocks`' output (the list the pane paginates), as JSON, for every tracked one-verse `.musicxml` (211: the 221 tracked under `apps/`, `docs/`, `tools/`, `packages/`, less the 10 strophic fixtures `strophic-byte-baseline.test.ts` names), in English and French, for (a) no voice type and no samples and (b) the bass placeholder profile: 844 hashes in `insights-blocks-baseline.json`, taken on `974eee9e`. The chain is `InsightsPane.svelte`'s with no intake, key ruler, octave, or tempo choice, and the shipped dictionary loaded. The whole file runs in about 10 s.

Two limits the desk should know:

- **Case (a) is the same page for every score**: no measured voice, so the pane prints its silence and the notes block (1 distinct hash in English). It guards that the silence stays silent, nothing more.
- **Neither case exercises a voice with samples and no voice type**, which is the brief's `isTreble` fallback. I suggest adding (c) in Step 1: ten sung vowels (the set `placeholder-profile-pages.test.ts:64` uses), no voice type, no typed passaggi. Its hashes would be taken on the base before any build change, and would move only where a ring prints a whoop note with no cue.

## Citation rows and works Step 1 must add

In the registry today (`apps/web/src/lib/sources.ts`): `miller1986` (*The Structure of Singing*), `howell2025` (*Hearing Singing*), `bozeman2021` (KVP2), `bozeman2025` (PVA2), `bozeman2013`, `miller2004`, and others. **None of the ruled lines' rows exists** in `comment-sources.ts`; `ROWS` holds extraction row ids (`MIL04-028`, `HS-B-058`) copied from `claims_*.csv` in the library.

| Work | In `WORKS`? | Rows the cue register needs | What must be read |
|---|---|---|---|
| Miller 1986, *The Structure of Singing* | yes | p. 74 | the claims row id and quotation |
| Howell 2025, *Hearing Singing* | yes | p. 206 | row id and quotation |
| Bozeman 2017, "Studio Metaphors for Acoustic Pedagogy", *VoicePrints* | **no** | pp. 4, 5 | full imprint (issue, pages), rows, quotations |
| Bozeman 2010, *Journal of Singing* 66(3) (memo §4) | **no** | pp. 292 to 293, 295 | title, imprint, rows |
| Bozeman 2022, "The Case for Acoustic Registers", *Journal of Singing* 79(2) (memo §1) | **no** | pp. 184 to 185 | imprint, rows |
| Miller 1993, *Training Tenor Voices* | **no** | pp. 39, 42, 45 to 48, 122, 123 | imprint (Dann's photographs, `~/Downloads/IMG_6118` and following), rows |
| Miller 2008, *Resonance in Singing* (Donald Gray Miller) | **no** | ch. 9 Fig. 9.1; ch. 11 | **page numbers**: `CitedRow.pages` takes pages, and the memo cites chapters and figures only |
| Joliveau, Smith, and Wolfe 2004, *JASA* 116(4) | **no** | p. 2434 | imprint, quotation |
| Garnier et al. 2010, *JASA* (the memo gives 127(6)) | **no** | pp. 3771, 3777 | full author list, volume check, quotation |
| Henrich, Smith, and Wolfe 2011, *JASA* 129(2) | **no** | §III.C, pp. 1030 to 1033 | imprint, quotation |
| Howie and Delattre 1962, *NATS Bulletin* 18(4) | **no** | unknown | **the page**: the memo says the library's OCR garbles it |
| Maxfield, Palaparthi, and Titze 2017, *JOV* 31(2) | **no** | p. 149 | imprint, quotation |

Two registry questions for the desk: three Millers would share the surname (Richard 1986, 1993, 2004; Donald Gray 2008), so the short citation "Miller, 2008" needs the full reference to tell them apart, which it does once `authorFull` is read. And item 5's and item 6's Miller 2008 locators are figures and chapters, which `pagesText` cannot print.

**A cloud lane cannot read any of these.** The library and the photographs are on the iMac. Either the desk reads the values there (or puts the PDFs in `/mnt/project-files/`), or Step 1 builds with these rows marked owed and the citation tests failing until they are filled.

## Gates (base plus this lane's two test files; no app code changed)

- Gate 3 (`pnpm check`, apps/web): 0 errors, 12 warnings (base: the same).
- Ratchets: OK.
- Gate 4 (`pnpm test`, apps/web): 7361 passed, 5 skipped, in 393 files. Base at `1c30eaab` was 7358 passed, 5 skipped; the three new tests are the baseline file's.
- Gate 5 (packages): not run; no package file changed.
- The harness is outside every gate (`tools/`, its own config).

## What the desk needs to answer before Step 1

1. "Sustained": `held` (silent on both songs), the dotted quarter, or both.
2. The two close-vowel sets.
3. Placement (a) to (d) as proposed, including the whoop note as one consolidated block, and the lead-in for "Here" (finding 5).
4. Item 6: fixed zone as ruled, or anchored to the typed primo.
5. The citation values: read on the iMac first, or build with them owed.
6. Whether to add baseline case (c).
7. Whether the ring's quarter-tone knife edge (finding 4) gets its own row.
