/**
 * poem-paragraphs.ts: what the word processors' formats share. Each reader hands in the document's paragraphs, a line break inside one
 * written as «\n», and this lays the poem out as it looks on the page.
 */

/** The text, the tags, and the self-closed tags of an XML file, in order. Enough for the files word processors write. */
export type XmlToken = { text: string } | { open: string; attrs: string; empty: boolean } | { close: string };

const XML = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|<(\/?)([\w:.-]+)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const unescapeXml = (text: string): string =>
	text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex, dec, name) => {
		const code = hex ? parseInt(hex, 16) : dec ? Number(dec) : -1;
		return code < 0 ? (ENTITIES[name] ?? whole) : code <= 0x10ffff ? String.fromCodePoint(code) : '';
	});

export function* xmlTokens(xml: string): Generator<XmlToken> {
	for (const [, cdata, slash, name, attrs, text] of xml.matchAll(XML)) {
		if (text !== undefined) yield { text: unescapeXml(text) };
		else if (cdata !== undefined) yield { text: cdata };
		else if (name === undefined) continue;
		else if (slash) yield { close: name };
		else yield { open: name, attrs, empty: attrs.endsWith('/') };
	}
}

export interface XmlWords {
	/** Elements that are paragraphs. One can hold another: a text box inside a line. */
	paragraphs: ReadonlySet<string>;
	/** Elements whose whole content is not the author's text: deleted words, notes, comments, layout. */
	skip: ReadonlySet<string>;
	/** What an element stands for: a line break, a tab. */
	stands: (name: string, attrs: string) => string | undefined;
	/** Whether text directly inside this element is the document's words. */
	holdsText: (name: string) => boolean;
	/** Runs of white space in the file mean one space (OpenDocument, Pages '09). */
	collapse?: boolean;
	/** Only what is inside the elements this accepts, where given. */
	within?: (name: string, attrs: string) => boolean;
}

/** The paragraphs of an XML document, in the order they end. */
export function xmlParagraphs(xml: string, words: XmlWords): string[] {
	const out: string[] = [];
	const path: string[] = [];
	const open: string[] = [];
	let skipped = 0;
	let inside = words.within ? 0 : 1;
	const entered: number[] = [];
	const put = (text: string) => {
		if (open.length > 0) open[open.length - 1] += text;
	};
	for (const token of xmlTokens(xml)) {
		if ('text' in token) {
			if (skipped === 0 && inside > 0 && words.holdsText(path[path.length - 1] ?? '')) put(words.collapse ? token.text.replace(/[ \t\r\n]+/g, ' ') : token.text);
		} else if ('open' in token) {
			const skip = words.skip.has(token.open);
			if (skipped === 0 && !skip && inside > 0) {
				if (words.paragraphs.has(token.open)) {
					if (token.empty) out.push('');
					else open.push('');
				} else put(words.stands(token.open, token.attrs) ?? '');
			}
			if (token.empty) continue;
			path.push(token.open);
			if (skip) skipped++;
			else if (words.within?.(token.open, token.attrs)) {
				inside++;
				entered.push(path.length);
			}
		} else {
			if (entered[entered.length - 1] === path.length) {
				entered.pop();
				inside--;
			}
			path.pop();
			if (words.skip.has(token.close)) skipped = Math.max(0, skipped - 1);
			else if (skipped === 0 && words.paragraphs.has(token.close) && open.length > 0) out.push(open.pop()!);
		}
	}
	return out;
}

/**
 * The poem, one line to a line. Two habits are common. Where every line is a paragraph, the author's empty paragraphs are the breaks
 * between stanzas. Where a stanza is ONE paragraph with line breaks inside it, the page shows the space and the file does not, so a
 * blank line is put between the paragraphs.
 */
export function layParagraphs(paragraphs: string[]): string {
	const lines = paragraphs.map((p) => p.replace(/^\s*\n|\n\s*$/g, ''));
	const written = lines.filter((p) => p.trim() !== '');
	const inStanzas = written.filter((p) => p.includes('\n')).reduce((n, p) => n + p.split('\n').length, 0);
	const stanzas = inStanzas * 2 >= written.reduce((n, p) => n + p.split('\n').length, 0);
	return lines
		.map((p, i) => {
			const next = lines[i + 1];
			if (next === undefined) return p;
			const apart = stanzas && p.trim() !== '' && next.trim() !== '' && (p.includes('\n') || next.includes('\n'));
			return `${p}${apart ? '\n\n' : '\n'}`;
		})
		.join('');
}
