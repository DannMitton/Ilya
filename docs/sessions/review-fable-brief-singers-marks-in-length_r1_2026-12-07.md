# Review: brief "the four singer's marks in Corrections' Length group" (A6, r1)

**Verdict: BLOCK.** Three blocking findings, each repaired by text in the brief. No ruling of Dann's is touched. An r2 that carries the three repairs can go to a lane; the amendments can ride in the same revision.

Reviewer: Fable 5.2, 2026-12-06 Eastern (2026-12-07 UTC). Read on `Shane` at `f111a03b`; the working tree was dirty in `docs/memory/INBOX.md`, `QUEUE.md`, `STATE.md`, and the untracked brief only. No source file differed from the commit. Brief read in full (69 lines). Rulings read: `docs/memory/OPEN.md:4528-4532` and `:5246-5270`, `docs/sessions/spec-n92-edit-surface_r1_2026-09-17.md:81`.

## Findings

### 1. BLOCKING. Three files the design must touch have no room, and the brief names only one

Read: `scripts/ratchets.json:3` (`newFileMaxLines` 1000), `:8` (`+page.svelte` 5533), `:20`; `scripts/ratchets.mjs:60-71`; `wc -l` on each file; `node scripts/ratchets.mjs` run read-only ("OK", and "`+page.svelte`: 5533 -> 5532").

- `packages/score-parser/src/types.ts` is **1000 lines with no ceiling**, so the unlisted limit of 1000 applies. Item 2's first option, "a flag on the event", adds a field to `VocalLineEvent` (`types.ts:521-528`). One added line breaches.
- `apps/web/src/lib/score/correction.ts` is **979 lines with no ceiling**: 21 lines of room. Item 1 asks for a field "with a comment block in the file's own style", and item 2 puts the applying in `applyCorrections`. The field, its comment, the prune test, and three event builders do not fit in 21 lines.
- `apps/web/src/routes/+page.svelte` is **5532 against 5533**: one line of room. The surface needs a new prop at `:4468-4511`, and the verbs need to know whether the score is a scan (finding 2), which is a second line in the deps at `:885-903`.

Repair, in the brief's item 5 sub-bullet, widened to a section "Room":

- The marks logic goes in a new module, `score/singer-marks.ts` (the lane names it): the mark kinds, the drawn test, the function that writes marks onto an event, and the settle. `correction.ts` gains the field, a comment of at most five lines that points to the module, one line in the prune test (finding 4), and one call in each of the three builders.
- The event's "hers" field in `types.ts` is paid for by shortening a comment in `types.ts` by the same count, and the lane reports the lines. The alternative, a set on `ParsedScore`, also lands in `types.ts` and must survive `sliceScore`, `scoreInPerformanceOrder`, `shiftVocalOctave`, and `keyRuler.draw` (`InsightsPane.svelte:171-179`, `MarkupPane.svelte:503-584`), so the event field is the smaller change. State that as the DESK DEFAULT.
- `+page.svelte` takes one line: the model rides one prop, as `grace={verbs.graceCells}` does at `:4499`. The scan test reuses the dep the page already hands in, `slashDefault` at `:892` (`isReadScan` of the read score), under a truthful name if the lane renames it in place.
- `CorrectionSurface.svelte` needs four lines at least, not one: an import (as `:44`), a prop type (as `:109`), a destructure, and the render. The lane takes back four, and reports where. Strike "or reports the figure and lowers nothing it did not shorten": with the file at 1227 of 1227 there is no second path, the gate fails.

### 2. BLOCKING. Item 4's settle rule defeats item 3 on a scan

Read: brief items 3 and 4; `printed-marks.ts:35`, `:48-50`; `markings.ts:166`, `:180`; `correction.ts:459-493` (`settleAgainstRead`); `correction-verbs.svelte.ts:263-267`, `:270-272`.

Item 3: on a scan, a staccato that the reader wrote and Ilya does not draw shows the cell off, and pressing draws hers. Item 4: "delete the key where the new value equals the read". On that note the read has the staccato, so `'on'` equals the read, the key is deleted, and nothing is drawn. The two items cannot both be built.

Repair, replacing item 4's clause: "delete the key where the new value equals **what the read draws**: the read has the mark and `drawsKind(score, kind)` is true. On a scan the baseline for staccato, tenuto, and breath is therefore always off." The settle needs the score's origin, which `settleAgainstRead` does not have (`:459-464` takes the read event only), so the marks settle is its own function in the new module. `'marks'` does not join the list at `correction-verbs.svelte.ts:266`; say so in place of "only if the settle logic needs it".

For a note the singer entered, and for a read grace note made a full note, `#readOf` returns undefined (`:270-272`): the baseline is off, `'off'` is never stored, and the key is deleted.

### 3. BLOCKING. The done-whens pass a build that draws the wrong marks

Read: brief done-when 1; `markings.ts:166`, `:178-187`, `:191`; `markings.ts:130` (`data-marking="${kind}"`).

Three wrong builds pass the tests as written.

- **"Pressing it draws a staccato" can be asserted on the data.** On a scan the event already holds `'staccato'` in `articulations` before the press. A test that reads `articulations` passes with nothing drawn. Repair: every "drawn" and "not drawn" assertion counts `data-marking="<kind>"` on that note's event in the rendered SVG, through the same call the page uses.
- **A boolean "hers" flag on the event un-gates the reader's other marks.** A scan note where the reader wrote a tenuto (undrawn) and the singer adds a staccato must draw one staccato and no tenuto. Repair in item 2: "hers" is recorded **per kind** (a list of kinds on the event), never one boolean. Add the test: read tenuto plus her staccato on a scan draws exactly one `data-marking="staccato"` and zero `data-marking="tenuto"`.
- **`'on'` over a mark the read holds can double it.** On the same scan note, pushing `'staccato'` onto `['staccato']` draws two dots once the gate opens. Repair: `'on'` never adds an articulation the event has; the test asserts a count of exactly one.

Also tighten, same done-when:

- "Toggling twice leaves no key in the map" must read: **the map deep-equals the map before the first press**, and `restoreAvailable` is false. A leftover `marks: {}` keeps the record alive, and `amendsNote` (`correction.ts:496-500`) then lights Restore.
- The INSIGHTS tests run the map through `applyCorrections` (or `BarLayer.score`, `bar-layer.ts:57`) into `noteConditions`. A test that hand-builds an event with `fermata: {}` tests nothing of this lane. The fermata test uses a short note with no tempo mark and asserts `held` false before, true after, `heldBasis: 'fermata-only'` (`conditions.ts:336-338`). The breath test uses a note followed directly by a note, not by a rest, and asserts the boundary is `'breath-mark'`; a note before a rest already ends a phrase as `'rest'` (`conditions.ts:70`).
- "A stored map from before the field reads back identically" cannot fail, the field being optional. Add the test that can: a map holding the new field survives `recordFromFields`, `validateRecord`, and reload, in the shape of `library/barline-record.test.ts:37-39`. Read: `library/library.ts:105`, `:261` keeps `corrections` whole, so it is expected to pass.

### 4. AMENDMENT. `withCorrection` would throw the first press away

Read: `correction.ts:372-400`. The prune test lists eleven fields by name (`:384-396`). A record that holds only the new field has all eleven undefined and is **removed**. Repair in item 1: "add the field to the prune test at `correction.ts:384-396`; an empty marks object is never stored, the field is deleted when its last key goes." The toggle tests catch this, so it is an amendment, but the lane should not have to find it.

### 5. AMENDMENT. Three builders make events, and the brief names one path

Read: `correction.ts:539-549` (`asEvent`, a read grace note made a full note), `:750-796` (`amend`), `:800-834` (`synthesize`, a note the singer entered). `asEvent` and `synthesize` build the event from the record alone, so marks written to those records are dropped unless each builder applies them. Repair in item 2: name the three, and add one test for a mark on an entered note (on, off, undo). `clearCorrection` (`:410-424`) drops the note's marks with Restore, which is right; say so, so the lane does not "fix" it.

### 6. AMENDMENT. The field's name collides with a word the tree already uses

Read: `correction.ts:403` ("THE BAR'S OWN MARKS STAY"), `score/entry-marks.ts` (`adoptBarMarks`), `score/barline-marks.ts`, `library/barline-record.test.ts:37` (a variable `marks` holding barlines). In this module "marks" means the bar's barline, time signature, and key. Repair: name the field `noteMarks` (DESK DEFAULT; the lane may choose `singerMarks`), and the verbs and component after it.

### 7. AMENDMENT. The "every other site" section is short by three readers and wrong in one claim

Grep: `fermata|articulations|staccato|tenuto|breath-mark|caesura` over `packages/*/src` and `apps/web/src`, tests and fixtures excluded. Readers found, beyond the parsers, `markings.ts`, and `printed-marks.ts`:

| Site | Reads | Score it gets |
|---|---|---|
| `packages/score-parser/src/conditions.ts:173`, `:312-338` | breath, caesura; fermata | corrected (named by the brief) |
| `packages/score-parser/src/sustain.ts:99`, called at `conditions.ts:323` and **`overlay-engine.ts:222`** | fermata | corrected. **Missing from the brief.** A fermata she adds can turn on `sustainedCeilingExposure`, which is MELODY's own overlay, not only INSIGHTS. |
| **`apps/web/src/lib/analysis/watchlist.ts:282`, `:434`** | fermata (its own copy of `isLongSustain`) | corrected, through `buildWatchList` at `InsightsPane.svelte:198` and `MarkupPane.svelte:743`. **Missing.** A fermata she adds can add a `'sustain'` watch line. |
| `apps/web/src/lib/score/phrase-ends.ts:32-36` | rest, fermata, breath, caesura | the read (`+page.svelte:2483`), as the brief says |
| `apps/web/src/lib/omr/join-pages.ts:299` | `<fermata>` in the reader's XML | before parsing; untouched |

Repairs:

- Add the `overlay-engine.ts:222` and `watchlist.ts:434` rows, each "in scope, her mark changes it", with one test: a fermata she adds on a close vowel at her ceiling.
- **The claim "a breath or fermata ends a phrase there (`conditions.ts:173`)" is half wrong.** Line 173 filters `'breath-mark'` and `'caesura'` only, and `PhraseBoundary` (`:70`) has no fermata. In the conditions a fermata makes a note held; it ends no phrase. Only `phrase-ends.ts:34` ends a phrase at a fermata. Correct the sentence.
- **The INSIGHTS claim is TRUE.** `+page.svelte:4360` passes `ingested={correctedScore}` to `InsightsPane`, and `:4396` passes the same to `MarkupPane`. `correctedScore` (`:981-988`) is `layer.score`.
- **The TEXT claim is TRUE.** `+page.svelte:2483` passes `ingestedScore.result.score`.
- **`analysis/gates.ts:359`, answered: it is the corrected score.** `gateBand` has two callers. `insights/insights.ts:772` passes `buildInsights`' `analysisScore`, which `InsightsPane.svelte:171-179` derives from its `ingested` prop. `melody/MarkupPane.svelte:867` passes its own `analysisScore` (`:585`), derived from its `ingested` prop (`:503`). Both props are `correctedScore`. Replace the brief's open bullet with this, and strike the first line of "What could not be established".

### 8. AMENDMENT. On a scan, the reader's undrawn breath stays in INSIGHTS and no cell can remove it

Read: `conditions.ts:172-173` has no `drawsKind` test; `printed-marks.ts:28-30` (breath marks unmeasured, kept in the data). Under item 3 the cell shows off, pressing writes `'on'`, pressing again deletes the key, and the reader's breath is still on the event. INSIGHTS then ends a phrase at a breath she cannot see and cannot remove. This exists today and the lane does not make it worse, except that after this lane the Breath cell says "off" on such a note. Repair: name it in the brief as a row of its own ("the conditions read only the marks Ilya draws"), out of scope, DESK DEFAULT, reported by the lane with a count on one proofed scan. The fermata is drawn on a scan, so it has no such gap; staccato and tenuto are read by no analysis.

### 9. AMENDMENT. Strings

- **Capital, settle it in the brief.** Every label in the Length row is capitalized in both languages: `i18n.ts:369` « Durée », `:372` « Point », `:374-380` « Quadruple croche » to « Ronde », `:562` « Nolet », `:563` « Silence ». The ruling at `OPEN.md:5264` gives the four words inside a sentence, and `OPEN.md:5256` gives the English with capitals as labels. Capitalizing the first letter is the row's convention applied to the ruled words, not a change to them. Repair: write « Staccato », « Tenuto », « Point d’orgue », « Respiration » in item 6 as the DESK DEFAULT, mark the capital as the one thing shown to Dann at his next sitting, and remove the instruction that the lane decide.
- **Apostrophe, established.** French strings in `i18n.ts` use U+2019: 124 French values hold one, 3 hold a straight apostrophe. « Point d’orgue » with U+2019 is right. The lane writes it as `’` or checks `repr`, per the tree's own trap with non-ASCII in tool input.
- **French agreement of the eight undo labels: correct.** « staccato ajouté / retiré », « tenuto ajouté / retiré », « point d’orgue ajouté / retiré » (masculine), « respiration ajoutée / retirée » (feminine). The verb pair matches `i18n.ts:499`, `:501` (« point ajouté », « point retiré »), and the lowercase matches the siblings, since the pill composes « Annuler : %s » (`:497`).
- **Where to pin.** The Length row's strings are pinned in `score/correction.test.ts:205-211`. `voice/chart/ratified-strings.test.ts:115` asserts its own key set (`capture.`, `sheet.`), so it is not a home. There is no DRAFT block for Corrections; "FR in the DRAFT block" names nothing. Repair: one new test file in `score/`, with a RATIFIED table (the eight labels) and a DRAFT table (the sixteen undo values, EN and FR), in the shape of `insights/draft-strings.test.ts:10-27`.

### 10. AMENDMENT. The Staccato cell and the Dot cell will look the same

Read: `CorrectionSurface.svelte:213-214` (`DOT_GLYPH`, SMuFL `augmentationDot`), `:279-303` (one common ink box so the dot is drawn at engraving scale), `:340-359` (the `cell` snippet). JUDGEMENT: `articStaccatoAbove` drawn alone at the notes' scale is a small dot, as the augmentation dot beside it is. The tenuto is a short dash. Two adjacent cells would differ only in `aria-label`. Repair: the brief says so and sets the default (JUDGEMENT, the desk's to choose): each mark is drawn in its cell over a notehead, or the cell falls to its word as the Tuplet cell does (`:558-560`). Done-when 3 gains "the Dot and Staccato cells side by side, told apart at arm's length on the phone".

The mechanics also need a line: the `cell` snippet and the measured `boxes` live in `CorrectionSurface.svelte` (`:281-295`). `MarkCells.svelte` measures its own glyphs with `measureGlyphInkInBrowser`, or takes the snippet as a prop. The lane says which.

### 11. NOTE. Citations that drifted (none changes the design)

- `score/correction.ts:104` for `tied`: it is `:103`. The interface is `:49-169`; `:172` is `madeGrace`.
- `score/CorrectionSurface.svelte:547-557` for Dot: `:548-557`.
- `packages/score-parser/src/types.ts:657-667` for `Articulation`: `:655-665`.
- `score/phrase-ends.ts:36-40`: `endsPhrase` is `:32-36`; `musicPhraseEnds` opens at `:42`.
- `insights/InsightsPane.svelte:178-199, noteConditions`: those lines are `analysisScore` to `buildWatchList`. `noteConditions` is called at `:228-234`.
- The model verb: the surface's Dot is wired to `handleDotCell` (`correction-verbs.svelte.ts:439-454`, `+page.svelte:4480`), which cycles three states and arms in a gap. `handleDot` (`:349-355`) is the two-state verb, and is the right shape for a mark. Say which one is the model.

Checked and correct as cited: `correction.ts:49`, `:62-64`, `:175`, `:520`; `+page.svelte:981-988`, `:2483`, `:4360`; `correction-verbs.svelte.ts:266`, `:349-355`; `i18n.ts:372`, `:499-501`; `CorrectionSurface.svelte:535-560` (the row), 1227 lines; `scripts/ratchets.json:20`; `types.ts:520-528`; `markings.ts:164-198`, `:177-187`, `:190-196`; `printed-marks.ts:23-31`, `:35`, `:48-50`; `smufl-metadata.ts:140-156` (comment at `:132-137`); `conditions.ts:312-338`; `gates.ts:359`; `OPEN.md:1591`, `:4530`, `:5246-5262`, `:5260`, `:5264`; `spec-n92-edit-surface_r1_2026-09-17.md:81`; `STATE.md:140` (N.190).

### 12. NOTE. Three small things for the lane's report

- **Stack order.** `markings.ts:166-170` stacks articulations in array order, first nearest the head. Where `'on'` inserts a staccato on a note that has an accent decides which sits nearer the head. NOT ESTABLISHED which order is right; no Gould rule was read for this review. The lane pictures an accented note with her staccato added and the desk rules from the extraction.
- **Compound read marks.** A note the file marks `'detached-legato'` or `'staccatissimo'` (`types.ts:659-660`) shows the Staccato and Tenuto cells off, and pressing adds a second glyph. Rare; the lane reports what it does.
- **Undo and redo need no work.** `undo-history.svelte.ts` snapshots the whole `CorrectionMap` reference, so any verb that calls `pushUndo` then `setCorrections` is undone and redone. The persistence path is the one save site: `document.svelte.ts:331`, `:472`.

## What could not be established

- **Whether a rest can be taken in the Loupe today**, so that Fermata on a rest is reachable. The surface has `selectedIsRest` (`CorrectionSurface.svelte:100`, `:663`) and the Length row has no rest condition, which suggests yes. Not run in the app.
- **Whether any Playwright test counts the Length row's cells.** A grep of `apps/web/e2e` and `apps/web/e2e-phone` for `.cells`, `.cell`, `toHaveCount`, and `toHaveScreenshot` found no test on that row. A grep is not a run.
- **Whether thirteen cells fit the Length row at 390 px.** Not measured. Done-when 3's phone picture covers it.
- **The right stacking order of a staccato with an accent.** No engraving rule was read.
- **Whether `rebar-notes.ts` carries a note's marks when re-barring splits it across a new barline.** Not read past `:106`.
- **Print.** Not looked at. The brief's one-picture done-when stands.
- The gates were not run. `node scripts/ratchets.mjs` was run once, read-only.
