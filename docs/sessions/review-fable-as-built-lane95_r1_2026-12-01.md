# Fable: the as-built read of lane 95

r1, 2026-12-01. Read-only. I wrote nothing to any repository, ran no gate, no test, no install, and no build. Every line cited was read in this run with `git show <sha>:<path>`: lane 95 at `4ea02323`, its base (lane 93's tip) at `ab6d62a7`, `Shane` at `8ccb7a8b`. "Read, not run" marks a conclusion reached by reading.

## Verdict

**MERGE WITH FIXES. One blocking fix, in the new test's types, one line.** The fix to the carried word's place is right and complete at every counting site. The merge also lands lane 93's carrier, whose one blocking finding this lane closes.

## Blocking fix: the new test hands `applyUnderlay` a page with no `ms`, which is a type error (read, not run)

- `seatPage` returns `Omit<UnderlayPage, 'ms'>` (`apps/web/src/lib/omr/underlay-page.ts:242`), and `ms` is required on `UnderlayPage` (`underlay-page.ts:204`).
- `applyUnderlay` takes `readonly (UnderlayPage | null)[]` (`apps/web/src/lib/omr/underlay-song.ts:90`).
- The new tests pass `seatPage`'s result as it stands: `applyUnderlay([page], [seated])` at `apps/web/src/lib/omr/carried-words-ingest.test.ts:241`, and `[first, second]` at `:253`.
- The tree's own precedent adds the field by hand at exactly this hand-off: `underlay-page.test.ts:193` and `underlay-extender.test.ts:147`, both `{ ...page, ms: { prepare: 0, read: 0, seat: 0 } }`. My review of the brief said the same ("with `ms` added", B1).
- `apps/web/tsconfig.json` extends the generated SvelteKit config and names no `include` or `exclude`, and the check script is `svelte-check --tsconfig ./tsconfig.json` (`apps/web/package.json`, `check`). Vitest does not type-check, so gate 4 passes with the error in place.

**Why it blocks.** Lane 93 reported the type check at 0 errors. The lane 95 brief asked for gates 4 and 5 only, and the report gives no type-check figure. By reading, the web check gains two errors, and Dann meets them at the ship.

**The fix.** `carried-words-ingest.test.ts:232`, the `seatedPage` helper: return `{ ...seatPage(...), ms: { prepare: 0, read: 0, seat: 0 } }`. One line, no production code.

**What settles it.** One run of the web check on the lane. If it reads 0 errors, I am wrong about the check's scope (the generated include list is not in the repository, so that link is NOT ESTABLISHED by reading), and the verdict becomes MERGE.

## 1. The fix at each counting site

The invariant after the change, in one sentence: `at` is the number of words before the carried word where a word counts one plus its no-break spaces, on the writing side and the reading side alike; `given` is the raw word count on both sides of the guard.

| Site | After the change | Holds |
|---|---|---|
| `underlay-words.ts:148`, `:160`, `:162`, `:183` | Untouched by the lane. Page-level `at` is `words.length`, raw. | Yes |
| `underlay-song.ts:128-137` | `weight` is 1 plus the U+00A0 in every syllable's text (`:128`). `at` is `weighted` (earlier pages) plus the weights of `page.words.slice(0, c.at)` (`:134`). `given` adds `page.words.length`, raw (`:135`). A piano-alone or unread page adds to neither (`:133`). | Yes |
| `carried-words.ts:68-70`, guard at `:81` | Untouched logic. `countLyricWords` counts one per `single` or `begin`; compared with raw `given`. | Yes |
| `ingest.ts:185` | Untouched. Carries `at` unchanged. | Yes |
| `vowel-resolver.ts:345-357` | Comment only (the diff changes `:339-342` and nothing else). `before += 1 + (w.raw.split(NBSP).length - 1)` at `:353`. | Yes |

`page.words` at `:134` is the same array `c.at` indexes: `seatPage` returns `words` and `leftOut` from one `sewWordsAndLeftOut` call with nothing between (`underlay-page.ts:428`, `:434`). The one writer of U+00A0 into a unit is still `underlay-clitics.ts:128` (I repeated the search over `apps/web/src/lib/omr` on the tip; the other hits are the constant at `:60`, the import and use in `underlay-song.ts:34`, `:128`, and comments). A double fold («в с силах», `underlay-clitics.ts:140`) weighs three on both sides.

## 2. The weighting inside the page

**Necessary, correct, and not a departure.** `c.at` is raw (`underlay-words.ts:160`, `:162`), so with the fold on the carried word's own page the cross-page offset alone leaves it one early; the one-page test is that case. My review of the brief asked for exactly this (B3: "every no-break space in every word that stands before the carried word in the song, earlier pages included"); r2 of the brief narrowed the wording, and the lane built the wider, right reading. `given` stays raw (`underlay-song.ts:135`, `:148`), and the test's own `marked.line` assertion (`carried-words-ingest.test.ts:243`, `:255`) shows the guard passing on a song with a fold.

## 3. Does the test catch the fault

**Yes, by reading.** Both tests route `seatPage` to `applyUnderlay` to `joinPages` to `markCarriedWords` to `lyricsOf` (`:235-244`, `:248-256`); neither passes `at` or `given` by hand. The three preconditions stand before the text in each (`:237-239`, `:250-252`). Traced on the base: one page, `at` 2 raw, arrival `before` 2 after «в мир», so `2 <= 2` puts «ах» before «дом», which is the string the lane printed. Two pages: raw 1 + 1 = 2, same result; with the fix 2 + 1 = 3.

**One weakness, not blocking.** The one-page precondition is `toBeGreaterThanOrEqual(2)` (`:239`) and names no text. If the seater left out «ты» in place of «ах», the test would still fail as built and pass as fixed, so it cannot pass with the fault intact; it would only be exercising a different word than its title says. Amendment: assert `carried[0].text` is `ах` and `at` is exactly 2.

**Not built:** my N2 (two folds before the word; an enclitic fold). Both follow from `:128` by reading. Not blocking.

## 4. The other half of the seam

`carried-words-ingest.test.ts:169-174` is unchanged and still passes by reading: it writes the field by hand with `at` 3 over four `<lyric>` words, the arrival fuses «в» into «мир», and `before` reaches 3 after the fused pair. The compensation line is untouched, now at `vowel-resolver.ts:353` (one comment line moved it from `:352`). Nothing was traded: the arrival's fold is counted on the reading side only, the reader's on both.

## 5. The report against its lines

All substantive claims hold. Line slips, none changing a result:

- "`carried-words.ts:66-68` and the guard at `:79`": on the tip, `countLyricWords` is `:68-70` and the guard is `:81` (the lane's own comment added two lines).
- "`isCarriable`, `carried-words.ts:101`": `:102`.
- "`vowel-resolver.ts:345-355`" and "the compensation at `:352`": `:345-357` and `:353`.
- The report's header says "written 2026-12-02"; its file name says 2026-12-01.
- "26 of 26": 26 `it(` calls by static count. Confirmed as a count, not as a run.

Confirmed as written: `underlay-words.ts:148`, `:160`, `:162`, `:183`; `ingest.ts:185`; `underlay-clitics.ts:128`; "comment only" for `vowel-resolver.ts`; nothing under `docs/memory/` touched.

Comment left stale, not blocking: `carried-words.ts:33` still says "`at` words of the reading stand before it" with no mention of the weighting the header at `:11-13` now states.

## 6. Forbidden things

None found, over the whole merge (`0ab7d1fd` to `4ea02323`): no diff in `apps/web/src/routes/+page.svelte` (5,533 lines on the tip), `packages/score-parser/src/types.ts` (1,000), or `scripts/ratchets.json`; no `.bak`; no singer-facing string and no French. Lane 95 itself touches four source files and its report. `underlay-words.ts` and `writeLyrics` are outside the lane's diff, so no path that writes text to a note changed and `CONTRACT.md` section 0.1 is not engaged. `at` reaches only words with `slots: []` and `cells: []` (`ingest.ts:185`).

The merge into `Shane` at `8ccb7a8b`: `git merge-tree --write-tree` returns `b06a8f47`, exit 0. Confirmed.

## 7. The gate figures

- **Gate 4, `7105 passed | 5 skipped (7110)`, no scipy: comparable with one figure on record.** Lane 93 measured 7103 without scipy on the same base (`docs/memory/QUEUE.md:23`, "7001 to 7103"). 7103 plus this lane's two tests is 7105. It reconciles.
- **Gate 4 on the tree Dann will ship: NOT ESTABLISHED.** `Shane` at `8ccb7a8b` holds lane 94 (measured `7019 passed | 1 skipped (7020)` with scipy, `QUEUE.md:15`). The derived figure for the merge is 7019 + 102 + 2 = `7123 passed | 1 skipped (7124)` with scipy. That is arithmetic, not a measurement. Measuring it costs one gate 4 run on the merged tree: about 11 minutes by the earlier memo's 655 to 661 seconds, and roughly half of that Sonnet memo's 76,150 tokens.
- **Gate 5, `913 passed | 5 skipped (918)`:** equal to the baseline recorded on Dann's Mac (`docs/memory/STATE.md:7` cites it through the floor). Whether its five skips depend on scipy is NOT ESTABLISHED; the equal figures on both machines suggest not, which is an inference.
- **Gate 3 (the web check): not run by the lane, not reported.** See the blocking fix.

## What I could not establish

- Anything by execution, including the type error.
- Whether «Средь шумнаго бала случайно,» has the failing shape.
- Whether the arrival's undrawn syllables (`vowelless-fold.ts`) can remove a whole word and move a later carried word; carried over from my earlier read.
- What a singer sees in the running app.

## Still owed from the lane 93 read, unchanged by this lane

A left-out unit that itself holds a fold fails `isCarriable` (`carried-words.ts:102`) and stays out of her Lyrics; a FAR word enters her Lyrics unmarked, which is Dann's ruling to make; the console line at `ingest.ts:184` misdescribes a Cyrillic unit with a no-break space.

## Terms

"Reader fold" and "arrival fuse" are my coinages from the earlier read. "Weight" and "weighted" are the lane's. The rest are the tree's.
