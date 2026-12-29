/**
 * The reader's stamp must name the reader that is installed, or a kept reading
 * would be trusted after the dependency changed, or thrown away for nothing.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { BAR_READER, HOMR_WEB_VERSION, OMR_MODEL, PAGE_INK, READER_STAMP, UNDERLAY_READER } from './stamp';

describe('READER_STAMP', () => {
	it('names the installed homr-web version and the model', () => {
		const pkg = JSON.parse(readFileSync('node_modules/homr-web/package.json', 'utf8'));
		expect(HOMR_WEB_VERSION).toBe(pkg.version);
		expect(OMR_MODEL).toBe('465');
		expect(READER_STAMP).toBe(`homr-web@${pkg.version}/465+${UNDERLAY_READER}+${PAGE_INK}+${BAR_READER}`);
	});

	it('is the version the app depends on', () => {
		const app = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(app.dependencies['homr-web']).toContain(`homr-web-${HOMR_WEB_VERSION}.tgz`);
	});

	/* Integration step 8a: the two are joined, so every scan stored before it (stamped with the homr reader alone) is read again once. If
	   they were apart, a stored scan would never be read with its words. */
	/* Row 181 B0 and B0g: the stamp is bumped once, from `underlay@4` to `underlay@5`, because the same page now seats differently (the
	   vowel's ink, and no syllable for a grace note or a chord tone). If it were left at 4, a scan kept before this build would be reused and its
	   syllables never seated again. */
	it('is the fifth underlay reader, B0 and B0g, and a scan kept under the fourth is stale', () => {
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+underlay@4`);
	});

	/* Closing polish lane, step 0b: the reader's files are served from this build. A scan kept under `underlay@5` was kept while they were not,
	   so it has no words and is read again once (Dann 2026-11-11 23:37). */
	it('is the sixth underlay reader, the files served, and a scan kept under the fifth is stale', () => {
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+underlay@5`);
	});

	/* A long dash between two syllables joins the word, so the same page sews different words. A scan kept under `underlay@6` is
	   read again once. If it were left at 6, a scan kept before this build would keep «те» and «бя» apart for good. */
	it('is the seventh underlay reader, the long dash that joins, and a scan kept under the sixth is stale', () => {
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+underlay@6`);
	});

	/* A photograph's page is levelled before its words are cut. A photograph kept under `underlay@7` holds few of its words, or none. */
	it('is the eighth underlay reader, the photograph levelled, and a scan kept under the seventh is stale', () => {
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+underlay@7+${PAGE_INK}`);
	});

	/* The notes are seated in printed order. A scan kept under `underlay@10` can hold «ничего» inside «сказал» (Sunless 2, bar 3). */
	it('makes a scan kept under the tenth underlay reader stale: its notes were not in printed order', () => {
		expect(READER_STAMP).not.toContain('underlay@10');
	});

	/* The words read by both lines of work together: words cut in pieces joined, and the letters of a piece with no vowel kept on their word. */
	it('makes a scan kept under the eleventh or the twelfth underlay reader stale', () => {
		expect(READER_STAMP).not.toMatch(/underlay@1[12]/);
	});

	/* A syllable goes to the note its slur starts on, and a wide one is judged from its left edge. A scan kept under `underlay@15` can hold a syllable a note late in a melisma (Glazunov op. 27 no. 2, «огонь»). */
	it('makes a scan kept under the fifteenth underlay reader stale', () => {
		expect(READER_STAMP).not.toContain('underlay@15');
	});

	/* A beam holds its notes to one syllable, and a printed line ends the word. A scan kept under `underlay@16` can hold a syllable on a melisma's last note (Mussorgsky, «Где ты, звёздочка», bar 5). */
	it('makes a scan kept under the sixteenth underlay reader stale', () => {
		expect(READER_STAMP).not.toContain('underlay@16');
	});

	/* The seventeenth reader put two syllables of that bar a note early where the browser draws the page a little differently, as Safari does. */
	it('is the eighteenth underlay reader, and a scan kept under the seventeenth is stale', () => {
		expect(UNDERLAY_READER).toBe('underlay@18');
	});

	it('carries the underlay reader: joining them re-reads every stored scan once', () => {
		expect(UNDERLAY_READER).not.toBe('');
		expect(READER_STAMP).toContain(`+${UNDERLAY_READER}`);
	});

	/* A photograph is turned upright, and capped at 2,400 pixels, before it is read, so its band strip is cut from a different page. A reading
	   kept from the unturned page is read again once. If the stamp were left, a kept sideways reading would be reused and its bands misplaced. */
	it('carries the page ink, turned upright, and a reading kept before it is stale', () => {
		expect(PAGE_INK).toBe('ink@3');
		expect(READER_STAMP).toContain(`+${PAGE_INK}`);
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+${UNDERLAY_READER}`);
	});

	/* Bars that did not add up are settled from the page, so a reading kept before it still holds the bars as homr misread them. */
	it('carries the bar reader, and a reading kept before it is stale', () => {
		expect(BAR_READER).toBe('bars@3');
		expect(READER_STAMP).not.toBe(`homr-web@${HOMR_WEB_VERSION}/${OMR_MODEL}+${UNDERLAY_READER}+${PAGE_INK}`);
	});
});
