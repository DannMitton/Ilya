# Review: brief-code-insights-acoustic-events_r1_2026-12-08 (Fable, r1, 2026-12-08)

**Verdict: SEND WITH AMENDMENTS.** Six findings are blocking. Each has a fix of a few lines. None needs a new ruling from Dann before the lane starts, except finding 2, which needs one word from him or a relabel.

Read on branch `Shane` at `1c30eaab`. The tree was dirty only in documents: ` M docs/memory/QUEUE.md`, and the brief, the memo, and the Miller check untracked. No code file differed from the commit. Line numbers below are from that tree.

The brief's rulings are faithful in the main. Every date, time, threshold, page number, and KEEP or FOLD verdict I checked against the memo matches, and so does the men's cue, word for word. The findings below are where it does not match, or where the lane would have to guess.

## Blocking

### 1. BLOCKING. Done-when 5 names the wrong test and contradicts Step 1.

**Evidence, the test.** The strophic byte baseline hashes MELODY's pages, not INSIGHTS. `apps/web/src/lib/melody/strophic-byte-baseline.test.ts:5`: "One hash per tracked `.musicxml` of `paginateScore`'s pages". It imports `paginateMelody` from `./melody-pages` and nothing from `insights/`. Its sibling `strophic-melody-unchanged.test.ts:2` is also MELODY: "MELODY's pages of every". A search of `apps/web/src/lib/insights/*.test.ts` for "byte" or "hash" finds nothing. No INSIGHTS byte baseline exists.

**Evidence, the contradiction.** Step 1 says that with no voice type the lane must "fall back to `isTreble` for the cue". So the whoop note still prints for a singer with no voice type who has sung samples and has a ringed note. That page cannot be byte-identical to the base. The done-when holds only where the profile has no fR1 at all, or the song has no ring.

**Amendment.** Replace done-when 5 with: "In Step 0, on the base, write a test that renders the INSIGHTS blocks (`singer-blocks.ts`, the list the pane paginates) for each one-verse fixture with (a) no voice type and no samples, and (b) a bass placeholder profile, and commit the hashes. After the build, (a) is byte-identical. For (b), the only differences are the new items; list each one in the report." Drop the reference to the strophic byte baseline, or keep it as a separate line: "MELODY's strophic byte baseline and `strophic-melody-unchanged` pass untouched", which is the true guard for "no change to MELODY's ring".

### 2. BLOCKING. The treble cue and the pencil line are presented as ruled. The memo shows them as proposals.

**Evidence.** The brief's Copy paragraph: "The cues above are ruled in English: copy them exactly", and done-when 4 pins them in a test. The memo, §9, heads the shape "**Proposed shape for whoop, for Dann's ruling.**" Of the treble cue it says: "The cue is sourced; its wording is mine." The pencil line "Mark these notes in your score." appears only in that proposed shape. The only cue with a dated ruling is the men's (§14, 2026-12-08 12:08). §12's "Still open" names only "the cue wording for men", which suggests the treble wording was accepted, but no line of the memo records Dann ruling it. The code agrees that it was open: `comments.ts:307`, "the pane does not show them yet (the treble wording is not ruled)".

The brief does say "wording the research thread's" beside the treble cue, which is honest, but the Copy paragraph then overrides it.

**Amendment.** Either get Dann's one-word ruling on the two strings and add its time, or change the Copy paragraph to: "The men's cue is ruled (§14). The treble cue and the pencil line are the research thread's wording, accepted in §12's summary and not separately ruled: build them exactly as quoted, and mark each `DRAFT, NOT RULED` in a comment." Do the same for sentence 2 of the shape, which the brief paraphrases from §9 and which is also unruled.

### 3. BLOCKING. The brief does not say where the new notes print, whether they share the five-comment budget, or whether they replace comments 2 and 3 for men.

**Evidence.**

- `comments.ts:35`: "`budget: 5` ... Comments shown before "more observations". Dann accepted five, 2026-09-24 23:06".
- `comments.ts:306`: "one comment per note however many rules fire on it (Dann, 2026-09-25 02:44)". The brief's "one note per place; consecutive ringed notes are one place" is a different unit.
- The memo's own song test gives a mezzo 10 ringed places in the Tchaikovsky (§13 table: "12 (10)"). Ten whoop notes cannot sit inside a budget of five with comments 1 to 3.
- The GUIDE already promises every ring a description. `GuideContent.svelte:407`: "A red rounded box marks notable coordination demands. ... INSIGHTS describes each one." If the whoop note falls behind "more observations", that sentence is false.
- For men, the brief leaves comments 2 and 3 as they are and builds items 4 and 7 beside them. The brief itself says comment 2 "is close to ruled item 7" and comment 3 "is close to the men's whoop note on [u]". A bass's ringed [u] would then carry comment 3, with its own suggestions, and the whoop note, with the ruled cue. The memo's §14 advice was one cue.
- Existing comments answer to the Q6 topics (`TOPIC_OF`, `comments.ts:199`) and print in three registers by Q7 (`registerFor`, `comments.ts:106`). The brief says nothing on either for the new items.

Step 0 item 2 asks the lane to map conditions. It does not ask these questions, and done-when 3 ("places named by each item") cannot be counted until they are answered: before the budget or after it?

**Amendment.** Add to Step 0: "5. Propose, and stop for the desk: (a) which squircle of the page the new notes print in and in what order against comments 1 to 3; (b) whether they count against `COMMENT_DEFAULTS.budget`, given that `GuideContent.svelte:407` says INSIGHTS describes each ring; (c) for men, whether the whoop note replaces comment 3 and item 7 replaces comment 2's non-treble form, or stands beside them, with the count of notes in the two fixtures that would carry both; (d) whether a Q6 topic hides each new item, and which register it prints in." Add a DESK DEFAULT for each so the lane has a starting point. Suggested: the whoop note is outside the budget; no place carries two cues.

### 4. BLOCKING. Ruled item 2 says INSIGHTS never names "whoop". INSIGHTS names it today, and the brief freezes those lines.

**Evidence.** `apps/web/src/lib/i18n.ts:2173`, `comment.working.consequence.resonance`: "Here the [{vowel}] tends toward *whoop* timbre on its own". Line 2175, `comment.working.consequence.closedU`: "keeping it closed tends toward *whoop* timbre". Both are live INSIGHTS comment strings (comments 1 and 3, working register). The brief says "Comments 1, 2, and 3 stay as they are". After the lane, one INSIGHTS page could print a whoop note that carefully avoids the word and a comment 3 that uses it.

MELODY also names it: `i18n.ts:2369`, `watch.line.crossing`: "your {vowel} meets your first resonance here, so the tone will want to turn full and heady, toward a whoop." The ruling covers INSIGHTS only, so that line is not a breach. It is a second description of the same ringed note, and it does not match the brief's sentence 2 ("the vowel brightens and opens and the word carries less of its own colour"). "Full and heady" in MELODY and "brightens and opens" in INSIGHTS, for one note, is two documents disagreeing.

**Amendment.** Add to "What exists today": the three strings, quoted. Add to Step 0: "List every singer-facing string in INSIGHTS and MELODY that names open, close, or whoop timbre, or describes the fo and fR1 crossing. Do not change them. The desk rules which change." Add to "Not in this lane": "rewording `watch.line.crossing` or the `comment.*` strings, unless the desk's Step 0 answer adds it."

### 5. BLOCKING. The voice type table has a hole, and the fallback has an unstated third case.

**Evidence, contralto.** Step 1: "contralto takes 6". Item 3 says the ring is drawn for every voice type, and item 4 fires "for a note where the ring is drawn". So a contralto with a ringed note gets a whoop note, and the table gives her no cue. `contralto` is a real choice (`apps/web/src/lib/voice/voiceTypes.ts:19`, `TIER1`), as are `countertenor`, `bass-baritone`, and `not-sure`.

**Evidence, the fallback.** "With no voice type, or 'not sure', fall back to `isTreble` for the cue." `isTreble` has three results. `comments.ts:111`: "Treble by the typed secondo; `undefined` when no secondo was typed." The passaggi are typed only; no placeholder supplies them. A singer with no voice type and no typed secondo is `undefined`, and the brief does not say what the whoop note does then.

**Evidence, two classifiers on one page.** The brief says the premise of `isTreble` "is out of date" and then leaves comments 1 to 3 on it. A declared soprano whose typed secondo is under B4, or a declared tenor whose typed secondo is B4, would get the new items by voice type and comments 1 to 3 by the other reading.

**Evidence, extensions beyond the ruling.** The table gives item 5 (ruled as "the soprano resonance hand-off") to the mezzo, and item 6 (ruled "for a mezzo") to the soprano and contralto. The paragraph is headed DESK DEFAULT, which is right, but it does not say that these two lines widen a ruled voice. Also, "The memo names no countertenor or contralto rows" is half true: §3 is headed "Mezzo-soprano and alto", and the short answer says "For mezzos and altos, the landmark is the lower passaggio". That supports contralto taking item 6. Only countertenor and bass-baritone are absent.

**Amendment.** Rewrite the table as one row per `TIER1` id, nine rows, each with: the cue for item 4, and which of items 5 to 8 it takes. Give contralto the treble cue. Mark each cell that widens a ruling "DESK DEFAULT, wider than the ruled voice". State the `undefined` case: suggested, the whoop note prints with steps 1, 2, and 4 and no cue. Add a sentence: "When a voice type is declared, it decides treble or not for the new items. Comments 1 to 3 keep `isTreble` in this lane; Step 0 reports how many profiles in the tests would be classed differently by the two."

### 6. BLOCKING. The lane cannot read the memo at the base the brief names.

**Evidence.** The brief: "Base: `origin/Shane` at the lane's start (1c30eaab or later)" and "The desk copies both into `docs/sessions/` beside this brief before the lane starts." `git status --short` on `1c30eaab` shows all three files untracked (`??`). A lane that clones `origin/Shane` at `1c30eaab` gets no brief, no memo, and no check. The memo is where every ruling lives, and "the memo's ruled text wins".

**Amendment.** Change the base line to: "Base: `origin/Shane` at the commit that adds this brief, the memo, and the Miller check to `docs/sessions/` (after 1c30eaab). If any of the three is missing, stop." Change the source paragraph to give the repository paths first (`docs/sessions/memo-thread-acoustic-events-by-voice-type_r1_2026-12-07.md`, `docs/sessions/check-miller-ttv-item-7-and-yawn-cue_r1_2026-12-08.md`), since the lane cannot read `insights-research/`.

## Non-blocking

### 7. NON-BLOCKING. Several terms the items depend on are undefined, and two clash with the code's own sets.

- **Open and close vowels.** The memo's song test (§13) uses open "[ɑ a ɛ ʌ ɔ]" and close "[i u ɨ]". `comments.ts:80` has `OPEN_VOWELS` = `['ɑ', 'a', 'ɛ', 'ʌ']`, with no [ɔ], and `comments.ts:82` has `CLOSE_VOWELS` = `['i', 'ɪ', 'ɨ', 'e', 'o', 'u']`. Item 4's "when the ringed notes are close vowels", item 5's "open vowel", and item 8's "[i], [u], [e], or [o]" each need a named set. [ɔ] is also outside the inventory in `AGENTS.md`.
- **"Sustained".** The brief carries the memo's "a dotted quarter or longer". The code already has two other tests: `NoteCondition.held` (`packages/score-parser/src/conditions.ts:94`, by seconds or a fermata) and comment 1's seconds by intake band (`comments.ts:40`). A third, tempo-blind definition means one page can call a note sustained in one sentence and not in the next. The memo marks the dotted quarter INFERRED.
- **"On the turn" and "a long climb"** (item 7). No tolerance and no length. The memo's §13 column "On the turn" has no stated definition either, so Step 0 item 4 ("the same ... definitions") cannot be met for that column.
- **"High note"** (item 8). As written, "a note above fR1 for [i], [u], [e], or [o]" is the state, not the change, which item 1 rules out. With the placeholder tenor it fires 1 and 3 times (§13). The Miller check gives speech fR1 for [i] near 270 Hz, about C♯4, so a tenor with measured values could have it fire through the whole upper middle. It also overlaps item 4: a tenor's ringed [i] is both.
- **"At least 25%".** The memo says "Shown only above a threshold". The brief's "at least" is the desk's choice of `>=`. Say so.

**Amendment.** Add to Step 0 item 2: "For each of these terms, state the definition you propose, the existing constant or set it reuses, and the counts it gives on the two fixtures." Add the DESK DEFAULT that "sustained" means `NoteCondition.held` unless Step 0 shows it changes the memo's counts, and that the dotted quarter is used only to reproduce §13. Add a line that a place fired by item 4 does not also fire item 8.

### 8. NON-BLOCKING. Smith and Wolfe's threshold cannot rank ringed places.

**Evidence.** Item 4: "Ranking among places may use Smith and Wolfe's threshold (fo about 100 to 200 Hz above the vowel's normal fR1)". A ringed note is within 50 cents of fR1 (`overlay-engine.ts:173`: `Math.abs(centsBetween(pitchHz, fR1)) <= CROSSING_TOLERANCE_CENTS`). Fifty cents above 600 Hz is about 18 Hz; above 1000 Hz, about 29 Hz. No ringed note is 100 Hz above fR1, so the threshold separates nothing. In the memo (§9, ruling 2) the ranking belonged to "word at risk", which looked at every note above fR1. Once that folded into the ringed notes, the threshold lost its subject.

**Amendment.** Delete the ranking sentence, or replace it with: "Order is performance order. If Step 0 finds more places than the page can carry, propose a ranking and stop."

### 9. NON-BLOCKING. Step 0 item 4 asks for a re-run of a test whose harness is not in the repository.

**Evidence.** The memo, §13: "run in a cloud clone of branch `Shane` at `36ef037`". No script is named, and a search of `tools/` and `docs/sessions/` finds none. `36ef037` is an ancestor of `1c30eaab`, so counts may have moved since. "The two tracked fixtures" is ambiguous for Sunless: the tree has `sunless-01-engraved.musicxml` and `sunless-01-finale-lone-v.musicxml` under `apps/web/src/lib/score/ingestion/fixtures/`. The keys were the thread's own ("transposed so its top note lands at G5 ..."), and the transposition method is not stated.

**Amendment.** Name the two fixture paths (the one with 96 sung notes, and `tchaikovsky-op38-3-voice.musicxml`). Say: "The harness is not in the repository. Rebuild it from §13's method line and commit it under `tools/` or beside the report. If your base counts differ from §13's table, report both and do not tune to match." Say which key done-when 7's pictures use, since the app shows the fixture's own key and §13's "about 5 places" is at a top note of G5.

### 10. NON-BLOCKING. Three descriptions of the existing comments are looser than the code.

Every file and line reference in the brief checks out:

- `InsightsPane.svelte:226`: "`}).filter((c) => !c.treble && speaks(c));`". Correct.
- `InsightsPane.svelte:100`: "`voiceType?: VoiceTypeChoice;`", and `:167`: "`buildVoiceProfileSnapshot(formants, characteristics, voiceName, intake, voiceType?.voiceType)`". Correct.
- `comments.ts:70`: "`trebleSecondoMidi: 71,`", and `:68`: "Ilya asks no voice type." Correct.
- `overlay-engine.ts:131`: "`export const CROSSING_TOLERANCE_CENTS = 50;`", and `:173` as quoted in finding 8. `MarkupPane.svelte:408`: "`.filter((e) => e.crossing)`", with no voice type filter. Correct.
- `InsightsPane.svelte` is 651 lines (`wc -l`); `scripts/ratchets.json:18` reads "`"apps/web/src/lib/insights/InsightsPane.svelte": 668`". Correct.
- `COMMENT_DEFAULTS.leapSemitones` is 8 (`comments.ts:60`). Correct.

The loose ones:

- Comment 2, treble form, "within 100 cents under fR1". The code has no upper bound: `comments.ts:235`, "`f.centsFromFR1 < d.trebleOpenCents - 1e-9) return false`". It fires anywhere from 100 cents under fR1 upward, and with no typed passaggi it fires "on the resonance alone" (`:236`).
- Comment 2, non-treble form, "on the turning pitch". The code fires at or above it (`:243`), inside a window around the secondo (`:244` to `:245`), and only on a `held` note or the top of a phrase (`:232`).
- Comment 3, "within a minor third under fR1". Also unbounded above (`:252`), also `held` or phrase top, and it needs `treble === false` exactly (`:251`), so it is silent with no typed secondo.

Also useful for Step 0 item 1, since the brief says the lane must find C2: part of it exists. `insights.ts:151`, `PassaggioZones`: "The three zones of the singer's own passaggi, as shares of phonation time", read by `shareAboveSecondo` and `shareAtOrAbovePrimo` in `singer-page.ts`. It is by zone, not by vowel.

**Amendment.** Tighten the three descriptions, and add the `PassaggioZones` pointer to the C2 line.

### 11. NON-BLOCKING. C2 would state two places "where the voice changes" for one mezzo.

**Evidence.** The existing shares use the singer's typed passaggi (finding 10). Ruled item 6 adds a fixed zone, E♭4 to G4, to C2's sentence. A mezzo who typed a primo of D4 would read her own primo in one clause and E♭4 to G4 in the next. The memo saw this: §12, item 4, "Not part of the ruling, a suggestion for when it is built: anchor the zone to the singer's own primo passaggio from intake". The brief drops the suggestion and keeps its other half ("name both source ranges") in the ruled list.

**Amendment.** Move "name both source ranges" under a "suggested in the memo, not ruled" label, restore the anchoring suggestion beside it, and add to Step 0: "Show C2's sentence for a mezzo with typed passaggi and for one without, and say whether the fixed zone and the typed primo can disagree on the page."

### 12. NON-BLOCKING. Two points of the memo that shape the men's note are missing.

- §10, the bass: "INSIGHTS states both facts and leaves the judgment to the singer and teacher", that is, the note is at fo reaching fR1 and it is at the top of the range. §14 gives a line for it: "This note also sits near the top of your range." The brief's item 4 has no second fact for a bass.
- §9 gives the men's cue "on close vowels". The brief drops the qualifier. For men the ring is nearly always a close vowel, so the effect is small; say it so the lane does not write an open-vowel case into a test.
- Sentence 2 is one sentence for every voice in the brief ("the vowel brightens and opens"). §14 suggested a different description for men ("The sound may turn rounder and hootier here"). Neither is ruled. The lane should draft both and flag them.

**Amendment.** Add these three lines under item 4, each labelled with its memo section and "not ruled".

### 13. NON-BLOCKING. French: the brief's rule differs from the code's existing rule.

**Evidence.** The brief: "every French string is the desk's DRAFT, NOT RULED, with that comment beside it", and done-when 7 asks for pictures "in English and French". The comment code already has a convention for unruled French: `comment-text.ts:65`, "The wording is not ratified in French; a French page leaves it out rather than print English inside French", applied at `:141` through `frenchOwed`. The brief does not say whether the new French drafts print or are held back that way.

**Amendment.** One sentence: "Draft French prints, marked `DRAFT, NOT RULED` in the string table, so Dann can read it in the pictures; it does not use `frenchOwed`." Or the reverse. Either way the French is Dann's to rule before a merge.

### 14. NON-BLOCKING. The GUIDE and the name of the ring.

**Evidence.** The brief calls the mark "the squircle (the red ring in MELODY)" and has INSIGHTS point "to the ringed notes". The GUIDE calls it "A red rounded box" (`GuideContent.svelte:407`). The brief puts the GUIDE out of the lane, which is right, but the lane's draft copy should use the word the singer has already been taught, or the desk should note the GUIDE row.

**Amendment.** Add to Copy: "The GUIDE calls the mark 'a red rounded box' (`GuideContent.svelte:407`). Draft INSIGHTS' pointer with that phrase, and list 'ringed notes' as the alternative for Dann."

### 15. NON-BLOCKING. House style of the brief.

- No em dashes. Canadian spelling throughout ("colour").
- "provisional judgment" in item 6 and "JUDGEMENT" in done-when 2. `AGENTS.md` uses JUDGEMENT. Pick "judgement" in both, and note that the memo's §15 spells it "judgment", so the code comment should follow the house, not the memo.
- "Build requirement, Dann's own": the memo says "Build requirement (Dann's question, 2026-12-08)". The requirement came from his question; the wording is the thread's. Say "from Dann's question".
- The Step 0 report name, `report-cloud-lane-N-insights-acoustic-events_step0.md`, has no revision or date. The other lane reports read `..._r1_2026-12-08.md`.
- Done-when 6 says "the INSIGHTS files". Name them: `apps/web/e2e/insights-page.test.ts`, `insights-key-lines.test.ts`, `insights-links.test.ts`, `insights-no-score.test.ts`, and `apps/web/e2e-phone/insights-label.test.ts`, `insights-links.test.ts`.

## What I checked and found sound

- Items 1, 2, 3, 5, 7, 8, 9, and 10 match the memo's rulings in substance, date, and time.
- The men's cue matches §14 exactly, with its pages (39, 122, 123).
- Item 6's two rulings (11:54, both parts at 25%; 11:55, join C2), the three bullet rules, and the build requirement's reason (36% and 30%) match §15.
- "About 5 places, not 64 notes" matches §13's row for the Tchaikovsky soprano: "6 (5)" ringed, 64 above fR1.
- The Step 0 stop is clear: post, push, stop, and the desk answers.
- Done-whens 1, 2, and 4 are testable as written, once finding 2 settles which strings are pinned.
