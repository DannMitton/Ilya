# Report: cloud lane 115, A9, INSIGHTS counts the song as MELODY prints it (r1, 2026-12-07)

Written by cloud lane 115 (Opus 5.5). Brief: `docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`, with Fable's review beside it. Base: `Shane` at `73a637dc`, a clean worktree with `pnpm install --frozen-lockfile`. Lane: branch `cloud-lane-115`; the head commit is named in the lane's message to the desk. No pull request. `Shane` and `main` untouched.

## Outcome

INSIGHTS now reads every pass MELODY prints, each with its own verse's words, in one analysis. On `strophic-repeat.musicxml` the page says "You phonate for about 1 min 20 s of this 1 min 32 s piece, at ♩ = 60", where the base says "about 56 s of this 1 min 8 s piece". A flagged moment in a later pass names its verse: the picture shows "bars 7 to 9 and bars 7 to 9 · verse 2" (EN) and « les mesures 7 à 9 et les mesures 7 à 9 · couplet 2 » (FR). Every done-when holds. MELODY is byte-identical on every strophic fixture. `InsightsPane.svelte` fell from 668 to 651 lines.

## What changed, with file and line

1. **New module, `apps/web/src/lib/insights/sung-reading.ts`.**
   - `sungReading` (`:64`): `render = renderScoreOf(readingScore)`, `analysisScore: scoreInPerformanceOrder(render.score).score` (`:86`). On the `'notated'` path the resolver is verse 1's, with pairings and drawn underlay, exactly as today (`:87`); no branch elsewhere.
   - The resolver routes by id alone: `~v<k>` resolves through place k's `verseResolvers`, the place stripped with `/~v\d+/`; an id in `render.liveVerse1Ids` resolves through verse 1's under its bare id (`:79`); a bare id resolves through verse 1's.
   - `sungWatchList` (`:98`): `buildWatchList(s.score, analyzed, 1, {...})`, first argument the render score, verse 1, as step 2 says.
   - `verseBars` (`:112`): `place(index)` from `render.bars`, and `tag(bar, index)`, which returns the bar as given in place 1 and `markup.verseTag` filled in a later place. No new string.
2. **Shared, `apps/web/src/lib/analysis/verse-resolvers.ts`** (step 4): `verseResolvers(score, lyricNumber, openSyllabification)` returns a verse's view and its resolvers. `melody-pages.ts:85` (`laterVerse`) now calls it; MELODY keeps its own per-verse analysis, INSIGHTS runs one over the sung score.
3. **`InsightsPane.svelte`**: the chain at `:179` to `:186` (`sung`, `analysisScore`, `vowelResolver`, `verses`, `analyzed`, `watchList`); `sung.score` reaches `buildInsights` as `readingScore` (`:200`) and `noteConditions` as `barsFrom` (`:214`); the tag reaches the comment bar (`:264`), the key search (`:313`), and the sustained and outside notes (`:334`, `:335`).
4. **The tag on each surface of step 3's table:**

| # | Surface | Where it is applied | Tag |
|---|---|---|---|
| 1 | Comment tag, "m. %m · pitch" | `commentBar`, `InsightsPane.svelte:264` | Yes |
| 2 | `barOf` in `insights.r2.fr1.one`, and the reading list (`further-reading.ts:61`) | the same `commentBar` | Yes |
| 3 | A finding's `measure`, so the `watch.line.*` lines and the tessituragram's dark-row tags | `groupFindings`, `insights.ts:477`, new optional `barTag` | Yes |
| 4 | The sustained note and the first note outside the range | `singer-page.ts:114`, `:146`, new optional `barTag` | Yes |
| 5 | The key lines: passages and the sustained bar | `key-suggest.ts:235`, `:243`, and the sustained bar, new optional `verses` | Yes |
| 6 | `passaggioBars` | unchanged: the watch list's `bar` stays the printed number | No |
| 7 | `untrustedMeasures` | `insights.ts:537`, de-duplicated by printed number | No |

   Further bar labels found: the reading list (`further-reading.ts`, via `barOf`) and the tessituragram's row tags (`tessituragram-layout.ts:356`, via findings). Both follow rows 1 to 5 through the same values; neither needed its own change.

   **One lane judgement, row 5 (ACCEPTED by the desk, 2026-12-08).** A key passage is a run of bars. The lane (a) never lets a run cross from one verse into the next, and (b) names the verse once, on the run's last bar: "bars 7 to 9 · verse 2", not "bars 7 · verse 2 to 9 · verse 2". A one-bar passage reads "bar 4 · verse 2". Both are substitution into the existing slots; no string changed. The desk may prefer another form.

   **Row 7 touches one-verse songs in one edge case (ACCEPTED by the desk, 2026-12-08, including the one-verse case).** De-duplicating by printed number also merges two distinct notated bars that print the same number. The desk asked for the one-verse fixtures whose output changed, with before and after. MEASURED (a scratch probe, not committed): every tracked `.musicxml` and `.xml` under `apps/`, `docs/`, `tools/`, and `packages/` (222 files; 221 parse with a vocal line), run through the new chain, comparing the list before de-duplication with `phonationSection(...).untrustedMeasures` after. Exactly one score has an untrusted bar at all: `apps/web/src/lib/score/ingestion/fixtures/sunless-01-finale-lone-v.musicxml`, one bar (measure index 16), listed the same before and after. **No fixture's output changed.**

## Done-whens

**1. One-verse songs.** Every existing INSIGHTS test passes unchanged. `insights/sung-reading.test.ts`, "done-when 1", writes today's chain out and compares score, analysis, every event's resolved vowel (with one pairing applied), and the watch list, deep-equal, on `row126-song1-bars-9-10.musicxml` and `repeat-one-verse.musicxml`. It also checks `sung.score === readingScore` and that every bar's tag is its printed number.

**2. Elapsed length, in quavers** (`totals.elapsed`, all measured by the lane's test):

| Fixture | Today | After | Sung after |
|---|---|---|---|
| `strophic-repeat` | 136 | 184 | 160 |
| `strophic-stacked` | 64 | 128 | 112 |
| `strophic-volta-23` | 104 | 104 | 104 |

`phonationSection(...).length` on `strophic-repeat` is 68 s before and 92 s after (1 min 8 s to 1 min 32 s at ♩ = 60), and the page says so (pictures). `strophic-stacked` and `strophic-volta-23` state no length (tested).

**3. Per-vowel length, exact, in quavers.** The test's oracle takes, for each place k, only the source bars `render.bars` gives place k, reads them through `verseView(readingScore, render.verses[k-1])` and its own resolvers, and sums `aggregatePhonation` per vowel. It equals the new path exactly on all three fixtures. Before and after:

| Fixture | Today | After |
|---|---|---|
| `strophic-repeat` | ɑ 16, e 2, ɛ 18, i 32, ɨ 4, o 24, u 12, ʌ 4 (sung 112) | ɑ 24, e 8, ɛ 22, i 44, ɨ 6, o 36, u 14, ʌ 6 (sung 160) |
| `strophic-stacked` | ɑ 8, e 2, ɛ 4, i 12, ɨ 2, o 16, u 2, ʌ 2 (sung 48) | ɑ 14, e 6, ɛ 12, i 26, ɨ 6, o 40, u 2, ʌ 6 (sung 112) |
| `strophic-volta-23` | ɑ 16, e 2, ɛ 10, i 26, ɨ 6, o 32, u 6, ʌ 6 (sung 104) | ɑ 8, e 10, ɛ 14, i 22, ɨ 6, o 36, u 2, ʌ 6 (sung 104) |

`strophic-volta-23` keeps its length; only its vowels move, as Fable predicted.

**4. Tags.** Tested: the tag in EN ("6 · verse 2") and FR (« 6 · couplet 3 »), none in place 1; a finding on `m5-1-4~v2` reads "6 · verse 2" and on `m5-1-4` reads "6"; the first note outside the range in a later pass reads « 4 · couplet 3 »; key passages carry "· verse 2" and "· verse 3" on their last bar only; the passaggio bars are each printed number once, untagged; an untrusted bar sung in three passes lists as `['6']` (it lists `['6', '6', '6']` without the change, checked by reverting it).

**5. MELODY byte-identical.** `strophic-byte-baseline.test.ts` passes unchanged. It excludes the strophic fixtures, so the lane pinned them: `melody/strophic-melody-unchanged.test.ts` hashes `paginateMelody`'s pages for all ten strophic and repeat fixtures, EN and FR, with the hashes taken on the base `73a637dc` by the same call. All twenty match.

**6. Gates.**

| Gate | Base `73a637dc` | Lane |
|---|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings in 5 files | 0 errors, 12 warnings in 5 files |
| 4, `pnpm --filter @ilya/web test` | 389 files; 7287 passed, 5 skipped (7292) | 391 files; 7314 passed, 5 skipped (7319) |
| 5, `pnpm --filter @ilya/score-parser test` | 47 files; 924 passed, 5 skipped (929) | 47 files; 924 passed, 5 skipped (929) |
| `node scripts/ratchets.mjs` | OK | OK, no ceiling raised |

Gate 4, +27: `insights/sung-reading.test.ts` 17 and `melody/strophic-melody-unchanged.test.ts` 10. Gate 5 does not move: no score-parser file changed. The ratchet's module rule refuses `insights/` importing `melody/`, which is why done-when 5's test lives in `melody/`. `InsightsPane.svelte` is 651 of a 668 ceiling; the lane leaves lowering the ceiling to the desk, as lane 111 did. Playwright: not run; no spec was changed and no selector the specs use moved.

**Lane 114 overlap.** This lane does not touch `strophic-byte-baseline.json` or its test. Whichever lane merges second takes `origin/Shane` first and re-runs `strophic-byte-baseline.test.ts`; this lane's own strophic hashes are in its own file and do not collide.

**7. Pictures.** In `docs/sessions/report-cloud-lane-115-a9-insights-by-verse_r1_2026-12-07/` and `/mnt/project-files/lane-115/`. Shot from a base dev server and a lane dev server, `strophic-repeat.musicxml`, a stored bass voice (range G2 to F3, tessitura A2 to D3, primo C3, secondo E3; the voice line is read an octave lower, so the song sounds C3 to A3). INSIGHTS ran to three pages in both trees, so there are three per run:

- `before-insights-p1`, `p2`, `p3`, `-en-desktop` and `-fr-desktop`.
- `after-insights-p1`, `p2`, `p3`, `-en-desktop` and `-fr-desktop`.
- `after-verse-tagged-item-en-desktop.png` and `-fr-desktop.png`: the key line with "· verse 2" and « · couplet 2 ».
- `after-insights-p1`, `p2`, `p3`, `-en-phone`.

**8. Further figures the brief asks for.**

- **Comments that differ only by verse** (r1 said 0 of 0 with the bass voice, which earns none; the desk asked for a voice that earns them). MEASURED, 2026-12-08:
  - **A declared type with its starting profile earns no comment on any type** (bass, baritone, tenor, mezzo-soprano, soprano; scratch probe through the pane's chain). Why, SOURCED: a starting profile has no typed passaggi, so a note's `toSecondo` is never set (`comments.ts:175` sets it only from a secondo). Then `firesSustained` returns false at `comments.ts:222`, `firesTurning` at `:242`, and `isTreble` returns undefined (`:112-114`), so `firesClosedU` returns false at `:251`.
  - **A typed voice earns them.** A grid over bass, baritone, and tenor, with the e2e formants of `insights-page.test.ts`, secondo from A2 to C5, primo 3 to 5 semitones under it, found comments only with a secondo from F♯4 to A♯4. Every such voice shows the same two.
  - **Shot in the app:** a stored tenor, range F3 to C♯5, tessitura A3 to F4, primo D4, secondo G4, the voice line read as written. **INSIGHTS shows 2 comments; 2 of 2 differ only by verse:** "m. 6 · A4 · [ɛ]" (verse 1) and "m. 6 · verse 3 · A4 · [ɛ]", the same note, the same comment (turning), and the same vowel. Their first paragraphs are word for word the same. Their second paragraphs open differently ("You can also come at it differently. One thing to explore is …" and "There is another way in. Consider …"): the page's own rotation of lead-ins, not the verse. Verse 2 sings [o] on that note (an un-open vowel for this comment), so it earns none. The base, with the same voice, shows 1 comment, "m. 6 · A4 · [ɛ]". The reading list under "Further reading" lists each of the two again, tagged the same way. Nothing merged, as the brief says.
  - Pictures: `comments-tenor-before-insights-p1-en-desktop.png`, `comments-tenor-after-insights-p1-` and `p2-`, `-en-desktop` and `-fr-desktop`, and `comments-tenor-after-verse-tagged-item-en-desktop.png` and `-fr-desktop.png` (the tag « mes. 6 · couplet 3 · A4 · [ɛ] »).
- **The key search's time on `strophic-repeat`** (`suggestKeys`, the bass-ish profile of the test file, `facts: null`, 41 runs after 5 warm-ups, median): before 4.12 ms and 6.83 ms in two runs, after 4.27 ms and 4.03 ms. The difference is inside the noise of this container; the search did not get measurably slower.

## Left alone (step 6)

- The notated score MELODY draws for a one-verse song; the Loupe; TEXT; the key search's own logic. It receives the new score and an optional `verses` for naming bars and splitting passages at a verse; nothing else in it changed.
- MELODY's box, which still builds its watch list for verse 1 over the notated score (`MarkupPane.svelte:743`), and MELODY's key ruler, which searches `scoreInPerformanceOrder(printedReading)` (`transposition-ruler.ts:310`). After this lane the two documents can disagree on a strophic song, against "one set of gates for both documents" (`insights.ts:282`). Not fixed here; for the desk's QUEUE row.
- A repeat marked for more passes than there are verses. MEASURED by the lane: `strophic-repeat` with `times="4"` on its backward repeat is 232 quavers elapsed through today's chain, and 184 after (`render.score` 184 too). The fourth pass is dropped, as MELODY drops it; INSIGHTS falls from four passes to three. Stated, not fixed.

## Not measured or not covered

- The B1 class (a repeat left drawn inside `render.score`): the chain handles it by construction (the second `scoreInPerformanceOrder`), but the lane built no synthetic fixture for it; Fable's figures stand unverified here.
- Playwright suites, desktop and phone.
- French copy is unchanged; the FR picture shows « couplet » from the ratified `markup.verseTag`.

## After taking Shane `9ccad1ea` (2026-12-08)

The desk asked the lane to merge `9ccad1ea` (lane 113 shipped) and re-run everything. The merge was clean: no conflict, and no file of this lane's changed on `Shane`. **The i18n key count needed no change.** This lane adds no key, and `i18n.ts:19` reads "This file holds 1,377 keys" on the merged tree; `i18n-index.test.ts` passes.

| Gate, on the merged tree | Result |
|---|---|
| 3, `pnpm --filter @ilya/web check` | 0 errors, 12 warnings in 5 files |
| 4, `pnpm --filter @ilya/web test` | 392 files; 7353 passed, 5 skipped (7358) |
| 5, `pnpm --filter @ilya/score-parser test` | 47 files; 924 passed, 5 skipped (929) |
| `node scripts/ratchets.mjs` | OK, no ceiling raised |
| `strophic-melody-unchanged.test.ts` and `strophic-byte-baseline.test.ts` | pass, unchanged |

Gate 4 is the merged base's count plus this lane's 27 new tests (7326 + 27).

**Playwright.** The lane changed no spec. It ran the INSIGHTS specs on both projects:

- Phone, `e2e-phone/insights-label.test.ts` and `insights-links.test.ts`: 9 passed.
- Desktop, `e2e/insights-page.test.ts`, `insights-key-lines.test.ts`, `insights-links.test.ts`, and `insights-no-score.test.ts`: 58 passed, 2 failed. Both fail on `Shane` `9ccad1ea` as well, each re-run there alone:
  - `insights-key-lines.test.ts:780` (the docked ruler at 390 px): `expect(received).toBeGreaterThan(expected)` on the lane and on `Shane`, the same assertion.
  - `insights-page.test.ts:224` (the passaggio names): fails at `:243` on both. INFERENCE from the code: each case opens `browser.newContext({ viewport })` with no `storageState` (`:226`, `:241`), so the welcome sheet covers the app and `textarea.text-input` is never found. On the lane the 45 s wait ran out first; on `Shane` the 60 s test timeout ran out first. This lane's earlier memory notes record both as failing on earlier bases too.
