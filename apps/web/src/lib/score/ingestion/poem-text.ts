/**
 * poem-text.ts: the words of a poem's file, from its bytes.
 *
 * A Russian text file made before about 2005 is seldom UTF-8. Windows wrote Windows-1251, Unix and mail KOI8-R, DOS code page 866, and
 * the older Macintosh its own table, and none of them says so in the file. So each reading is scored by how Russian its letters look
 * (`likeness`), and the best is taken. UTF-8 and UTF-16 do show themselves and are asked first.
 */
import { oneLineEnd } from '$lib/text/line-ends';

/** Letters per thousand in running Russian, а to я, then ё. Rounded: only the order of size matters to the choice. */
const PER_THOUSAND = [80, 16, 45, 17, 30, 85, 9, 16, 74, 12, 35, 44, 32, 67, 110, 28, 47, 55, 63, 26, 3, 10, 5, 14, 7, 4, 0.4, 19, 17, 3, 6, 20];
const RUSSIAN = new Map<string, number>([...PER_THOUSAND.map((n, i): [string, number] => [String.fromCharCode(0x430 + i), Math.log(n / 1000)]), ['ё', Math.log(0.002)]]);
/** Pre-1918 letters, and Ukrainian ones a Russian table also holds. */
const RARE_LETTER = Math.log(0.0005);
const PUNCTUATION = /[\u00a0«»—–…“”„‘’№§©°·•]/;
const ONE_BYTE = ['windows-1251', 'koi8-r', 'ibm866', 'x-mac-cyrillic', 'iso-8859-5', 'windows-1252'] as const;

/** The mean likelihood of the characters outside ASCII, which are the only ones the tables disagree on. */
function likeness(text: string): number {
	let sum = 0;
	let count = 0;
	for (const [word] of text.matchAll(/[\p{L}\p{M}]+|[^\p{L}\p{M}\x00-\x7f]/gu)) {
		const latin = /[a-z]/i.test(word);
		let before = '';
		for (const c of word) {
			if (c > '\x7f') {
				count++;
				if (c === '\ufffd') sum -= 12;
				else if (/\p{Script=Cyrillic}/u.test(c)) {
					const lower = c.toLowerCase();
					sum += (RUSSIAN.get(lower) ?? RARE_LETTER) - (latin ? 6 : 0);
					// «пОМНЮ»: the mark of KOI8-R read as Windows-1251, and the other way about.
					if (c !== lower && before !== '' && before === before.toLowerCase()) sum -= 3;
				} else if (/\p{L}/u.test(c)) sum -= latin ? 3 : 8;
				else sum -= PUNCTUATION.test(c) ? 3 : 8;
			}
			before = c;
		}
	}
	return count === 0 ? 0 : sum / count;
}

/** UTF-16 with no mark at its head: every second byte is a high byte, 0x04 for Cyrillic and 0x00 for spaces and line ends. */
function unmarkedUtf16(bytes: Uint8Array): 'utf-16le' | 'utf-16be' | null {
	if (bytes.length < 4 || bytes.length % 2 !== 0) return null;
	const high = [0, 0];
	for (let i = 0; i < bytes.length; i++) if (bytes[i] === 0x04 || bytes[i] === 0) high[i % 2]++;
	const enough = (bytes.length / 2) * 0.8;
	return high[1] >= enough ? 'utf-16le' : high[0] >= enough ? 'utf-16be' : null;
}

/** The likeliest one-byte reading of these bytes. */
export function decodeOneByte(bytes: Uint8Array): string {
	let best = { text: '', score: -Infinity };
	for (const label of ['utf-8', ...ONE_BYTE]) {
		const text = new TextDecoder(label).decode(bytes);
		const score = likeness(text);
		if (score > best.score) best = { text, score };
	}
	return best.text;
}

/** The text of a plain text file, whatever wrote it. */
export function decodePoemBytes(bytes: Uint8Array): string {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
	if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
	const utf16 = unmarkedUtf16(bytes);
	if (utf16) return new TextDecoder(utf16).decode(bytes);
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
	} catch {
		return decodeOneByte(bytes);
	}
}

/**
 * The text as the field takes it: one kind of line end, no invisible characters inside a word, no spaces at a line's end, and no blank
 * lines before the first line or after the last. An accent the author wrote stays; й and ё become one character each, as they are typed.
 */
export function tidyPoem(text: string): string {
	return oneLineEnd(text.replace(/\r\n?/g, '\n'))
		.replace(/[\u00ad\u200b\u2060\ufeff]|\x1a+$/g, '')
		.normalize('NFC')
		.replace(/[^\S\n]+$/gm, '')
		.replace(/^\n+|\n+$/g, '');
}

/** Whether this is text at all: a picture or a program renamed .txt is full of control characters. */
export const isText = (text: string): boolean => !/[\x00-\x08\x0e-\x1f]/.test(text.replace(/\x1a+$/, ''));
