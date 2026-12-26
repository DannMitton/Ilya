/**
 * Reading homr's MusicXML as text: an element's children, and the bars and notes of a part (N.204, entry 26).
 *
 * The reader keeps every element it does not change exactly as homr wrote it, so it works on the text and not on a parsed tree, and it runs
 * the same in the browser, in a Worker, and in vitest. Which kind of note a `<note>` is, is `note-kinds.ts`. Pure.
 */

/** One element found in a fragment of XML, with its place in that fragment. */
export interface Span {
	name: string;
	/** The whole opening tag, `<measure number="3">`. */
	open: string;
	/** Start of the opening tag. */
	start: number;
	/** One past the end of the closing tag (or of the self-closing tag). */
	end: number;
	/** Start and end of the content between the tags; equal when self-closing. */
	innerStart: number;
	innerEnd: number;
}

/** The text is not well formed. */
export class ScoreXmlError extends Error {}

/** The child elements of a fragment, at its top level, in order. */
export function childElements(xml: string): Span[] {
	const out: Span[] = [];
	let i = 0;
	let depth = 0;
	let current: { name: string; open: string; start: number; innerStart: number } | null = null;
	while (i < xml.length) {
		const lt = xml.indexOf('<', i);
		if (lt < 0) break;
		if (xml.startsWith('<!--', lt)) {
			const close = xml.indexOf('-->', lt + 4);
			if (close < 0) throw new ScoreXmlError('unclosed comment');
			i = close + 3;
			continue;
		}
		if (xml.startsWith('<?', lt) || xml.startsWith('<!', lt)) {
			const close = xml.indexOf('>', lt);
			if (close < 0) throw new ScoreXmlError('unclosed declaration');
			i = close + 1;
			continue;
		}
		const gt = xml.indexOf('>', lt);
		if (gt < 0) throw new ScoreXmlError('unclosed tag');
		const tag = xml.slice(lt, gt + 1);
		if (tag.startsWith('</')) {
			depth -= 1;
			if (depth < 0) throw new ScoreXmlError(`unexpected ${tag}`);
			if (depth === 0 && current) {
				out.push({
					name: current.name,
					open: current.open,
					start: current.start,
					end: gt + 1,
					innerStart: current.innerStart,
					innerEnd: lt,
				});
				current = null;
			}
		} else {
			const name = /^<([^\s/>]+)/.exec(tag)?.[1] ?? '';
			const selfClosing = tag.endsWith('/>');
			if (depth === 0) {
				if (selfClosing) {
					out.push({ name, open: tag, start: lt, end: gt + 1, innerStart: gt + 1, innerEnd: gt + 1 });
				} else {
					current = { name, open: tag, start: lt, innerStart: gt + 1 };
				}
			}
			if (!selfClosing) depth += 1;
		}
		i = gt + 1;
	}
	if (depth !== 0) throw new ScoreXmlError('unbalanced tags');
	return out;
}

/** What stands between an element's tags. */
export const inner = (xml: string, s: Span): string => xml.slice(s.innerStart, s.innerEnd);
/** An element, tags and all. */
export const whole = (xml: string, s: Span): string => xml.slice(s.start, s.end);
/** An attribute of an opening tag, or null. */
export const attr = (open: string, name: string): string | null =>
	new RegExp(`\\s${name}="([^"]*)"`).exec(open)?.[1] ?? null;
/** The trimmed text of the first child element called `name`, or null. */
export function childText(xml: string, name: string): string | null {
	const s = childElements(xml).find((c) => c.name === name);
	return s ? inner(xml, s).trim() : null;
}
/** A comparable form of an element's text: no whitespace between tags. */
export const squash = (s: string): string => s.replace(/>\s+</g, '><').trim();

/** Every whole `<measure>` of a text. For `match`, `matchAll`, and `replace`. */
export const MEASURES = /<measure(?=[\s>])[\s\S]*?<\/measure>/g;
/** Every whole `<note>` of a text, a rest among them. For `match`, `matchAll`, and `replace`. */
export const NOTES = /<note(?=[\s>])[\s\S]*?<\/note>/g;

/** True where a child of a measure is a `<note>`: a note or a rest. */
export const isNote = (child: string): boolean => /^<note[\s>]/.test(child);
/** True where a child of a measure takes up time or moves the cursor: a note, a rest, a `<backup>`, or a `<forward>`. */
export const isTimed = (child: string): boolean => /^<(note|backup|forward)[\s>]/.test(child);
/** A note's or a move's `<duration>`, in divisions; 0 where it has none. */
export const durationOf = (child: string): number => Number(/<duration>\s*(\d+)/.exec(child)?.[1] ?? 0);
