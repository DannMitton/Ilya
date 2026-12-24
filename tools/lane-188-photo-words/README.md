# Lane 188: how well the words under the notes are read from a photograph

A repeatable measure, in two stages, of the app's own reader. No photograph, scan, or transcription is in the repository: they are
Dann's, and the edition (Mussorgsky, Музыка 1967) is in copyright. They are in his `Downloads/_colleague-pages/` (`photos-2026-10-27/`, `truth/`,
and `run-2026-10-19/songs/`). The page from his iPhone (IMG_6858) is in the project files, under `release/iphone-camera-test_2026-12-21/`, and its
transcription, made for this lane from the print, under `lane-188/`.

## Running it

1. Fetch the reading models into `apps/web/static/omr/models`, and start the app: `npx vite dev --port 5174`. Copy `homr-seam.ts.txt` to `apps/web/src/lib/omr/zz188.ts`.
   Do not edit that tree while it reads: a hot reload ends the read. Read the notes from one copy of the repository and work in another.
2. In a work folder with `ink/`, `xml/`, `out/`, and `cache/`, with `NODE_PATH=$(npm root -g)`:
   `node read-photos.cjs IMG_*.HEIC`. This is the app's decode and homr, about 3 to 4 minutes a page. It is done once.
3. For the words, in the tree to be measured (port 5173, or `PORT`): copy `reader-tap.ts.txt` to `apps/web/src/lib/omr/zz188tap.ts`, and in `underlay-client.ts` write
   `recognize: tapped(recognizeRow)`. Then `node words.cjs <variant> [ids]`, about 2 minutes for all pages. `DBG=1` keeps the picture of every row. Remove both files after.
4. `TRUTH=<folder of *.truth.json, and IMG_6858.truth.txt> python3 score.py <variant> <variant>`. `words-missed.py <variant>` lists the words that differ.
   `read-scans.cjs` and `scorescan.py` do the same for the scanned PDFs.

"Read right" is the longest common run of syllables in order, letters only. "On right note" asks also that the syllable stand on the note the print gives it.
"Whole words" are words with every syllable joined and every letter right.

## Measured, 2026-12-24 (cloud container, Chromium)

Before is Shane `fd5287b8`. The notes were read once and are the same in both.

| | syllables | read right | on right note | whole words |
|---|---|---|---|---|
| 42 photographs, before | 1,291 | 299 (23.2 %) | 265 (20.5 %) | 99 of 632 (15.7 %) |
| 42 photographs, after | 1,291 | 1,173 (90.9 %) | 1,146 (88.8 %) | 471 of 632 (74.5 %) |
| 16 scanned pages, before | 455 | 359 (78.9 %) | 339 (74.5 %) | 132 of 234 (56.4 %) |
| 16 scanned pages, after | 455 | 414 (91.0 %) | 397 (87.3 %) | 178 of 234 (76.1 %) |

IMG_6858 decoded here gives 51 of 53 syllables, and saved as a JPEG first (what an iPhone may hand to Safari), 52 of 53. IMG_6858 as a JPEG is not in the totals.
Two scanned pages lost one syllable each (songs 3 and 4).

The naturals, on 1,457 aligned notes: of 58 printed naturals the check finds 34, with one false, on a note homr had written natural already. It mends 4 of
homr's wrong pitches, both of IMG_6858's among them, and spoils none. On the 16 scanned pages it changes nothing.

What did not help, and is left out: cutting the photograph to the paper before homr reads it (12 pages: the same pitches right, 402 against 403 syllables on
the right note); a taller or shorter row for the word reader (40 or 27 pixels against 32: worse).

A check on pages the settings never saw: three pages from other prints (Sunless no. 2, Cui op. 62 no. 12, and Rachmaninoff op. 14 no. 2), as *simulated* photographs
made by another lane. Of 123 syllables, 17 were read right before and 110 after (89 %); on the right note, 8 and 100; whole words, 4 and 43 of 61.
The Cui page, in the old spelling, is the weakest: 24 of 39 on the right note. All 123 pitches were right, and the naturals check wrote nothing.

### On the combined code, later the same day

On today's Shane (`21510d64`) merged with `cloud-lane-193` (`aacbe1da`, and again at `0f2cb9e`, with the same figures), with letters written twice taken out (`underlay-doubles.ts`: «ньы» for «ны», «мМно» for «Мно»):

| | read right | on right note | whole words |
|---|---|---|---|
| 42 photographs | 1,181 of 1,291 (91.5 %) | 1,153 | 475 of 632 |
| 16 scanned pages | 417 of 455 (91.6 %) | 400 | 184 of 234 |
| 3 simulated photographs, other prints | 110 of 123 | 100 | 43 of 61 |

Before the doubled letters were taken out, lane 193 alone had moved the photographs from 1,173 to 1,176 and left the scans at 414.

Measured again on lane 193 at `4ab1422a` (which stands on `cloud-lane-206`), with a lone colon in the middle of a gap taken for the hyphen it was («Мно : го»): the same
syllables on every set, whole words 476 of 632 on photographs and 184 of 234 on scans.

One scanned page (song 3, page 4) still stands one syllable under the base: a row of noise is seated in its first system. Lane 196's confidence test (`cyrillicRows`,
`underlay-script.ts`) mends it. With that test added to the combined code, in a throwaway tree, that page goes from 10 to 13 syllables (the base had 11), the scans to 421, and
the photographs stay at 1,181, so the test's floor does no harm to photographs. When the two lanes meet in `seatPage`, `countedRow`, `most` (the scrap share),
and `fallbackRow` must all be given the Cyrillic rows only.

### The test pages, and which of them were sealed

The 42 photographs and the 16 scanned pages are the 1967 collection of `docs/memory/QUEUE.md` row 114, which is the test set. Printed pages 2 to 25 (its first file) were the
desk's diagnosis half. Printed pages 26 to 45 (IMG_6489 to IMG_6508, 20 photographs, 340 of the 632 words) were sealed for the gate. This lane was measured and
tuned on all 42 together before that was noticed, late on 2026-12-24, so those 20 pages are no longer a fair test of it. The numbers in `underlay-photo.ts`, `underlay-splinters.ts`,
`underlay-fallback.ts` (`countedRow`), `underlay-gap-join.ts`, `natural-signs.ts`, `underlay-page.ts` (`SCRAP_SHARE`), and `underlay-hyphens.ts` were all chosen that way.
DO NOT run the sealed pages again, and tune nothing more on the others, until Dann has ruled.

### The hyphens found in the picture (`underlay-hyphens.ts`)

Where every syllable of a word was right and the word still split, or ran into its neighbour, the cause was nearly always a printed hyphen that the word reader skipped, or took for a dash,
a period, or a colon. The hyphen is plain in the row's ink, so it is now found there. Measured on lane 190 (`fe38e85f`), on the first file and IMG_6858 only:

| | read right | on right note | whole words |
|---|---|---|---|
| 22 photographs, before | 606 of 643 | 587 | 234 of 292 |
| 22 photographs, after | 607 | 588 | 254 |
| 16 scanned pages, before | 417 of 455 | 402 | 186 of 234 |
| 16 scanned pages, after | 419 | 404 | 196 |

One photograph (IMG_6487) lost a syllable. The size limits of a hyphen were chosen on all 42 photographs.

On pages nothing in this lane was tuned on, the gain is small. Four songs in other editions (15 pages of clean scans: Sunless no. 1, Tchaikovsky op. 38 nos. 2 and 4, and
Rachmaninoff op. 4 no. 4), against the poem in the library: 170 of 272 words before, and 173 after. Sunless no. 1 lost two. No real photograph of another edition has been measured.

### Words set close, and «и» read as «н» (on `cloud-lane-207`, `ca406d53`)

`underlay-close-set.ts` puts «вътѣ-нн березъто» right as «въ тѣни березъ то». Whole words right against the library's poems, on ordinary scans of other
editions. All five songs helped to shape the rules, op. 38 no. 3 only at the end, so NONE is a fair test of them. Homr's notes were read once.

| | words | before | after |
|---|---|---|---|
| Sunless no. 1 | 37 | 32 | 32 |
| Tchaikovsky op. 38 no. 2 | 109 | 59 | 99 |
| Tchaikovsky op. 38 no. 4 | 58 | 27 | 44 |
| Rachmaninoff op. 4 no. 4 | 68 | 52 | 52 |
| Tchaikovsky op. 38 no. 3 | 94 | 39 | 65 |

The gain is all in one engraving, Jurgenson's op. 38. On 22 of the photographs above, measured and not tuned on: 234 to 239 of 292 whole words; on the 16 scans, 186 to 191 of 234. No page lost a word.

What did not help, and is left out: not following a bent staff on a scan (23 fewer words over 20 pages), or following it across the whole page (9 fewer); reading each page both ways and keeping
the one with more known words (no gain). A cut after any vowel made two words of 229 right ones the dictionary lacks. Known and not mended: a syllable misread at the end of a
row whose word goes on in the next («ка-» + «кнмъ»), and a grey scan taken for a photograph (Varlamov, «Скажи, зачем»: 2 words worse and 3 better than Shane `21510d64`).

Limits: the 42 photographs are one edition, and the settings were chosen on them. The transcriptions of pages 22 to 45 are drafts that Dann has not proofed.
Not measured: Safari, a real iPhone, and real photographs of other editions.
