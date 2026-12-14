/**
 * @ilya/dictionary – Compact dictionary (lane 146a, 2026-12-14)
 *
 * A binary form of the stress dictionary that opens without parsing.
 * The four NDJSON files in data/ and data/homographs.json stay the source of
 * truth; scripts/build-compact-dictionary.mjs (`pnpm dict:compact`) compiles
 * them into two binaries, core and full glosses, with
 * compileCompactDictionary() below, and the app reads them with
 * CompactDictionary.
 *
 * The rule: every lookup returns an entry equal, field for field and in key
 * order, to what the JSON loader builds (apps/web/src/lib/loader.ts at Shane
 * 9f40266f: mergeNDJSON + mapSingleEntry, installHomographEntries, then
 * mergeGlossTier). tests/compact-dictionary.test.ts proves it for every key.
 *
 * The one intended difference: a plain object answers `constructor` and
 * `__proto__` with inherited members; this reader answers `undefined`.
 *
 * This file imports nothing at run time, so Node loads it directly (type
 * stripping) from the build script. Keep its syntax erasable: no enums, no
 * namespaces, no parameter properties.
 *
 * ---------------------------------------------------------------------------
 * Layout, format version 1. Little-endian throughout.
 *
 *   header, 32 bytes
 *     0  magic "ILYADICT"
 *     8  u32 format version
 *    12  u32 kind: 1 core, 2 gloss
 *    16  u32 entry count (headwords)
 *    20  u32 pair id: FNV-1a 32 of the core file with this field zeroed.
 *        The core stores its own; the gloss stores the core's it was built with.
 *    24  u32 section count
 *    28  u32 reserved, 0
 *   section table, 16 bytes per section: u32 id, u32 offset, u32 byte length,
 *     u32 element width (1, 2, or 4; 0 for raw bytes)
 *   sections, each starting on a 4-byte boundary, padding zeroed
 *
 * Keys are sorted by their UTF-8 bytes and front-coded in blocks of
 * KEY_BLOCK: the first key of a block is `len, bytes`; each later one is
 * `shared prefix length, suffix length, suffix bytes` (all lengths u8).
 * KEY_BLOCKS holds each block's start (u32, blocks + 1).
 *
 * A string table is a column of byte lengths (narrowest width that fits) and
 * the bytes; the reader sums the lengths into offsets when it opens.
 *
 * Core sections: KEY_BLOCKS, KEY_BYTES, COL_S (i8 stress), COL_E, COL_F,
 * COL_P, COL_L (indexes into each field's own string table, values in
 * first-use order), COL_T (u8 flag `t`, 0 = absent), the four string tables,
 * HOMO_INDEX (sorted entry indexes of homograph headwords) and the homograph
 * table (each array as its JSON text, key order kept).
 *
 * Gloss sections: GLOSS_E, GLOSS_F (string index + 1 per entry, 0 = absent),
 * GLOSS_T (u8 flag `T`, 0 = absent), and one string table.
 *
 * The machine-translation flags of the French gloss fill lanes (lane 149,
 * brief r4 §1) are carried without a format change: `t` (1..255), an optional
 * field after `l` on a core entry, whose `f` is machine-translated; and `T`
 * (1..255), an optional field on a gloss line, whose `F` is. The reader puts
 * `t` before `g`, and `T` after `E` and `F`, as the loader's assignments do.
 * homograph arrays keep whatever fields they carry, verbatim. Today's data
 * has neither flag: both columns are zero, and the reader adds a flag only
 * where it is set.
 */

import type { DictionaryEntry } from './types';

export const COMPACT_FORMAT_VERSION = 1;

const MAGIC = 'ILYADICT';
const HEADER_BYTES = 32;
const SECTION_ENTRY_BYTES = 16;
const KIND_CORE = 1;
const KIND_GLOSS = 2;
const KEY_BLOCK = 32;

const SEC = {
	KEY_BLOCKS: 1,
	KEY_BYTES: 2,
	COL_S: 3,
	COL_E: 4,
	COL_F: 5,
	COL_P: 6,
	COL_L: 7,
	COL_T: 8,
	E_LENS: 10,
	E_BYTES: 11,
	F_LENS: 12,
	F_BYTES: 13,
	P_LENS: 14,
	P_BYTES: 15,
	L_LENS: 16,
	L_BYTES: 17,
	HOMO_INDEX: 20,
	HOMO_LENS: 21,
	HOMO_BYTES: 22,
	GLOSS_E: 30,
	GLOSS_F: 31,
	GLOSS_T: 32,
	GLOSS_LENS: 33,
	GLOSS_BYTES: 34
} as const;

/** The field order every core entry carries in the NDJSON shards, then an optional flag. */
const CORE_FIELDS = ['s', 'e', 'f', 'p', 'l'] as const;
const STRING_FIELDS = [
	['e', SEC.COL_E, SEC.E_LENS, SEC.E_BYTES],
	['f', SEC.COL_F, SEC.F_LENS, SEC.F_BYTES],
	['p', SEC.COL_P, SEC.P_LENS, SEC.P_BYTES],
	['l', SEC.COL_L, SEC.L_LENS, SEC.L_BYTES]
] as const;
/** Machine-translation flags of the French gloss fill: `t` on a core entry (its `f`), `T` on a gloss line (its `F`). */
const CORE_FLAG = 't';
const GLOSS_FLAG = 'T';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function isFlag(v: unknown): v is number {
	return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 255;
}

function assertLittleEndian(): void {
	if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) {
		throw new Error('Compact dictionary: this platform is big-endian, which the format does not support.');
	}
}

/** Explicit UTF-8 byte order: the order keys are stored and searched in. */
export function compareUtf8(a: Uint8Array, b: Uint8Array): number {
	const n = Math.min(a.length, b.length);
	for (let i = 0; i < n; i++) {
		const d = a[i] - b[i];
		if (d !== 0) return d;
	}
	return a.length - b.length;
}

/** FNV-1a, 32 bits. A pairing check between two files, not a security hash. */
function fnv1a(bytes: Uint8Array): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < bytes.length; i++) {
		h ^= bytes[i];
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

/**
 * The loader's mapSingleEntry(), in effect: compose `g` from the short
 * fields when either is present.
 */
function applyShortGloss(entry: Record<string, unknown>): void {
	if (entry.e !== undefined || entry.f !== undefined) {
		// Lane 150: the page's circled T reads `g.t` (gloss.ts isMachine), so the flag
		// rides on g too, exactly as loader.ts mapSingleEntry() puts it there.
		entry.g = { en: entry.e || '', fr: entry.f || '', ...(entry.t === 1 ? { t: 1 } : {}) };
	}
}

// ===========================================================================
// Compiler
// ===========================================================================

export interface CompactSources {
	/** NDJSON lines of the core shards (manifest `files`), in manifest order. */
	coreLines: Iterable<string>;
	/** NDJSON lines of the gloss shards (manifest `glossFiles`), in manifest order. */
	glossLines: Iterable<string>;
	/** Parsed data/homographs.json. */
	homographs: unknown;
}

export interface CompactBuildStats {
	entries: number;
	/** Distinct strings per short field. */
	strings: { e: number; f: number; p: number; l: number };
	homographs: number;
	/** Gloss lines whose word the core does not hold (the loader skips them too). */
	glossSkipped: number;
	glossStrings: number;
	glossE: number;
	glossF: number;
	/** Entries carrying the flag, core tier and gloss tier. */
	flagsCore: number;
	flagsGloss: number;
}

export interface CompactBuild {
	core: Uint8Array;
	gloss: Uint8Array;
	stats: CompactBuildStats;
}

interface Section {
	id: number;
	width: number;
	bytes: Uint8Array;
}

function fail(message: string): never {
	throw new Error(`Compact dictionary build: ${message}`);
}

function parseLine(line: string, source: string): [string, Record<string, unknown>] {
	let parsed: unknown;
	try {
		parsed = JSON.parse(line);
	} catch {
		fail(`a ${source} line is not JSON: ${line.slice(0, 80)}`);
	}
	if (!Array.isArray(parsed) || parsed.length !== 2 || typeof parsed[0] !== 'string') {
		fail(`a ${source} line is not ["word", {…}]: ${line.slice(0, 80)}`);
	}
	const value = parsed[1];
	if (value === null || typeof value !== 'object' || Array.isArray(value)) {
		fail(`the ${source} value for "${parsed[0]}" is not an object`);
	}
	return [parsed[0], value as Record<string, unknown>];
}

function checkKey(word: string): Uint8Array {
	// A key the reader could not round-trip through UTF-8 would be unreachable.
	const bytes = encoder.encode(word);
	if (word.includes('�') || decoder.decode(bytes) !== word) fail(`the key "${word}" is not well-formed Unicode`);
	if (bytes.length > 255) fail(`the key "${word}" is longer than 255 bytes`);
	return bytes;
}

function widthFor(max: number): 1 | 2 | 4 {
	return max <= 0xff ? 1 : max <= 0xffff ? 2 : 4;
}

function column(id: number, values: ArrayLike<number>, max: number): Section {
	const width = widthFor(max);
	const typed = width === 1 ? new Uint8Array(values.length) : width === 2 ? new Uint16Array(values.length) : new Uint32Array(values.length);
	for (let i = 0; i < values.length; i++) typed[i] = values[i];
	return { id, width, bytes: new Uint8Array(typed.buffer) };
}

function packStrings(values: string[], lensId: number, bytesId: number): Section[] {
	const encoded = values.map((v) => encoder.encode(v));
	const lens = encoded.map((b) => b.length);
	let total = 0;
	let max = 0;
	for (const len of lens) {
		total += len;
		if (len > max) max = len;
	}
	const bytes = new Uint8Array(total);
	let at = 0;
	for (const b of encoded) {
		bytes.set(b, at);
		at += b.length;
	}
	return [column(lensId, lens, max), { id: bytesId, width: 0, bytes }];
}

function stringTable() {
	const index = new Map<string, number>();
	const values: string[] = [];
	return {
		id(value: string): number {
			let i = index.get(value);
			if (i === undefined) {
				i = values.length;
				index.set(value, i);
				values.push(value);
			}
			return i;
		},
		get count(): number {
			return values.length;
		},
		sections(lensId: number, bytesId: number): Section[] {
			return packStrings(values, lensId, bytesId);
		}
	};
}

function frontCode(keys: Uint8Array[]): Section[] {
	const blocks = new Uint32Array(Math.ceil(keys.length / KEY_BLOCK) + 1);
	let total = 0;
	for (const k of keys) total += k.length + 2;
	const out = new Uint8Array(total);
	let at = 0;
	let prev: Uint8Array = new Uint8Array(0);
	keys.forEach((key, i) => {
		if (i % KEY_BLOCK === 0) {
			blocks[i / KEY_BLOCK] = at;
			out[at++] = key.length;
			out.set(key, at);
			at += key.length;
		} else {
			let p = 0;
			const max = Math.min(key.length, prev.length);
			while (p < max && key[p] === prev[p]) p++;
			out[at++] = p;
			out[at++] = key.length - p;
			out.set(key.subarray(p), at);
			at += key.length - p;
		}
		prev = key;
	});
	blocks[blocks.length - 1] = at;
	return [
		{ id: SEC.KEY_BLOCKS, width: 4, bytes: new Uint8Array(blocks.buffer) },
		{ id: SEC.KEY_BYTES, width: 0, bytes: out.slice(0, at) }
	];
}

function assemble(kind: number, entryCount: number, pairId: number | null, sections: Section[]): Uint8Array {
	const pad = (n: number) => (n + 3) & ~3;
	let offset = HEADER_BYTES + sections.length * SECTION_ENTRY_BYTES;
	const placed = sections.map((s) => {
		const at = offset;
		offset = pad(at + s.bytes.length);
		return at;
	});
	const out = new Uint8Array(offset);
	const view = new DataView(out.buffer);
	for (let i = 0; i < MAGIC.length; i++) out[i] = MAGIC.charCodeAt(i);
	view.setUint32(8, COMPACT_FORMAT_VERSION, true);
	view.setUint32(12, kind, true);
	view.setUint32(16, entryCount, true);
	view.setUint32(24, sections.length, true);
	sections.forEach((s, i) => {
		const at = HEADER_BYTES + i * SECTION_ENTRY_BYTES;
		view.setUint32(at, s.id, true);
		view.setUint32(at + 4, placed[i], true);
		view.setUint32(at + 8, s.bytes.length, true);
		view.setUint32(at + 12, s.width, true);
		out.set(s.bytes, placed[i]);
	});
	view.setUint32(20, pairId ?? fnv1a(out), true);
	return out;
}

/**
 * Compile the JSON sources into the two binaries. Pure and deterministic:
 * the same sources give the same bytes. Throws, naming the word, on any line
 * the format cannot reproduce exactly, so a data change that breaks an
 * assumption stops the build instead of shipping a different dictionary.
 */
export function compileCompactDictionary(src: CompactSources): CompactBuild {
	assertLittleEndian();

	// --- core entries ------------------------------------------------------
	const core = new Map<string, { entry: Record<string, unknown>; bytes: Uint8Array }>();
	for (const line of src.coreLines) {
		if (!line.trim()) continue;
		const [word, entry] = parseLine(line, 'core');
		const bytes = checkKey(word);
		if (core.has(word)) fail(`the key "${word}" appears twice in the core shards`);
		const keys = Object.keys(entry);
		const hasFlag = keys.length === CORE_FIELDS.length + 1 && keys[CORE_FIELDS.length] === CORE_FLAG;
		if ((keys.length !== CORE_FIELDS.length && !hasFlag) || CORE_FIELDS.some((k, i) => keys[i] !== k)) {
			fail(`the entry for "${word}" has fields ${keys.join(',')}; the format stores ${CORE_FIELDS.join(',')} and an optional ${CORE_FLAG}`);
		}
		if (hasFlag && !isFlag(entry[CORE_FLAG])) fail(`the entry for "${word}" has a ${CORE_FLAG} that is not a whole number 1..255`);
		const s = entry.s;
		if (typeof s !== 'number' || !Number.isInteger(s) || s < -128 || s > 127 || Object.is(s, -0)) {
			fail(`the entry for "${word}" has a stress value outside -128..127: ${String(s)}`);
		}
		for (const k of ['e', 'f', 'p', 'l']) {
			if (typeof entry[k] !== 'string') fail(`the entry for "${word}" has a non-string "${k}"`);
		}
		core.set(word, { entry, bytes });
	}

	const sorted = [...core.entries()];
	sorted.sort((a, b) => compareUtf8(a[1].bytes, b[1].bytes));
	const n = sorted.length;
	const position = new Map<string, number>();
	sorted.forEach(([word], i) => position.set(word, i));

	const colS = new Int8Array(n);
	const colT = new Uint8Array(n);
	const tables = STRING_FIELDS.map(() => stringTable());
	const cols = STRING_FIELDS.map(() => new Uint32Array(n));
	for (let i = 0; i < n; i++) {
		const entry = sorted[i][1].entry;
		colS[i] = entry.s as number;
		if (entry[CORE_FLAG] !== undefined) colT[i] = entry[CORE_FLAG] as number;
		for (let f = 0; f < STRING_FIELDS.length; f++) cols[f][i] = tables[f].id(entry[STRING_FIELDS[f][0]] as string);
	}

	// --- gloss tier: emulate mergeGlossTier (later lines override per field) --
	const glossE = new Map<number, string>();
	const glossF = new Map<number, string>();
	const glossT = new Map<number, number>();
	let glossSkipped = 0;
	for (const line of src.glossLines) {
		if (!line.trim()) continue;
		const [word, gloss] = parseLine(line, 'gloss');
		for (const k of Object.keys(gloss)) {
			if (k === GLOSS_FLAG) {
				if (!isFlag(gloss[k])) fail(`the gloss for "${word}" has a ${GLOSS_FLAG} that is not a whole number 1..255`);
			} else if (k !== 'E' && k !== 'F') {
				fail(`the gloss for "${word}" has an unknown field "${k}"`);
			} else if (typeof gloss[k] !== 'string') {
				fail(`the gloss for "${word}" has a non-string "${k}"`);
			}
		}
		const i = position.get(word);
		if (i === undefined) {
			glossSkipped++;
			continue;
		}
		if (gloss.E !== undefined) glossE.set(i, gloss.E as string);
		if (gloss.F !== undefined) glossF.set(i, gloss.F as string);
		if (gloss[GLOSS_FLAG] !== undefined) glossT.set(i, gloss[GLOSS_FLAG] as number);
	}

	// --- homographs: emulate installHomographEntries' skips ------------------
	const homo: { index: number; json: string }[] = [];
	const payload = src.homographs;
	if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) fail('homographs.json is not an object');
	for (const [word, entries] of Object.entries(payload as Record<string, unknown>)) {
		if (!Array.isArray(entries) || entries.length < 2) continue;
		const i = position.get(word);
		if (i === undefined) continue;
		for (const el of entries) {
			if (el === null || typeof el !== 'object' || Array.isArray(el)) fail(`a homograph entry for "${word}" is not an object`);
		}
		// Element 0 receives the gloss tier. If it already carries a different
		// value, today's app gives different results depending on which tier
		// lands first; refuse rather than pick one.
		const first = entries[0] as Record<string, unknown>;
		for (const [k, tier] of [['E', glossE], ['F', glossF], [GLOSS_FLAG, glossT]] as const) {
			if (first[k] !== undefined && tier.has(i) && tier.get(i) !== first[k]) {
				fail(`homograph "${word}" element 0 has its own ${k}, which differs from the gloss tier's`);
			}
		}
		homo.push({ index: i, json: JSON.stringify(entries) });
	}
	homo.sort((a, b) => a.index - b.index);

	const coreBytes = assemble(KIND_CORE, n, null, [
		...frontCode(sorted.map(([, v]) => v.bytes)),
		{ id: SEC.COL_S, width: 1, bytes: new Uint8Array(colS.buffer) },
		...STRING_FIELDS.map(([, colId], f) => column(colId, cols[f], Math.max(0, tables[f].count - 1))),
		{ id: SEC.COL_T, width: 1, bytes: colT },
		...STRING_FIELDS.flatMap(([, , lensId, bytesId], f) => tables[f].sections(lensId, bytesId)),
		{ id: SEC.HOMO_INDEX, width: 4, bytes: new Uint8Array(Uint32Array.from(homo, (h) => h.index).buffer) },
		...packStrings(homo.map((h) => h.json), SEC.HOMO_LENS, SEC.HOMO_BYTES)
	]);
	const pairId = new DataView(coreBytes.buffer).getUint32(20, true);

	// --- gloss file ----------------------------------------------------------
	const glossStrings = stringTable();
	const colGE = new Uint32Array(n);
	const colGF = new Uint32Array(n);
	const colGT = new Uint8Array(n);
	for (let i = 0; i < n; i++) {
		const E = glossE.get(i);
		const F = glossF.get(i);
		if (E !== undefined) colGE[i] = glossStrings.id(E) + 1;
		if (F !== undefined) colGF[i] = glossStrings.id(F) + 1;
		colGT[i] = glossT.get(i) ?? 0;
	}
	const glossBytes = assemble(KIND_GLOSS, n, pairId, [
		column(SEC.GLOSS_E, colGE, glossStrings.count),
		column(SEC.GLOSS_F, colGF, glossStrings.count),
		{ id: SEC.GLOSS_T, width: 1, bytes: colGT },
		...glossStrings.sections(SEC.GLOSS_LENS, SEC.GLOSS_BYTES)
	]);

	return {
		core: coreBytes,
		gloss: glossBytes,
		stats: {
			entries: n,
			strings: { e: tables[0].count, f: tables[1].count, p: tables[2].count, l: tables[3].count },
			homographs: homo.length,
			glossSkipped,
			glossStrings: glossStrings.count,
			glossE: glossE.size,
			glossF: glossF.size,
			flagsCore: colT.reduce((a, v) => a + (v ? 1 : 0), 0),
			flagsGloss: glossT.size
		}
	};
}

// ===========================================================================
// Reader
// ===========================================================================

/** Brand shared across copies of this package (detection never uses `get`). */
export const COMPACT_DICTIONARY_BRAND: unique symbol = Symbol.for('ilya.compactDictionary.v1');

type Column = Uint8Array | Uint16Array | Uint32Array;
// The format stores each flag as a u8 (1..255); lane 149's types narrow it to 1.
type Entry = Omit<DictionaryEntry, 't' | 'T'> & { t?: number; T?: number };
type Lookup = Entry | Entry[];

interface Parsed {
	entryCount: number;
	pairId: number;
	sections: Map<number, { offset: number; length: number; width: number }>;
	bytes: Uint8Array;
}

function parseFile(input: ArrayBuffer | Uint8Array, expectKind: number): Parsed {
	assertLittleEndian();
	let bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
	if (bytes.byteOffset % 4 !== 0) bytes = bytes.slice();
	const what = expectKind === KIND_CORE ? 'core' : 'gloss';
	const bad = (why: string): never => {
		throw new Error(`Compact dictionary: the ${what} file ${why}.`);
	};
	if (bytes.length < HEADER_BYTES) bad('is too short');
	for (let i = 0; i < MAGIC.length; i++) if (bytes[i] !== MAGIC.charCodeAt(i)) bad('is not a compact dictionary');
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const version = view.getUint32(8, true);
	if (version !== COMPACT_FORMAT_VERSION) bad(`has format version ${version}; this reader reads ${COMPACT_FORMAT_VERSION}`);
	const kind = view.getUint32(12, true);
	if (kind !== expectKind) bad(`is of kind ${kind}, not ${expectKind}`);
	const count = view.getUint32(24, true);
	if (HEADER_BYTES + count * SECTION_ENTRY_BYTES > bytes.length) bad('has a truncated section table');
	const sections = new Map<number, { offset: number; length: number; width: number }>();
	for (let i = 0; i < count; i++) {
		const at = HEADER_BYTES + i * SECTION_ENTRY_BYTES;
		const s = { offset: view.getUint32(at + 4, true), length: view.getUint32(at + 8, true), width: view.getUint32(at + 12, true) };
		if (s.offset + s.length > bytes.length || s.offset % 4 !== 0) bad('has a section outside the file');
		sections.set(view.getUint32(at, true), s);
	}
	return { entryCount: view.getUint32(16, true), pairId: view.getUint32(20, true), sections, bytes };
}

function section(p: Parsed, id: number): { bytes: Uint8Array; width: number } {
	const s = p.sections.get(id);
	if (!s) throw new Error(`Compact dictionary: section ${id} is missing.`);
	return { bytes: new Uint8Array(p.bytes.buffer, p.bytes.byteOffset + s.offset, s.length), width: s.width };
}

function columnView(p: Parsed, id: number, expectLength?: number): Column {
	const { bytes, width } = section(p, id);
	const { buffer, byteOffset, length } = bytes;
	const col = width === 1 ? new Uint8Array(buffer, byteOffset, length) : width === 2 ? new Uint16Array(buffer, byteOffset, length / 2) : width === 4 ? new Uint32Array(buffer, byteOffset, length / 4) : null;
	if (!col || (expectLength !== undefined && col.length !== expectLength)) throw new Error(`Compact dictionary: section ${id} has the wrong shape.`);
	return col;
}

class StringTable {
	private readonly offsets: Uint32Array;
	private readonly bytes: Uint8Array;
	constructor(p: Parsed, lensId: number, bytesId: number) {
		const lens = columnView(p, lensId);
		this.offsets = new Uint32Array(lens.length + 1);
		let at = 0;
		for (let i = 0; i < lens.length; i++) {
			this.offsets[i] = at;
			at += lens[i];
		}
		this.offsets[lens.length] = at;
		this.bytes = section(p, bytesId).bytes;
		if (at !== this.bytes.length) throw new Error(`Compact dictionary: string table ${bytesId} has the wrong length.`);
	}
	at(i: number): string {
		return decoder.decode(this.bytes.subarray(this.offsets[i], this.offsets[i + 1]));
	}
}

interface GlossTier {
	E: Column;
	F: Column;
	T: Column;
	strings: StringTable;
}

/**
 * Read-only lookups over a compiled core file, with the gloss file attached
 * later. `get` returns today's entry shape and memoizes: the same word always
 * returns the same object, and attaching the gloss adds `E`/`F` to every
 * entry already handed out, as the JSON loader's in-place merge does.
 */
export class CompactDictionary {
	readonly [COMPACT_DICTIONARY_BRAND] = true;
	/** Number of headwords. */
	readonly size: number;
	private readonly pairId: number;
	private readonly blocks: Uint32Array;
	private readonly keyBytes: Uint8Array;
	private readonly colS: Int8Array;
	private readonly colT: Column;
	private readonly cols: Column[];
	private readonly tables: StringTable[];
	private readonly homoIndex: Uint32Array;
	private readonly homoJson: StringTable;
	private gloss: GlossTier | null = null;
	private readonly memo = new Map<number, Lookup>();
	private query = new Uint8Array(1024);
	private readonly key = new Uint8Array(256);

	private constructor(p: Parsed) {
		const n = p.entryCount;
		this.size = n;
		this.pairId = p.pairId;
		this.blocks = columnView(p, SEC.KEY_BLOCKS, Math.ceil(n / KEY_BLOCK) + 1) as Uint32Array;
		this.keyBytes = section(p, SEC.KEY_BYTES).bytes;
		const s = section(p, SEC.COL_S).bytes;
		this.colS = new Int8Array(s.buffer, s.byteOffset, n);
		this.colT = columnView(p, SEC.COL_T, n);
		this.cols = STRING_FIELDS.map(([, colId]) => columnView(p, colId, n));
		this.tables = STRING_FIELDS.map(([, , lensId, bytesId]) => new StringTable(p, lensId, bytesId));
		this.homoIndex = columnView(p, SEC.HOMO_INDEX) as Uint32Array;
		this.homoJson = new StringTable(p, SEC.HOMO_LENS, SEC.HOMO_BYTES);
	}

	/** Open a core file. The bytes are viewed, not copied (unless misaligned). */
	static open(core: ArrayBuffer | Uint8Array): CompactDictionary {
		return new CompactDictionary(parseFile(core, KIND_CORE));
	}

	/** True once the gloss file is attached. */
	get hasGloss(): boolean {
		return this.gloss !== null;
	}

	/**
	 * Attach the full-gloss file. Every entry already handed out gains its
	 * `E`/`F` in place (element 0 of a homograph array), as mergeGlossTier
	 * does today. A second attach is a no-op.
	 */
	attachGloss(input: ArrayBuffer | Uint8Array): void {
		if (this.gloss) return;
		const p = parseFile(input, KIND_GLOSS);
		if (p.entryCount !== this.size || p.pairId !== this.pairId) {
			throw new Error('Compact dictionary: the gloss file was built from a different core file.');
		}
		this.gloss = {
			E: columnView(p, SEC.GLOSS_E, this.size),
			F: columnView(p, SEC.GLOSS_F, this.size),
			T: columnView(p, SEC.GLOSS_T, this.size),
			strings: new StringTable(p, SEC.GLOSS_LENS, SEC.GLOSS_BYTES)
		};
		for (const [i, value] of this.memo) this.addGloss(Array.isArray(value) ? value[0] : value, i);
	}

	/** Compare the first key of block `b` with the query's first `qlen` bytes. */
	private compareHead(b: number, qlen: number): number {
		const keys = this.keyBytes;
		const start = this.blocks[b];
		const len = keys[start];
		const q = this.query;
		const n = len < qlen ? len : qlen;
		for (let j = 0; j < n; j++) {
			const d = keys[start + 1 + j] - q[j];
			if (d !== 0) return d;
		}
		return len - qlen;
	}

	/** The sorted position of `word`, or -1. Exact match on UTF-8 bytes. */
	indexOf(word: string): number {
		if (typeof word !== 'string' || this.size === 0) return -1;
		if (word.length * 3 > this.query.length) this.query = new Uint8Array(word.length * 3);
		const qlen = encoder.encodeInto(word, this.query).written;
		if (qlen > 255) return -1;
		// The last block whose first key is not after the query.
		let lo = 0;
		let hi = this.blocks.length - 2;
		while (lo < hi) {
			const mid = (lo + hi + 1) >>> 1;
			if (this.compareHead(mid, qlen) <= 0) lo = mid;
			else hi = mid - 1;
		}
		// Walk the block, rebuilding each key from its predecessor.
		const keys = this.keyBytes;
		const key = this.key;
		const q = this.query;
		const end = this.blocks[lo + 1];
		let at = this.blocks[lo];
		let len = keys[at++];
		key.set(keys.subarray(at, at + len), 0);
		at += len;
		for (let i = lo * KEY_BLOCK; ; i++) {
			let d = 0;
			const n = len < qlen ? len : qlen;
			for (let j = 0; j < n; j++) {
				d = key[j] - q[j];
				if (d !== 0) break;
			}
			if (d === 0) d = len - qlen;
			if (d === 0) return i;
			if (d > 0 || at >= end) return -1;
			const prefix = keys[at];
			const suffix = keys[at + 1];
			key.set(keys.subarray(at + 2, at + 2 + suffix), prefix);
			at += 2 + suffix;
			len = prefix + suffix;
		}
	}

	has(word: string): boolean {
		return this.indexOf(word) >= 0;
	}

	/** The entry (or homograph array) for `word`, or undefined. Memoized. */
	get(word: string): Lookup | undefined {
		const i = this.indexOf(word);
		if (i < 0) return undefined;
		let value = this.memo.get(i);
		if (value === undefined) {
			value = this.build(i);
			this.memo.set(i, value);
		}
		return value;
	}

	/** Every headword, in UTF-8 byte order. */
	*keys(): IterableIterator<string> {
		const keys = this.keyBytes;
		const key = new Uint8Array(256);
		for (let b = 0; b < this.blocks.length - 1; b++) {
			let at = this.blocks[b];
			const end = this.blocks[b + 1];
			let len = keys[at++];
			key.set(keys.subarray(at, at + len), 0);
			at += len;
			yield decoder.decode(key.subarray(0, len));
			while (at < end) {
				const prefix = keys[at];
				const suffix = keys[at + 1];
				key.set(keys.subarray(at + 2, at + 2 + suffix), prefix);
				at += 2 + suffix;
				len = prefix + suffix;
				yield decoder.decode(key.subarray(0, len));
			}
		}
	}

	private homographAt(i: number): number {
		const idx = this.homoIndex;
		let lo = 0;
		let hi = idx.length - 1;
		while (lo <= hi) {
			const mid = (lo + hi) >>> 1;
			const v = idx[mid];
			if (v === i) return mid;
			if (v < i) lo = mid + 1;
			else hi = mid - 1;
		}
		return -1;
	}

	private build(i: number): Lookup {
		const h = this.homographAt(i);
		if (h >= 0) {
			const entries = JSON.parse(this.homoJson.at(h)) as Entry[];
			for (const entry of entries) applyShortGloss(entry as Record<string, unknown>);
			this.addGloss(entries[0], i);
			return entries;
		}
		const [e, f, p, l] = this.tables.map((t, c) => t.at(this.cols[c][i]));
		// Key order as the shards and mapSingleEntry() give it: s, e, f, p, l, [t], g.
		const entry: Entry = { s: this.colS[i], e, f, p, l };
		if (this.colT[i] !== 0) entry.t = this.colT[i];
		entry.g = { en: e || '', fr: f || '', ...(entry.t === 1 ? { t: 1 } : {}) };
		this.addGloss(entry, i);
		return entry;
	}

	/** mergeGlossTier's per-entry rule: E, then F, then the flag, each only when set. */
	private addGloss(target: Entry, i: number): void {
		const g = this.gloss;
		if (!g) return;
		if (g.E[i] !== 0) target.E = g.strings.at(g.E[i] - 1);
		if (g.F[i] !== 0) target.F = g.strings.at(g.F[i] - 1);
		if (g.T[i] !== 0) target.T = g.T[i];
	}
}

/** True for a CompactDictionary from any copy of this package. */
export function isCompactDictionary(value: unknown): value is CompactDictionary {
	return typeof value === 'object' && value !== null && (value as Record<symbol, unknown>)[COMPACT_DICTIONARY_BRAND] === true;
}

/**
 * Lane 146b. The reader as the plain record that `setStressDictionary` and
 * `setGlossDictionary` hold, so the six lookup lines (`engine.ts` three,
 * `gloss.ts` three) read it unchanged: `record[word]` is `reader.get(word)`.
 * Only string keys answer; `constructor` and `__proto__` answer `undefined`
 * (the null prototype), the one intended difference named above. Nothing
 * enumerates the dictionary, so the record lists no keys: take the size from
 * the reader.
 */
export function compactDictionaryRecord(reader: CompactDictionary): Record<string, any> {
	return new Proxy(Object.create(null) as Record<string, any>, {
		get: (_target, prop) => (typeof prop === 'string' ? reader.get(prop) : undefined),
		has: (_target, prop) => typeof prop === 'string' && reader.has(prop)
	});
}
