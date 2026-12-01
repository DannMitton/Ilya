# Read: N.204 phase 1b, unit m (`library/` and `text/`)

Fable 5.2, 2026-12-01. Tree: `Shane` at `f277288c`, read through the bridge. Governing plan: `docs/sessions/plan-code-audit-maintainability_r10_2026-11-24.md`, sections 1, 2, 3, 4a, 5b, and 6. Compared against `docs/memory/OPEN.md` "WHAT ILYA DOES FOR A SINGER: THE MODEL" (lines 4635 to 4690) and `docs/memory/CONTRACT.md` section 0.1.

Filed verbatim by the Opus desk from Fable's hand-back, 2026-12-01 00:3x.

## 0. What was read, and how

- **All 45 non-test source files, whole, 8,105 lines.** Ran `wc -l` on the unit: 16 files under `library/`, 29 under `text/`, 8,105 lines, which agrees with the desk's measure.
- No test file was read. Where a claim rests on a test, it says "unit t".
- Files outside the unit were read only at the seams named in each finding (`omr/vowels-per-note.ts` whole, parts of `omr/stamp.ts`, `syllable-utils.ts`, `routes/+page.svelte`, `routes/+page.ts`, `InspectorPanel.svelte`, `i18n.ts`, `pipeline.ts`).
- Every claim marked **ran** was settled by a command or a script. Scripts were written to `/tmp` on the device, outside the clone. Nothing was written to the tree, no `.bak` was created, and git was read-only with `--no-optional-locks`.
- **One correction to the brief's tree description.** The working tree held more than three untracked files: at the start, four (the unit k read is untracked too); by the end, six (two more appeared during the read, `brief-code-scan-refuses-many-vowels_r1_2026-12-01.md` and `review-fable-lane92-step6-as-built_r1_2026-11-30.md`). None is in this unit. `HEAD` stayed at `f277288c`.
- The report path `docs/sessions/read-fable-n204-unit-m_r1_2026-12-01.md` was checked with `ls` and is free.

Terms coined in this report: "write-only field" (a field that code sets and no code reads), "false loss alarm". Every other term is the tree's or the plan's.

## 1. One vowel per note in this unit, and the unit k finding checked

**What unit k holds:** the scan path writes two vowels under one note, and the check that counts it changes nothing.

**What this read can and cannot say about it.**

- `vowelsPerNote` is a reporter. Its own header says so: `apps/web/src/lib/omr/vowels-per-note.ts:5-6`. That half of unit k's sentence is confirmed by reading.
- Whether the scan path writes two vowels under one note is a claim about `omr/`. **NOT ESTABLISHED by this read**; it is unit k's to carry.
- **In this unit the same function does gate.** `apps/web/src/lib/text/poem-join.ts:227` runs it on each proposed word's slots, and its answer refuses a repair at `poem-join.ts:263` and a fill at `poem-join.ts:302-304`, each counted in `dropped`. So "the check changes nothing" is true of the function and false of this caller.

**What the text paths do with the rule, each with its line.**

| Path | What it does | Where |
|---|---|---|
| Poem join, automatic repair | Refuses a repair whose poem word has a slot that breaks the rule, or has no slot | `text/poem-join.ts:227`, `:263` |
| Poem join, automatic fill | Refuses a fill whose slots break the rule or number zero | `text/poem-join.ts:299-305` |
| **Poem join, "Fill from the poem" in the Loupe** | **Applies a fill the check refused.** See D4 | `text/poem-join.svelte.ts:234`, `:260` |
| Break button | Glues `#` to its word with U+00A0, never alone | `text/break-text.ts:21`, `:49` |
| Leaving the Lyrics field | Rewrites every typed `#` to the glued form | `text/break-tidy.ts:59` |
| A syllable division from storage or a binder | Refused at load if a piece holds other than one vowel letter, and counted | `library/word-mark-rows.ts:166` |
| A syllable division from the Inspector's drag | **Not checked at the write seam.** `setSyllable` takes any boundaries (`text/word-marks.svelte.ts:118-123`), and the drag checks only rising and non-negative (`components/Drawer/InspectorPanel.svelte:818-822`). The refusal is at use, `syllable-utils.ts:261-269` (`keepsEveryVowel`), and again at the next load | as cited |

**Two limits a developer needs.**

1. **The join's check runs on the poem's slots, never on what the scan already seated.** `buildRuns` reads a pairing's `kind` and nothing of its text (`text/poem-join-wire.ts:159-177`). A note the scan gave two vowels is, to the join, one worded note. So nothing in `text/` detects or repairs the breach unit k describes.
2. **The check tests slots that `buildSlotQueue` built**, through `slotsFor` (`text/poem-join-wire.ts:32-36`). It is a guard on that function's output for odd tokens, not an independent count. The rule's real enforcement for typed and pasted text is in the pipeline and the slot queue, outside this unit.

## 2. Behaviour defects (tier 4), ranked by what a singer meets

Each is a behaviour change with its own lane, not a refactoring.

**D1. When the vault does not open, the singer sees an empty Ilya and is told nothing; work done in that session is stranded.**
- Anchor: `openLibrary`, `library/index.ts:111-141`.
- What happens: the open is raced against 3,000 ms (`index.ts:45`, `:117`). On failure the app runs on the six legacy keys (`index.ts:125-141`). After a past migration five of those keys are gone (`migration.ts:94`), so the song is empty and the library list is absent (`driver.ts:82-90`).
- No sentence: `vaultError` is set at `index.ts:122` and `:136`. **Ran:** a search of `apps/web/src` finds `vaultError` in `index.ts` only. `bootNotices` speaks only for `no-storage` (`notices.ts:84`). The comment at `index.ts:119-121` says the app "says so"; it does not.
- Stranded work: what she types goes to the legacy keys (`driver.ts:309-321`). On the next healthy boot the flag is already set (`index.ts:166-168` writes it on `nothing-to-move` too), so `migrateFromLocalStorage` returns `not-needed` (`migration.ts:68`) and that work is never brought in.
- How often the open exceeds three seconds: **NOT MEASURED.**
- Repair, recommended: (a) a boot sentence for a vault that did not open, EN and FR, Dann's to ratify; (b) migrate whenever `hasLegacyWork` is true, since a successful migration removes the keys it moved and the flag adds nothing but this hole. Risk of (b): a duplicate song if `removeItem` fails (`migration.ts:93-99`).
- Proof: `migration` tests with `alreadyMigrated: true` and legacy work present; a `notices` test for the new line.

**D2. A song whose read fails opens empty and writable, and her first edit overwrites the stored song.**
- Anchor: `createIndexedDbDriver.load`, `library/driver.ts:467-469`, and `SongDocument.readOnly`, `library/document.svelte.ts:236`.
- A failed read returns an empty record with reason `write-failed`. `readOnly` is true only for `malformed` and `newer-schema`. The first edit schedules a save (`document.svelte.ts:277-278`) and the `put` replaces the stored record (`driver.ts:476`).
- The same hole in rename: `songs.ts:229-238` guards three reasons and not this one.
- Repair: a failed read is read-only. A distinct reason, `read-failed`, is clearer than reusing a write's name; `FailureReason` is not stored, so no format changes.
- Proof: a driver stub whose `load` reports the reason; assert `readOnly` and that `flush()` writes nothing.

**D3. False loss alarm after restoring a backup on a fresh device.**
- Anchor: `bootNotices`, `library/notices.ts:104-106`.
- Path: first visit mints an id and writes the pointer (`index.ts:178-183`) and no record (`songs.ts:148-150`). She imports a binder; the import adds songs and the pointer does not move (`routes/+page.svelte:3091-3093`). Next boot: pointer stored, not found, song count above zero (`index.ts:204-208`), so `storage.partialLoss` tells her the storage looks incomplete.
- Repair, recommended: write the first-visit pointer at the first successful save instead of at boot, so "stored and not found" is evidence. Alternative: after an import onto an unsaved empty song, the page opens the first imported song.
- Proof: a `notices` test of the three facts, and an `index` test that a boot with no save leaves no pointer.

**D4. "Fill from the poem" applies a fill the one-vowel check refused.**
- Anchor: `PoemJoin.fillable`, `text/poem-join.svelte.ts:230-239`.
- `planJoin` turns a refused fill into an offer with `why: 'vowel'` that still carries `poemFrom` and `poemTo` (`poem-join.ts:302-304`). `fillable` excludes only `no-poem` (`poem-join.svelte.ts:234`). `fillBar` then builds and applies the fill with no check (`poem-join.svelte.ts:260-277`). Its own comment says it applies where "the count rule refused"; the vowel refusal rides in with it.
- This contradicts `poem-join.ts:41-43` and `CONTRACT.md` 0.1. What then reaches a note still passes the pipeline's slot queue, so whether two vowels land under a note is **NOT ESTABLISHED**; that the refusal is bypassed is established by reading.
- Repair: `fillable` skips `why === 'vowel'`. One condition.
- Proof: a `poem-join.svelte` test with a `slotsOf` stub that returns a vowelless slot.

**D5. The save and load failure sentences name "syllable placements" when the whole song failed.**
- Anchor: `songNotice` and `saveNotice`, `library/notices.ts:137`, `:156`, to `i18n.ts:1618-1619`.
- A failed save loses lyrics, poem, glosses, marks, corrections, and the score's bytes; the sentence names placements only. `notices.ts:201-203` already records that the generic sentence names placements.
- Both are ratified strings, so the wording is Dann's, in both languages.

**D6. A song switch can return before the outgoing song's last write lands, and a failure of that write is never shown.**
- Anchor: `createSaveScheduler.fire`, `library/library.ts:599-617`.
- **Ran:** lines 573 to 637 extracted verbatim to `/tmp` and driven with injected timers. With one write in flight and a second edit pending, `flush()` resolved while `isPending()` was still true and the second write had not ended.
- `close()` awaits that `flush()` (`document.svelte.ts:570-576`) and `switchSong` does not read `saveFailure` afterwards (`routes/+page.svelte:3164-3168`).
- Repair: `flush()` waits until nothing is dirty and nothing is running; `close()` returns the last outcome.
- Proof: the script as a scheduler test.

**D7. A song's record and its score bytes can commit apart.**
- Anchor: `writeAcross`, `library/idb.ts:125-134`.
- If the callback throws after its first `put` (a second `put` that cannot be cloned), nothing aborts the transaction, so the first `put` commits. `driver.ts:473-474` promises a half-written song cannot exist. Read, not ran.
- Repair: catch, `tx.abort()`, rethrow.

**D8. Two tabs: writes that go round the document are not announced.**
- Only `SongDocument.#write` announces (`document.svelte.ts:452`). Rename, create, delete, and import write through `library.save` or the driver (`songs.ts:214`, `:238`, `:245`) and announce nothing, so a tab holding that song writes its own copy back on its next save, and a deleted song returns.
- Also: after a failed save `isPending()` is false (`library.ts:607`, `:629-631`), so a remote write is applied over unsaved work (`document.svelte.ts:501-512`).
- Low: `channel.ts:10-16` chose last-write-wins on purpose. The notice half is what is missing.

**D9. The poem join is not retried.**
- `run()` records the signature before the token map is built (`poem-join.svelte.ts:120-127`), so a failed map is never tried again for the same texts. The only caller of `schedule()` is a Poem edit (`poem-offer.svelte.ts:161`), so a poem that arrives before the dictionary is ready (`poem-join.svelte.ts:118`) is not joined until she edits Poem. Whether that timing occurs: **NOT ESTABLISHED.**

**D10. Small ones.**
- A French singer's binder can be named "Untitled": `binder.ts:82` is English while `autoName` takes the word as an argument (`binder.ts:55`). Fires only when the name sanitizes to nothing.
- The exported open song carries the `updatedAt` it had at load: `#base` is set to the unstamped record (`document.svelte.ts:449`; the stamp is at `library.ts:488`). `toRecord()` also omits the live `name` and `source` that `#write` adds (`document.svelte.ts:584-586` against `:441`); the page patches `name` only (`routes/+page.svelte:2961`).
- "Not this poem" and its Undo assign `doc.publishedPoem` directly (`poem-offer.svelte.ts:226`, `:242`), round the page's Poem-edit path, so the poem's glosses stay stored against an empty poem (`library.ts:163-165`).

## 3. Structural findings

| # | Anchor | Smell | Refactoring | Tier | Risk | Proof |
|---|---|---|---|---|---|---|
| S1 | `binderFileName`, `library/binder.ts:77` | **The file is binary to git.** The character class holds raw bytes 0x00, 0x1F, and 0x7F. **Ran:** `file` says "data"; `git diff --stat` prints "Bin 11781 -> 11990 bytes"; `git grep -I` skips the file; two of my own sweeps skipped it | Replace the bytes with `\u0000-\u001f\u007f` | 1 | None | `binder` tests; `file` then says text |
| S2 | `MARKS`, `LINE_INITIAL`, `text/break-tidy.ts:28`, `:30` | Literal U+00A0 in source (**ran:** `xxd` shows `c2 a0`), against the rule at `break-glue.ts:8` and `break-text.ts:14`. `MARKS` is a second copy of `GLUED_MARK` (`break-glue.ts:18`); a third is inline at `break-text.ts:76` | Import `GLUED_MARK`; write `LINE_INITIAL` with the escape | 1 | None | `break-tidy` and `break-text` tests |
| S3 | `OpenedLibrary`, `library/index.ts:52-56`; `Library.driverKind`, `library.ts:425` | Write-only fields: `driverKind`, `migration`, `vaultError` have no reader (**ran:** search) | Wire `vaultError` and a failed `migration` to `bootNotices` (D1); Remove Dead Code for the rest | 1, 4 | None | `tsc` |
| S4 | `tokenMapOf` (`poem-join-wire.ts:107`), `emptyMarkMaps` (`word-mark-rows.ts:45`), the `fold` re-export (`poem-join.ts:387`), the `Outcome` re-export (`document.svelte.ts:590`), `JoinRun.kind` (`poem-join.ts:62`, set at `poem-join-wire.ts:151`), `_poem` (`input-views.svelte.ts:31`) | No production reader (**ran:** search of `apps/web/src`, tests excluded) | Remove Dead Code | 1 | Unit t confirms what the tests of the first two prove | `tsc`; tests removed with them |
| S5 | `'by-updated'`, `library/driver.ts:421` | An index nothing reads, kept current on every write | Leave it (removal needs a database version bump, a stored-format change); one comment line | 1 | None | none needed |
| S6 | `ZipMemberOverrides`, `library/zip-writer.ts:54-58`, `:69`, `:73` | Test hatches in app code; the header at `:13-17` says the file does not have them | Move them to the fixture, or correct the header | 2 | Low | `zip-fixture` tests (unit t) |
| S7 | `validateRecord`, `library/library.ts:201-378` | Long Function, 178 lines; the gloss-row test written three times (`driver.ts:255-262`, `library.ts:242-249`, `:303-306`) | Extract Function `isGlossRow`; one validator per field | 1 | Low | `library` tests |
| S8 | A stored field's seven homes: `types.ts` `SongRecord`; `library.ts:50-85`, `:89-121`, `:146-180`, `:201-378`; `document.svelte.ts` field, `:322-344`, `:459-489` | Shotgun Surgery. `document.svelte.ts:143-144` warns that a field left out of two of them is rebuilt away on the first save | A round-trip check first (every optional field through `fromLoaded` then `toRecord`), then consider one field table | 2 | Medium: this is where a song is lost | The round-trip test |
| S9 | `library/` and `text/` import each other: `library.ts:27`, `document.svelte.ts:30`, `:33`, `word-mark-rows.ts:22`, `songs.ts:21` one way; `gloss-edit.ts:21`, `glossary.ts:21`, `poem-source.ts:10`, `poem-offer.svelte.ts:29`, `word-marks.svelte.ts:21` the other | Folder-level cycle. `WordMarks` (in `text/`) and `MarkMaps` (in `library/`) describe one thing | Move Module at step 7: the marks' class and their rows together; `Outcome` to a neutral home | 2 | Low | `tsc`, import graph |
| S10 | `library/index.ts:25` | The boot module imports a constant from a runes module | Move `LEGACY_SONG_ID` beside `LEGACY_KEYS` (`driver.ts:173`) | 1 | None | `tsc` |
| S11 | `text/poem-join.ts:48`; `poem-join-wire.ts:19`; `poem-join.svelte.ts:38`; `library/driver.ts:19`; `document.svelte.ts:44` | The rule and two types are housed in the scan reader | Agrees with unit k's S2: Move Module to the seating's home | 2 | Low | `tsc` |
| S12 | `slotsFor` twice (`poem-join.ts:223`, `poem-join-wire.ts:32`); `align` twice (`poem-compare.ts:126`, `poem-match.ts:104`); `GAP` twice with two meanings (`poem-join.ts:108`, `poem-match.ts:60`); `survivingGlosses` twice (`gloss-survival.ts:20`, `witness-lines.ts:91`) | One name, two things | Rename Function; fold the second `survivingGlosses` onto `glossAnchorForm` | 1 | None | `tsc`, unit tests |
| S13 | `Number.NaN` as "no word on this side", `text/poem-join-wire.ts:170-175`, read at `poem-join.svelte.ts:236`; the type at `poem-join.ts:63-66` does not say so | Magic value | Replace with `null` | 1 | Low | `poem-join` tests |
| S14 | `unitWordsFromPre`, `text/syntactic-break-adapters.ts:41-47` | A second copy of the pipeline's «о» interjection and clitic tests (`pipeline.ts:754`, `:767-771`), under a fixed constraint against hand-rolled phonological predicates | Extract Function in the pipeline's home, imported by both | 2 | Medium: seats move if the two differ | `break-tidy` tests and the behaviour baseline |
| S15 | `assignStress`, `toggleYo`, `text/word-marks.svelte.ts:92-116` | `source: string` cast to the union, while load validates against `SOURCES` (`word-mark-rows.ts:41`); a value outside it saves and is dropped at load | Type the parameter | 1 | None | `tsc` |
| S16 | `write`, `library/exchange.ts:254-260` | Builds a `SongSummary` by hand beside `summarize` (`driver.ts:116-125`) | Call `summarize` | 1 | None | `exchange` tests |
| S17 | `#markRows`, `library/document.svelte.ts:364`; `wordKey`, `text/poem-join.svelte.ts:83`, `:206-223`; `comparePoem`, `text/poem-compare.ts:162` | Work repeated per keystroke: the word grid is built with no marks to key; `marks()` and `receipt()` tokenize and fold all of Lyrics on every read; each comparison folds every token through the dictionary (`poem-compare.ts:89-99`) and several callers compare the same two texts | Compute the grid only where a mark or a held row exists; a one-entry memo by text | 1 | Low | **NOT MEASURED**: no timing was taken; measure before and after |
| S18 | `console.info` on every join (`poem-join.svelte.ts:202`), `document.svelte.ts:397`, `poem-library.ts:185`, `witness-lines.ts:38` | Two prefixes, `[ilya]` and `[Ilya]`; diagnostics in a singer's console | One prefix. Whether the join's line stays is the desk's: `poem-join.svelte.ts:33-34` calls it the desk's measure | 1 | None | none |
| S19 | `library/migration.ts`, whole | Serves stores written before 2026-08-16. Dann ruled on 2026-11-03 that his own stored data is not a design constraint until release (`OPEN.md:3405-3407`) | Remove after D1 is decided, since D1's repair (b) reuses it | 1 | Whether any device still holds unmigrated keys: **NOT ESTABLISHED** | `migration` tests go with it |
| S20 | `library/exchange.ts:342-351` | A docblock for `binderFailureKey` (`:371`) stranded over `collisionName` | Move it | 1 | None | none |

**One note for unit d, not a finding of this unit.** `poem-join.svelte.ts:5-6` records that the attach call was put "on a line that already existed". **Ran:** `routes/+page.svelte:2367` is one line holding a `let`, three `attach` calls, and a comment. That is a size ratchet met by line length.

## 4. The paragraph a developer needs

`library/` keeps a song; `text/` is everything Ilya knows about a song's two texts before they are transcribed. A song is one `SongRecord` (`types.ts:108`) in the IndexedDB database `ilya-library`, with its score's bytes in a second store so that listing songs never reads a score. Three layers stand between the page and the disk, and the cut between them is deliberate: `document.svelte.ts` holds the live fields and schedules saves and decides nothing, because runes do not run under this repository's test suite; `library.ts` holds every decision that can lose work (conversion, validation, the save cadence) in plain TypeScript; `driver.ts` is where bytes go. Two rules govern all of it. **Nothing throws and nothing is swallowed:** every write returns an `Outcome` with a reason, and `notices.ts` turns reasons into dictionary keys. **A record that fails validation is never written to:** `readOnly` on the document is the one guard, and any code that writes through `library.save` directly has to honour it itself (`songs.ts:235`, `index.ts:240`). New stored fields are optional and additive with `RECORD_SCHEMA` left at 1, which means an older build drops them without a word; adding one touches seven places (S8). The binder (`binder.ts`, `exchange.ts`, `zip-writer.ts`) is a backup file with no sharing surface, by design. In `text/`, a song has two witnesses: Lyrics, which seat on notes, and Poem, which seats nothing. The record's field names are inverted against those words on purpose (`types.ts:204-215`: `poem` is the sung text, `publishedPoem` the poet's). Four families live there: the poem library (`poem-library`, `poem-match`, `poem-source`, `poem-offer`, `poem-metadata`, `poem-site`), which matches Lyrics to a known poem and fills Poem; the comparison and the join (`poem-compare`, `relining`, `poem-join*`), which colour differences and repair a scan's words from the poem; the syntactic break (`break-*`, `syntactic-break-*`), which writes and tidies `#`; and the singer's per-word material (`gloss-*`, `glossary*`, `word-marks`, `spot-choice`). Almost every file is pure and takes what it needs as arguments; the three stateful ones (`poemOffer`, `poemJoin`, `inputViews`) are module singletons that the page wires once with `attach`. Everything keyed to a word uses `"lineIndex-wordIndex"` against the pipeline's own word grid and carries the word's folded form as an anchor, so a key that drifts drops its mark instead of landing on another word.

## 5. Hidden relationships

**Stored shapes, keys, and stamps. Each of these breaks a singer's data if it changes.**

| What | Where | What depends on it surviving |
|---|---|---|
| Database `ilya-library`, version 1; stores `songs` (key `id`), `sources` (key `songId`), `meta` (key `library`) | `driver.ts:409-427` | Everything. A version bump reaches every open tab through `onblocked` (`idb.ts:86-87`) |
| Index `by-fingerprint` on the path `source.fingerprint` | `driver.ts:422` | Recognition. Renaming the field in `SongSource` (`types.ts:103`) empties the index with no error |
| `SourceBytes.songId` equals the record's `id` | `exchange.ts:307-310`, `driver.ts:477-478` | A copy that keeps the old id attaches its score to the wrong song |
| The empty fingerprint is not a key | `driver.ts:515-519` | Without the guard every unhashable song recognizes every other |
| The dictionary's database `ilya-data` holds the poem file under `poems-<poemHash>` | `poem-library.ts:110-112` | `cleanLegacyCache` sweeps by that prefix |
| localStorage keys: `ilya:inputText`, `ilya:metadata`, `ilya:metadataFromScore`, `ilya:glossOverrides`, `ilya:openSyllabification`, and `PAIRINGS_KEY` | `driver.ts:173-180` | The fallback driver and the migration |
| `ilya:activeSongId` | `index.ts:35` | Which song opens; D3 turns on when it is written |
| `ilya:evictionNoticeShown` | `notices.ts:42` | The once-per-device notice; `bootNotices` writes it, so it runs once per boot |
| `ilya.glossary.v1`, rows `[kind, word, language, gloss]` | `glossary.ts:24-30` | The personal glossary. A third key style beside `ilya:` and `shane.` |
| BroadcastChannel `ilya-library`, the database's own name | `channel.ts:20` | Two-tab notices |
| `RECORD_SCHEMA = 1`, with the literal `1` in the type and in `emptySongRecord` | `types.ts:299`, `:109`, `:337` | A bump has three places to change |
| Binder: `manifest.json`, `songs/<id>/song.json`, `songs/<id>/source/<fileName>`, `BINDER_SCHEMA = 1` | `binder.ts:28-31`, `:155`, `:164`, `:173`, `:249` | Every exported file. Member names are UTF-8 with no flag bit set (`zip-writer.ts:75-97`); Ilya's own reader decodes UTF-8 (`reader/zip-reader.ts:103`) |
| **The binder does not carry a scan's kept reading** | `binder.ts:171-177`, `:257-264`; the field is `driver.ts:66` | An imported scan is read again on restore; corrections are keyed by the event ids of that reading |
| The reader stamp on a kept reading | `driver.ts:56-66`, `omr/stamp.ts:57` | A stamp change re-reads every stored scan |
| Event ids are positional | `fingerprint.ts:41-51`; `library.ts:105` re-keys corrections on load | Pairings, corrections, bar answers, and every fingerprint |
| Word keys `"line-word"` and `"line-word-char"` against `wordGrid` | `types.ts:58`, `word-mark-rows.ts:42-43` | Glosses and marks. A change to the pipeline's tokenizer drops them through the anchor check (`word-mark-rows.ts:161`, `gloss-survival.ts:31`). The join's own map uses a colon (`poem-join-wire.ts:95`) |
| `glossAnchorForm` | `gloss-survival.ts:11` | The stored anchors of glosses and marks and the glossary's keys (`glossary.ts:46-47`): three stores turn on one fold |
| `poemSource.poemHash`, `start`, `end` | `poem-source.ts:175` | Offsets are trusted only for the file they were cut from; a libretto's id changes with its first line (`poem-source.ts:165-167`) |

**Values that mirror something elsewhere, with no import to say so.**
- `TEMPO_UNITS` mirrors the tempo resolver's units (`library.ts:185-186`). The transposition bounds 6 and 7 mirror the ruler (`library.ts:273-274`).
- `SOURCES` mirrors a union in `$lib/types` (`word-mark-rows.ts:41`).
- `OPERA_TEXT_KEYS` and `SITE_KEYS` mirror the build script (`poem-library.ts:127`, `poem-site.ts:12-21`). `FOLD` and the scores mirror `tools/poems/reference_sw_match.py` (`poem-match.ts:62-71`).
- `JOIN_PAUSE_MS` mirrors the page's quiet pause (`poem-join.svelte.ts:43-44`).
- `OVERUSED_LEMMA` is a fact about the shipped dictionary (`glossary.ts:33-42`).

**Orders that matter and are held by a comment.**
- The effect's priming check comes before the applying check (`document.svelte.ts:255-273`).
- `#applying` is cleared on a microtask, on the claim that the effect has run by then (`document.svelte.ts:484-488`, `:419-424`). No test can reach it, because runes are inert under the suite.
- `put` runs before `poemSource` is set (`poem-offer.svelte.ts:128-132`).
- Provenance tags are parsed after the metadata values (`driver.ts:204-208`).
- The record is written before the pointer moves (`songs.ts:203-204`).

**Session state in module scope.** `poemOffer`, `poemJoin`, and `inputViews` keep declines, the pre-fill Lyrics, the join's undo, and view memory in memory, keyed by song id (`poem-offer.svelte.ts:91-95`, `poem-join.svelte.ts:89-93`, `input-views.svelte.ts:45-47`). None survives a reload, by ruling.

**`validateRecord` does not look inside `pairings` or `corrections`** (`library.ts:255`, `:261`): both are cast. `binder.ts:240-241` says a binder cannot bring in a shape the app would not accept; for these two fields their readers carry that.

## 6. Comment census

**Ran:** a counting script over the 45 files. **3,036 comment lines in 697 blocks, 37 percent of the unit.** `library/` is 1,774 of 4,336 lines; `text/` is 1,262 of 3,769. A block is a maximal run of consecutive comment lines.

Most of it passes the section 3 test: rulings with dates, reasons a reader cannot reconstruct, measured numbers. What fails is of three kinds.

**False or stale, to correct whatever else is decided.**

| Where | What it says | What is so |
|---|---|---|
| `types.ts:111-114` | Nothing displays or fills `name` | `backfillName` fills it (`index.ts:229-248`) |
| `types.ts:45-47`, `library.ts:135-138` | Rows match `persistGlosses` in the page | **Ran:** no such function exists |
| `types.ts:325` | Matches `+page.svelte:256-263` | **Ran:** those lines hold other code |
| `driver.ts:4-7` | Two drivers ship here | Three: `:347`, `:369`, `:454` |
| `driver.ts:326-331` | The synchronous door closes at step 1 | Still used: `index.ts:127`, `migration.ts:75` |
| `driver.ts:368` | The memory driver is for tests | Production fallback at `routes/+page.svelte:262` |
| `driver.ts:432` | `loader.ts:105` opens the database | **Ran:** the open is at `loader.ts:150` |
| `document.svelte.ts:306-311` | Step 0 uses this with `readLegacySync` | The page passes the opened load (`routes/+page.svelte:272-275`) |
| `index.ts:119-121` | The fallback "says so" | D1 |
| `migration.ts:13-16` | After a failed migration the app runs off the legacy keys | It runs on the vault with a new empty song (`index.ts:143-183`) |
| `zip-writer.ts:13-17` | This file does not have the two lying options | It has them: `:54-58` |
| `binder.ts:45-54` | The name falls from composer and title to the poem | The file name comes between (`songs.ts:50-51`) |
| `fingerprint.ts:34` | `musicxml-parser.ts:701`, `mnx-parser.ts:899` | **Ran:** neither line constructs an id |
| `poem-join.ts:118` | `ALLOWED` covers the old letters | The pattern is modern letters only (`:119`) |
| `poem-join.ts:36-38` | A blank run has one count, an unread system two | Both get the same two (`poem-join-wire.ts:154`) |
| `types.ts:153`, `:172`, `songs.ts:75`, `index.ts:223`, `driver.ts:61` | "Store nothing derived" is `CONTRACT.md` section 6 | **Ran:** section 6 is "Style"; `input-views.svelte.ts:12` and `poem-compare.ts:12` cite section 8 |

**History that curates nothing for a reader arriving cold:** the step-by-step account of how N.67 was built, and bug narratives. The longest: `library.ts:347-362` (sixteen lines on a fixed bug, where two say what the code needs), `library.ts:478-485` (about another module), `exchange.ts:92-99`, `notices.ts:207-214`, `driver.ts:302-307`, `document.svelte.ts:17-22`, `types.ts:292-297`.

**One fact in many homes.** "Runes are inert under vitest" is explained in seven headers: `library.ts:10-14`, `document.svelte.ts:9-15`, `songs.ts:5-7`, `notices.ts:5-7`, `exchange.ts:10-12`, `binder.ts:4-6`, `input-views.svelte.ts:16-17`. Its home is `ENVIRONMENT.md`; one line each is enough. The "optional and additive, an older Ilya drops it, no schema bump" sentence is written out on ten fields of `types.ts` (`:141-146` through `:256-257`); one statement on `SongRecord` and a clause per field carries it.

**Counts, tallied from the ranges named in this section and the rows of the table. The lane's diff is the meter, not this tally.**
- **Marked for removal: 206 comment lines.** By file: `types.ts` 40, `library.ts` 39, `document.svelte.ts` 26, `driver.ts` 21, `exchange.ts` 16, `binder.ts` 11, `notices.ts` 9, `songs.ts` 7, `zip-writer.ts` 5, `migration.ts` 4, `channel.ts` 4, `quota.ts` 4, `index.ts` 3, and 17 across `text/` (`word-marks.svelte.ts` 4, `input-views.svelte.ts` 4, and 2 or fewer in `gloss-survival.ts`, `input-line.ts`, `poem-join.svelte.ts`, `poem-page.ts`, `relining.ts`).
- **Added: 33 lines**, the corrected sentences that replace false ones.
- Comments that carry a ruling of Dann's with its date all stay.

## 7. Duplication census

| Fact | Homes |
|---|---|
| "A `#` with the no-break spaces before it" | `break-glue.ts:18`; `break-tidy.ts:28`; `break-text.ts:76` |
| What a stored gloss row must look like | `driver.ts:255-262`; `library.ts:242-249`; `library.ts:303-306` |
| The anchor fold (lowercase, ё to е) | `gloss-survival.ts:11`; `witness-lines.ts:97`; inside `fold` at `poem-compare.ts:90` |
| "Do these glosses still stand on their words" | `gloss-survival.ts:20-37`; `witness-lines.ts:91-111` |
| Strip a word to its letters | `poem-compare.ts:87`; `poem-join.ts:160`; `poem-join-wire.ts:39` |
| "Is this a quota failure" | `driver.ts:186-190`; `driver.ts:449-452`; `glossary.ts:106`; and by their own word `pairings.ts` and `profileStore.ts`, outside the unit |
| "localStorage, or nothing" | `driver.ts:193-199`; `glossary.ts:80-86` |
| A song's summary from its record | `driver.ts:116-125`; `exchange.ts:254-260` |
| The bar-answer key written as `String(Number(key))` | `library.ts:131`; `library.ts:335` |
| The record schema number | `types.ts:299`; `:109`; `:337` |
| The «о» interjection and clitic tests | `syntactic-break-adapters.ts:41-47`; `pipeline.ts:754`, `:767-771` |
| The join's pause and the page's | `poem-join.svelte.ts:44`; the page's `QUIET_MS` |
| The word "Untitled" as a fallback | `binder.ts:55`; `binder.ts:82` |
| The stress and ё source names | `word-mark-rows.ts:41`; the union in `$lib/types` |
| The Cyrillic vowel class | Not housed here: this unit imports it (`poem-join.ts:48`, `word-mark-rows.ts:23`). Unit k's row stands |

## 8. Token table (section 4a)

**Empty, and that is the finding.** **Ran:** `node docs/sessions/census-colour-tokens.mjs --json` on this tree reports a total of 291 and no row under `lib/library/` or `lib/text/`. **Ran:** a search of the unit for `font-family` and `fontFamily` returns nothing. The unit holds no `.svelte` file and draws nothing.

Two notes for the desk: the census script is still at `docs/sessions/`, not seated in `scripts/`; and the plan's planning figure was 299, where this tree gives 291.

## 9. The four composition questions

**Questions 1 and 2: what each file is for, and its box.** Boxes are the model's numbers. "None" means no box names it; the nearest is given.

| File | What it is for | Box |
|---|---|---|
| `library/types.ts` | The stored shape of a song | 1 |
| `library/library.ts` | Conversion between record and page state, validation, the save cadence, the replace-or-attach decision | 1 |
| `library/document.svelte.ts` | The live song: fields, autosave, the read-only guard, two-tab handling | 1 |
| `library/driver.ts` | Three storage drivers and the vault's layout | none; nearest 1 |
| `library/idb.ts` | IndexedDB as promises | none; nearest 1 |
| `library/index.ts` | Opening the vault at boot, choosing the song | none; nearest 1 |
| `library/migration.ts` | The one-time move out of localStorage | none; nearest 1 |
| `library/songs.ts` | Naming, listing, create, rename, delete, recognize | 1, acted on through 14 |
| `library/binder.ts` | The `.ilya` backup file, written and read | none |
| `library/exchange.ts` | Which songs go into a binder, and what an import does with each | none |
| `library/zip-writer.ts` | A ZIP writer | none |
| `library/notices.ts` | What storage tells the singer | none; nearest 14, and 16 by its keys |
| `library/channel.ts` | Telling another tab a song was saved | none; nearest 1 |
| `library/quota.ts` | Asking to be kept; reading the space left | none |
| `library/fingerprint.ts` | Recognizing music met before | 3 |
| `library/word-mark-rows.ts` | The singer's word marks as stored rows | 9, stored in 1 |
| `text/break-glue.ts` | What a token is when `#` is glued | 9 |
| `text/break-here.ts` | The Loupe's break button | 9, through 14 |
| `text/break-text.ts` | Inserting and removing `#` in Lyrics | 9 |
| `text/break-tidy.ts` | Tidying typed `#` on leaving the field | 9 |
| `text/syntactic-break-unit.ts` | Where a unit ends | 5 |
| `text/syntactic-break-adapters.ts` | Two ways to read clitic flags for the unit finder | 5 |
| `text/gloss-edit.ts` | The singer's gloss by language, and which gloss a word shows | 10, with 9 and 16 |
| `text/gloss-survival.ts` | The anchor fold; glosses that still stand on their word | 10 |
| `text/glossary.ts`, `glossary.svelte.ts` | The personal glossary on this device | 10; no box for a device-level store |
| `text/input-line.ts` | Which line stands under Input's view pair | 14 |
| `text/input-views.svelte.ts` | Which of Input's two views shows | 14 |
| `text/poem-compare.ts` | Poem against Lyrics, word by word | 2 |
| `text/relining.ts` | When Lyrics takes the poem's line breaks | 2 |
| `text/same-words.ts` | Same words whatever the whitespace | 2 |
| `text/witness-lines.ts` | Which text TEXT shows; the poem's transcription | 10 |
| `text/text-header.ts` | The running head's name for the text printed | 13 |
| `text/poem-join.ts` | The join, decided | 5 |
| `text/poem-join-wire.ts` | The join's inputs from the song | 5 |
| `text/poem-join.svelte.ts` | The join applied, checked, and undone | 5 |
| `text/poem-library.ts` | The poem file's shape, check, and loading | none; nearest 2 |
| `text/poem-match.ts` | Which poem the Lyrics set | none; nearest 2 |
| `text/poem-source.ts` | What fills Poem, and the stored source's life | 2 |
| `text/poem-offer.svelte.ts` | Fill, keep, decline, undo | 2, through 14 |
| `text/poem-metadata.ts` | An aria's title, composer, and poet into empty fields | 1 |
| `text/poem-site.ts` | The source site's name in both languages | 16 |
| `text/poem-page.ts` | A page read as a poem goes to Poem | 2 |
| `text/spot-choice.ts` | What a stored spot mark means on screen | 9 |
| `text/word-marks.svelte.ts` | One witness's marks, live | 9; inputs to 4 |

**Question 3: what crosses a boundary.**
- **Into `omr/`:** `text/poem-join.ts:48` (the rule), `poem-join-wire.ts:19` and `poem-join.svelte.ts:38` (`BarRange`), `library/driver.ts:19` and `document.svelte.ts:44` (`KeptReading`).
- **Into `score/`:** values at `driver.ts:17` (`PAIRINGS_KEY`), `library.ts:24-25` (`migrateCorrectionIds`, the bar-answer helpers), `document.svelte.ts:28`, `poem-join-wire.ts:17-18` (`buildSlotQueue`, `slurContinuationIds`); types at `break-here.ts:21-23`.
- **Into the top-level `lib/*.ts`:** `pipeline` (`document.svelte.ts:31`, `poem-join-wire.ts:16`, `witness-lines.ts:12`, `break-text.ts:16`, `break-tidy.ts:23`), `boundaries`, `syntactic-break`, `text-diff`, `syllable-utils`, `metadata-provenance`, `composers-poets`, `i18n`, `types`.
- **Into `reader/`:** `binder.ts:21`.
- **Into the packages:** `@ilya/dictionary` (`poem-compare.ts:36`, `poem-join-wire.ts:13`), `@ilya/phonology` (`break-tidy.ts:21`), `@ilya/score-parser`.
- **Between the two folders:** the cycle of S9.
- **Against the model's five rules: no breach found.** Nothing here imports a component. "The work never depends on a view" holds: the document's imports are state and the pipeline's tokenizer. "The seating depends on nothing that draws" holds: the join takes the page's data through `JoinDeps`.
- **One strain on the frame:** the document depends on the transcription's tokenizer (`document.svelte.ts:31`, `:364`) to anchor marks, so box 1 depends on box 4.

**Question 4: files that serve no box, and boxes with no good home.**
- **No box names keeping the work.** Storage, the backup file, and what storage tells the singer are eleven files and about 3,100 lines. By the model's own test, a real part of Ilya with no box means the model is wrong, not the code. Recommendation: a tenth "has", the keeping of the work, with the rule that nothing in it depends on a view.
- **No box names the poem library.** Box 2 lists texts the singer brings; this is a text Ilya supplies. Recommendation: widen box 2's sentence, since the library fills the same field a pasted poem does.
- **No box names a device-level store** (the glossary, the notice flag, the pointer).
- **Homes the folders do not give:** the singer's word marks are split across the two folders (S9); the one-vowel rule sits in `omr/` (S11); `text/` holds four families that share a folder and little else, and the join is seating by the model's own words.

## 10. NOT ESTABLISHED

- Whether the scan path writes two vowels under one note. Unit k's claim; this unit holds no code that could show it.
- Whether a fill that bypasses the check (D4) puts two vowels under a note after the pipeline has seated it.
- How often `indexedDB.open` exceeds three seconds on a singer's device (D1). Not measured.
- Whether the poem can arrive before the dictionary is ready (D9).
- Whether `nameIfUnnamed` runs before the first save after a score is attached (D10).
- What the import collision dialog shows of a song's dates (D10).
- Whether any device still holds unmigrated legacy keys (S19).
- The time cost of the repeated tokenizing and comparing (S17). Not measured.
- Whether `putAway` is wired; `score/bar-answers.ts:51` says it is not, and no writer of `doc.barAnswers` exists outside the load (**ran:** search), so the field is validated, copied, stored, and never written. `OPEN.md:3574` rules that slice waits.
- Whether a repair written from a pre-reform poem puts old letters into Lyrics. The repair writes the poem's own letters (`poem-join.ts:242`, `:264`); the ruling that Lyrics show modern letters (`OPEN.md:3488-3490`) records itself as not yet built, so this is a second place to modernize when it is.
- What `+page.svelte:94-99` held; `document.svelte.ts:17` points there for a flag the same sentence says is gone.

## 11. For the estimates table

- **Tokens: about 300,000. This is an estimate, not a meter reading;** I have no meter in this session.
- **Tool uses: 46**, counted from my own calls, the hand-back included.
- **Elapsed: about 40 minutes. This is an estimate;** I did not record a start time.
- Cap: 500,000. Not reached, on the estimate.

result: Unit m read whole (45 files, 8,105 lines): 10 behaviour defects ranked by what a singer meets, 20 structural findings, an empty token table, and the unit k finding checked, with the join's one-vowel refusal found bypassed by the Loupe's "Fill from the poem".
