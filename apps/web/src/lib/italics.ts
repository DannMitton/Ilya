/**
 * Italics in a plain-text string: `*…*` is italic, the mark `comment-text.ts`
 * already reads (`toRuns`). It is how a French string that renders as a text
 * node sets an Italian musical term in italics (QUEUE row 15, ruled by Dann
 * 2026-10-01 02:58: Roberge's GDRM for Italian musical terms).
 *
 * Never `{@html}`: the runs are drawn as text nodes and `<em>`, so a string
 * that carries user data cannot inject markup through it.
 */

/**
 * A run of text; `title` sets in italics (a title, or a term of art such as
 * *whoop*); `sub` sets as a subscript, for the R1 of *f*<sub>R1</sub>.
 */
export interface Run {
	text: string;
	title?: boolean;
	sub?: boolean;
	/** On screen, the run is a link that jumps to the observation with this event id (`insights/observation-jump.ts`). Print draws plain text. */
	jump?: string;
	/** A LEARN passage's anchor: the run is a link that opens LEARN there (`insights/learn-pointers.ts`). */
	learn?: string;
}

/** `a *b* c` → "a ", italic "b", " c". A lone asterisk stays a character. */
export function italicRuns(text: string): Run[] {
	const out: Run[] = [];
	for (const part of text.split(/(\*[^*]+\*)/)) {
		if (!part) continue;
		if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) out.push({ text: part.slice(1, -1), title: true });
		else out.push({ text: part });
	}
	return out;
}

/** The same string with the marks removed, for an attribute or a width that cannot be italic. */
export const withoutItalics = (text: string): string => italicRuns(text).map((r) => r.text).join('');

/** The app's name set in italics (house convention), for a ratified string that names it in plain text: every whole word "Ilya" becomes `*Ilya*`. */
export const ilyaItalic = (text: string): string => text.replace(/(?<![\p{L}*])Ilya(?![\p{L}*])/gu, '*Ilya*');
