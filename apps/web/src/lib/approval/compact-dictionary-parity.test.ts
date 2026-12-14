/**
 * Lane 146b (brief r2 §3.10, Fable review B2). The app now injects the compact
 * reader (`compactDictionaryRecord`) where it injected a plain object. This
 * proves, for every one of the 943,106 headwords, that the three lookup
 * functions the app calls give the same answer either way, byte for byte as
 * JSON (so key order counts):
 *
 *   - `GraysonEngine.lookupStress` (engine.ts: exact, ё-restored, ё-normalized)
 *   - `lookupFullEntry` (gloss.ts: exact, then the poetic normalizer)
 *   - `getLemmaGloss` (gloss.ts: the lemma fallback)
 *
 * THE PLAIN SIDE is the dictionary as the JSON loader left it once every tier
 * had landed (loader.ts at 146a, 4a2fd5db): the core shards mapped as
 * `mapSingleEntry` did, the homograph arrays installed by
 * `installHomographEntries` (still exported, for tools/), and the gloss
 * shards' E/F merged onto the entry, or onto element 0 of an array, as
 * `mergeGlossTier` did (frozen below, three lines). THE READER SIDE is the
 * committed binaries the manifest names, core and gloss attached.
 *
 * The one intended difference (brief §2.5): `constructor` and `__proto__`
 * answer inherited members from a plain object and `undefined` from the
 * reader. Neither is a headword, so the sweep never asks; the misses below
 * pin the reader's answer.
 *
 * Cost: about 25 s and 1.2 GB on a 4-core container (both dictionaries live).
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraysonEngine, setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { CompactDictionary, compactDictionaryRecord, getLemmaGloss, lookupFullEntry, setGlossDictionary } from '@ilya/dictionary';
import { installHomographEntries } from '$lib/loader';

const DATA_DIR = join(__dirname, '../../../static/data');
const manifest = JSON.parse(readFileSync(join(DATA_DIR, 'dictionary-manifest.json'), 'utf8'));

function readLines(file: string): string[] {
	return readFileSync(join(DATA_DIR, file), 'utf8').split(/\r?\n/).filter((l) => l.trim());
}

let plain: Record<string, any> = {};
let record: Record<string, any> = {};
let reader: CompactDictionary;

beforeAll(() => {
	for (const file of manifest.files as string[]) {
		for (const line of readLines(file)) {
			const [word, entry] = JSON.parse(line);
			// Lane 150: as loader.ts mapSingleEntry, the machine flag rides on g (the page's circled T reads g.t).
			if (entry.e !== undefined || entry.f !== undefined) entry.g = { en: entry.e || '', fr: entry.f || '', ...(entry.t === 1 ? { t: 1 } : {}) };
			plain[word] = entry;
		}
	}
	installHomographEntries(plain, JSON.parse(readFileSync(join(DATA_DIR, 'homographs.json'), 'utf8')));
	for (const file of manifest.glossFiles as string[]) {
		for (const line of readLines(file)) {
			const [word, gloss] = JSON.parse(line);
			const entry = plain[word];
			const target = Array.isArray(entry) ? entry[0] : entry;
			if (!target) continue;
			if (gloss.E !== undefined) target.E = gloss.E;
			if (gloss.F !== undefined) target.F = gloss.F;
			if (gloss.T !== undefined) target.T = gloss.T;
		}
	}
	reader = CompactDictionary.open(readFileSync(join(DATA_DIR, manifest.compact.core.file)));
	reader.attachGloss(readFileSync(join(DATA_DIR, manifest.compact.gloss.file)));
	record = compactDictionaryRecord(reader);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA_DIR, 'singer-supplement.json'), 'utf8')));
}, 120_000);

afterAll(() => {
	setStressDictionary({});
	setGlossDictionary({});
	plain = {};
});

const answers = (word: string) => JSON.stringify([GraysonEngine.lookupStress(word), lookupFullEntry(word), getLemmaGloss(word)]);

function compare(words: Iterable<string>): { checked: number; mismatches: string[] } {
	const mismatches: string[] = [];
	let checked = 0;
	for (const word of words) {
		checked++;
		setStressDictionary(plain);
		setGlossDictionary(plain);
		const before = answers(word);
		setStressDictionary(record);
		setGlossDictionary(record);
		const after = answers(word);
		if (before !== after && mismatches.length < 20) mismatches.push(`${word}\n  plain:  ${before}\n  reader: ${after}`);
	}
	return { checked, mismatches };
}

describe('the compact reader answers every lookup as the plain dictionary did (lane 146b)', () => {
	it('holds the same headwords', () => {
		expect(reader.size).toBe(Object.keys(plain).length);
		expect(reader.size).toBe(manifest.compact.entries);
	});

	it('lookupStress, lookupFullEntry, and getLemmaGloss agree for all 943,106 headwords', () => {
		const { checked, mismatches } = compare(Object.keys(plain));
		expect(checked).toBe(reader.size);
		expect(mismatches).toEqual([]);
	}, 600_000);

	it('agrees on misses and near misses (a letter added or dropped, е and ё swapped, empty, case, punctuation)', () => {
		const sample = ['гора', 'горе', 'мир', 'ёлка', 'елка', 'всё', 'все', 'любил', 'сердце', 'Россию', 'Шёпот,', 'идёт', 'идет'];
		const near = sample.flatMap((w) => [w, `${w}х`, w.slice(1), w.slice(0, -1), w.replace(/е/g, 'ё'), w.replace(/ё/g, 'е'), w.toUpperCase(), `«${w}»`]);
		const { mismatches } = compare(['', ' ', 'xyz', 'hello world', ...near]);
		expect(mismatches).toEqual([]);
	});

	it('answers undefined for constructor and __proto__, the one intended difference', () => {
		expect(record['constructor']).toBeUndefined();
		expect(record['__proto__']).toBeUndefined();
		expect('constructor' in record).toBe(false);
		expect('гора' in record).toBe(true);
	});
});
