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

/** The `version` of the installed `homr-web` package. */
export const HOMR_WEB_VERSION = '0.2.0-ilya.17';

/** The model `createRecognizer` is asked for (`homr-reader.ts`). */
export const OMR_MODEL = '465';


/**
 * The underlay reader's version (N.135): the reader that reads the words
 * printed under the notes, its rule for seating them, and the sewing.
 *
 * It is part of `READER_STAMP`, because scan words ship (Dann 2026-11-09 11:56). `stamp.test.ts` pins that the two are joined.
 *
 * BUMP IT WHEN THE READER'S OUTPUT CHANGES. `isCurrent` compares a kept reading's stamp by equality (`restore.ts`), so a reading
 * made by an earlier version is read again once, on the song's next opening. That costs the singer a minute or more, so changes that
 * ship together share one bump. A bump can also stand for a reading kept while something was wrong, though the reader is the same
 * (`underlay@6`, RULED by Dann 2026-11-11 23:37: the reader's files had not been served). What each version changed is in the commits
 * that moved this line.
 */
export const UNDERLAY_READER = 'underlay@15';

/**
 * The page a photograph becomes before it is read (`toGreyscalePng`, `reader/page-image.ts`). `ink@1`: a photograph is
 * turned upright from its staff lines (`reader/page-orientation.ts`), and its long side is capped at 2,400 pixels. The band strip is cut
 * from the page as it is drawn NOW, so a reading kept from the unturned page would point at the wrong place on it: a reading kept
 * before `ink@1` is read again once.
 * `ink@2` is a typeset PDF's page, drawn with every sign of its fonts in every browser (`reader/page-pdf.ts`, `reader/pdf-fonts-drawn.ts`): a
 * browser without `Math.sumPrecise` had left them out, so a reading kept as `ink@1` is read again once. It is also
 * the page's words, taken from the PDF's own text (`reader/printed-words.ts`).
 * `ink@3` is a PDF page that is one photograph or scan, turned upright as a photograph is; a page that stands upright is drawn as before.
 */
export const PAGE_INK = 'ink@3';

/**
 * How a bar that does not add up is settled before the reading is kept (`join-pages.ts`). `bars@1`: a metre change the piano's
 * staves show, a duplet by the mark over it, a sign read as a note, and a missed dot. `bars@2`: the key counts
 * from bar 1 where the song opens with the piano alone (`opening-key.ts`). `bars@3`: the bar lines of a pale scan are
 * found (`staff-geometry.ts`), so a time signature after one is seen. A reading kept before it is read again once.
 */
export const BAR_READER = 'bars@3';

/** The tempo reader (`tempo/tempo-client.ts`). `tempo@1`: a scan's tempo words are read, so a reading kept without them is read again once. */
export const TEMPO_READER = 'tempo@1';

/** What a kept reading is stamped with: the homr reader, the underlay reader, the page ink, the bar reader, and the tempo reader together (`homr-web@V/model+underlay@N+ink@N+bars@N+tempo@N`). */
export const READER_STAMP = `homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+${UNDERLAY_READER}+${PAGE_INK}+${BAR_READER}+${TEMPO_READER}`;
