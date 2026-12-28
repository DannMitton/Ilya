/**
 * @ilya/dictionary – Compact dictionary proof (2026-12-14)
 *
 * The compact binaries must give, for every one of the dictionary's keys,
 * exactly what the JSON loader gives: same fields, same values, same key
 * order, in two states (core only, and core plus full glosses), homograph
 * arrays included. Brief: docs/sessions/brief-code-compact-dictionary_r2_2026-12-14.md §2.6.
 *
 * 1. Stale gate. The test compiles the JSON on disk and requires the files
 *    the manifest names to hold exactly those bytes. A JSON change without
 *    `pnpm dict:compact` fails here, naming the command.
 * 2. Oracle. A frozen copy of the loader's merge rules (loader.ts at Shane
 *    9f40266f: mapSingleEntry, mergeNDJSON, installHomographEntries,
 *    mergeGlossTier), kept here because lane 146b removes the originals and
 *    this package cannot import from apps/web. Its one addition is the
 *    planned `T` line of the French gloss fill, a no-op on today's data.
 * 3. Exhaustive equality, one hand-rolled loop per state, one assertion
 *    listing the first 20 mismatches. JSON.stringify compares values and key
 *    order at once (every value here is a string, a number, or an object of
 *    them).
 */

import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { compileCompactDictionary, CompactDictionary, isCompactDictionary, type CompactBuild } from '../src/compact';
import { unpackCore, unpackGloss } from '../src/compact-pack';

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../data');
const REGEN = 'Run `pnpm dict:compact` at the repository root and commit what it changes in data/.';

/* eslint-disable @typescript-eslint/no-explicit-any */

// ---------------------------------------------------------------------------
// Oracle: today's loader rules, frozen (apps/web/src/lib/loader.ts, Shane 9f40266f),
// plus lane 149's flag: `t: 1` rides on g, where the page's circled T reads it.
// ---------------------------------------------------------------------------

function mapSingleEntry(entry: any): void {
	if (entry.e !== undefined || entry.f !== undefined) {
		entry.g = { en: entry.e || '', fr: entry.f || '', ...(entry.t === 1 ? { t: 1 } : {}) };
	}
}

function mergeNDJSON(lines: string[], dictionary: Record<string, any>): void {
	for (const line of lines) {
		if (!line.trim()) continue;
		try {
			const [word, entry] = JSON.parse(line);
			mapSingleEntry(entry);
			dictionary[word] = entry;
		} catch {
			// Skip malformed lines silently
		}
	}
}

function installHomographEntries(dictionary: Record<string, any>, payload: Record<string, any[]>): number {
	let installed = 0;
	for (const [word, entries] of Object.entries(payload)) {
		if (!Array.isArray(entries) || entries.length < 2) continue;
		const existing = dictionary[word];
		if (!existing || Array.isArray(existing)) continue;
		for (const entry of entries) mapSingleEntry(entry);
		if (existing.E !== undefined && entries[0].E === undefined) entries[0].E = existing.E;
		if (existing.F !== undefined && entries[0].F === undefined) entries[0].F = existing.F;
		// Planned by the French gloss fill: the gloss tier's flag travels like E and F.
		if (existing.T !== undefined && entries[0].T === undefined) entries[0].T = existing.T;
		dictionary[word] = entries;
		installed++;
	}
	return installed;
}

function mergeGlossTier(lines: string[], dictionary: Record<string, any>): void {
	for (const line of lines) {
		if (!line.trim()) continue;
		try {
			const [word, gloss] = JSON.parse(line);
			const entry = dictionary[word];
			if (entry) {
				const target = Array.isArray(entry) ? entry[0] : entry;
				if (target) {
					if (gloss.E !== undefined) target.E = gloss.E;
					if (gloss.F !== undefined) target.F = gloss.F;
					// Planned by the French gloss fill: the machine-translation flag on F.
					if (gloss.T !== undefined) target.T = gloss.T;
				}
			}
		} catch {
			// Skip malformed lines silently
		}
	}
}

// ---------------------------------------------------------------------------
// Sources on disk
// ---------------------------------------------------------------------------

function readLines(file: string): string[] {
	return fs.readFileSync(path.join(DATA, file), 'utf-8').split(/\r?\n/).filter((l) => l.trim());
}

const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'dictionary-manifest.json'), 'utf-8'));
const coreFiles: string[] = manifest.files ?? [manifest.file];
const glossFiles: string[] = manifest.glossFiles ?? [];
const readHomographs = () => JSON.parse(fs.readFileSync(path.join(DATA, 'homographs.json'), 'utf-8'));
const sha8 = (b: Uint8Array) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);

/** Compare reader and oracle for every key; return the first 20 mismatches. */
function sweep(reader: CompactDictionary, oracle: Record<string, any>): string[] {
	const bad: string[] = [];
	let count = 0;
	for (const word in oracle) {
		count++;
		const want = JSON.stringify(oracle[word]);
		const got = JSON.stringify(reader.get(word));
		if (got !== want && bad.length < 20) bad.push(`${word}: got ${got?.slice(0, 200)} want ${want.slice(0, 200)}`);
	}
	if (count !== reader.size) bad.unshift(`size: reader ${reader.size}, oracle ${count}`);
	return bad;
}

describe('compact dictionary: the committed binaries match the JSON', () => {
	let build: CompactBuild;
	let core: Buffer;
	let gloss: Buffer;

	beforeAll(() => {
		build = compileCompactDictionary({
			coreLines: coreFiles.flatMap(readLines),
			glossLines: glossFiles.flatMap(readLines),
			homographs: readHomographs()
		});
	}, 300_000);

	it('names the binaries in the manifest, and they hold exactly the compiled bytes', () => {
		const compact = manifest.compact;
		expect(compact, `dictionary-manifest.json has no "compact" key. ${REGEN}`).toBeTruthy();
		for (const [kind, bytes] of [['core', build.core], ['gloss', build.gloss]] as const) {
			const name = `dictionary.${kind}.${sha8(bytes)}.bin`;
			expect(compact[kind]?.file, `The manifest's compact.${kind}.file is stale. ${REGEN}`).toBe(name);
			const file = path.join(DATA, name);
			expect(fs.existsSync(file), `data/${name} is missing. ${REGEN}`).toBe(true);
			const onDisk = fs.readFileSync(file);
			expect(onDisk.equals(bytes), `data/${name} differs from the JSON. ${REGEN}`).toBe(true);
			expect(compact[kind].bytes, `The manifest's compact.${kind}.bytes is stale. ${REGEN}`).toBe(bytes.length);
			const gz = fs.readFileSync(file + '.gz');
			expect(zlib.gunzipSync(gz).equals(onDisk), `data/${name}.gz does not inflate to the binary. ${REGEN}`).toBe(true);
			expect(compact[kind].gzBytes, `The manifest's compact.${kind}.gzBytes is stale. ${REGEN}`).toBe(gz.length);
			// The copy that the app downloads first gives the same file, byte for byte.
			const packed = fs.readFileSync(path.join(DATA, compact[kind].packed.file));
			const inflated = new Uint8Array(zlib.gunzipSync(packed));
			const unpacked = kind === 'core' ? unpackCore(inflated) : unpackGloss(inflated, build.core);
			expect(onDisk.equals(unpacked), `data/${compact[kind].packed.file} does not unpack to the binary. ${REGEN}`).toBe(true);
			expect(compact[kind].packed.bytes, `The manifest's compact.${kind}.packed.bytes is stale. ${REGEN}`).toBe(packed.length);
		}
		expect(compact.entries).toBe(build.stats.entries);
		core = fs.readFileSync(path.join(DATA, compact.core.file));
		gloss = fs.readFileSync(path.join(DATA, compact.gloss.file));
	});

	describe('equality with the JSON loader, every key', () => {
		const oracle: Record<string, any> = {};
		const glossLines = () => glossFiles.flatMap(readLines);

		beforeAll(() => {
			for (const f of coreFiles) mergeNDJSON(readLines(f), oracle);
			installHomographEntries(oracle, readHomographs());
		}, 300_000);

		it('core only: every key and every homograph array is equal, in key order', () => {
			const reader = CompactDictionary.open(core);
			expect(sweep(reader, oracle)).toEqual([]);
		}, 300_000);

		it('core plus gloss: every key is equal, in key order; handed-out entries gain E and F in place', () => {
			// Entries handed out before the gloss lands, as the inspector holds them.
			const reader = CompactDictionary.open(core);
			const early = ['собака', 'она', 'дома', 'сера', 'мошка', '200', 'и', 'в'].map((w) => [w, reader.get(w)] as const);
			expect(early.every(([, v]) => v !== undefined)).toBe(true);

			mergeGlossTier(glossLines(), oracle);
			reader.attachGloss(gloss);
			expect(reader.hasGloss).toBe(true);

			for (const [word, value] of early) {
				expect(reader.get(word), `${word} is not the same object after the gloss attached`).toBe(value);
				expect(JSON.stringify(value)).toBe(JSON.stringify(oracle[word]));
			}
			expect(sweep(reader, oracle)).toEqual([]);

			// A fresh reader that attaches before any lookup agrees too.
			const fresh = CompactDictionary.open(core);
			fresh.attachGloss(gloss);
			expect(sweep(fresh, oracle)).toEqual([]);
		}, 600_000);

		it('lists exactly the oracle keys, in UTF-8 byte order', () => {
			const reader = CompactDictionary.open(core);
			const keys = [...reader.keys()];
			const want = Object.keys(oracle).sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
			expect(keys.length).toBe(want.length);
			let firstDiff = -1;
			for (let i = 0; i < keys.length && firstDiff < 0; i++) if (keys[i] !== want[i]) firstDiff = i;
			expect(firstDiff).toBe(-1);
		}, 300_000);

		it('misses what the JSON misses', () => {
			// Runs after the gloss state above, so the oracle holds full glosses.
			const reader = CompactDictionary.open(core);
			reader.attachGloss(gloss);
			const words = Object.keys(oracle);
			const misses = new Set<string>(['', 'constructor', '__proto__', 'hasOwnProperty', 'toString', 'ёёёё', '�', '\uD800']);
			for (let i = 0; i < words.length; i += 997) {
				const w = words[i];
				misses.add(w + 'ъ');
				misses.add('a' + w);
				if (w.length > 1) {
					misses.add(w.slice(0, -1));
					misses.add(w.slice(1));
				}
				misses.add(w.replace('е', 'ё'));
				misses.add(w.replace('ё', 'е'));
				misses.add(w.toUpperCase());
			}
			const wrong: string[] = [];
			for (const m of misses) {
				const has = Object.prototype.hasOwnProperty.call(oracle, m);
				const got = reader.get(m);
				if (has ? JSON.stringify(got) !== JSON.stringify(oracle[m]) : got !== undefined) wrong.push(m);
			}
			expect(wrong.slice(0, 20)).toEqual([]);
			// The one intended difference (brief §2.5): plain objects answer these two.
			expect((oracle as any).constructor).toBeDefined();
			expect(reader.get('constructor')).toBeUndefined();
			expect(reader.get('__proto__')).toBeUndefined();
		}, 300_000);
	});
});

describe('compact dictionary: format rules on small sources', () => {
	const line = (w: string, e: Record<string, unknown>) => JSON.stringify([w, e]);
	const entry = (s: number, e: string, f = '', p = 'noun', l = 'x') => ({ s, e, f, p, l });
	const small = () =>
		compileCompactDictionary({
			coreLines: [
				line('ель', entry(0, 'spruce', 'épicéa')),
				line('ёлка', entry(0, 'fir tree')),
				line('елка', entry(0, 'fir tree')),
				line('a b', entry(-1, 'latin')),
				line('200', entry(-1, '')),
				line('замок', entry(0, 'castle', 'château')),
				line('флаг', { ...entry(0, 'flag'), t: 1 })
			],
			glossLines: [line('ель', { F: 'épicéa', E: 'spruce tree' }), line('замок', { E: 'castle; lock' }), line('нет', { E: 'skipped' }), line('ёлка', { F: 'sapin', T: 1 })],
			homographs: { замок: [entry(0, 'castle', 'château'), { s: 1, e: 'lock', E: 'lock', p: 'noun', l: 'замок', f: 'serrure', t: 1, F: 'serrure', T: 1 }], ель: [entry(0, 'spruce')], нет: [entry(0, 'a'), entry(1, 'b')] }
		});

	it('keeps key order, empty strings, and absent fields as the loader does', () => {
		const b = small();
		expect(b.stats.glossSkipped).toBe(1);
		const r = CompactDictionary.open(b.core);
		expect(JSON.stringify(r.get('200'))).toBe('{"s":-1,"e":"","f":"","p":"noun","l":"x","g":{"en":"","fr":""}}');
		expect(JSON.stringify(r.get('флаг'))).toBe('{"s":0,"e":"flag","f":"","p":"noun","l":"x","t":1,"g":{"en":"flag","fr":"","t":1}}');
		r.attachGloss(b.gloss);
		// E before F whatever order the gloss line gives them, as mergeGlossTier assigns them.
		expect(Object.keys(r.get('ель') as object)).toEqual(['s', 'e', 'f', 'p', 'l', 'g', 'E', 'F']);
		expect(JSON.stringify(r.get('ёлка'))).toBe('{"s":0,"e":"fir tree","f":"","p":"noun","l":"x","g":{"en":"fir tree","fr":""},"F":"sapin","T":1}');
		expect(r.get('елка')).not.toBe(r.get('ёлка'));
		expect(r.get('a b')).toBeDefined();
	});

	it('installs homograph arrays only for core words with two or more entries, glossing element 0', () => {
		const b = small();
		const r = CompactDictionary.open(b.core);
		const before = r.get('замок') as any[];
		expect(Array.isArray(before)).toBe(true);
		expect(Array.isArray(r.get('ель'))).toBe(false);
		expect(r.get('нет')).toBeUndefined();
		r.attachGloss(b.gloss);
		expect(r.get('замок')).toBe(before);
		expect(before[0].E).toBe('castle; lock');
		expect(Object.keys(before[1])).toEqual(['s', 'e', 'E', 'p', 'l', 'f', 't', 'F', 'T', 'g']);
	});

	it('is deterministic and refuses a gloss file from another core', () => {
		const a = small();
		const b = small();
		expect(Buffer.from(a.core).equals(Buffer.from(b.core))).toBe(true);
		const other = compileCompactDictionary({ coreLines: [line('да', entry(0, 'yes'))], glossLines: [], homographs: {} });
		expect(() => CompactDictionary.open(a.core).attachGloss(other.gloss)).toThrow(/different core/);
		expect(() => CompactDictionary.open(a.gloss)).toThrow(/kind/);
	});

	it('brands the reader without relying on a get property', () => {
		const r = CompactDictionary.open(small().core);
		expect(isCompactDictionary(r)).toBe(true);
		expect(isCompactDictionary({ get: () => undefined })).toBe(false);
		expect(isCompactDictionary(null)).toBe(false);
	});

	it('refuses sources it cannot reproduce exactly', () => {
		const compile = (coreLines: string[], glossLines: string[] = [], homographs: unknown = {}) => () => compileCompactDictionary({ coreLines, glossLines, homographs });
		expect(compile([line('a', { s: 0, e: '', p: '', f: '', l: '' })])).toThrow(/fields/);
		expect(compile([line('a', entry(0, '')), line('a', entry(1, ''))])).toThrow(/twice/);
		expect(compile([line('a', entry(0.5, ''))])).toThrow(/stress/);
		expect(compile(['not json'])).toThrow(/not JSON/);
		expect(compile([line('a', entry(0, ''))], [line('a', { X: 'y' })])).toThrow(/unknown field/);
		expect(compile([line('a', { ...entry(0, ''), T: 1 })])).toThrow(/fields/);
		expect(compile([line('a', { ...entry(0, ''), t: 2.5 })])).toThrow(/whole number/);
		expect(compile([line('a', entry(0, ''))], [line('a', { t: 1 })])).toThrow(/unknown field/);
		expect(compile([line('a', entry(0, ''))], [line('a', { E: 'one' })], { a: [{ ...entry(0, ''), E: 'two' }, entry(1, '')] })).toThrow(/element 0/);
	});
});
