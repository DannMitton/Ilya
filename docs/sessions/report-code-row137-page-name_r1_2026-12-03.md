# Report r1: the name a saved or printed page takes (QUEUE row 137)

2026-12-03, cloud lane `cloud-lane-100`, cut from `8432496d`. Brief: `brief-code-row137-page-name_r5_2026-12-03.md`, read in full first. Pushed to `cloud-lane-100` only. No pull request. Nothing under the other lane's files (`Loupe.svelte`, `loupe-render.ts`, `loupe-hold.ts`, `LoupePrintStrip.svelte`, the Loupe e2e specs) was edited.

## Result

Row 137 is built and its unit and running-page proofs pass. The ratchet held: `routes/+page.svelte` is 5532 lines against a ceiling of 5533. Two things are not clean and are reported below: gate 5 has failures I could only partly attribute, and done-when 8 is NOT ESTABLISHED.

## The brief's open question: when `doc.name` is filled

**Answer: it cannot stand in for the chain's tail, so step 2 stands.** Read this session:

- `nameIfUnnamed` (`+page.svelte:3435-3443`) writes `doc.name` once, and only while it is `''` (`:3440`). It is called from `handleInput` (`:2363`, `:2385`) and `handleMetadataChange` (`:3424`), so it fires when the poem or the metadata arrives.
- It calls `nameFor(doc.toRecord(), songs)` (`songs.ts:179-189`), which is `proposeName` plus `uniqueName`. When a title or composer exists it returns `Composer, Title` or the title or the composer, so the name is not the tail even when it is filled.
- It is never refreshed. A title typed after the first words stays out of it, and a title cleared afterwards stays in it.
- `uniqueName` can append ` (2)`.
- The singer can overwrite it (`+page.svelte:3236`, `doc.name = name`).

Any of these would have put a stale, suffixed, or hand-typed name into a page name. The brief had already ruled `doc.name` out of a page's name (DESK DEFAULT); this is the reading that agrees.

## What I built

| file | change |
|---|---|
| `apps/web/src/lib/page-name.ts` (new, 144 lines) | `pageName(input)`, a pure function; `syncPageTitle`, `applyPageTitle`, `holdStaticTitle`, `releaseStaticTitle` |
| `lib/library/songs.ts` | `nameTail(fileName, publishedPoem, poem)` exported from `proposeName`'s tail; `proposeName` calls it, otherwise unchanged. `songs.test.ts` is unedited and passes. |
| `lib/library/binder.ts` | `binderFileName`'s sanitizing and byte cap split into `sanitizeFileName`, `capFileNameBytes`, and `safeFileName` (both). `binderFileName` keeps its English `Untitled, ${today}` fallback inside itself and applies the cap after it, as before. `binder.test.ts` is unedited and passes. The raw control-character range in the regex was carried over byte for byte (checked with `git diff -a`). |
| `lib/page-config.ts` | `extractSurnameCased`, a mixed-case sibling beside `extractSurname`, which is not edited |
| `lib/voice/chart/print-sheet.ts` | `holdStaticTitle()` after the body class is added, `releaseStaticTitle()` in `cleanUp` |
| `routes/+page.svelte` | one import, one `$effect`, and `handlePrint` inlined (below) |
| `lib/page-name.test.ts` (new) | 22 unit tests |
| `e2e/page-name.test.ts` (new) | 4 running-page tests |

How a name is built, as read in `pageName`: the composer goes through `formatNameForPaper(composer, COMPOSERS, language)`, the same call `TitlePage.svelte:88` makes, then `extractSurnameCased`. The song part is surname and title, then title, then surname, then `nameTail`, then `placeholderName(createdAt, t('songs.untitled', language))`. Each part is sanitized before the chain tests it for empty. The song part is capped alone and the page name is appended after it. If the cap lands right after the joining hyphen, the stray ` -` is removed (a test pins it with a 177-character surname). The page name is the tab's own word: `tab.text`, `tab.markedScore`, `tab.insights`. **No string is added to `i18n.ts` and no French is coined.**

The vowel-space hold is counted, not a flag, and the static title is captured once, never read at open, so a second press cannot take the static title for the song's.

## What the page gained and what I gave up

**`routes/+page.svelte`: gained 2 lines, lost 3, net −1. 5533 to 5532.**

- Gained: `import { syncPageTitle } from '$lib/page-name';` and `$effect(() => syncPageTitle(doc, activeTab, language));`, the second with a short trailing pointer comment on its own line.
- Lost: `function handlePrint() { window.print(); }`, three lines with one caller. The button is now `onclick={() => window.print()}` (the candidate the brief offered). Behaviour is the same.
- Not done: no comment deleted, no statements joined, **`scripts/ratchets.json` not touched.** `node scripts/ratchets.mjs` prints `ratchets: OK` and suggests lowering the page's ceiling to 5532. I left that for you; many other ceilings are also unlowered, so I followed that pattern.

## Done-when

| # | status | evidence |
|---|---|---|
| 1 | met | `e2e/page-name.test.ts`, test 1, with the Sunless 1 fixture open: `Mussorgsky - Without Sun, no. 1 Within Four Walls - TEXT`, `... - MELODY`, `... - INSIGHTS`. Three different strings. The fixture's own title has a colon (`Without Sun, no. 1: Within Four Walls`); the sanitizer turns it into a space. |
| 2 | met | Same test after `.lang-pill` with no reload: `Moussorgski - Without Sun, no. 1 Within Four Walls - CHANT`, then `... - TEXTE`, then `... - APERÇUS`. The fixture's composer is `Modest Mussorgsky`, which has a French form. |
| 2a, 2b, 2c, 2d, 2e | met | `page-name.test.ts`: `Mussorgsky` against `Moussorgski`; `Stravinsky` in both, asserted as that literal and after checking the entry has no `french` field; `Anna Smith` gives `Smith` in both; a Cyrillic title is byte-identical; one loop over `COMPOSERS` in both languages |
| 3 | met | e2e test 1 switches tabs with no reload |
| 4 | met | unit: no title, no composer, neither with words pasted, neither with a score file name, neither with nothing, a title of `///`, and two titles that reach the byte cap with the page name present. E2e adds a song-less page (`Untitled, <ISO date> - TEXT` and the other two) and a pasted poem with neither (`Я помню чудное мгновенье - <tab>`). |
| 5 | met | `Rimsky-Korsakov - A B C - MELODY`, asserted on `pageName`, with both `Nikolai Rimsky-Korsakov` and `Rimsky-Korsakov, Nikolai` |
| 6 | met | e2e test 2: LEARN and GUIDE read `Ilya — Russian Lyric Diction`, and MELODY brings the song's name back |
| 7 | **unit only** | The hold, the double press, a name that changes while held, and no `document` are tested on `page-name.ts`. **I did not print the vowel-space sheet in the running page.** Whether it can be printed with a titled song open is NOT ESTABLISHED. |
| 8 | **NOT ESTABLISHED** | A headless browser has no tab strip, so a screenshot of the label cannot be taken here. The strings above are what the tab carries. A screenshot needs Chrome headed, on your side. |
| 9 | met | unit coverage as listed, plus the tie test of the surname sibling |
| 10 | met for the page, see gates for the rest | 5532 against 5533 |

## Gates

| gate | brief's baseline | this lane | note |
|---|---|---|---|
| 3 type check | 0 errors, 12 warnings, 5 files | 0 errors, 12 warnings, 5 files | |
| 4 unit | 7123 passed, 1 skipped (7124) | **7141 passed, 5 skipped (7146)** | 7146 is 7124 plus my 22 tests. The 4 extra skips are `it.skipIf(!havePython)` at `burg.test.ts:30`, `:31`, `:59`, `:80`: this sandbox lacks numpy or scipy. |
| 5 e2e | 913 passed, 5 skipped (918) | **361 passed, 6 failed, 2 skipped (369)** | see below |
| ratchets | | OK | |

**I did not confirm the step 0 baselines for gates 3 and 4 on a clean tree before editing.** My first baseline run started while I was editing, so I stopped it. Gate 3 matched the brief's figure on the first run. Gate 4's figure on the final tree reconciles to the brief's by arithmetic, as above, and not by a clean run.

**Gate 5.** I ran `playwright test --project=chromium`, which says `Running 369 tests`. The brief's 918 is not comparable to that and I cannot explain the difference: NOT ESTABLISHED. Of the six failures:

- **Four fail identically on untouched `8432496`** in this sandbox: `insights-key-lines.test.ts:780`, `insights-page.test.ts:224`, `loupe-aperture.test.ts:42`, `loupe-header.test.ts:47`. I did not establish why. Three of 5 OMR model files could not be fetched here (HTTP 404 on the homr release URLs), which may or may not be involved.
- **Two failed once in the full run and then passed on my branch:** `repertoire-recedes.test.ts:13` passed alone, and `time-signature-card.test.ts:37` failed once more in isolation on a 180 s timeout, then passed (13.7 s) on a second isolated run. It passed on `8432496`. I read this as timing flake and cannot prove it. Neither file touches the title.

Gates 1, 2, and 6 to 8 were not named to me and were not run.

## Corrected error, for the working file

My first version of `syncPageTitle` typed the song's poem as `doc.poem`. `SongDocument` has no `poem`; the record's `poem` is `doc.inputText` (`document.svelte.ts:73`, `:324`). Gate 3 caught it (1 error). Fixed before the commit.

## What could not be established

- What any browser proposes from `document.title`, what it does to `/`, `:`, or length, and when it reads the title. Not tested; no browser dialogue was opened.
- Whether a state with no `doc` exists beyond `+page.svelte:271`. Not examined. The effect reads `doc` unguarded, as the rest of the page does.
- Whether the vowel-space sheet can be printed with a titled song open, and whether its Print can be pressed twice.
- The `svelte:head` question does not arise: the title is set with `document.title`, and `app.html:45` is untouched.
- Why the four baseline e2e failures fail here.

## For a later row

- A poem print and a lyrics print of one song propose the same filename, as the brief said they would (`text-header.ts:23-26`).
- One song can reach Downloads under two rules: the binder as her own name or composer-comma-title, and the PDF as surname, title, and page.
- By reading the effect (not measured), the title is rewritten whenever the title, composer, poem, tab, or language changes.

## Written under the brief and your instruction

The brief says "Commit nothing". Your instruction for this lane says to commit the report with the work and push to `cloud-lane-100`, which is the cloud lane's ruled exception. I followed the instruction. The code is in the first commit and this report in the second.
