# Report: code the words the reader threw away (lane 1)

Brief: `brief-code-the-words-the-reader-threw-away_r2_2026-12-01.md`. Branch `cloud-lane-93`, cut from `Shane` at `0ab7d1fd`. One section per step, one commit per step.

## Baselines, measured on this base before any code (0ab7d1fd, clean tree, Linux, `pnpm install --frozen-lockfile`)

| Gate | Figure |
| --- | --- |
| Gate 4, web unit suite (`apps/web`, `pnpm test`) | 374 files, 7001 passed, 5 skipped (7006) |
| Gate 5, score-parser (`packages/score-parser`, `pnpm test`) | 45 files, 913 passed, 5 skipped (918) |
| Type check (`svelte-check`) | 0 errors, 12 warnings |
| `node scripts/ratchets.mjs` | exit 0 |
| `apps/web/src/routes/+page.svelte` | 5,533 lines, ceiling 5,533 |
| `packages/score-parser/src/types.ts` | 1,000 lines, no ceiling (1,000-line limit) |

The code under `apps/` and `packages/` is identical to the brief's tree (`git diff f96bc63 HEAD -- apps packages scripts` is empty). The brief's own figures for gate 4 and gate 5 are not quoted anywhere above; these are the lane's.

Reading "gate 4" and "gate 5" as the web suite and the score-parser suite comes from `docs/memory/ENVIRONMENT.md` (`gate 4 web-test`, `gate 5 score-parser`). The ship script that defines the gates is not in this repository, so that mapping is read from the memory file and not from the script. NOT ESTABLISHED against the script itself.

## Step 0: the spike

**Result: both passed.** Type check 0 errors and 12 warnings (the baseline); `pnpm ratchets` exit 0; no line added to `+page.svelte` or `types.ts`; no ceiling raised; no `.bak` file.

Built:

- `CarriedWord` and `ScoreWithUnseatedWords` beside `ScoreWord` in `apps/web/src/lib/score/vowel-resolver.ts`. `ScoreWithUnseatedWords` is `ParsedScore & { unseatedWords?: readonly CarriedWord[] }`.
- The cast inside `collectScoreWords`, for verse 1 only, which splices each carried word in at its `at`.
- An empty third reader: `withUnseatedWords` in `apps/web/src/lib/score/ingestion/ingest.ts`, wired outside `withExtenders` at the one MusicXML seam, returning `{ ...result, score }` with the property set. Its body is `readCarriedWords`, a stub in the new `apps/web/src/lib/omr/carried-words.ts` that returns an empty list, so a file with no field comes back by reference.

DESK DEFAULT, his to overrule: the brief names the property type as `readonly CarriedWord[]` and gives the carried word's shape as `{ raw, clean, slots: [], cells: [] }`. It also needs the word count the word stands after. I made `CarriedWord` a record `{ at, word }`, with `word` the exact shape the brief gives, so the anchor does not ride on the `ScoreWord` itself. Reversible: it changes one interface.

Checked after the build: the `src/lib/score` test folder, 86 files, 1551 passed. The full gates are run again at the last step, as the brief asks.

Not exercised yet, because the reader is empty: whether the property survives each deriving function (the brief's list of seven), which step 2 tests.

## Step 1: `sewWords` reports the tokens it leaves out, and the reader writes them into the text it already writes

**Gates after this step:** type check 0 errors, 12 warnings; `pnpm ratchets` exit 0; `+page.svelte` 5,533 and `types.ts` 1,000 (no line added); gate 4 7030 passed, 5 skipped (7035), which is the 7001 baseline plus 29; gate 5 913 passed, 5 skipped (918), unchanged. The build is run at the last step.

**What was built**

- `sewWordsAndLeftOut` in `underlay-words.ts`, one walk with two results; `sewWords` is now that function's `.words`, so its two callers (`underlay-page.ts`, `underlay-tokens.ts`) keep the `Word[]` they have. The three cases, each read in the code: a token no branch of the `note === null` arm takes (the new `else`), a held run that ends on an unseated token, and a token still held at the end. A token the fold takes (directly, or through `pending`) is not reported. Hyphens are off the ends of each token and the tokens of one held run are joined, so «ны-» then «е» is «ные».
- `Seat.far?: true` in `underlay-seat.ts`, set where `monotone` leaves a token out before the alignment (`FAR_FACTOR`). It is absent on every other seat, so no existing `Seat` comparison changed.
- `UnderlayPage.carried?` and `SongUnderlay.carried?`, both absent when empty, so the `toEqual` assertions on them stand (the full omr suite passed unchanged before any test of mine was added: 716 tests).
- `applyUnderlay` puts the words in the song's order: a page's `at` plus the words of every earlier page that is read and is not a page of the piano alone. It also returns `given`, the number of words that reach the joined text.
- `markCarriedWords` in `carried-words.ts`, called at `homr-reader.ts` beside `markUnreadBars` and `markExtenders`. It writes one `<miscellaneous-field name="ilya-unseated-words">` through the shared `setMiscField`.

**The encoding, as the brief asks it stated.** Entries joined by `|`; an entry is `at:K:text`. `at` is a whole number. `K` is `u` (a surplus token, or no free note) or `f` (every token of the word was left out as FAR). In `text`, the characters `%`, `|`, `:`, `&`, `<`, `>`, and every control character are written `%XX` with two capital hex digits, and nothing else is touched, so Cyrillic stays Cyrillic. The value therefore holds no `<`, no `&`, and no separator inside a text. Tests: `&`, `<`, `>`, `|`, `:`, `%`, and a newline round-trip through `encodeCarried` and `decodeCarried`; a value that is not an encoding reads as nothing.

**Where the counts disagree.** `countLyricWords` counts the `single` and `begin` syllables in the joined text's `<lyric>` elements. Where that is not `given`, `markCarriedWords` writes nothing and the console line says `N unseated word(s) not carried: the joined text holds X words and the pages gave Y`. Tested through the reader with a word on a note that does not exist.

**Done-when items this step settles**

- A scan read whose seating leaves a token out produces a MusicXML text holding that token's letters: tested through `makeReader` on the Tchaikovsky fixtures (`underlay-integration.test.ts`), with the place of each word among the song's words (`3:u:и|4:f:Дудка`). The reading back through `ingest.ts` is step 2.
- A test over the `seatPage` layouts in `underlay-page.test.ts` that leave a token out: the surplus layout (line 125), the cue layout (line 285), and the two fold layouts («шумного», line 60, and «ного», line 241, of which the first is tested; the second is the same mechanism and is NOT separately re-tested here). A page with a fold and nothing else left out has no `carried` key at all.
- A layout where the fold takes a mid-word token: the token is not in the field. The half of that item about `scoreWordsText` is step 2's.
- A mutant was run: setting `at` to 0 in the whole-word branch fails three tests.

**DESK DEFAULTS made in this step, each reversible**

- A word is `f` only where every token of it was FAR; a word mixing FAR and surplus tokens is `u`, so a later choice to drop FAR words keeps the letters of a mixed one. The brief did not say.
- `at` counts the open word as standing before the left-out word, so a word left out right after «Средь» has `at` 1.
- The count check compares word counts, not note ordinals, so it cannot tell two words swapped. It also assumes the pages' sewn order is the notes' order in the joined text (rows seated in reading order). NOT ESTABLISHED on real print, as the brief says.

**NOT ESTABLISHED in this step**

- Whether page and joined word counts agree on real print, which decides how often the carry-nothing fallback fires. The only joined texts run here are the three Tchaikovsky fixture pages, where they agree.
- How often a FAR token is joined by a hyphen. The fixtures do not hold one.
- The number of carried words on each fixture (the brief's Report item): no scan fixture of this repository has been put through the real seating here. That is for the last step, and only the layouts above are measured so far.
