/**
 * Whether a word's provenance frame has an icon to draw (row 148; Dann 2026-10-20
 * 03:33, on the enclitic «ж» in Text: "why is this empty sigil circle assigned to
 * this enclitic?").
 *
 * The frame is a circle that holds one of four icons. It drew whenever a source
 * was not a dictionary's, so a source with no icon (a clitic with no stress data,
 * which the pipeline marks `'inferred'`, or `'yo-normalized'`) drew the frame
 * empty. The frame now draws only where an icon applies. An inferred word that
 * is not a clitic keeps its own verify treatment (`WordStack.svelte`'s
 * `is-inferred`); this does not touch it.
 */

import { MARKED_STRESS_SOURCES } from '$lib/stress-source';

const BOOK = '<path d="M8 2C6.5 1 4 .5 1 1v11c3 0 5.5.5 7 2 1.5-1.5 4-2 7-2V1c-3-.5-5.5 0-7 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><line x1="8" y1="2" x2="8" y2="14" stroke="currentColor" stroke-width="1"/>';
/** Head and shoulders, in a 16-unit box: the singer's own choice, here and on her glosses (`gloss-sigil.ts`). */
export const TORSO_PATH = 'M8 1a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 14s-1 0-1-1 1-5 6-5 6 4 6 5-1 1-1 1H3z';

/**
 * Each source's icon, in a 16-unit box and in the colour of the text around it: an open book, beamed eighth notes, the torso, and ё. The
 * page, its legend, and the word card's stress circle all draw these.
 */
const GLYPHS: Record<string, string> = {
	'user-dictionary': BOOK,
	'user-composer': '<ellipse cx="4" cy="13" rx="2.5" ry="1.8" transform="rotate(-20 4 13)" fill="currentColor"/><ellipse cx="11.5" cy="12" rx="2.5" ry="1.8" transform="rotate(-20 11.5 12)" fill="currentColor"/><rect x="5.5" y="1.5" width="1.3" height="11.5" fill="currentColor"/><rect x="12.5" y="1.5" width="1.3" height="10.5" fill="currentColor"/><rect x="5.5" y="1.5" width="8.3" height="2" rx="0.3" fill="currentColor"/>',
	'user-override': `<path d="${TORSO_PATH}" fill="currentColor"/>`,
	'yo-restored': '<circle cx="5.5" cy="2.5" r="1.3" fill="currentColor"/><circle cx="10.5" cy="2.5" r="1.3" fill="currentColor"/><path d="M4 10h8c0-3-2-4.5-4-4.5S4 7 4 10c0 2.5 1.5 4.5 4 4.5 1.5 0 3-.5 4-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
};

/** The inner markup of a source's icon, for `{@html}` in a `0 0 16 16` SVG; empty where the source has none. */
export const provenanceGlyph = (source: string | undefined): string => (source && GLYPHS[source]) || '';

/** The word card's stress circle always holds a mark: the singer's own icon, a question mark on an inferred stress, and the book on the rest. */
export function stressCircleGlyph(stressSource: string): string {
	if (stressSource === 'inferred') {
		return '<text x="8" y="12" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-sans)" fill="currentColor">?</text>';
	}
	return stressSource === 'user-composer' || stressSource === 'user-override' ? GLYPHS[stressSource] : BOOK;
}

/** The four sources that the frame has an icon for. */
export const ICONED_SOURCES: ReadonlySet<string> = new Set(MARKED_STRESS_SOURCES);

export function hasProvenanceIcon(stressSource: string | undefined): boolean {
	return stressSource !== undefined && ICONED_SOURCES.has(stressSource);
}
