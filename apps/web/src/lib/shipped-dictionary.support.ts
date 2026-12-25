/**
 * The dictionary the manifest names, for tests: `loadDictionary` itself cannot run under node. Each loader hands the dictionary and the
 * singer supplement to the engine, and is called from `beforeAll`.
 *
 * - `loadShippedDictionary`: the compact binary the app reads, with its homographs in.
 * - `loadShardDictionary`: the JSON shards the binary is built from. They hold one reading of each word, and no long glosses.
 * - `loadWholeDictionary`: the shards with the long glosses and the homographs added.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setSingerSupplement, setStressDictionary } from '@ilya/phonology';
import { setBlurbData } from '@ilya/blurb';
import { CompactDictionary, compactDictionaryRecord, setGlossDictionary } from '@ilya/dictionary';
import { installHomographEntries } from './loader';

const DATA = join(__dirname, '../../static/data');
const json = (file: string) => JSON.parse(readFileSync(join(DATA, file), 'utf8'));
const manifest = json('dictionary-manifest.json');

function hand(dictionary: Record<string, any>): Record<string, any> {
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(json('singer-supplement.json'));
	return dictionary;
}

/** The words and entries of some shards; a malformed line is skipped, as `loader.ts` skips it. */
function* shardEntries(files: string[]): Generator<[string, any]> {
	for (const file of files)
		for (const line of readFileSync(join(DATA, file), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			try {
				yield JSON.parse(line);
			} catch {
				/* skipped */
			}
		}
}

function shards(): Record<string, any> {
	const dictionary: Record<string, any> = {};
	for (const [word, entry] of shardEntries(manifest.files)) {
		if (entry.e !== undefined || entry.f !== undefined) entry.g = { en: entry.e || '', fr: entry.f || '', ...(entry.t ? { t: 1 } : {}) };
		dictionary[word] = entry;
	}
	return dictionary;
}

export function loadShippedDictionary(): Record<string, any> {
	const core = readFileSync(join(DATA, manifest.compact.core.file));
	return hand(compactDictionaryRecord(CompactDictionary.open(new Uint8Array(core.buffer, core.byteOffset, core.byteLength))));
}

export const loadShardDictionary = (): Record<string, any> => hand(shards());

export function loadWholeDictionary(): Record<string, any> {
	const dictionary = shards();
	for (const [word, gloss] of shardEntries(manifest.glossFiles)) {
		const entry = dictionary[word];
		if (!entry) continue;
		for (const field of ['E', 'F', 'T']) if (gloss[field] !== undefined) entry[field] = gloss[field];
	}
	installHomographEntries(dictionary, json('homographs.json'));
	return hand(dictionary);
}

/** What the card's sentences are composed from. */
export const loadBlurbData = (): void => setBlurbData(json('blurb-composer.json'));

/** The poem library's entries, as the app fetches them. */
export const shippedPoems = (): Array<{ id: string; textModern: string }> => json(manifest.poemFiles[0]).entries;
