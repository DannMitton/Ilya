/**
 * poem-word97.ts: the words of an older Word document (.doc).
 *
 * The file is a small disk of its own, a Compound File ([MS-CFB]), and the words lie in its `WordDocument` stream in pieces that a table
 * in a second stream puts in order ([MS-DOC] 2.4.1). A piece is UTF-16, or Windows-1252 where every letter is Western. Word 6 and 95
 * wrote one run of bytes in the machine's own table instead, so those are read as an old text file is (`decodeOneByte`).
 */
import { decodeOneByte } from './poem-text';

const END = 0xfffffffa; // this and above: end of chain, free, and the file's own bookkeeping

export const isCompoundFile = (b: Uint8Array): boolean => [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every((x, i) => b[i] === x);

/** The streams of a compound file, by name. Throws a RangeError on a damaged one. */
function compoundStreams(bytes: Uint8Array): (name: string) => Uint8Array | null {
	const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const u32 = (at: number) => dv.getUint32(at, true);
	const size = 1 << dv.getUint16(0x1e, true);
	const miniSize = 1 << dv.getUint16(0x20, true);
	const perSector = size / 4;
	const at = (sector: number) => (sector + 1) * size;

	const fatSectors: number[] = [];
	for (let i = 0; i < 109; i++) fatSectors.push(u32(0x4c + i * 4));
	for (let next = u32(0x44), left = u32(0x48); next < END && left > 0; left--) {
		for (let i = 0; i < perSector - 1; i++) fatSectors.push(u32(at(next) + i * 4));
		next = u32(at(next) + size - 4);
	}
	const fat = fatSectors.filter((s) => s < END).flatMap((s) => Array.from({ length: perSector }, (_, i) => u32(at(s) + i * 4)));

	const chain = (first: number, table: number[]): number[] => {
		const out: number[] = [];
		for (let s = first; s < END; s = table[s] ?? END) {
			if (out.length > table.length) throw new RangeError('a chain of sectors that never ends');
			out.push(s);
		}
		return out;
	};
	const join = (sectors: number[], from: Uint8Array, step: number, start: (s: number) => number): Uint8Array => {
		const out = new Uint8Array(sectors.length * step);
		sectors.forEach((s, i) => out.set(from.subarray(start(s), start(s) + step), i * step));
		return out;
	};
	const big = (first: number) => join(chain(first, fat), bytes, size, at);

	const directory = big(u32(0x30));
	const dir = new DataView(directory.buffer);
	const entries = new Map<string, { first: number; length: number }>();
	let mini = new Uint8Array(0) as Uint8Array;
	for (let e = 0; e + 128 <= directory.length; e += 128) {
		const nameLength = dir.getUint16(e + 64, true);
		if (nameLength < 2 || nameLength > 64) continue;
		const name = new TextDecoder('utf-16le').decode(directory.subarray(e, e + nameLength - 2));
		const entry = { first: dir.getUint32(e + 116, true), length: dir.getUint32(e + 120, true) };
		if (directory[e + 66] === 5) mini = big(entry.first);
		// The document's own stream comes first in the directory's tree far more often than an embedded document's: keep the first.
		else if (directory[e + 66] === 2 && !entries.has(name)) entries.set(name, entry);
	}
	const miniFat = chain(u32(0x3c), fat).flatMap((s) => Array.from({ length: perSector }, (_, i) => u32(at(s) + i * 4)));
	const cutoff = u32(0x38);
	return (name) => {
		const entry = entries.get(name);
		if (!entry) return null;
		const whole = entry.length < cutoff ? join(chain(entry.first, miniFat), mini, miniSize, (s) => s * miniSize) : big(entry.first);
		return whole.subarray(0, entry.length);
	};
}

/** Word's marks inside the text: fields keep their result and lose their instruction, and a drawing's place-holder goes. */
function wordParagraphs(text: string): string[] {
	let depth = 0;
	const kept: string[] = [];
	const instruction: boolean[] = [];
	for (const c of text) {
		if (c === '\x13') {
			instruction.push(true);
			depth++;
		} else if (c === '\x14') {
			if (instruction[instruction.length - 1]) depth--;
			instruction[instruction.length - 1] = false;
		} else if (c === '\x15') {
			if (instruction.pop()) depth--;
		} else if (depth === 0) kept.push(c);
	}
	return kept
		.join('')
		.replace(/\x1e/g, '-')
		.replace(/\v/g, '\n')
		.replace(/[\x00-\x06\x08\x0e-\x1f]/g, '')
		.replace(/[\r\x07\f]$/, '')
		.split(/[\r\x07\f]/);
}

/** The document's paragraphs, a line break inside one as «\n». Null where it is not a Word document, or is locked. */
export function word97Paragraphs(bytes: Uint8Array): string[] | null {
	const stream = compoundStreams(bytes);
	const doc = stream('WordDocument');
	if (!doc || doc.length < 0x60) return null;
	const dv = new DataView(doc.buffer, doc.byteOffset, doc.byteLength);
	const flags = dv.getUint16(0x0a, true);
	if (flags & 0x0100) return null; // encrypted
	if (dv.getUint16(0x02, true) < 0xc1) {
		// Word 6 and 95, unless it was "fast saved": then its pieces are out of order.
		if (flags & 0x0004) return null;
		const start = dv.getUint32(0x18, true);
		const raw = doc.subarray(start, start + dv.getUint32(0x34, true));
		return wordParagraphs(decodeOneByte(raw));
	}
	const table = stream(flags & 0x0200 ? '1Table' : '0Table');
	if (!table) return null;
	const clxAt = dv.getUint32(0x1a2, true);
	const clx = table.subarray(clxAt, clxAt + dv.getUint32(0x1a6, true));
	const cv = new DataView(clx.buffer, clx.byteOffset, clx.byteLength);
	let at = 0;
	while (clx[at] === 1) at += 3 + cv.getUint16(at + 1, true); // paragraph properties, not text
	if (clx[at] !== 2) return null;
	const pieces = (cv.getUint32(at + 1, true) - 4) / 12;
	at += 5;
	const main = dv.getUint32(0x4c, true); // the body's length: notes, headers, and comments follow it
	let text = '';
	for (let i = 0; i < pieces; i++) {
		const from = cv.getUint32(at + i * 4, true);
		const length = Math.min(cv.getUint32(at + (i + 1) * 4, true), main) - from;
		if (length <= 0) break;
		const fc = cv.getUint32(at + (pieces + 1) * 4 + i * 8 + 2, true);
		const western = (fc & 0x40000000) !== 0;
		const start = western ? (fc & 0x3fffffff) / 2 : fc;
		text += new TextDecoder(western ? 'windows-1252' : 'utf-16le').decode(doc.subarray(start, start + length * (western ? 1 : 2)));
	}
	return wordParagraphs(text);
}
