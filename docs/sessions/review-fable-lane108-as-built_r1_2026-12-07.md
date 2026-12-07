# Review: lane 108 as built (Fable, r1, 2026-12-07)

Read from: Dann's tree, ref `origin/cloud-lane-108`, tip `b8369fe8194b6d4bd1c769a26730ca893b2d9750` (report and pictures), code commit `6b30eb79`, parent `f111a03b`. Read with `git --no-optional-locks diff f111a03b origin/cloud-lane-108` and from a `git archive` of the tip in a new scratch directory. The local checkout is `Shane` at `f111a03b`; its working tree is dirty in `docs/memory/` and `docs/sessions/` only, which the lane does not touch in code. Brief r2 md5 `34ec4574`, my brief md5 `7147756c`. Line numbers are on `cloud-lane-108` unless marked "base". No git write was made, and no server was started.

**What I ran, in the scratch copy, on a fresh `pnpm install --frozen-lockfile` (macOS):**

- `node scripts/ratchets.mjs`: OK, 945 files, no ceiling raised.
- `pnpm --filter @ilya/score-parser test`: 916 passed, 5 skipped, 46 files. The lane's figure exactly.
- `pnpm --filter @ilya/web check`: 0 errors, 12 warnings in 5 files. The lane's figure exactly.
- `pnpm --filter @ilya/web test`: 6585 passed, 1 skipped, 382 files passed, **3 files failed to collect**: `fixture-rule.test.ts`, `strophic-byte-baseline.test.ts`, and `markup-pages.test.ts` call `git ls-files`, and a `git archive` copy is not a git checkout. That is my method's artefact, not the lane's. Both new test files are among the 382 that passed. So gate 4 is confirmed for every file except those three.
- Not run: the build, any Playwright test, the running app.

## Verdict

**MERGE.** The lane is what brief r2 specified, with one expectation of the brief shown to be unreachable (finding 2), and nothing outside scope is touched. The record, the module, the three builders, the per-kind list, the settle, the verbs, the cells, and the strings are as r2 gives them. `phrase-ends.ts`, `rebar-notes.ts`, `conditions.ts`, `sustain.ts`, `analysis/`, `scripts/`, and every Loupe file have an empty diff against `f111a03b`.

One thing should be a row before the release that shows these cells, and it is the desk's and Dann's to weigh, not a reason to hold the merge: finding 1. Fermata is the one cell whose press can make the Loupe she is working in draw the bar wrongly. The data, MELODY's page, and print are right.

## Done-when, each line

| r2 done-when | State |
|---|---|
| 1. Tests, each bullet | Met, with two notes. The "drawn" counts are of `data-marking` over the whole page, on scores built so that only the note under test can carry the kind (`melody/singer-marks.test.ts:5-8`); that is the brief's intent, not its letter ("on that note's event"). `heldBasis: 'fermata-only'` is not met and cannot be (finding 2). |
| 2. Gates | Gates 3 and 5 and the ratchets confirmed by my run. Gate 4 confirmed except three git-dependent files. The build: the lane's word. **The full Playwright suite: not run by the lane and not by me.** |
| 3. Pictures | 44 pictures are at the ref. I looked at eight. The desk's look is owed (`CONTRACT.md` §5). |
| 4. The report's four answers | Present. Rebar and the compound marks I confirmed by reading (findings 4 and 5). The count of 7 reader breaths on `sun3-2.musicxml` I did not check. |
| 5. The desk's line | The desk's. |

## The readers table

- `conditions.ts:172-173` (breath as a phrase end) and `:312-338` (fermata as held): untouched, fed the corrected score, and pinned through `BarLayer.score` at `singer-marks.test.ts:338-350` and `:326-336`.
- `sustain.ts:98-102` through `overlay-engine.ts`, and `watchlist.ts:281-285`, `:434`: untouched, pinned at `singer-marks.test.ts:352-369`.
- `gates.ts`: untouched. It reads the conditions; no test of the lane goes through it, and I read only `insights/insights.ts:770-772`, not `MarkupPane.svelte:867`.
- `score/phrase-ends.ts`: untouched, and `+page.svelte:2483` still hands it the read score (`ingestedScore.result.score`). Confirmed.

## Findings

### 1. NON-BLOCKING for the merge; a row before release. A fermata on a bar's first entry moves the Loupe's crop. Not lane code; the lane makes it one press away

This answers the desk's items 1 and 2 together. I think they are one defect.

SOURCED, by reading. `loupe-ink.ts:106-128`, `musicInk`, takes as music ink every element painted from the `MUSIC_MARK` gate on:

```ts
const gate = nodes.findIndex((el) => el.matches(MUSIC_MARK));
for (let i = gate; i >= 0 && i < nodes.length; i++) {
```

and skips hit rectangles, rings, bar numbers, analysis, and the meter, but not a mark. The marks are painted after the note loop (`staff-renderer.ts:3185`, `drawMarkings`), each as `<text data-marking="…">` with no other handle (`markings.ts:130`). `headBound` (`loupe.ts:366-370`) is the least x of that ink. `loupe.ts:614-626` records the assumption that breaks: "everything from the `MUSIC_MARK` gate on lies at or right of `headBound` by construction".

INFERENCE, not run. A mark whose ink reaches left of the bar's first note ink therefore moves `headBound` left:

- **A fermata over a rest that opens the bar** (pictures `3-rest-fermata-*`, `7-*-after`). A rest carries no `MUSIC_MARK`, so the gate is the first sung note, and the fermata, painted later, stands left of it over the rest. The head's bound lands at the fermata, left of the header's own right edge, and the crops go wrong: rests gone, fermata gone, box on the key signature. The lane measured the fermata at x 48.47 and the body opening at 80.46; the arithmetic between those two numbers I did not establish.
- **A fermata on a first note** (bar 12, `2-fermata-loupe-*`, `2-breath-loupe-*`). The fermata glyph is wider than a notehead, so its left edge is left of the first notehead's. In the picture the 3/8 and everything after it stand about 30 px nearer the clef than in bar 10's crop, and the 3/8 lands on the second sharp. Bar 10 with her staccato on its first note (`2-tenuto-loupe-en-desktop`) shows no shift: a staccato dot is narrower than the head. That fits.

**Is it the lane?** No lane code is in the path: the diff touches no Loupe file and changes one predicate in `markings.ts` (`drawsKind` to `drawsOnEvent`, three sites). A fermata printed in a MusicXML file on the same entry draws the same `<text data-marking="fermata">` at base. What the lane changes is reach: before it, the defect needed a score that printed a fermata there; after it, one press of the Fermata cell.

**The before picture** (`7-*-before`: the box beside the second rest while the header reads "Rest · beat 1"): not the lane. With no correction in the map, `withMarks` returns the event itself (`singer-marks.ts:70`) and `drawsOnEvent` equals `drawsKind` where `singerMarks` is absent (`printed-marks.ts:63-65`), so the render is the base's.

The check that would settle the inference: on `f111a03b`, raise the Loupe on a bar of `n188-markings.musicxml` whose first note carries a printed fermata. If the head collides there, this is a standing Loupe defect and its own lane. A likely repair is one more exclusion in `musicInk` for `[data-marking]`; JUDGEMENT, not tried.

### 2. NON-BLOCKING. `heldBasis: 'fermata-only'` is unreachable, as the lane says; the brief was wrong, not the code

`conditions.ts:183-188`: `tempo` is `'none'` only when `resolveTempo` returns nothing. `tempo-seam.ts:617-636` is rung 4, the metre estimate, and it returns unconditionally after rungs 1 to 3. So `conditions.ts:336-338` (`basis = 'fermata-only'`) is dead for any parsed score. The lane pins `'inferred-tempo'`, where `held = fermata || …` (`:332-334`), and says why in the test (`singer-marks.test.ts:322-325`). Correct. The dead branch is a row for the desk if it wants one.

### 3. NON-BLOCKING. A cell can show engaged where nothing is drawn: a marked note made a rest

Read, not run. `correction-verbs.svelte.ts:176`:

```ts
marks: SINGER_MARKS.map((mark) => ({ mark, on: !at.inGap && !!ev && markDrawn(ev, mark, scan), enabled: !!ev && markAllowed(mark, at) })),
```

`on` does not ask `enabled`. She adds a staccato, tenuto, or breath to a note, then presses Rest. `amend` (`correction.ts:757-803`) keeps `noteMarks` and `withMarks` writes the articulation onto the rest; `markings.ts:165` draws articulations only `if (isNote)`. So the cell is engaged and disabled, the page draws nothing, and she cannot take it off without Restore or turning the rest back. Brief change 4 says a cell is engaged when the mark is drawn. The same record stays on a note made a grace note. Small repair: `on` only where `markAllowed`, or `withMarks` skips the three note-only kinds on a rest. The desk's call which.

### 4. NON-BLOCKING. A split note keeps its marks on the first piece

Confirmed by reading `rebar-notes.ts:249-272`: each remainder is a new entered record with `base`, `dots`, `type`, `pitch`, and `tied`; the original keeps everything else. A breath on a note that rebar splits therefore stands after the first tied piece. INFERENCE, not run: `conditions.ts:275` reads `endsPhraseByMark(ev)` per sung note, so that breath would end a phrase inside the tie. A printed breath has the same fate at base. Its own row.

### 5. NON-BLOCKING. Compound marks double

Confirmed by reading. `markings.ts:54-63`, `PAIRS`, holds `'detached-legato'` and `'staccatissimo'` as their own kinds; `carriesMark` (`singer-marks.ts:45-47`) tests `'staccato'` and `'tenuto'` exactly. On a note printed with a tenuto-staccato, both cells show off, and pressing Staccato draws the compound glyph and a second dot. One rule owed from the desk.

### 6. NON-BLOCKING. Two small inaccuracies in the report; the ratchets are honest

- `CorrectionSurface.svelte` is 1227 against 1227. The lane put **five** lines in (import `:45`, a doc comment and the prop `:111-112`, the destructure `:179`, the render `:562`) and took **five** back (DELETE 2 lines to 1, TIE 3 to 2, RESTORE 5 to 2), not four and four, and RESTORE is not "5 to 3". The words of the three comments are unchanged; I compared the diff.
- `+page.svelte` is 5533 against 5533. **It now has no room at all.** The next lane that needs one line there must take one back.
- `types.ts` 999 (limit 1000), `correction.ts` 985. `scripts/ratchets.json` is unchanged from base.

### 7. NON-BLOCKING. Gate 4's base count, 7205 against the Mac's 7209

SOURCED. `voice/engine/burg.test.ts:30`, `:31`, `:59`, and `:80` are four tests under `it.skipIf(!havePython)`, and `tools/n200-score/burg-fixtures.ts:18` sets `havePython` by running `python3 -c 'import numpy, scipy'`. The lane's sandbox reported 5 skipped; my run on this Mac reported 1 skipped (the fifth is `reader/heic-decode.test.ts:130`, behind `ILYA_HEIC_REAL`). Four tests that skip in the sandbox and run on the Mac is the whole difference. INFERENCE for the lane's total: the Mac should read 7248 passed and 1 skipped at the lane's tip (7209 plus 39). I could not confirm 7248, because three files do not collect in an archive copy.

### 8. NON-BLOCKING. The strings, the rename, undo, and the prune: as specified

- **Strings.** Read from `i18n.ts` with `ascii()`: the four labels and the eight undo labels match r2 character for character; « Point d’orgue » and « point d’orgue » carry U+2019; « ajoutée » and « retirée » agree with « respiration ». The undo labels are marked DESK DRAFTS at `i18n.ts:508`. The key index is updated (1,374; `correct.` 51; `loupe.` 142).
- **The rename.** `slashDefault` to `readScan`: the dep (`correction-verbs.svelte.ts:88`), its three readers (`:164`, `:174`, `:375`), and the one call site (`+page.svelte:892`). No `slashDefault` is left in `apps/`. `grace-draw.ts:90` and `staff-renderer.ts:2583` hold a different `slashDefault`, the renderer's own option, rightly left alone.
- **Undo.** `handleMark` (`correction-verbs.svelte.ts:372-379`) pushes the label, then sets the map, as `handleDot` does. Undo and redo are pinned at `singer-marks.test.ts:265-286`.
- **The prune.** `correction.ts:400`, `entry.noteMarks === undefined`, is in the test; `settleMarks` (`singer-marks.ts:123-125`) deletes the field with its last key and re-runs the prune. Pressed twice, the map is deep-equal (`singer-marks.test.ts:208-225`).
- **The glyphs.** `MarkCells.svelte:36-39` holds U+E0A4, U+E4A2, U+E4A4, U+E4C0, U+E4CE, and U+E1E7, which are `noteheadBlack`, `articStaccatoAbove`, `articTenutoAbove`, `fermataAbove`, `breathMarkComma`, and `augmentationDot`.

### 9. TASTE, for the desk and Dann. Her staccato is drawn outside a printed accent

As built (`6-accent-plus-staccato-*`): the accent nearest the head, her staccato beyond it. Cause: `withMarks` appends her kind after the read's (`singer-marks.ts:80`), and `stack` lays marks outward in list order (`markings.ts:134-144`).

I read `gould-vocal-engraving-rules_v6_2026-07-17.md` in Dann's Downloads; line 1 reads "# gould-vocal-engraving-rules_2026-07-17.md (v6)". **It holds no rule on the order of two articulations on one note.** Its rules that name articulation are 13, 31, 51, 70, 74, 111, 131, 133, 134, 150, and 155; none states an order. **NOT ESTABLISHED from v6.**

Outside v6, and so not citable as a rule under the Gould protocol: `docs/sessions/gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md:27`, a session transcription of p. 121, reads "The smallest signs go closest to the notehead." If the desk takes that as the answer, the staccato belongs inside the accent, the opposite of what is built. The repair is an ordering of `beside` in `markings.ts:166`, which would also reorder printed marks. JUDGEMENT.

A `gould-vocal-engraving-rules_v7_2026-08-05.md` sits beside v6 in Downloads. `AGENTS.md` names v6. I cited v6 only.

### 10. TASTE. The tenuto above the stem tip is the existing placement

The desk's item 3: confirmed. `markings.ts:167-171` lays a stem-up note's marks below the head, and where that would hang below the stave, relays them above the stave, the head, or the stem tip. The lane changed only the filter on line 166. Bar 10's F♯4 is stem-up in the first space, so its tenuto would fall below the stave and goes above the stem tip, where the printed accent on the stem-up note in picture 6 also stands.

SOURCED, v6 rule 74: "All-above-stave articulation remains acceptable and keeps text close to the stave; at-notehead placement is equally acceptable, except articulation moves above the stave whenever it would push text lower. (p. 434)"

Interpretation: the existing placement follows the rule's exception. Whether "above the stem tip" should be "above the stave, at the head's x" is not stated by rule 74.

### 11. TASTE. Three smaller things Dann sees

- On the phone the row wraps to 5, 5, and 3 cells, and the last row's three cells stretch to the row's width (`2-staccato-on-row-en-phone`). Dot and Staccato are told apart there.
- The French capital on « Staccato », « Tenuto », « Point d’orgue », and « Respiration » is the desk's, as the comment at `i18n.ts:374` says.
- The joined RESTORE comment (`CorrectionSurface.svelte:688-689`) has a line of about 190 characters. It bought the room; it reads worse.

## What I could not establish

- **Finding 1's inference.** I did not raise the Loupe on any score. That `headBound` moves, I read; that this is what the pictures show, and that base does the same with a printed fermata, I inferred. The arithmetic from the fermata's x to the body's opening at 80.46 is not established.
- **The full Playwright suite.** Nobody has run it on this lane. The lane's two base failures in its ten-file subset (`loupe-header.test.ts:47`, `time-signature-card.test.ts:37`) I did not rerun.
- **The build**, and anything on the running app: INSIGHTS before and after a fermata, print as a PDF, the phone.
- **Gate 4's full count on the Mac** (finding 7): three git-dependent files did not collect in my copy.
- **Finding 3 and finding 4's phrase end inside a tie:** read, not run.
- **`gates.ts` at `MarkupPane.svelte:867`:** not read.
- **The stacking order** from the binding extraction: v6 does not state it.
- **The 7 reader breaths on `sun3-2.musicxml`** and whether that page is proofed.
- **Whether the pictures I did not open** (36 of 44) show anything else.
