/**
 * The compact dictionary, packed for the first download.
 *
 * `compact.ts` lays a file out so that it opens without parsing, and that layout repeats itself: the forms of one lemma share their glosses, a
 * lemma is spelled almost like its form, and the table of key blocks follows from the keys. gzip sees little of this. `packCore` and `packGloss`
 * take the repetition out before gzip, and `unpackCore` and `unpackGloss` put it back byte for byte, so the app opens and stores the same file as
 * ever. The app proves that by the hash in the file's name (`loader.ts`), and the build by comparing every byte.
 *
 * This file imports nothing, so the build script loads it directly (type stripping). Keep its syntax erasable, as in `compact.ts`.
 *
 * A packed file is "ILYAPACK", u32 version, u32 length of the unpacked file, then streams, each a u32 length and its bytes. The first stream is the
 * unpacked file's header and section table. A section that no rule covers is carried as it is, after the others.
 */

const PACK_VERSION = 1;
const MAGIC = 'ILYAPACK';
/** As `compact.ts` lays a file out. */
const HEADER_BYTES = 32;
const SECTION_ENTRY_BYTES = 16;
const KEY_BLOCK = 32;
const S = {
	KEY_BLOCKS: 1, KEY_BYTES: 2, COL_E: 4, COL_F: 5, COL_P: 6, COL_L: 7, COL_T: 8,
	E_LENS: 10, E_BYTES: 11, F_LENS: 12, F_BYTES: 13, L_LENS: 16, L_BYTES: 17,
	HOMO_INDEX: 20, HOMO_LENS: 21, HOMO_BYTES: 22,
	GLOSS_E: 30, GLOSS_F: 31, GLOSS_T: 32, GLOSS_LENS: 33, GLOSS_BYTES: 34,
} as const;
const CORE_VALUES = [S.COL_E, S.COL_F, S.COL_P];
const GLOSS_VALUES = [S.GLOSS_E, S.GLOSS_F];
/** Tables of strings: the lengths, and the bytes. */
const CORE_TEXTS = [[S.E_LENS, S.E_BYTES], [S.F_LENS, S.F_BYTES], [S.HOMO_LENS, S.HOMO_BYTES]] as const;
const GLOSS_TEXTS = [[S.GLOSS_LENS, S.GLOSS_BYTES]] as const;
const CORE_COVERED = new Set<number>([S.KEY_BLOCKS, S.KEY_BYTES, S.COL_L, S.COL_T, S.L_LENS, S.L_BYTES, S.HOMO_INDEX, ...CORE_VALUES, ...CORE_TEXTS.flat()]);
const GLOSS_COVERED = new Set<number>([S.GLOSS_T, ...GLOSS_VALUES, ...GLOSS_TEXTS.flat()]);

/** In a spelling, a byte from here up says how many letters to go back; a byte below it is a letter, or MORE and then a rarer letter. */
const BACK = 0x80;
const MORE = 0x7f;
/** Which lemma a form has: the place among the latest ones (0 is the last), or one of these. */
const RECENT = 250;
const LEMMA_NEW = 250;
const LEMMA_NAMED = 251;
/** Which value a field has: the one that the lemma's last form had, 0, the lowest number not used yet, or a named one. */
const SAME = 0;
const ZERO = 1;
const NEW = 2;
const NAMED = 3;

function fail(why: string): never {
	throw new Error(`Packed dictionary: ${why}.`);
}
const utf8 = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

// --- the unpacked file ---

type Column = Uint8Array | Uint16Array | Uint32Array;
interface Layout {
	entries: number;
	head: Uint8Array;
	ids: number[];
	bytes(id: number): Uint8Array;
	column(id: number): Column;
}

function layoutOf(file: Uint8Array): Layout {
	const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
	const table = new Map<number, { at: number; length: number; width: number }>();
	const end = HEADER_BYTES + view.getUint32(24, true) * SECTION_ENTRY_BYTES;
	for (let at = HEADER_BYTES; at < end; at += SECTION_ENTRY_BYTES) {
		table.set(view.getUint32(at, true), { at: view.getUint32(at + 4, true), length: view.getUint32(at + 8, true), width: view.getUint32(at + 12, true) });
	}
	const section = (id: number) => table.get(id) ?? fail(`section ${id} is missing`);
	return {
		entries: view.getUint32(16, true),
		head: file.subarray(0, end),
		ids: [...table.keys()],
		bytes: (id) => file.subarray(section(id).at, section(id).at + section(id).length),
		column(id) {
			const { at, length, width } = section(id);
			if (width === 4) return new Uint32Array(file.buffer, file.byteOffset + at, length / 4);
			if (width === 2) return new Uint16Array(file.buffer, file.byteOffset + at, length / 2);
			return new Uint8Array(file.buffer, file.byteOffset + at, length);
		},
	};
}
/** Columns are viewed in place, so the file must start on a 4-byte boundary. */
const aligned = (file: Uint8Array): Uint8Array => (file.byteOffset % 4 === 0 ? file : file.slice());

// --- the packed file ---

function join(length: number, streams: Uint8Array[]): Uint8Array {
	const out = new Uint8Array(streams.reduce((n, s) => n + 4 + s.length, 16));
	const view = new DataView(out.buffer);
	out.set(utf8.encode(MAGIC));
	view.setUint32(8, PACK_VERSION, true);
	view.setUint32(12, length, true);
	let at = 16;
	for (const s of streams) {
		view.setUint32(at, s.length, true);
		out.set(s, at + 4);
		at += 4 + s.length;
	}
	return out;
}

/** The unpacked file, empty but for its header and section table, and the streams in turn. */
function split(packed: Uint8Array): { file: Uint8Array; to: Layout; next: () => Uint8Array } {
	const view = new DataView(packed.buffer, packed.byteOffset, packed.byteLength);
	if (packed.length < 16 || utf8.encode(MAGIC).some((b, i) => packed[i] !== b)) fail('this is not one');
	if (view.getUint32(8, true) !== PACK_VERSION) fail(`version ${view.getUint32(8, true)}, and this reader reads ${PACK_VERSION}`);
	let at = 16;
	const next = (): Uint8Array => {
		const start = at + 4;
		if (start > packed.length) fail('a stream is missing');
		at = start + view.getUint32(at, true);
		if (at > packed.length) fail('a stream is cut short');
		return packed.subarray(start, at);
	};
	const file = new Uint8Array(view.getUint32(12, true));
	file.set(next());
	return { file, to: layoutOf(file), next };
}

const rest = (from: Layout, covered: Set<number>): number[] => from.ids.filter((id) => !covered.has(id));

/** Numbers under 2^24: all the low bytes, then all the middle ones, then all the high ones. */
function packNumbers(values: number[]): Uint8Array {
	const n = values.length;
	const out = new Uint8Array(n * 3);
	values.forEach((v, i) => {
		if (v < 0 || v > 0xffffff) fail(`${v} does not fit 24 bits`);
		out[i] = v & 0xff;
		out[n + i] = (v >> 8) & 0xff;
		out[2 * n + i] = v >> 16;
	});
	return out;
}
function numbers(stream: Uint8Array): () => number {
	const n = stream.length / 3;
	let i = 0;
	return () => {
		if (i >= n) fail('a stream of numbers is cut short');
		const v = stream[i] | (stream[n + i] << 8) | (stream[2 * n + i] << 16);
		i++;
		return v;
	};
}

/** The strings of a table, each ended by a zero byte, in place of the lengths. */
function packTexts(lens: Column, bytes: Uint8Array): Uint8Array {
	if (bytes.includes(0)) fail('a string holds a zero byte');
	const out = new Uint8Array(bytes.length + lens.length);
	let at = 0;
	lens.forEach((length: number, i: number) => {
		out.set(bytes.subarray(at, at + length), at + i);
		at += length;
	});
	return out;
}
function unpackTexts(packed: Uint8Array, lens: Column, bytes: Uint8Array): void {
	let start = 0;
	for (let i = 0; i < lens.length; i++) {
		const end = packed.indexOf(0, start);
		if (end < 0) fail('a table of strings is cut short');
		lens[i] = end - start;
		bytes.set(packed.subarray(start, end), start - i);
		start = end + 1;
	}
}

// --- which value each field has ---

/** `columns` hold indexes of strings, numbered from `lowest` in the order of first use. `flag` is a small column that seldom changes in a lemma. */
function packValues(columns: Column[], flag: Column, lemma: Column, lowest: number): Uint8Array[] {
	const how = new Uint8Array(lemma.length);
	const named: number[][] = columns.map(() => []);
	const flags: number[] = [];
	const unused = columns.map(() => lowest);
	const last = new Map<number, number[]>();
	for (let i = 0; i < lemma.length; i++) {
		const before = last.get(lemma[i]);
		const now = [...columns.map((c) => c[i]), flag[i]];
		let code = 0;
		columns.forEach((_, c) => {
			const v = now[c];
			const kind = before?.[c] === v ? SAME : v === unused[c] ? NEW : v === 0 ? ZERO : NAMED;
			if (kind === NEW) unused[c]++;
			if (kind === NAMED) named[c].push(v);
			code = code * 4 + kind;
		});
		const kept = flag[i] === (before?.[columns.length] ?? 0);
		if (!kept) flags.push(flag[i]);
		how[i] = code * 2 + (kept ? 0 : 1);
		last.set(lemma[i], now);
	}
	return [how, packNumbers(flags), ...named.map(packNumbers)];
}
function unpackValues(next: () => Uint8Array, columns: Column[], flag: Column, lemma: Column, lemmas: number, lowest: number): void {
	const how = next();
	if (how.length !== lemma.length) fail('the values do not match the words');
	const flags = numbers(next());
	const lastFlag = new Uint32Array(lemmas);
	for (let i = 0; i < how.length; i++) flag[i] = lastFlag[lemma[i]] = how[i] & 1 ? flags() : lastFlag[lemma[i]];
	columns.forEach((column, c) => {
		const named = numbers(next());
		const shift = 1 + 2 * (columns.length - 1 - c);
		const last = new Uint32Array(lemmas);
		let unused = lowest;
		for (let i = 0; i < how.length; i++) {
			const kind = (how[i] >> shift) & 3;
			const v = kind === SAME ? last[lemma[i]] : kind === NEW ? unused++ : kind === ZERO ? 0 : named();
			column[i] = last[lemma[i]] = v;
		}
	});
}

// --- the core file ---

function keysOf(from: Layout): string[] {
	const bytes = from.bytes(S.KEY_BYTES);
	const key = new Uint8Array(256);
	const keys: string[] = [];
	let at = 0;
	for (let i = 0; i < from.entries; i++) {
		const shared = i % KEY_BLOCK === 0 ? 0 : bytes[at++];
		const more = bytes[at++];
		key.set(bytes.subarray(at, at + more), shared);
		at += more;
		keys.push(decoder.decode(key.subarray(0, shared + more)));
	}
	return keys;
}

export function packCore(input: Uint8Array): Uint8Array {
	const file = aligned(input);
	const from = layoutOf(file);
	const keys = keysOf(from);

	const letters: string[] = [];
	/** `word`, told from `before`: how many letters to go back, then the letters that follow. */
	const spell = (out: number[], word: string, before: string): void => {
		let shared = 0;
		while (shared < word.length && word[shared] === before[shared]) shared++;
		if (before.length - shared >= BACK) fail(`"${word}" goes back too far`);
		out.push(BACK | (before.length - shared));
		for (const letter of word.slice(shared)) {
			if (letter.length > 1) fail(`"${word}" holds a letter outside the basic plane`);
			let place = letters.indexOf(letter);
			if (place < 0) place = letters.push(letter) - 1;
			if (place >= MORE + BACK) fail('there are too many different letters');
			if (place >= MORE) out.push(MORE, place - MORE);
			else out.push(place);
		}
	};
	const spelled: number[] = [];
	keys.forEach((key, i) => spell(spelled, key, keys[i - 1] ?? ''));

	const lemma = from.column(S.COL_L);
	const lens = from.column(S.L_LENS);
	const bytes = from.bytes(S.L_BYTES);
	const which = new Uint8Array(lemma.length);
	const named: number[] = [];
	const lemmaSpelled: number[] = [];
	const recent: number[] = [];
	let known = 0;
	let at = 0;
	lemma.forEach((l: number, i: number) => {
		const place = recent.indexOf(l);
		if (place >= 0) {
			which[i] = place;
			recent.splice(place, 1);
		} else if (l === known) {
			which[i] = LEMMA_NEW;
			spell(lemmaSpelled, decoder.decode(bytes.subarray(at, at + lens[l])), keys[i]);
			at += lens[l];
			known++;
		} else {
			which[i] = LEMMA_NAMED;
			named.push(l);
		}
		recent.unshift(l);
		recent.length = Math.min(recent.length, RECENT);
	});
	if (known !== lens.length) fail('a lemma has no word');

	const homographs = Array.from(from.column(S.HOMO_INDEX));
	return join(file.length, [
		from.head,
		utf8.encode(letters.join('')),
		Uint8Array.from(spelled),
		which,
		packNumbers(named),
		Uint8Array.from(lemmaSpelled),
		...packValues(CORE_VALUES.map(from.column), from.column(S.COL_T), lemma, 0),
		...CORE_TEXTS.map(([l, b]) => packTexts(from.column(l), from.bytes(b))),
		packNumbers(homographs.map((v, i) => v - (homographs[i - 1] ?? 0))),
		...rest(from, CORE_COVERED).map(from.bytes),
	]);
}

export function unpackCore(packed: Uint8Array): Uint8Array {
	const { file, to, next } = split(packed);
	const letters = [...decoder.decode(next())].map((letter) => utf8.encode(letter));
	const spelled = next();
	const which = next();
	const named = numbers(next());
	const lemmaSpelled = next();
	if (which.length !== to.entries) fail('the lemmas do not match the words');

	const blocks = to.column(S.KEY_BLOCKS);
	const keyBytes = to.bytes(S.KEY_BYTES);
	const lemma = to.column(S.COL_L);
	const lens = to.column(S.L_LENS);
	const lemmaBytes = to.bytes(S.L_BYTES);
	/** The word being spelled, and where each of its letters ends. */
	const key = new Uint8Array(1024);
	const ends = new Uint16Array(1024);
	let count = 0;
	let length = 0;
	const recent = new Uint32Array(RECENT);
	let read = 0;
	let wrote = 0;
	let lemmaRead = 0;
	let lemmaWrote = 0;
	let known = 0;
	for (let i = 0; i < which.length; i++) {
		// The word: back from the last one, then its own letters.
		const kept = count - (spelled[read++] - BACK);
		if (!(kept >= 0)) fail('a word goes back too far');
		let shared = kept === 0 ? 0 : ends[kept - 1];
		const oldLength = length;
		length = shared;
		count = kept;
		let same = true;
		while (read < spelled.length && spelled[read] < BACK) {
			let place = spelled[read++];
			if (place === MORE) place += spelled[read++];
			const letter = letters[place];
			// Two letters that differ may still begin with the same byte, and the keys are shared byte by byte.
			for (let b = 0; b < letter.length; b++) {
				same = same && length < oldLength && key[length] === letter[b];
				if (same) shared++;
				key[length++] = letter[b];
			}
			ends[count++] = length;
		}
		if (i % KEY_BLOCK === 0) {
			blocks[i / KEY_BLOCK] = wrote;
			shared = 0;
		} else keyBytes[wrote++] = shared;
		keyBytes[wrote++] = length - shared;
		for (let b = shared; b < length; b++) keyBytes[wrote++] = key[b];

		// Its lemma.
		let l: number;
		let place = which[i];
		if (place < RECENT) l = recent[place];
		else {
			l = place === LEMMA_NEW ? known : named();
			if (place === LEMMA_NEW) {
				const start = lemmaWrote;
				const from = count - (lemmaSpelled[lemmaRead++] - BACK);
				const upTo = from > 0 ? ends[from - 1] : 0;
				for (let b = 0; b < upTo; b++) lemmaBytes[lemmaWrote++] = key[b];
				while (lemmaRead < lemmaSpelled.length && lemmaSpelled[lemmaRead] < BACK) {
					let at = lemmaSpelled[lemmaRead++];
					if (at === MORE) at += lemmaSpelled[lemmaRead++];
					const letter = letters[at];
					for (let b = 0; b < letter.length; b++) lemmaBytes[lemmaWrote++] = letter[b];
				}
				lens[known++] = lemmaWrote - start;
			}
			place = RECENT - 1;
		}
		lemma[i] = l;
		if (place > 0) recent.copyWithin(1, 0, place);
		recent[0] = l;
	}
	blocks[blocks.length - 1] = wrote;

	unpackValues(next, CORE_VALUES.map(to.column), to.column(S.COL_T), lemma, lens.length, 0);
	for (const [l, b] of CORE_TEXTS) unpackTexts(next(), to.column(l), to.bytes(b));
	const step = numbers(next());
	const homographs = to.column(S.HOMO_INDEX);
	for (let i = 0; i < homographs.length; i++) homographs[i] = step() + (i === 0 ? 0 : homographs[i - 1]);
	for (const id of rest(to, CORE_COVERED)) to.bytes(id).set(next());
	return file;
}

// --- the gloss file: its values follow the lemmas of the core file that it was built with ---

export function packGloss(input: Uint8Array, core: Uint8Array): Uint8Array {
	const file = aligned(input);
	const from = layoutOf(file);
	return join(file.length, [
		from.head,
		...packValues(GLOSS_VALUES.map(from.column), from.column(S.GLOSS_T), layoutOf(aligned(core)).column(S.COL_L), 1),
		...GLOSS_TEXTS.map(([l, b]) => packTexts(from.column(l), from.bytes(b))),
		...rest(from, GLOSS_COVERED).map(from.bytes),
	]);
}

export function unpackGloss(packed: Uint8Array, core: Uint8Array): Uint8Array {
	const { file, to, next } = split(packed);
	const words = layoutOf(aligned(core));
	unpackValues(next, GLOSS_VALUES.map(to.column), to.column(S.GLOSS_T), words.column(S.COL_L), words.column(S.L_LENS).length, 1);
	for (const [l, b] of GLOSS_TEXTS) unpackTexts(next(), to.column(l), to.bytes(b));
	for (const id of rest(to, GLOSS_COVERED)) to.bytes(id).set(next());
	return file;
}
