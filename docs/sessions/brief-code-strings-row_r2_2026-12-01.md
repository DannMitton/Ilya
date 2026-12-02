# Code: the strings row, six singer-facing lines and one Guide figure

r2, written by the desk 2026-12-01 23:2x, applying all four blocking amendments of
`review-fable-brief-strings-row_r1_2026-12-01.md`. r1 (md5 `a929d39d`) is superseded: **it
called the desk's own wording Dann's, it missed two Playwright pins, and every French
apostrophe in it was the typewriter one, which would have pasted into the file silently.**

Branch: cut from `Shane` at `e94e95ce`.

## What this is for

Three words are doing three jobs in Ilya's strings. "The page" names Ilya's own document, and
it has been settled as that name since the beginning. A singer's scanned sheet is "the print"
and « l’imprimé » (Dann 2026-11-30 20:45). The browser's page is neither, and a singer who
reads "Reload the page" or "you leave this page" cannot tell which of the three she is being
told about. **Where it bites: `storage.saveFailed.generic` tells her that her syllable
placements will be lost "when you leave this page", and a singer who has been moving between
MELODY and TEXT can read that as a warning about moving.** That reading is the desk's and has
never been measured on a singer.

## Whose words each line is, and this replaces r1's claim that all of them were his

- **His, ruled 2026-11-30 20:49** (`OPEN.md`, THE SINGER'S SCAN IS "THE PRINT"): "Reload Ilya
  and try again" / « Rechargez Ilya et réessayez », and « lorsque vous fermerez cet onglet »
  for `storage.saveFailed.generic`.
- **His, ratified 2026-12-01 23:12** (`OPEN.md`, THE STRINGS ROW'S RATIFIED TEXT): the three
  French values in step 1 and in `storage.none`, which were put to him as the desk's
  constructions.
- **His, ratified 2026-12-01 22:18** (same section): the Guide's figure 25 French caption and
  both alt texts.
- **The desk's, and marked as such:** the English of `storage.none`'s tail, "will not survive
  closing this tab", built from his own "close this tab" of 20:49; and both English sentences
  in step 1, which apply his ruled term to the existing sentence.

**r1 also said that all five Loupe strings were ratified on 19:06. Four were.**
`loupe.apertureResize` was never put to him, and `i18n.ts:750` still lists its choices as open.
It is not in this lane.

## Step 1: the scanned sheet is the print, two strings

`apps/web/src/lib/i18n.ts`. The key names do not change.

| key | now | after |
|---|---|---|
| `intake.pdf.noText` (`:1011`) | "If it is a picture of a page" / « S’il s’agit d’une image de page » | "If it is a picture of the print" / « S’il s’agit d’une image de l’imprimé » |
| `upload.status.readingPage` (`:1162`) | "Reading the page…" / « Lecture de la page… » | "Reading the print…" / « Lecture de l’imprimé… » |

The rest of each string is untouched.

**Two Playwright tests pin the literal English of the second one and r1 missed them**, because
its search covered `apps/web/src` and not `apps/web/e2e`: `apps/web/e2e/heic-offline.test.ts:77`
and `apps/web/e2e/heic-reader-path.test.ts:16`, both holding `Reading the page`. **Update both
to the new text in the same commit**, and say in the report whether they were passing before
the change or passing stale.

## Step 2: the browser's page is a tab, four strings

`apps/web/src/lib/i18n.ts`. Ruled by Dann 2026-11-30 20:49.

| key | now | after |
|---|---|---|
| `upload.err.wasmLoadFailed` (`:1201`) | "Reload the page and try again." / « Rechargez la page et réessayez. » | "Reload Ilya and try again." / « Rechargez Ilya et réessayez. » |
| `upload.err.msczWasmLoadFailed` (`:1203`) | the same two sentences | the same two replacements |
| `storage.saveFailed.generic` (`:1623`) | "lost when you leave this page." / « perdues lorsque vous quittez cette page. » | "lost when you close this tab." / « perdues lorsque vous fermerez cet onglet. » |
| `storage.none` (`:1666`) | "will not survive closing the page." / « ne survivra pas à la fermeture de la page. » | "will not survive closing this tab." / « ne survivra pas à la fermeture de cet onglet. » |

**The French tense is corrected in the same pass, and that is part of his ruling:** « lorsque
vous quittez » becomes « lorsque vous fermerez », because the loss follows the closing.

## Step 3: the Guide's figure 25, where the two languages teach different things

`apps/web/src/lib/components/Reading/GuideContent.svelte`. **The ratified text is in
`OPEN.md`, THE STRINGS ROW'S RATIFIED TEXT, and that section is the source. Copy it from
there, not from this brief.**

The figure's screenshot shows the custom gloss field open on «Жестокосердой» with "translation
here :)" typed into it. The English caption (`:493`) teaches the custom gloss, which is what
the picture shows. **The French caption (`:183`) teaches instead that «ё» always carries the
stress**, which the picture does not show, and the lesson appears in French alone. Replace the
French caption at `:183`, the French alt at `:182`, and the English alt at `:492`.

**Both alt texts name «закалённому», a word the picture does not contain.** They also say "the
paper" and « le papier », and the ratified replacements say "the page" and « la page ». **That
is the one place in this lane where those words change**, because he ratified the sentences
that carry them.

**Do not delete the «ё» lesson's content from the record and do not relocate it.** It is true
and it is owed a home in both languages, with a figure that shows a word carrying «ё». That is
the desk's, not this lane's.

## What this lane does NOT carry

- The Guide's other ten "the paper" and three « le papier ». Each needs a judgement about
  whether it names Ilya's document or a physical sheet. Its own row. Leave them alone.
- Four more strings that call the scan a page, found by Fable: `i18n.ts:1163`, `:914`, `:925`,
  `:1177`. Recorded as owed. Leave them alone.
- `loupe.apertureResize`, whose choices are open and which he has never seen.

## The search this brief ran

`grep -rn` over `apps/web/src`, `apps/web/e2e`, and `packages` for the literal English of all
six strings: two hits outside `i18n.ts`, both named in step 1 above. The unit pins reference
their KEYS, not their text (`lib/omr/scan.test.ts:39`, `lib/library/notices.test.ts:94`,
`:159`, `:192`, `:202`, `:208`), so **the expectation is that gate 4's count does not move.**
Report it either way; if it moves, say which file moved it.

## Constraints

- Change no key name, and add no key.
- Coin no new French and no new English. Every French line is ratified; the two English
  sentences in step 1 and `storage.none`'s English tail are the desk's and are already decided.
- **Every French apostrophe is U+2019, never U+0027.** Copy the French from `OPEN.md`, THE
  STRINGS ROW'S RATIFIED TEXT, rather than retyping it.
- OQLF typography: a no-break space before « : », the guillemets as the file already uses them.
- Touch nothing under `docs/memory/`.
- **NOT ESTABLISHED beats a complete invented answer.**
- House style: Canadian spelling, the Oxford comma, no em dashes, sentence case headings, no
  `simply`, `just`, `easy`, no exclamation marks.

## Done when

1. All six strings read as the tables say, in both languages, and the two Playwright pins read
   the new text.
2. The Guide's figure 25 carries the ratified French caption and both new alt texts.
3. **Three greps are run and their output is in the report**, because a done-when that only
   says "it reads as the table says" can pass with the old text still present elsewhere:
   - every old fragment is gone across `apps` and `packages`: `Reading the page`,
     `picture of a page`, `Reload the page`, `leave this page`, `closing the page`,
     « image de page », « Lecture de la page », « Rechargez la page », « quittez cette page »,
     « fermeture de la page »;
   - `закалённому` returns 0 across `apps`;
   - no U+0027 appears in any French line this lane touched.
4. **Gate 3 is run and reported** (`pnpm --filter @ilya/web check`), as well as gate 4 and gate
   5, each figure saying whether scipy was present. A missing gate 3 figure is not a pass.
5. The report says whether gate 4's count moved, and if so which file moved it.

## What the desk could not establish

- Whether a singer has ever read `storage.saveFailed.generic` as a warning about moving between
  MELODY and TEXT. The desk's reading of the words, never measured on a singer.
- The text of "Option a" as it was put to him on 2026-11-30 20:49. The record holds his answer
  and the desk's paragraph, not the question.
- Whether the two Playwright tests currently pass or pass stale.
- Where the «ё» lesson belongs. Held, and the desk's.
