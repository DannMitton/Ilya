# Code: the strings row, six singer-facing lines and one Guide figure

Written by the desk 2026-12-01 23:0x. **Every line below is ruled.** Nothing here is a draft
for Dann, and nothing in it coins French: each change either applies a term he has already
settled or carries wording he himself ruled. Branch: cut from `Shane` at `e94e95ce`.

## What this is for

Three words are doing three jobs in Ilya's strings. "The page" names Ilya's own document, and
it has been settled as that name since the beginning. A singer's scanned sheet is "the print"
and « l'imprimé » (Dann 2026-11-30 20:45). The browser's page is neither, and a singer who
reads "Reload the page" or "you leave this page" cannot tell which of the three she is being
told about. **Where it bites: `storage.saveFailed.generic` tells her that her syllable
placements will be lost "when you leave this page", and a singer who moves from MELODY to
TEXT can read that as a warning about moving.** That is the desk's reading of the words and
is not measured on a singer.

## Step 1: the scanned sheet is the print, two strings

`apps/web/src/lib/i18n.ts`. Ruled by Dann 2026-11-30 20:45. The key names do not change.

| key | now | after |
|---|---|---|
| `intake.pdf.noText` (`:1011`) | "If it is a picture of a page" / « S'il s'agit d'une image de page » | "If it is a picture of the print" / « S'il s'agit d'une image de l'imprimé » |
| `upload.status.readingPage` (`:1162`) | "Reading the page…" / « Lecture de la page… » | "Reading the print…" / « Lecture de l'imprimé… » |

The rest of each string is untouched. **The French is a substitution of his own ratified term,
not new French:** « l'imprimé » is already Ilya's word for the scan at `loupe.recentre`,
`loupe.apertureResize`, and `loupe.printUnplaced`, all ratified 2026-12-01 19:06.

## Step 2: the browser's page is a tab, four strings

`apps/web/src/lib/i18n.ts`. Ruled by Dann 2026-11-30 20:49 (*"I choose Option a"*). **The
replacement wording is his, recorded at `OPEN.md`, THE SINGER'S SCAN IS "THE PRINT".**

| key | now | after |
|---|---|---|
| `upload.err.wasmLoadFailed` (`:1201`) | "Reload the page and try again." / « Rechargez la page et réessayez. » | "Reload Ilya and try again." / « Rechargez Ilya et réessayez. » |
| `upload.err.msczWasmLoadFailed` (`:1203`) | the same two sentences | the same two replacements |
| `storage.saveFailed.generic` (`:1623`) | "lost when you leave this page." / « perdues lorsque vous quittez cette page. » | "lost when you close this tab." / « perdues lorsque vous fermerez cet onglet. » |
| `storage.none` (`:1666`) | "will not survive closing the page." / « ne survivra pas à la fermeture de la page. » | "will not survive closing this tab." / « ne survivra pas à la fermeture de cet onglet. » |

**The French tense is corrected in the same pass, and that is part of his ruling:** « lorsque
vous quittez » becomes « lorsque vous fermerez », because the loss follows the closing.

## Step 3: the Guide's figure 25, where the two languages teach different things

`apps/web/src/lib/components/Reading/GuideContent.svelte`. **Ratified by Dann 2026-12-01
22:18**, under his ruling of 22:19 that the two languages agree in content and register
(`PRODUCT.md`, BOTH LANGUAGES).

The figure's screenshot shows the custom gloss field open on «Жестокосердой» with "translation
here :)" typed into it. The English caption (`:493`) teaches the custom gloss, which is what
the picture shows. **The French caption (`:183`) teaches instead that «ё» always carries the
stress**, which the picture does not show, and a grep of the file finds that lesson in French
alone.

1. **Replace the French caption at `:183`** with the ratified text:

   « Les gloses du dictionnaire sont parfois justes grammaticalement, mais sans vie
   dramatique. Cliquez sur Dictionnaire pour rendre le champ de glose modifiable. Le champ
   accepte jusqu'à vingt caractères et paraît sur la page à la place de la glose produite
   automatiquement. Votre glose paraît alors sous le mot, à la place de l'entrée du
   dictionnaire. Les gloses personnelles survivent aux nouvelles transcriptions et paraissent
   à l'impression, sauf si le mot sous la glose change d'une transcription à l'autre, auquel
   cas la glose est abandonnée. »

2. **Both alt texts name a word the picture does not contain**, «закалённому». Replace them.
   French (`:182`): « Le mot Жестокосердой sélectionné sur la page, avec son champ de glose
   ouvert dans le panneau Analyse. » English (`:492`): "The word Жестокосердой selected on the
   page, with its custom gloss field open in the Analysis panel."

**Do not delete the «ё» lesson's content from the record and do not relocate it.** It is true
and it is owed a home in both languages, with a figure that shows a word carrying «ё». That is
a separate item and it is the desk's, not this lane's.

## What this lane does NOT carry

The Guide still says "the paper" ten times in English and « le papier » three times in French,
against the settled "the page" and « la page ». **Each instance needs a judgement about whether
it names Ilya's document or a physical sheet, so it is its own row and not a substitution.**
Leave every one of them alone.

## The search this brief ran

`grep -rn` over `apps/web/src` for the literal English of all six strings outside `i18n.ts`:
nothing. The pins reference their KEYS, not their text (`lib/omr/scan.test.ts` for
`upload.status.readingPage`, `lib/library/notices.test.ts` for both storage lines), so **the
expectation is that gate 4's count does not move.** Report it either way; if it moves, say
which file moved it.

## Constraints

- Change no key name, and add no key.
- Coin no new French and no new English. Every line above is ruled or is a substitution of a
  ruled term.
- OQLF typography in every French line: a no-break space before « : », the guillemets as
  written here, U+2019 for the apostrophe.
- Touch nothing under `docs/memory/`.
- **NOT ESTABLISHED beats a complete invented answer.**
- House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no
  `simply`, `just`, `easy`, no exclamation marks.

## Done when

1. All six strings read as the tables say, in both languages.
2. The Guide's figure 25 carries the ratified French caption and both new alt texts, and
   «закалённому» appears nowhere in that figure.
3. **Gate 3 is run and reported** (`pnpm --filter @ilya/web check`), as well as gate 4 and gate
   5, each figure saying whether scipy was present. A missing gate 3 figure is not a pass.
4. The report says whether gate 4's count moved, and if so which file moved it.

## What the desk could not establish

- Whether a singer has ever read `storage.saveFailed.generic` as a warning about moving between
  MELODY and TEXT. That is the desk's reading of the words and was never measured on a singer.
- Where the «ё» lesson belongs. Held, and the desk's.
