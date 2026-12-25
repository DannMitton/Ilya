/**
 * The reader's version, as stored beside a kept reading.
 *
 * A reading is kept with the song (`CONTRACT.md` §6; Dann 2026-10-01 23:18:
 * "read once and keep both the scan and the reading"), and it is only as good
 * as the reader that made it. The stamp names that reader: the `homr-web`
 * package version and the model. A stored reading is used again only while
 * its stamp equals `READER_STAMP`; a different one is read again, because the
 * newer reader may read the page better and nobody should have to ask.
 *
 * Kept in a file of its own, with no import, so the intake can state it
 * without loading `homr-web`. `stamp.test.ts` checks it against the package
 * that is installed, so a bump of the dependency cannot leave it behind.
 */

import type { KeptSystem } from './kept-bands';

/** The `version` of the installed `homr-web` package. */
export const HOMR_WEB_VERSION = '0.2.0-ilya.17';

/** The model `createRecognizer` is asked for (`homr-reader.ts`). */
export const OMR_MODEL = '465';


/**
 * The underlay reader's version (N.135): the reader that reads the words
 * printed under the notes, its rule for seating them, and the sewing.
 *
 * JOINED TO `READER_STAMP` (integration step 8a, 2026-11-09, after Dann ruled on 2026-11-09 11:56 that scan words ship to
 * colleagues as a preview and removed the `?words=read` switch). A change to the stamp spends the one silent re-read every stored
 * scan gets (`plan-scan-reader_r4`): every scan kept before this commit has the homr-only stamp, fails `isCurrent`, and is read
 * again once on its next opening, this time with the words. `stamp.test.ts` pins that the two are joined.
 *
 * Bumped when the reader's output changes, because `isCurrent` compares a kept
 * reading's stamp by equality (`restore.ts`) and a reading kept with the switch
 * on would otherwise be reused and never read again. `underlay@0` was stage 2b
 * as first built (the words written only where every page passed, a Russian
 * row at half the words known); `underlay@1` is brief r5 (a system that cannot
 * be read loses only itself, a Russian row at three in ten, the clitics
 * folded, the band ended in the ink). A reading kept as `underlay@0` is read
 * again once with the switch on. `underlay@2` is brief r5 steps 5 to 9: the
 * clitic match reads the modern spelling, so a printed «въ» folds into its host
 * as a «в» does (a reading kept as `underlay@1` is read again once). `underlay@3`
 * is the row fallback (N.135): a system with no Russian row seats the first
 * row the dictionary sews into words (a reading kept as `underlay@2` is read
 * again once). `underlay@4` is row 181 steps 1 to 3: the print's extender line is read (a long dash is
 * no longer dropped, `<extend>` rides with the reading), the second look is made, and the reading keeps where each system's
 * lyric band stood (`bands`); a reading kept as `underlay@3` is read again once, on its next opening. `underlay@5` is row 181 B0
 * and B0g: each syllable is placed where its own vowel's ink is, not a share of the way along the word's box, and a grace note or
 * a chord tone takes no syllable, so the same page seats differently (a reading kept as `underlay@4` is read again once). `underlay@6`
 * reads nothing differently; it marks that the reader's files are served, so a scan kept while they were not (kept with no words, and
 * current under `underlay@5`) is read again once. RULED by Dann 2026-11-11 23:37. `underlay@7` is lane 105: a long dash between two
 * syllables joins the word where the print and the dictionary both witness it (`underlay-dash-join.ts`), a tie going to the joined word
 * (DESK RULING 2026-12-04; `underlay@7` had not shipped, so it was kept); a reading kept as `underlay@6` is read again once.
 * `underlay@8` is N.204, row K-B1: no syllable is glued to its neighbour, and a misread letter is put right where that is certain
 * (`misread-vowels.ts`); a reading kept as `underlay@7` is read again once. `underlay@9` is lane 188: a photograph's page is levelled, its bands follow
 * the staff (`underlay-photo.ts`), syllables are joined where the hyphen was misread (`underlay-gap-join.ts`), and a printed natural homr missed
 * is written (`natural-signs.ts`), so a reading kept as `underlay@8`, most of all a photograph's, is read again once. `underlay@9` is lane 196
 * too: a row in another script than Cyrillic is never seated (`underlay-script.ts`).
 * `underlay@10` is lane 188 again: words printed with no space are put apart, and «и» read as «н» is put right (`underlay-close-set.ts`). The same version
 * folds verses written out as their own systems into one music (`written-verses.ts`). `underlay@11` is lane 214: the notes stand in the order they are
 * sung (`underlay-note-order.ts`), and one misread letter is put right in a word that came back in pieces (`underlay-piece-mends.ts`).
 * `underlay@12` is lane 188: more words cut in pieces are joined, and a syllable whose vowel was misread is kept (`underlay-gap-join.ts`, `mendVowelless`).
 */
export const UNDERLAY_READER = 'underlay@12';

/**
 * The page a photograph becomes before it is read (`toGreyscalePng`, `reader/page-image.ts`). `ink@1` is lane 176: a photograph is
 * turned upright from its staff lines (`reader/page-orientation.ts`), and its long side is capped at 2,400 pixels. The band strip is cut
 * from the page as it is drawn NOW, so a reading kept from the unturned page would point at the wrong place on it: a reading kept
 * before `ink@1` is read again once. Lane 175's reader bump (`0.2.0-ilya.8`) spends the same re-read where both ship together.
 * `ink@2` is a typeset PDF's page, drawn with every sign of its fonts in every browser (`reader/page-pdf.ts`, `reader/pdf-fonts-drawn.ts`): a
 * browser without `Math.sumPrecise` had left them out, so a reading kept as `ink@1` is read again once. It is also
 * the page's words, taken from the PDF's own text (`reader/printed-words.ts`).
 * `ink@3` is a PDF page that is one photograph or scan, turned upright as a photograph is; a page that stands upright is drawn as before.
 */
export const PAGE_INK = 'ink@3';

/**
 * How a bar that does not add up is settled before the reading is kept (`join-pages.ts`). `bars@1` is lane 195: a metre change the piano's
 * staves show, a duplet by the mark over it, a sign read as a note, and a missed dot. A reading kept before it is read again once.
 */
export const BAR_READER = 'bars@1';

/** What a kept reading is stamped with: the homr reader, the underlay reader, the page ink, and the bar reader together (`homr-web@V/model+underlay@N+ink@N+bars@N`). */
export const READER_STAMP = `homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+${UNDERLAY_READER}+${PAGE_INK}+${BAR_READER}`;

/** A scan's reading, kept with the song: homr's joined MusicXML and the reader that made it. */
export interface KeptReading {
	musicXml: string;
	stamp: string;
	/**
	 * Row 181 step 3, ADDITIVE: where each voice system's lyric band stood on the scan's pages, as fractions (`kept-bands.ts`).
	 * A reading without it reads as before. The band's picture is not kept; it is cut from the stored scan when it is asked for.
	 */
	bands?: KeptSystem[];
}
