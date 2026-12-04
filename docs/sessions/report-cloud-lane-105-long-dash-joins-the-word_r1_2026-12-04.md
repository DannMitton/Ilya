# Report: lane 105, a long dash between two syllables joins the word

Brief: `brief-code-long-dash-joins-the-word_r4_2026-12-04.md` (md5 `47ecf6de742ddfb38b89babc7ac641a0`, 76 lines). Branch `cloud-lane-105`, cut from `f316a7d0` (N.269). Read from a fresh clone, working tree clean at the start. The brief names `Shane` at `8b3ce10c` as its tree; the lane's base is `f316a7d0`, which the lane prompt named, and every line the brief cites was read again there.

## In plain words

When a print sets the hyphen between two syllables as a long dash, Ilya used to cut the word in two. It now joins the two pieces back into one word when two things agree: the print (the pieces sit side by side, the first does not end in punctuation, and the second does not start a new sentence or quotation), and the dictionary (the joined word is a word it knows). The notes each syllable sits on do not move. On the Lamm scan, five words are now whole that were cut before. One of those joins is wrong, and four right joins were refused, for one reason: the dictionary's sewing prefers to keep pieces apart whenever every piece is itself a word. That is the main finding, and it is the desk's to rule on (see "The finding" below).

## What changed (one commit)

- **New module `apps/web/src/lib/omr/underlay-dash-join.ts`.** `dashJoins` judges every long dash of the row a system seats, in x-centre order: clauses (a), (b), and (c), the folded-clitic rule, the row's edge, and the dictionary's ratification through `sewByDictionary` with a cap of 8 (`DASH_MAX_JOIN`, JUDGEMENT). `dashLines` writes the two console lines.
- **`underlay-page.ts`, at the `toSeat` line (was `:402`).** In a system that did not take the extender marks, a long dash that passes is handed to `seatTokens` as `-`, a joint. In a system that did take them, it stays `_`, as before, and is logged as `extender`. The refused units' indices (`checked.refused[].index`, before the check) are mapped onto the kept units by identity. A comment there says the row's words still end at every long dash, deliberately. `pageTokens` now keeps `y0` and `y1`, in framed pixels, on a letterless token only. `UnderlayStats` gains an optional `longDashes` (entries and refused runs), read by the console only.
- **`underlay-fallback.ts`.** `sewByDictionary` takes an optional `maxJoin`, defaulting to `MAX_JOIN` (4). The fallback's own calls are unchanged.
- **`underlay-reader.ts`.** After the page's existing line, the two long-dash lines, printed only for a page whose seated rows hold a long dash. **DESK DEFAULT, mine:** printed only where there is a dash, because `underlay-reader.test.ts:55` pins one console line for a page with none, and the brief did not ask me to change that test.
- **`underlay-seat.ts`.** `Token` gains optional `y0` and `y1`; the `longDash` comment corrected.
- **`stamp.ts`.** `UNDERLAY_READER` is `underlay@7`, with the sentence the brief asked for. Pins moved as lane 48 moved them: `stamp.test.ts` (the `@6` test keeps only its stale-stamp assertion; a new `@7` test) and `underlay-switch.test.ts` (`underlay@6` joins the stale list).
- **Comments corrected:** `underlay-tokens.ts:22-24` and the block that was `:54-63` (it now follows the report's lines 8 and 19, "one capture per arm", not "captured three times"), `underlay-extender.ts:15`, `underlay-switch.ts:36`, `underlay-page.ts` at the `toSeat` line, `underlay-seat.ts:80`. Test comments only in `underlay-tokens.test.ts` (the 7c tests) and `underlay-page.test.ts` (the dash test at `:52-61`).
- **Not changed:** `splitTokens`, `rowWordSpans`, `sewWordsAndLeftOut`, `fallbackRow`, the Loupe, the page's drawing, TEXT's arrows, the poem join, and every string in both languages.

A note on the console text: the list joins the two neighbours with `+` («те» + «бя»), not with a dash, so the report can quote it with no em dash.

## Tests added (16)

- `underlay-page.test.ts`, 12 on `seatPage`: «те», long dash, «бя» gives one word, begin and end (with `segments`, `sewing`, the gaps, and `mid`); the same pieces stay apart where «тебя» is not a word, and their notes are the notes of the join; «ем,», long dash, «е» stays two words, clause (b); a refused unit before the dash, clause (a); a capital after it, clause (c); «су», «е», «ты» joins both dashes; «яр», «ким», «я» gives «ярким» and «я»; «бала», then «слу», «чай», «но» gives «бала» and «случайно»; a dash beside a folded proclitic does not join; a dash at a row's edge stays a mark and is counted as `edge`; «у», long dash, «дѣлъ» joins through the modern form «удел»; and a system that took the extender marks keeps `_` and joins nothing.
- `underlay-dash-join.test.ts`, 2: no lines for a page with no long dash, and the two lines quoted exactly for a run that joins once and is refused once.
- `stamp.test.ts` 1, `underlay-switch.test.ts` 1 (the new stale stamp).

`underlay-extender.test.ts:185-196` passes unchanged. The four files with `longDash: 0` in a stats fixture are unchanged.

## Gates, measured on the base first

Both baselines were measured at `f316a7d0` in a clean second checkout (a `git worktree`), before any change reached it. My first attempt ran in the lane's own tree while I was editing, so I threw it away and did not use it.

| Gate | Base `f316a7d0` | After |
|---|---|---|
| 4, `apps/web` vitest | 7148 passed, 5 skipped (7153), 382 files | 7164 passed, 5 skipped (7169), 383 files |
| 5, `packages/score-parser` vitest | 913 passed, 5 skipped (918), 45 files | 913 passed, 5 skipped (918), 45 files |

Gate 4 moves by +16, the 16 tests above. Gate 5 does not move. Type check: `svelte-check` 0 errors, 12 warnings in 5 files, before and after. Build: `pnpm build` exit 0. `pnpm ratchets` exits 0, no ceiling raised or lowered. Playwright was not run.

## Done-when, item by item

### 1. The Lamm scan through the app's own scan route

I staged a copy of `tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf` under the gitignored `apps/web/static/reader/`, ran the dev server (`pnpm dev`, which fetched homr's models), and gave the file to the app's file input (`input.hidden-input`) in headless Chromium, as `e2e/heic-reader-path.test.ts` does. homr read 2 of 2 pages in 163,505 ms on WebAssembly. The console's long-dash lines, quoted in full:

Page 1:

```
[omr] underlay: long dashes in the seated rows: 6, 2 joined, 0 at a row's edge; s1r1 «Ти» + «ха»: no join (dictionary), segments Ти|ха|я, sewing Ти|хая, gaps -19.8/21.9 px, mid 0.75; s1r1 «ха» + «я,»: join, segments Ти|ха|я, sewing Ти|хая, gaps 25.4/40.4 px, mid 0.98; s1r1 «-» + «Ла»: no join (a), gaps 156/-104.2 px, mid 0.73; s3r1 «пес» + «ня»: no join (dictionary), segments пес|ня, sewing пес|ня, gaps -107.8/34.5 px, mid 0.81; s3r1 «ны» + «ла.»: join, segments уны|ла, sewing уныла, gaps -27.3/25.9 px, mid 0.81; s3r1 «деж» + «да»: no join (dictionary), segments надеж|да, sewing надеж|да, gaps 64.7/18.7 px, mid 0.86
[omr] underlay: long dashes refused by the dictionary alone: 3; runs: s1r1 Ти|ха|я; s3r1 пес|ня; s3r1 надеж|да
```

Page 2:

```
[omr] underlay: long dashes in the seated rows: 7, 3 joined, 0 at a row's edge; s1r1 «;» + «Быст-»: no join (a), gaps 32/280.1 px, mid 0.27; s1r1 «ни» + «я;»: join, segments мгновени|я, sewing мгновения, gaps -91.6/15.2 px, mid 0.83; s1r1 «не» + «под»: no join (dictionary), segments не|подвижный, sewing не|подвижный, gaps 36.6/31.9 px, mid 0.7; s2r1 «Мно» + «го»: join, segments Мно|го, sewing Много, gaps -109.4/28.4 px, mid 0.8; s2r1 «.» + «ни»: no join (a), gaps 111.6/-96.3 px, mid 0.92; s3r1 «мо» + «я,»: join, segments мо|я, sewing моя, gaps 31.3/31.3 px, mid 0.66; s3r1 «но» + «ка»: no join (dictionary), segments но|ка, sewing но|ка, gaps 35.9/50 px, mid 0.63
[omr] underlay: long dashes refused by the dictionary alone: 2; runs: s1r1 не|подвижный; s3r1 но|ка
```

The page's own line counts 11 long-dash tokens on each page over all nine rows; the log lists the 13 in the three rows that were seated (6 and 7). The rest are in rows no system seats (a second verse or another language), which nothing reads. The scan does carry long dashes, so the proof did not have to move to the desk's line. Then: «95 syllables written on 2 of 2 pages, 2 units left unseated».

`s` is the system and `r` the row, from 1. A negative gap means the boxes overlap in x: the neighbour in x-centre order is wider than the dash.

### 2, 3, and 4. Seats, one vowel per note, and the words, compared by script

**How it was compared.** To keep the reader's own variance out of the comparison, the before and after were made from ONE reading of each page. For that run only, the reader also ran an unchanged copy of the base's `underlay-page.ts` on the same layout and the same tesseract boxes, and printed both results as JSON. A Python script compared them. That instrumentation was removed before the gates and the commit, and is not in the branch.

- **Seats: identical on both pages.** Page 1, 47 syllable seats `(note, text)`, the same list before and after. Page 2, 48, the same.
- **One vowel per note: identical.** Page 1: the same two breaches before and after (note 17 `no-syllable`; note 46 `many-vowels`, «ющем»). Page 2: none, before and after. The `carried` words: page 1 none; page 2 one, «по», before and after. The per-system counts (free notes, units, the reading taken) are identical.
- **The words.** Every changed word, before and after:

| Page | Before | After | Right? |
|---|---|---|---|
| 1 | «ха» «я,» (with «Ти» before) | «хая,» (with «Ти» before) | **No.** The word is «тихая»; see the finding |
| 1 | «уны» «ла.» | «уныла.» | Yes |
| 2 | «мгновени» «я;» | «мгновения;» | Yes |
| 2 | «Мно» «го» | «Много» | Yes |
| 2 | «мо» «я,» | «моя,» | Yes |

Page 1's words after, in full: «Комнат ка тесна я, Ти хая, миЛа я; непрогляд на я, тень безъот ветна. я; Дума глубокая, пес ня уныла. я; В быющемся сердце надеж да за ветна я;». Page 2's: «Быстрыи лет, за мгновеньем мгновения; Взор не подвижный на счастье далеко е; Много сом не ни я, мно го терпе ни я. Вот она ночь моя, ночь оди но ка я.». Most of the cuts left («тесна я», «за ветна я», «оди но ка я») have no long dash between the pieces in this reading, so this lane cannot reach them.

### 5. Gates

Above: both at their baselines plus the 16 new tests, type check 0 errors, build exit 0, ratchets exit 0.

### 6. The desk's line

Not mine. It needs Dann's prints in `~/Downloads`.

## The finding: the dictionary's tie-break refuses right joins

`sewByDictionary` chooses the sewing with the most known letters and, **on a tie, the one with more pieces** (`underlay-fallback.ts`, its doc comment and the `pieces > chosen.pieces` test). So wherever every piece is itself a dictionary word, the pieces tie with the whole word and stay apart. On this scan:

- «пес» + «ня»: «пес» (3) + «ня» (2) = 5, «песня» = 5. Kept apart.
- «не» + «подвижный»: 2 + 9 = 11, «неподвижный» = 11. Kept apart.
- «Ти» + «ха» + «я»: «ти» (2) + «хая» (3) = 5, «тихая» = 5. Kept apart, and worse: the sewing joins «ха» and «я» into «хая», so the page now reads «Ти» «хая» where it read «Ти» «ха» «я». That is a wrong join, made of a dictionary word, as the brief predicted a wrong join would be.
- «надеж» + «да»: «надежда» is a key of the dictionary file, and the sewing refused it, so «надеж» must count as known by some path; which one is NOT ESTABLISHED (it is not a key of `dictionary.86d83340-a.json` or `-b.json`).

What I checked: every one of «песня», «надежда», «неподвижный», «тихая», «пес», «ня», «ти», «хая», «не», and «да» is a line key of `apps/web/static/data/dictionary.86d83340-a.json`. The letters were all Cyrillic (checked character by character), so no Latin look-alike is to blame.

**What I did not do.** I did not change the tie-break, because the brief names `sewByDictionary` as the ratification and asks for nothing more. **A suggestion for the desk, not built:** for the long-dash call only, break a tie toward FEWER pieces (the joined word). On this scan that would join «песня», «неподвижный», «тихая» (and so mend «хая»), and «надежда». Its cost is the pairs that make a third word: «по» + «том», «за» + «то», «да» + «же», and «то» + «же» tie today and stay apart, and would join. The print's own witness (a long dash, set between syllables) is what would separate those, and the log is where the desk would see whether it does.

## The brief's open questions, looked up

- **In the dictionary file (`dictionary.86d83340-a.json`, as line keys):** «тебя», «суеты», «покрывала», «черты», «или», «уже», «даже», «зато», «потом», and «тоже», and every piece: «и», «ли», «у», «же», «да», «за», «то», «по», «том».
- **What the sewing does with them, by its arithmetic (INFERENCE, not run on a print):** «те» + «бя» joins (4 against 2). «и» + «ли» and «у» + «же» join («и» and «у» are one letter and count for nothing, so the whole word wins). «по» + «том», «за» + «то», «да» + «же», and «то» + «же» tie and stay apart.
- **How often a dash stands at a row's edge:** 0 of 13 on this scan.
- **Whether the dash box is tight enough to tell a baseline line from a mid-height dash:** the mid-heights here run from 0.27 to 0.98 of the ink band, and all but one of the 13 lie between 0.63 and 0.98. That is one scan, and NOT ESTABLISHED as a rule.

## What each reader of the row's words would do if it joined (item 6, reported, not changed)

`rowWordSpans` still ends a word at every long dash. If it joined instead:

- `rowLanguage` (and `stats.words`, `stats.known`) would see «тебя» where it sees «те» and «бя», so a row with many long dashes would count more known words and be called Russian more often.
- `fallbackRow` would sew whole words before it starts, so fewer rows would need it.
- `foldClitics` would find hosts by the joined word, so a clitic could ride into a word across a dash. That changes units, so it could move seats.
- `chooseLook` (`underlay-choose.ts:31`) would score a second look by joined words, so it could keep a different look.

Each of those can move a seat, which is why the brief leaves them alone.

## What could not be established

- Whether the four refusals above are the whole of the tie-break's cost: one scan, two pages.
- How «надеж» counts as a known word.
- The singer's cure (a space typed in LYRICS keeps each piece on its note): the desk's line, not run here.
- Whether `mid` tells a baseline line from a mid-height dash on any print.
- NOT ESTABLISHED beats a complete invented answer.

## r2: a tie goes to the joined word (DESK RULING 2026-12-04)

The desk ruled on the finding above, after Fable's review (`review-fable-lane105-tie-break_r1_2026-12-04.md`, on the desk's tree; its text reached the lane through the coordinator). This is a second commit on top of `6c5afaa7`, on the same branch.

**In plain words.** When the joined word and its pieces are all dictionary words, the long-dash join now chooses the joined word. On the Lamm scan, that fixes «тихая» (no more «хая»), and makes «песня», «неподвижный», and «надежда» whole. No seat moved, and the one-vowel-per-note results are identical to the base.

### Item by item

1. **`sewByDictionary` takes a fourth parameter, `tie: 'more' | 'fewer' = 'more'`** (`underlay-fallback.ts`). With `'fewer'`, on equal known letters the sewing with fewer pieces wins. The default and `fallbackRow`'s calls do not change. The doc comment states both.
2. **`dashJoins` asks with `'fewer'`.** The header of `underlay-dash-join.ts` now says, tagged DESK RULING: a run joins wherever its joined segments are a word the dictionary holds, including where every segment is itself a word («пес» + «ня», and «по» + «том» too); the print's long dash is the witness and the dictionary only ratifies; and the singer's cure for a wrong join is a space in LYRICS (Dann, 2026-12-04 18:15).
3. **`DashEntry` gains `tie`:** true where the dash joins and the segments on both sides of it are each a known word of two letters or more (`wordKnown`). `dashLines` prints `join (tie)` for those. The gaps and `mid` stay in the log; nothing reads them.
4. **Tests, 6:** on `seatPage`, «пес|ня» gives «песня» with `tie` true; «Ти|ха|я» gives «тихая», both dashes joined; «не|подвижный» gives «неподвижный»; «надеж|да» gives «надежда»; «по|том» gives «потом» with `tie` true, a cost pinned on purpose, with a comment naming the ruling. On `sewByDictionary` alone (`underlay-fallback.test.ts`): the default still returns «пес», «ня», and `'fewer'` returns «песня».
5. **Stamp:** `underlay@7` kept, as it has not shipped; its sentence now says a tie goes to the joined word.
6. **The Lamm scan, read again** through the app as before, with the same one-reading comparison against the base's `underlay-page.ts` (the temporary instrumentation removed again before the gates and the commit).

### The Lamm scan, r2

- **Seats: identical to the base** on both pages (47 and 48 `(note, text)` seats).
- **One vowel per note: identical to the base.** Page 1 the same two breaches (note 17 `no-syllable`, note 46 `many-vowels` «ющем»); page 2 none. `carried` identical (page 2, «по»). Per-system counts identical.
- **Every changed word, against the base:**

| Page | Base | r2 | Right? |
|---|---|---|---|
| 1 | «Ти» «ха» «я,» | «Тихая,» | Yes |
| 1 | «пес» «ня» | «песня» | Yes |
| 1 | «уны» «ла.» | «уныла.» | Yes |
| 1 | «надеж» «да» | «надежда» | Yes |
| 2 | «мгновени» «я;» | «мгновения;» | Yes |
| 2 | «не» «подвижный» | «неподвижный» | Yes |
| 2 | «Мно» «го» | «Много» | Yes |
| 2 | «мо» «я,» | «моя,» | Yes |

Eight joins, none wrong that I can see. The one remaining dictionary refusal, «но» + «ка», is right: the word is «одинокая», and in this reading «оди» and «я» are not linked to it by a long dash.

The console's long-dash lines, r2, quoted in full:

Page 1:

```
[omr] underlay: long dashes in the seated rows: 6, 5 joined, 0 at a row's edge; s1r1 «Ти» + «ха»: join (tie), segments Ти|ха|я, sewing Тихая, gaps -19.8/21.9 px, mid 0.75; s1r1 «ха» + «я,»: join, segments Ти|ха|я, sewing Тихая, gaps 25.4/40.4 px, mid 0.98; s1r1 «-» + «Ла»: no join (a), gaps 156/-104.2 px, mid 0.73; s3r1 «пес» + «ня»: join (tie), segments пес|ня, sewing песня, gaps -107.8/34.5 px, mid 0.81; s3r1 «ны» + «ла.»: join, segments уны|ла, sewing уныла, gaps -27.3/25.9 px, mid 0.81; s3r1 «деж» + «да»: join (tie), segments надеж|да, sewing надежда, gaps 64.7/18.7 px, mid 0.86
[omr] underlay: long dashes refused by the dictionary alone: 0
```

Page 2:

```
[omr] underlay: long dashes in the seated rows: 7, 4 joined, 0 at a row's edge; s1r1 «;» + «Быст-»: no join (a), gaps 32/280.1 px, mid 0.27; s1r1 «ни» + «я;»: join, segments мгновени|я, sewing мгновения, gaps -91.6/15.2 px, mid 0.83; s1r1 «не» + «под»: join (tie), segments не|подвижный, sewing неподвижный, gaps 36.6/31.9 px, mid 0.7; s2r1 «Мно» + «го»: join, segments Мно|го, sewing Много, gaps -109.4/28.4 px, mid 0.8; s2r1 «.» + «ни»: no join (a), gaps 111.6/-96.3 px, mid 0.92; s3r1 «мо» + «я,»: join, segments мо|я, sewing моя, gaps 31.3/31.3 px, mid 0.66; s3r1 «но» + «ка»: no join (dictionary), segments но|ка, sewing но|ка, gaps 35.9/50 px, mid 0.63
[omr] underlay: long dashes refused by the dictionary alone: 1; runs: s3r1 но|ка
```

Then: «95 syllables written on 2 of 2 pages, 2 units left unseated», as in r1.

### Gates, r2

| Gate | Base `f316a7d0` | r1 `6c5afaa7` | r2 |
|---|---|---|---|
| 4, `apps/web` vitest | 7148 passed, 5 skipped (7153), 382 files | 7164 passed, 5 skipped (7169), 383 files | 7170 passed, 5 skipped (7175), 383 files |
| 5, `packages/score-parser` vitest | 913 passed, 5 skipped (918), 45 files | the same | the same |

Gate 4 moves by +6 over r1, the six tests above. Type check: `svelte-check` 0 errors, 12 warnings in 5 files. Build: `pnpm build` exit 0. `pnpm ratchets` exits 0, no ceiling moved.

### The open question, answered by the desk

«надеж» counts as known through ё-restoration in `lookupStress` (`packages/phonology/src/engine.ts:736-755`; «надёж» is a key). That is the desk's reading, relayed; I did not reread those lines.

## Not done

No pull request opened, `Shane` and `main` untouched, no `.bak` file created. The staged PDF under `apps/web/static/reader/` is gitignored and not committed.
