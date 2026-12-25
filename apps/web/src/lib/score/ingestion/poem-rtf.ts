/**
 * poem-rtf.ts: the words of a Rich Text Format file (RTF Specification 1.9.1, Microsoft, 2008).
 *
 * RTF writes a Cyrillic letter in one of two ways: `\u1055?`, its Unicode number and a stand-in to pass over, or `\'cf`, one byte in the
 * table its FONT names (`\fcharset204` is Windows-1251), or else the document's (`\ansicpg1251`). Older Russian files use the second.
 */

/** Destinations that hold no words of the document. Every `{\*` group is one too. */
const NOT_WORDS = new Set([
	'fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object', 'fldinst', 'footnote', 'annotation', 'listtable', 'listoverridetable', 'listtext', 'pntext',
	'header', 'headerl', 'headerr', 'headerf', 'footer', 'footerl', 'footerr', 'footerf', 'rsidtbl', 'generator', 'themedata', 'xe', 'tc', 'bkmkstart', 'bkmkend', 'nonshppict',
]);
const STANDS: Record<string, string> = {
	line: '\n', tab: '\t', emdash: '—', endash: '–', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', bullet: '•', emspace: ' ', enspace: ' ', '~': '\u00a0', _: '-', '{': '{', '}': '}', '\\': '\\',
};
const ENDS = new Set(['par', 'sect', 'page', 'row', 'cell', '\n', '\r']);
/** `\fcharsetN` to a table the platform can decode. */
const CHARSETS: Record<number, string> = { 0: 'windows-1252', 77: 'macintosh', 128: 'shift_jis', 161: 'windows-1253', 162: 'windows-1254', 177: 'windows-1255', 178: 'windows-1256', 186: 'windows-1257', 204: 'windows-1251', 238: 'windows-1250' };
const PAGES: Record<number, string> = { 866: 'ibm866', 10000: 'macintosh', 10007: 'x-mac-cyrillic', 20866: 'koi8-r', 28595: 'iso-8859-5', 65001: 'utf-8', 932: 'shift_jis' };
const pageOf = (n: number): string => PAGES[n] ?? (n >= 1250 && n <= 1258 ? `windows-${n}` : 'windows-1252');

interface State {
	skip: boolean;
	fonts: boolean;
	/** Hidden text, and text deleted under tracked changes. */
	hidden: boolean;
	font: number | null;
	/** How many stand-in characters follow a `\u`. */
	stand: number;
}

export const isRtf = (bytes: Uint8Array): boolean => String.fromCharCode(...bytes.subarray(0, 5)) === '{\\rtf';

/** The document's paragraphs, a line break inside one as «\n». */
export function rtfParagraphs(bytes: Uint8Array): string[] {
	const out: string[] = [];
	let line = '';
	let page = 'windows-1252';
	let defaultFont: number | null = null;
	const fonts = new Map<number, string>();
	const stack: State[] = [];
	let now: State = { skip: false, fonts: false, hidden: false, font: null, stand: 1 };
	/** Bytes waiting to be decoded together: a table may use two for one character. */
	let raw: number[] = [];
	let passOver = 0;
	/** A group has just opened, so the next word may name a destination. */
	let fresh = false;

	const flush = () => {
		if (raw.length === 0) return;
		line += new TextDecoder(fonts.get(now.font ?? defaultFont ?? -1) ?? page).decode(Uint8Array.from(raw));
		raw = [];
	};
	const heard = () => !now.skip && !now.hidden;
	const put = (text: string) => {
		if (passOver > 0) return void passOver--;
		if (!heard()) return;
		flush();
		line += text;
	};
	const byte = (b: number) => {
		if (passOver > 0) return void passOver--;
		if (heard()) raw.push(b);
	};

	for (let i = 0; i < bytes.length; ) {
		const c = String.fromCharCode(bytes[i]);
		if (c === '{') {
			flush();
			stack.push({ ...now });
			passOver = 0;
			fresh = true;
			i++;
			continue;
		}
		if (c === '}') {
			flush();
			now = stack.pop() ?? now;
			passOver = 0;
			fresh = false;
			i++;
			if (stack.length === 0) break;
			continue;
		}
		if (c === '\r' || c === '\n' || c === '\0') {
			i++;
			continue;
		}
		if (c !== '\\') {
			byte(bytes[i++]);
			fresh = false;
			continue;
		}
		i++;
		let word = '';
		while (i < bytes.length && /[a-z]/i.test(String.fromCharCode(bytes[i]))) word += String.fromCharCode(bytes[i++]);
		if (word === '') {
			const sign = String.fromCharCode(bytes[i++]);
			if (sign === "'") {
				byte(parseInt(String.fromCharCode(bytes[i], bytes[i + 1]), 16) || 0x20);
				i += 2;
			} else if (sign === '*') {
				// Only at a group's head: elsewhere it is a writer's slip, and the words after it are words.
				if (fresh) now.skip = true;
				continue;
			} else if (ENDS.has(sign)) {
				if (heard()) {
					flush();
					out.push(line);
					line = '';
				}
			} else if (STANDS[sign] !== undefined) put(STANDS[sign]);
			fresh = false;
			continue;
		}
		let digits = '';
		if (bytes[i] === 0x2d) digits += String.fromCharCode(bytes[i++]);
		while (i < bytes.length && bytes[i] >= 0x30 && bytes[i] <= 0x39) digits += String.fromCharCode(bytes[i++]);
		if (bytes[i] === 0x20) i++;
		const n = digits === '' ? null : Number(digits);
		const opened = fresh;
		fresh = false;

		if (word === 'bin') i += Math.max(0, n ?? 0);
		else if (opened && NOT_WORDS.has(word)) {
			now.skip = true;
			now.fonts = word === 'fonttbl';
		} else if (word === 'ansicpg') page = pageOf(n ?? 1252);
		else if (word === 'mac') page = 'macintosh';
		else if (word === 'deff') defaultFont = n;
		else if (word === 'uc') now.stand = n ?? 1;
		else if (word === 'f') {
			flush();
			now.font = n;
		} else if (now.fonts && word === 'fcharset') {
			const label = CHARSETS[n ?? -1];
			// Charset 0 says "Western", and 1 "whatever the system has": files mislabel both, so the document's own table stands.
			if (now.font !== null && label && n !== 0) fonts.set(now.font, label);
		} else if (now.fonts && word === 'cpg' && now.font !== null) fonts.set(now.font, pageOf(n ?? 1252));
		else if (word === 'u' && n !== null) {
			passOver = 0;
			if (heard()) {
				flush();
				line += String.fromCharCode(n < 0 ? n + 65536 : n);
			}
			passOver = now.stand;
		} else if (word === 'v' || word === 'deleted') {
			flush();
			now.hidden = n !== 0;
		} else if (word === 'plain') {
			flush();
			now.hidden = false;
			now.font = null;
		} else if (ENDS.has(word)) {
			passOver = 0;
			if (heard()) {
				flush();
				out.push(line);
				line = '';
			}
		} else if (STANDS[word] !== undefined) put(STANDS[word]);
	}
	flush();
	if (line !== '') out.push(line);
	return out;
}
