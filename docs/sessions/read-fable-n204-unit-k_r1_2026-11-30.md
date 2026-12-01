# Read: N.204 phase 1b, unit k, `apps/web/src/lib/omr/`

Fable 5.2, 2026-11-30. Tree: `Shane` at `f277288c` (my own `git --no-optional-locks rev-parse`), working tree carrying `docs/memory/STATE.md` modified and two untracked briefs, nothing in this unit. Nothing was written to the tree. Scratch scripts live in `/tmp/unitk/` on the bridge, outside the clone.

Filed verbatim by the Opus desk from Fable's hand-back, 2026-11-30 23:5x.

result: Unit k read whole (47 files, 8,740 lines); two blockers against one vowel per note, both confirmed by running the code; 44 findings in all.

## 0. What was read, and how claims are marked

- **All 47 non-test `.ts` files, whole**, 8,740 lines and 405,458 bytes by my own count. `tuplet-digit-templates.json` (299,455 bytes, data) was sampled at its head only. The 43 test files were not read; I grepped three of them for one pinned behaviour.
- Read first, in full: plan r10 sections 1, 2, 3, 4, 4a, 5b, 6, and step 4's four questions; `OPEN.md` "WHAT ILYA DOES FOR A SINGER: THE MODEL"; `CONTRACT.md` sections 0.1 and 0.2.
- **"ran"** marks a claim settled by executing the unit's own modules under `tsx` on the bridge. Every run used constructed input. **No live scan read was made**, so every statement about how often something happens on a real page is NOT ESTABLISHED.
- Line numbers are file-relative and were read this session.
- Terms: "write seam" is mine (the point between `seatPage`'s result and `writeLyrics`). "Arrival seam" and "re-deal" are adopted from `score/ingestion/vowelless-fold.ts:1-20`.

## 1. The three orientation faults, as the tree has them

1. **`metre-windows.ts:44`, `grey < 140`: not in this tree.** Line 44 closes `StaffBoxLike`. `staffIn` takes page-derived levels (`metre-windows.ts:72-75`, `:241`). Ran on a synthetic page, paper 224 and lines 178: the staff is found. The fixed 140 survives as `GLYPH_INK` (`:66`) for bar lines, and on the same page 0 of 3 bar lines are found (ran). That half is `QUEUE.md` row 218.
2. **`homr-reader.ts:393-395`: confirmed by reading.** `pass` returns on any page error other than `not_music` (`:343-349`), and `read` answers `ok: false` whatever earlier pages gave (`:393-395`).
3. **`underlay-units.ts:79-85` and `underlay-recognize.ts:51-56`: superseded.** Letter boxes are kept (`underlay-recognize.ts:83`) and a piece is placed at its own vowel's ink (`underlay-units.ts:120-130`, `underlay-tokens.ts:79-93`). The letter share remains as the fallback (`underlay-units.ts:126`, `:130`; `underlay-tokens.ts:94-96`), which is still "an arbitrary proportion" in section 0.2's words. `CONTRACT.md` section 0.2 cites lines that now hold other code.

## 2. Blockers: one vowel per note

Both write two or more vowels under one note. `CONTRACT.md` 0.1: "The check that refuses a vowelless syllable refuses a many-vowel one too, with a test", and "enforced in code, not counted".

**K-B1. `sewWords` folds an unseated syllable's letters into a seated neighbour.**
- Anchor: `underlay-words.ts:119-137` (unseated branch), `:139-141` (held text prepended). The file's header states it as intent (`:84-90`: «ны-» then «е» gives «ные»).
- Path to the note: `seatPage` returns the words (`underlay-page.ts:423`), counts the breach (`:426-428`), and `applyUnderlay` writes them (`underlay-song.ts:118`) through `writeLyrics` (`underlay-words.ts:203-228`). Nothing between refuses.
- Ran: three tokens «доб-», «ры-», «е» over two free notes write `доб`, `рые`. One token «ны-» with no note, then «е», writes `ные`. `stats.counted.breaches` names each as `many-vowels`, and the write proceeds.
- **What a singer meets (ran, through `foldVowelessSyllables` on the parser's output):** `["доб","рые","лю","ди","там","где","я","был"]` becomes `["доб","ры","е","лю","ди","там","где","я"]`, with «был» in `overflow`. One surplus token moves every later syllable of the verse one note to the right, and the last syllable leaves the notes. Section 0.1's order of evidence says a scan "never cascades silently".
- When it arises: whenever a system has more syllable tokens than free notes and the surplus sits inside a hyphenated word (`underlay-seat.ts:24-27`). A note homr missed is one cause. Frequency on real pages: NOT ESTABLISHED.
- Pinned as intended behaviour by `underlay-words.test.ts:131-137`, `:149-150`, and `:353-360` ("though it holds four vowels").
- The instrument misses it: `manyVowelsMerged` counts only two tokens seated on one note (`underlay-counts.ts:55-75`), which `monotone` never produces (`underlay-seat.ts:29-30`), so the console's "merge(s) refused" read 0 in every run while the breach stood.

**K-B2. A two-vowel token the engine cannot cut is seated whole.**
- Anchor: `cutUnits`, `underlay-units.ts:86-98` (`mismatched`); `assertVowelPerNote`, `assert-vowel-per-note.ts:56-65`, which refuses `vowelless` and `stray` and has no many-vowel case.
- Ran: «моя» with a cut that returns nothing, and «люблю» with a cut that throws, are each written whole on one note.
- At arrival: `vowelless-fold.ts:37-41` says where the engine's pieces do not serve, the token "keeps its one note" and is counted. Read, not run with the real engine. How often the real `syllabify` mismatches: NOT ESTABLISHED.

**Common cause, and the repair.** The scan path's many-vowel check "reports; it changes nothing" (`vowels-per-note.ts:5-6`), and its only reader is one console line (`underlay-reader.ts:66-75`; grep found no other consumer). Refactoring by name: this is a behaviour change, tier 4, not a refactoring. Recommendation: refuse at the write seam. A syllable of two vowels or more is not written; the unseated letters stay out of the neighbour's text; the system's bars go to the existing banner (`unreadBars`, `underlay-song.ts:107`, `:124`) so the singer is told which bars to check. Alternative: write nothing for that system. Risk: fewer words reach the page on a damaged system. Proof: new tests on `seatPage` asserting no written text holds two vowels; the three pinned tests change on purpose; the behaviour baseline's scan family re-captured.

## 3. Behaviour defects (tier 4), ranked by what a singer meets

| # | What she meets | Anchor | Status |
|---|---|---|---|
| D1 | Every later syllable one note late after one surplus token | K-B1 | ran |
| D2 | Two vowels under one note stay on the page | K-B2 | ran, constructed |
| D3 | A three-page song gives nothing when one page errors | `homr-reader.ts:343-349`, `:393-395` | read |
| D4 | The whole song is refused when the tuplet digit templates fail to load | `homr-reader.ts:219` inside the `try` at `:415-426` | read |
| D5 | On a pale scan, a metre change after a bar line is never seen | `metre-windows.ts:66`; row 218 | ran, synthetic |
| D6 | On a pale scan, printed tuplet numbers are never looked for, so homr's rhythm stands | `tuplet-number.ts:69`, `:83-87`, `:105`, `:505` | ran: `staffSpace` null. I found no QUEUE row for it |
| D7 | On pale lyric ink (grey 128 or lighter), the row is not deskewed or scaled for the reader | `underlay-frame.ts:122`, `:295-302`, `:385-393`, against the page-relative cut at `underlay-rows.ts:60`, `:98` | ran: scale 1 |
| D8 | A photograph whose staff space is outside 8 to 70 pixels gets no tuplet look; outside 8 to 60, no staff | `tuplet-number.ts:74-77`, `:92`; `metre-windows.ts:144`; `homr-reader.ts:180` (640 px) | read. The 400 dpi assumption is `scan.ts:10-11` |
| D9 | A link carrying `?extender=a` or `?looks=off` stores a different seating under the same stamp, kept until the next stamp change | `underlay-switch.ts:17`, `:27-29`, `:39-42`; `underlay-client.ts:75-76`; `restore.ts:41-43`, `:53` | read |
| D10 | A word loses consonants: a vowelless fragment is dropped on the scan path, where the arrival seam would fuse it | `underlay-page.ts:340-341`; `underlay-clitics.ts:36-39` admits the two paths differ | read. A contradiction between two homes of one rule |
| D11 | Punctuation read as its own box is lost | `underlay-words.ts:105` | read |
| D12 | The wait never ends if a worker or the reader hangs | `metre-client.ts:47-59`, `homr-reader.ts:408`, `:417`: no timeout | NOT ESTABLISHED that a hang occurs |
| D13 | The banner names the wrong bars if homr's `number` attribute is not its position | `underlay-prepare.ts:139-140` against `join-pages.ts:558` | NOT ESTABLISHED on real output |

Already rowed and confirmed in passing: row 226 (`voiceBoxes`, `metre-model.ts:93-111`). Its regex `<part\b` also matches `<part-list>` (ran); it works because the first `</part>` still closes the first part.

Not a defect, checked: a vowelless clitic stranded at a system's end is dropped (ran). By Dann's own rule the print keeps clitic and host under one note, so this is a reader artefact.

## 4. Structural findings

Each row: anchor; smell; refactoring; tier; risk; proof.

| # | Anchor | Smell | Refactoring | Tier | Risk | Proof |
|---|---|---|---|---|---|---|
| S1 | The folder: 47 files, four subsystems told apart by filename prefix | Flat module, no boundary | Move to `metre/`, `underlay/`, `rhythm/` at step 7's direction | 2 | Import churn in 43 tests | `tsc`, unit tests, baseline |
| S2 | `assert-vowel-per-note.ts`, `vowels-per-note.ts`, `VOWEL` (`underlay-units.ts:24`), imported by `score/slot-pieces.ts:20`, `score/ingestion/vowelless-fold.ts:68`, `text/poem-join.ts:48`, `syllable-utils.ts:14` | The whole app's rule housed in the scan reader | Move Module to the seating's home; one vowel class with `vowel-resolver.ts:159` | 2 | Low | The equality test in `underlay-units.test.ts` becomes unneeded |
| S3 | `seatPage`, `underlay-page.ts:237-430` | Long Function, 194 lines, one closure | Extract Function: read rows, choose the reading (slur and extender gates), seat, summarize | 3 | The gates are order-sensitive (`:271-273`, `:329-331`) | `underlay-page.test.ts`, `underlay-integration.test.ts` |
| S4 | `UnderlayStats`, `underlay-page.ts:117-169`; formatters `underlay-reader.ts:66-109`, `:173` | A measurement log threaded through the seating; one reader, the console | Extract Class (a seat log) with its formatter | 2 | Desk loses a console field if mis-moved | Snapshot of the console line |
| S5 | `underlay-switch.ts:19-42`; `underlay-extender.ts` arms a and b; `underlay-page.ts:294-295`, `:364-380`, `:396-399`; `band-strip.ts:20-28`, `:76-159`; `NO_INK_SHARE_MAX = 0` "NOT MEASURED" (`underlay-page.ts:91`) | Measure-only switches in the product path | Remove Flag Argument, Remove Dead Code | 1, after the desk rules each measure closed | An instrument is lost | Baseline unchanged with no query |
| S6 | `omrStarted` (`homr-reader.ts:464-466`), `lookForTupletNumber` and `Looked` (`tuplet-number.ts:546-555`, `:62-67`), `holesOf` (`tuplet-digits.ts:49-51`), `rowWords` (`underlay-tokens.ts:138-140`), `prepareSystem` (`underlay-prepare.ts:261-264`), `isCyrillicVerse` (`vowels-per-note.ts:68-70`) | No production caller (ran: sweep of `apps/web/src`) | Remove Dead Code | 1 | Unit t must confirm what their tests prove | `tsc`; tests removed with them |
| S7 | Seat rules `nearest` and `order` (`underlay-seat.ts:236`, `:247-264`), `Seat.shared` (`:153`, `:288`), `oneToANote` (`underlay-words.ts:61-71`), `manyVowelsMerged` | Unreachable in production: one caller passes `'monotone'` (`underlay-page.ts:399`, ran grep) | Remove Dead Code, or move the two rules to a test helper | 1 | The harness cross-check tests use them | Unit t |
| S8 | 160 exported names with no non-test user outside their own file (ran) | Surface cannot be read from `export` | Narrow exports; test through the public function | 1 | Test rewrites | `tsc` |
| S9 | `triplets.ts:93-107` and `metre-witness.ts:78-90` | Duplicate rational arithmetic | Extract Module | 2 | Low | Existing tests |
| S10 | `GreyPage` (`tuplet-number.ts:47`), `Grey` (`metre-windows.ts:31`), `Band` (`metre-reader.ts:23`), `GreyBandLike` (`underlay-rows.ts:35`); decoders at `homr-reader.ts:157-177`, `metre.worker.ts:33-41`, `underlay.worker.ts:59-67` | One type four times, one decoder three times | Extract one type and one `decodeGrey` | 2 | Low | Worker tests |
| S11 | `metre-client.ts:18-59`, `underlay-client.ts:18-51` | Duplicate worker client | Extract Function, generic over request and reply; add the timeout of D12 | 2 | Low | Client tests |
| S12 | First part of a MusicXML text: `join-pages.ts:156-177` (by `score-part` id), `metre-model.ts:94`, `underlay-prepare.ts:128-131`, `:188-191`, `underlay-words.ts:164`, `:206-210`, `extend-convention.ts:71` | Five homes, two definitions | One `firstPartOf` | 2 | The id and document-order definitions differ | A fixture whose parts are out of list order |
| S13 | MusicXML edited by ad hoc regex in seven files; `childElements` exists (`join-pages.ts:82-135`) | Duplicated parsing | Extract Module from `join-pages.ts` and reuse | 2 | Medium | `omr/fixtures/*.musicxml` |
| S14 | `metre-windows.ts:27-28` imports `paperTone` and `toneAt` from underlay files; `underlay-band`, `-below`, `-prepare` import staff geometry from `metre-windows` | The file is shared staff geometry under a metre name | Extract `staff-lines` and `ink` modules | 2 | Low | Tests |
| S15 | `kept-bands.ts:14-130` (stored shape) and `:132-227` (Loupe placement) | Two responsibilities; a view's logic inside the reading | Extract Module to the Loupe | 2 | Low | `kept-bands.test.ts` split |
| S16 | `band-strip.ts:54-74` used by `score/loupe-print.svelte.ts:17`; the rest is the measure | Two responsibilities | Split; then S5 | 2 | Low | Tests |
| S17 | `banner-bars.ts:17-34` and `score/ingestion/ingest.ts:125-132` | The banner's list grammar twice, with EN and FR words outside `i18n.ts` | One home | 2 | A ratified string: change text and pin together | Equality test of the two outputs first |
| S18 | `wait.ts:65-76` returns CSS variable names; `scan.ts:19` and `restore.ts:19` import `score/reading-wait.svelte`, which imports `omr/wait` and `omr/homr-reader` (`reading-wait.svelte.ts:11`, `:13`) | Import cycle between `omr` and `score`; view tokens in the reader | Move `wait.ts` beside the wait's state; pass `wait` in (it is already a parameter, `scan.ts:79`) | 2 | Low | Tests |
| S19 | `scan.ts:81-100` and `restore.ts:90-111`; the kept reading built at `scan.ts:99` and `restore.ts:60` | Duplicate orchestration | Extract Function | 2 | Low | `scan.test.ts`, `restore.test.ts` |
| S20 | `read`, `homr-reader.ts:354-439`; singleton made at import (`:444-461`) | Long Function; retry logic interleaved with assembly | Extract `startRecognizer` and `assembleSong`; D3 lands here | 3 | The WebGPU retry is subtle | `homr-reader.test.ts` |
| S21 | `rewriteMeasure` takes seven parameters, two of them booleans (`join-pages.ts:212`); `InForce` is mutated across three functions (`:185-199`, `:213-216`, `:257-278`, `:326-351`) | Long Parameter List; hidden temporal coupling | Introduce Parameter Object; return the new state | 3 | High: the join is the reading | `join-pages` tests and fixtures |
| S22 | `completeTriplets`, `triplets.ts:290-434`; its own grace and chord tests (`:301`, `:303`, `:425`) beside `note-kinds.ts:25`, `:28` | Long Function; duplicate predicate (`<chord\s*\/>` and `<chord[\s/>]` differ) | Extract Function; Substitute with `note-kinds` | 3 and 1 | The two regexes are not equal | `note-kinds.test.ts` pattern |
| S23 | `markWords`, `tuplet-number.ts:133-348`, 216 lines | Long Function | Extract Function, six pieces | 3 | Low: pure | `tuplet-number` tests |
| S24 | Loops flood twice: `tuplet-number.ts:366-394`, `tuplet-digits.ts:54-87` | Duplicate algorithm | `shapeOf` calls `loopsOf` | 1 | Low | Tests |
| S25 | `underlay-reader.ts:149-152` | Each look scored twice | One pass | 1 | None | Tests |
| S26 | `String((err as Error)?.message ?? err)` at `homr-reader.ts:278`, `:356`, `metre-client.ts:56`, `metre.worker.ts:58`, `underlay.worker.ts:81`, `scan.ts:41`, `path-choice.ts:61`, beside `describeError` (`underlay-reader.ts:47-63`), written because that idiom prints "undefined" | Duplicate idiom with a known fault | Move `describeError` to a shared home | 1 | None | Tests |
| S27 | Bitmap not closed on early exits: `homr-reader.ts:164`, `:167`; `metre.worker.ts:36`; `underlay.worker.ts:62` | Resource leak | `try/finally`, as `band-strip.ts:41-51` does | 1 | None | None needed |
| S28 | Each page is decoded and `staffIn` run in the metre worker (`metre-model.ts:138`), the underlay worker (`underlay-prepare.ts:216`), again for a second look (`:288`), and the page decoded once per tuplet question (`homr-reader.ts:159`, `:230`) | Repeated work; the file says so (`underlay-prepare.ts:12-15`) | One decode and one staff pass per page | 3, performance | Worker protocol changes | Time per page: NOT MEASURED |
| S29 | `underlay-page.ts:141-144` documents `counted` and sits over `extenders`; `metre-witness.ts:50` documents `MetreSeen` and sits over an import; `underlay-client.ts:6-8` has an unclosed sentence | Misplaced comment | Move | 1 | None | None |

## 5. The paragraph a developer needs

`omr/` turns a scanned or photographed song into one MusicXML string with the words under the notes. `scan.ts` is the door: it rasterizes, calls `homr-reader.ts`, and hands the result to ingestion as a file. `homr-reader.ts` is the only importer of the vendored `homr-web`; it reads one page at a time, and while homr reads, two workers look at the same page image: the metre reader (`metre-*.ts`, a small network that reads printed time signatures) and the underlay reader (`underlay-*.ts`, which finds the lyric band, frames each text row, reads it with tesseract.js in the page's thread, and seats syllables on homr's note positions). The words are written into each page's MusicXML before `join-pages.ts` joins the pages, so a lyric rides inside its note. The join works on text, never a DOM; it keeps the voice staff, repairs triplets homr missed (`triplets.ts`, with `tuplet-number.ts` reading printed numbers from the image), and states a time signature only where the reader saw it and the bars add up (`metre-witness.ts`). Everything that locates anything depends on homr's `<!-- imgpos: x, y -->` comment in each note. The result is kept with the song under a version stamp (`stamp.ts`); a different stamp forces one re-read (`restore.ts`). Two facts ride inside the MusicXML as `<miscellaneous-field>` values, the unread bars and the extender marker, and ingestion reads them back. Start at `seatPage` (`underlay-page.ts`) for anything about which syllable sits on which note, and at `joinPages` for anything about bars and rhythm. Most modules are pure and say so; the browser is touched in `homr-reader.ts`, the two workers, the two clients, `underlay-recognize.ts`, and `band-strip.ts`.

## 6. Hidden relationships

1. **`imgpos` is the keystone.** Parsed at `join-pages.ts:439-442` and `metre-witness.ts:116`, used through `placeOf` by `metre-model.ts`, `underlay-prepare.ts`, and `score/old-reader-seats.ts:54`. A replacement reader that gives no note positions breaks metre placement, the underlay, tuplet looks, and the Loupe's bar extents together.
2. **A note's ordinal** is its index among every `<note>` of the first part, rests, grace notes, and chord tones counted (`underlay-prepare.ts:41-42`, `:144`; `underlay-words.ts:196-201`, `:213-216`). Skipped notes stay in the list so no ordinal moves (`underlay-page.ts:289-291`).
3. **Words are written before the join** and survive only because the join copies each note's text unchanged (`underlay-song.ts:22-29`; `join-pages.ts:21-24`).
4. **Underlay seats every note of the first part; the join keeps staff 1 only** (`underlay-prepare.ts:211`, `join-pages.ts:235`). A syllable seated on a staff 2 note is dropped by the join.
5. **Song bars** are the page's own bar plus the count of measures on earlier pages (`underlay-song.ts:86-92`), which must equal the join's numbering (`join-pages.ts:558`); covers are removed first (`homr-reader.ts:399-402`).
6. **Two conventions inside the stored MusicXML:** `ilya-words-unread-bars` (`unread-bars.ts:31`) and `ilya-extenders` (`extend-convention.ts:31`), read by `score/ingestion/ingest.ts`. They are part of the stored format.
7. **The stamp is the cache key.** Any change to what the reader writes needs `UNDERLAY_READER` raised (`stamp.ts:54`), and the measure switches bypass it (D9).
8. **`isContinuation` is the one reader of three flags** (`underlay-seat.ts:116-124`), and `inSlur` means something only after `seatPage`'s gate (`underlay-page.ts:300`, `:356`).
9. **The slur gate here is per system; the typed path's is per song** (`underlay-page.ts:342-348`, naming `score/slur-seat.ts`). Two scopes for one ruling.
10. **Grace, chord, and cue tests are shared with the metre sums** through `note-kinds.ts`, and `triplets.ts` and `extend-convention.ts:85` keep their own copies.
11. **`CONTRACT.md` cites comment lines in this unit:** `underlay-clitics.ts:28-33`, `:36-39`, `:41-48` (still accurate) and `underlay-units.ts:79-85`, `underlay-recognize.ts:51-56` (stale). A comment trim here moves a governance pointer.
12. **Runtime assets by path string:** `/omr/models/` (`homr-reader.ts:56`), `/omr/ort/` (`homr-reader.ts:59`, `metre-model.ts:21`), `/omr/models/metre/` (`metre-model.ts:20`), `/omr/models/underlay` (`underlay-recognize.ts:30`), each filled by a script in `scripts/`. The photo-poem reader borrows the scan reader's tesseract files (`underlay-recognize.ts:36-45`, re-exported at `scan.ts:24`).
13. **The metre network's constants** (`metre-reader.ts:53-72`, `metre-model.ts:31-39`) belong to the model file `metre-a-r6.onnx`; they change only with it.
14. **`wait.ts:68-72` names CSS variables as strings**, so a token rename is not caught by the compiler.

## 7. Comment census

Method: a script counted; the marking is my read.

- **796 comment blocks, 2,693 comment lines of 8,740 (31 percent), and 45 percent of the unit's bytes.** 1,205 lines are file headers. 29 comment lines run past 160 characters, most in `underlay-page.ts`.
- **Passing the test as they stand:** the headers of `join-pages.ts`, `triplets.ts`, `metre-witness.ts`, `path-choice.ts`, `underlay-frame.ts`, and `underlay-seat.ts` curate well: they state the rule, the reason, and the example song.
- **210 lines carry a process label** (row, brief, step, amendment, review). A reader arriving cold cannot resolve "row 181 step 8a". Rewrite in place: keep the reason, replace the label with a path or drop it. No line count change.
- **35 lines carry a dated ruling of Dann's. All stay.**

**False or stale, to correct:**
- `metre-model.ts:13-14` says the network runs in the page's own thread; it runs in the Worker (`metre.worker.ts:5-9`).
- `tuplet-number.ts:124` says five spaces each side; the code and the header say eight (`:142-143`, `:16`).
- The long dash: `underlay-extender.ts:15`, `:32`, `underlay-switch.ts:36`, `underlay-seat.ts:80`, and `underlay-page.ts:396` call it a joint or an extender token; since `underlay-tokens.ts:54-64` it is an empty mark.
- `underlay-counts.ts:11-13` says `oneToANote` joins two tokens into one syllable; it refuses the second (`underlay-words.ts:51-59`).
- `vowels-per-note.ts:33-35` describes a caller using `isCyrillicVerse`; no production caller exists.
- `assert-vowel-per-note.ts:6-13` says every writing path passes through that file; ingestion uses `VOWEL` from `underlay-units.ts`, and the typed path's import is in `score/slot-pieces.ts:20`.

**Marked for removal: 86 lines.** `stamp.ts:34-51` (17, the version history; the ruling at `:52` stays); `underlay-tokens.ts:22-24`, `:57-63` (10); `underlay-page.ts:283-292`, `:342-348`, `:358-363` trimmed (13); `underlay-frame.ts:55-60`, `:271-276` (10); `underlay-song.ts:6-9`, `:27-29` (7); `vowels-per-note.ts:18-20`, `:33-35` (6); `underlay-seat.ts:38-41` (4); `metre-windows.ts:126-131` trimmed (4); `underlay-clitics.ts:36-39` (4, with `CONTRACT.md`'s pointer updated in the same lane); `metre-model.ts:13-14` (2); `underlay-language.ts:29-31` trimmed (2); `underlay-recognize.ts:17-20` trimmed (2); `underlay-extender.ts` (2); `kept-bands.ts:134-136` trimmed (2); `triplets.ts:44` (1).
**Conditional on S5 and S6: 58 more** (`band-strip.ts` measure half 25, `underlay-switch.ts` 19, dead exports' docs 14).
**Added: 12 lines**, each replacing a false statement listed here.

## 8. Duplication census

| Fact | Homes |
|---|---|
| `gcd` | `triplets.ts:98`, `metre-witness.ts:83` (confirms the desk) |
| Rational arithmetic | `triplets.ts:93-107`, `metre-witness.ts:78-90` |
| Cyrillic vowel class | `underlay-units.ts:24` and `:25`; derived at `vowels-per-note.ts:41`, `underlay-counts.ts:22`; a second copy of `score/vowel-resolver.ts:159` |
| `imgpos` pattern | `join-pages.ts:440`, `metre-witness.ts:116` |
| `TIMED` | `join-pages.ts:283`, `triplets.ts:145` |
| Grace and chord tests | `note-kinds.ts:25`, `:28`; `triplets.ts:301`, `:303`, `:425`; `extend-convention.ts:85` |
| Rest test | `join-pages.ts:300`, `underlay-prepare.ts:145`, `underlay-words.ts:167`, `extend-convention.ts:94` |
| First part of the file | five homes, S12 |
| Median | `metre-windows.ts:155`, `underlay-rows.ts:79`, `underlay-below.ts:42`, `kept-bands.ts:186`; `medianGap` `underlay-seat.ts:68` |
| Grey image type | four homes, S10 |
| Page decode to grey | three homes, S10 |
| Worker client | two homes, S11 |
| Ink as a fixed grey | 140 at `tuplet-number.ts:69`, `metre-windows.ts:66`; 128 at `underlay-frame.ts:122`, `metre-reader.ts:348`, `:427`; page-relative at `metre-windows.ts:72-75`, `underlay-rows.ts:60`, `underlay-looks.ts:66-67` |
| 256-bin histogram | `underlay-frame.ts:134-140`, `underlay-looks.ts:47-57` |
| Loop flood fill | `tuplet-number.ts:366-394`, `tuplet-digits.ts:54-87` |
| Round half to even | `metre-windows.ts:455-459`, `metre-reader.ts:301-304` |
| Signature to quarters | `metre-reader.ts:439-443`, `metre-witness.ts:93-97` |
| `/omr/ort/` | `homr-reader.ts:59`, `metre-model.ts:21` |
| No-break space | `underlay-clitics.ts:60`, the third copy by its own note (`:10-13`) |
| Hyphen class | `underlay-seat.ts:156`, `underlay-words.ts:41-43`, `vowels-per-note.ts:45` |
| Banner list grammar | `banner-bars.ts:17-34`, `score/ingestion/ingest.ts:125-132` |
| `location.search` reader | `underlay-switch.ts:17`, `band-strip.ts:23` |
| Error-to-string idiom | seven sites, S26 |
| Row framing loop | `underlay-prepare.ts:238-242`, `:278-282` |
| Ties-only copy | `underlay-page.ts:300`, `:366` |
| Read orchestration | `scan.ts:81-100`, `restore.ts:90-111` |

## 9. Token table (section 4a)

**No row.** Ran a grep over the 47 files for hex colours, `rgb(`, `hsl(`, and `font-family`: zero hits. `wait.ts:68-72` returns `var(--sage-wash)`, `var(--sage-ink)`, `var(--lavender-wash)`, `var(--lavender-ink)`, `var(--rose-wash)`, and `var(--rose-ink)`, which are token references and match the hue rule (sage the words, lavender the melody, rose the voice). I found no `census-colour-tokens.mjs` in `scripts/` by `ls`.

## 10. The four composition questions

**1 and 2. What each file is for, and its box.** Boxes: 2 the text as it arrives, 3 the music as it arrives, 5 the seating, 9 the corrections, 13 the page.

| File | For | Box |
|---|---|---|
| `scan.ts` | A dropped scan to one MusicXML file | 3 |
| `restore.ts` | A stored scan brought back, kept reading or re-read | 3 |
| `stamp.ts` | The reader's version and the kept reading's shape | 3 |
| `homr-reader.ts` | Runs homr page by page, assembles the song | 3 |
| `path-choice.ts` | WebGPU or WebAssembly | 3 |
| `join-pages.ts` | Pages joined into the voice part | 3 |
| `triplets.ts` | Missed tuplets repaired | 3 |
| `tuplet-number.ts` | Printed tuplet numbers found on the image | 3 |
| `tuplet-digits.ts` | One digit read against templates | 3 |
| `note-kinds.ts` | Grace, chord, cue, voice tests | 3 and 5 |
| `metre-windows.ts` | Staff lines, bar lines, windows in the ink | 3 |
| `metre-reader.ts` | A window's signature from the network's output | 3 |
| `metre-model.ts` | Loads the network, reads a page's windows | 3 |
| `metre-witness.ts` | States a signature only where the bars agree | 3 |
| `metre-client.ts`, `metre.worker.ts` | The metre Worker and its client | 3 |
| `underlay-prepare.ts` | Voice notes, staves, bands, framed rows | 2 |
| `underlay-band.ts`, `underlay-below.ts` | The lyric band's rectangle | 2 |
| `underlay-rows.ts` | Text rows in a band | 2 |
| `underlay-frame.ts` | A row deskewed, closed, scaled, padded | 2 |
| `underlay-looks.ts`, `underlay-choose.ts` | The second look and which to keep | 2 |
| `underlay-recognize.ts` | tesseract.js on a framed row | 2 |
| `underlay-client.ts`, `underlay.worker.ts` | The underlay Worker and its client | 2 |
| `underlay-reader.ts` | The two halves joined; the console line | 2 |
| `underlay-tokens.ts` | Word boxes to tokens | 2 |
| `underlay-language.ts`, `underlay-fallback.ts` | Is a row Russian | 2 |
| `underlay-units.ts` | Tokens cut into syllables; the vowel class | 5 |
| `underlay-clitics.ts` | Vowelless clitics folded into hosts | 5 |
| `underlay-seat.ts` | Token to note | 5 |
| `underlay-extender.ts` | Notes under a printed line | 5 |
| `underlay-words.ts` | Seats sewn into words; lyrics written | 5 |
| `underlay-page.ts` | One page seated | 5 |
| `underlay-counts.ts` | Many-vowel counts | 5 |
| `assert-vowel-per-note.ts`, `vowels-per-note.ts` | The rule's refusal and its count | 5 |
| `underlay-song.ts` | Words written per page; unread bars | 2 and 5 |
| `extend-convention.ts` | Extender evidence carried in the file | 5 |
| `unread-bars.ts` | Unread bars carried in the file | 9 |
| `banner-bars.ts` | The banner's bars as link pieces | 9 |
| `kept-bands.ts` | Stored band numbers; the Loupe's placement | 3 and 13 |
| `band-strip.ts` | Page render for the Loupe; a measure | 13, and none |
| `wait.ts` | The wait as numbers and words | none fits |
| `underlay-switch.ts` | The stamp's accessor; measure switches | none |

**3. What crosses a boundary.**
- Out of `omr`: `score/reading-wait.svelte` (`scan.ts:19`, `restore.ts:19`), which imports back (a cycle); `reader/page-image` and `reader/page-pdf` (`scan.ts:14`, `:35`; `band-strip.ts:68`, `:71`); `library` types (`restore.ts:20-21`); `i18n` and `destinations` (`wait.ts:9-10`); `../underlay-seams` (`underlay-client.ts:67`), which imports types back.
- Into `omr`: `score/ingestion/ingest.ts` (extend-convention, unread-bars); `vowelless-fold.ts:68`, `score/slot-pieces.ts:20`, `text/poem-join.ts:48`, `syllable-utils.ts:14` (the rule and the vowel class); `score/old-reader-seats.ts:54` (`placeOf`); `score/offers-for-a-bar.ts:46` (types); the Loupe files (kept-bands, band-strip, banner-bars); `library/driver.ts:19` and `document.svelte.ts:44` (`KeptReading`); `ScanBanner.svelte:11`; `ReadingWait.svelte:22`; `ScoreUploader.svelte:69-70`; `routes/+page.svelte:221`.
- Against the model's rules: the seating files draw nothing, which holds. "The work never depends on a view" is strained twice: Loupe placement inside `kept-bands.ts`, and CSS tokens inside `wait.ts`.

**4. Files that serve no box, and boxes with no good home here.**
- No box: `underlay-switch.ts` apart from `scanStamp`; the measure half of `band-strip.ts`; the test-only exports of S6 and S7.
- No good home: box 5's own rule sits in the folder for boxes 2 and 3 and is imported from there by three other areas. The wait has no box in the model at all; by the model's own test, that is the model's gap. The Loupe's placement (box 13) sits in the reading's file.

## 11. For the desk

- **Corrected-error record:** none; nobody corrected this read.
- **Memory:** I used only the stored house-style preferences. No fact in this report comes from memory.
- **Worth saving, learned from the tree this session:** the three orientation notes in the unit k brief were stale against `f277288c` (section 1); `CONTRACT.md` 0.2 cites two line ranges that now hold other code.
- **One question is owed to nobody yet.** The repair for K-B1 has a recommendation in section 2; the desk can take it under its decision rights or bring the choice between "write the rest of the system" and "write nothing for the system" to Dann.

## 12. Cost

- Tokens: about 350,000, **estimated, NOT MEASURED**; I have no meter. Under the 565,000 cap.
- Tool uses: about 50.
- Elapsed: about 15 minutes, estimated from the brief's 23:4x stamp to 23:55 local at close; no start time was recorded.
