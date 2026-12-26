/**
 * The first `<part>` of a MusicXML text, which is the voice on a scanned page: homr writes it first, and Ilya sings from it (N.204, entry 32).
 *
 * "First" is document order. `join-pages.ts` reads the part its `<part-list>` declares first instead, because it also needs the declaration; homr
 * writes the two in one order.
 */
const PART = /<part(?=[\s>])[^>]*>/;

/** Where the part's content starts and ends in the text, or null where there is no part. An unclosed part runs to the end of the text. */
export function firstPartSpan(musicXml: string): { from: number; to: number } | null {
	const open = PART.exec(musicXml);
	if (!open) return null;
	const from = open.index + open[0].length;
	const close = musicXml.indexOf('</part>', open.index);
	return { from, to: close < 0 ? musicXml.length : close };
}

/** The part's content, or '' where there is no part. */
export function firstPartText(musicXml: string): string {
	const span = firstPartSpan(musicXml);
	return span ? musicXml.slice(span.from, span.to) : '';
}
