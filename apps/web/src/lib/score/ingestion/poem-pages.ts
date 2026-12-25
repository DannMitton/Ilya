/**
 * poem-pages.ts: the words of an Apple Pages document.
 *
 * Apple publishes no description of the format. Pages 5 (2013) and later: a ZIP of `.iwa` files, each a run of Snappy-compressed blocks,
 * which hold numbered Protocol Buffers messages. Message type 2001 is a text storage: field 1 says what it is, field 3 holds its words.
 * MEASURED on Apache Tika's nine unlocked Pages samples (one of 2013, eight of '09): the body and its text boxes are kind 0, headers and
 * footers kind 1. Kind 3, a text box in a document with no body, is NOT ESTABLISHED on a file. Pages '09 and earlier: a ZIP with one
 * `index.xml`.
 */
import { listZipEntries, readEntryData } from '$lib/reader/zip-reader';
import { xmlParagraphs } from './poem-paragraphs';

/** One Snappy block, raw format (google/snappy, format_description.txt). */
function unsnappy(src: Uint8Array): Uint8Array {
	let at = 0;
	let length = 0;
	for (let shift = 0; ; shift += 7) {
		const b = src[at++];
		length += (b & 0x7f) * 2 ** shift;
		if (b < 0x80) break;
	}
	if (!(length <= 1 << 26)) throw new RangeError('not a Snappy block');
	const out = new Uint8Array(length);
	let to = 0;
	while (at < src.length) {
		const tag = src[at++];
		const kind = tag & 3;
		let size: number;
		let back = 0;
		if (kind === 0) {
			size = tag >> 2;
			if (size >= 60) {
				const extra = size - 59;
				size = 0;
				for (let i = 0; i < extra; i++) size += src[at++] * 2 ** (8 * i);
			}
			size++;
			out.set(src.subarray(at, at + size), to);
			at += size;
			to += size;
			continue;
		}
		if (kind === 1) {
			size = ((tag >> 2) & 7) + 4;
			back = ((tag >> 5) << 8) | src[at++];
		} else {
			size = (tag >> 2) + 1;
			for (let i = 0; i < (kind === 2 ? 2 : 4); i++) back += src[at++] * 2 ** (8 * i);
		}
		if (!(back > 0 && back <= to && to + size <= length)) throw new RangeError('a Snappy copy from outside the block');
		for (let i = 0; i < size; i++, to++) out[to] = out[to - back];
	}
	return out;
}

/** The fields of one Protocol Buffers message: a number, or the bytes of a longer one. */
function* fields(b: Uint8Array): Generator<{ field: number; value: number; bytes?: Uint8Array }> {
	let at = 0;
	const varint = () => {
		let value = 0;
		for (let shift = 0; at < b.length; shift += 7) {
			const x = b[at++];
			value += (x & 0x7f) * 2 ** shift;
			if (x < 0x80) return value;
		}
		throw new RangeError('a message cut short');
	};
	while (at < b.length) {
		const key = varint();
		const field = Math.floor(key / 8);
		const wire = key % 8;
		if (wire === 0) yield { field, value: varint() };
		else if (wire === 2) {
			const length = varint();
			yield { field, value: length, bytes: b.subarray(at, at + length) };
			at += length;
		} else if (wire === 1 || wire === 5) at += wire === 1 ? 8 : 4;
		else throw new RangeError('not a message');
	}
}

const STORAGE = 2001;

/** The text storages in one `.iwa` file. */
function* storages(iwa: Uint8Array): Generator<{ kind: number; text: string }> {
	const blocks: Uint8Array[] = [];
	for (let at = 0; at + 4 <= iwa.length; ) {
		const length = iwa[at + 1] | (iwa[at + 2] << 8) | (iwa[at + 3] << 16);
		blocks.push(unsnappy(iwa.subarray(at + 4, at + 4 + length)));
		at += 4 + length;
	}
	const all = new Uint8Array(blocks.reduce((n, b) => n + b.length, 0));
	blocks.reduce((at, b) => (all.set(b, at), at + b.length), 0);
	const decoder = new TextDecoder();
	for (let at = 0; at < all.length; ) {
		let length = 0;
		for (let shift = 0; ; shift += 7) {
			const b = all[at++];
			length += (b & 0x7f) * 2 ** shift;
			if (!(b >= 0x80)) break;
		}
		const info = all.subarray(at, at + length);
		at += length;
		for (const message of fields(info)) {
			if (message.field !== 2 || !message.bytes) continue;
			let type = 0;
			let size = 0;
			for (const f of fields(message.bytes)) {
				if (f.field === 1) type = f.value;
				if (f.field === 3) size = f.value;
			}
			if (type === STORAGE) {
				let kind = 0;
				let text = '';
				for (const f of fields(all.subarray(at, at + size))) {
					if (f.field === 1) kind = f.value;
					if (f.field === 3 && f.bytes) text += decoder.decode(f.bytes);
				}
				yield { kind, text };
			}
			at += size;
		}
	}
}

/** Pages' marks: a section or page break ends a paragraph, U+2028 is a line break, and U+FFFC and U+000E stand for a picture and a note. */
const paragraphsOf = (text: string): string[] =>
	text
		.replace(/[\ufffc\x0e]/g, '')
		.replace(/\u2028|\v/g, '\n\r')
		.split(/\n(?!\r)|[\x04-\x06\f\u2029]/)
		.map((p) => p.replace(/\r/g, ''));

const OLD_PARAGRAPHS = new Set(['sf:p']);
const OLD_SKIP = new Set(['sf:footnote', 'sf:footnotes', 'sf:annotation', 'sf:annotations', 'sf:attachment', 'sf:ghost-text']);
const oldPages = (xml: string, kind: string): string[] =>
	xmlParagraphs(xml, {
		paragraphs: OLD_PARAGRAPHS,
		skip: OLD_SKIP,
		stands: (name) => (name === 'sf:lnbr' ? '\n' : name === 'sf:tab' ? '\t' : undefined),
		holdsText: () => true,
		within: (name, attrs) => name === 'sf:text-storage' && attrs.includes(`sf:kind="${kind}"`),
	});

/** The document's paragraphs: its body, or, where the body is empty, its text boxes (a page laid out by hand). Null where it is no Pages file. */
export async function pagesParagraphs(bytes: Uint8Array): Promise<string[] | null> {
	const entries = listZipEntries(bytes);
	const old = entries.find((e) => e.name === 'index.xml');
	const words = (paragraphs: string[]) => paragraphs.some((p) => p.trim() !== '');
	if (old) {
		const xml = new TextDecoder().decode(await readEntryData(bytes, old));
		if (!xml.includes('sf:text-storage')) return null;
		const body = oldPages(xml, 'body');
		return words(body) ? body : oldPages(xml, 'textbox');
	}
	const parts = entries.filter((e) => /(^|\/)Index\/.*\.iwa$/.test(e.name));
	if (parts.length === 0) return null;
	const body: string[] = [];
	const boxes: string[] = [];
	for (const part of parts) {
		for (const { kind, text } of storages(await readEntryData(bytes, part))) {
			if (kind === 0) body.push(...paragraphsOf(text));
			if (kind === 3) boxes.push(...paragraphsOf(text));
		}
	}
	return words(body) ? body : boxes;
}
