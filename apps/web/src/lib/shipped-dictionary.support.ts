/**
 * The dictionary as the app ships it, for tests: the compact binary the manifest names, with its homographs in, and the supplement.
 * `loadRealData` in `syntactic-break.support.ts` reads the JSON shards instead, which hold one reading of each word.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setSingerSupplement, setStressDictionary } from '@ilya/phonology';
import { CompactDictionary, compactDictionaryRecord, setGlossDictionary } from '@ilya/dictionary';

const DATA = join(__dirname, '../../static/data');
const json = (file: string) => JSON.parse(readFileSync(join(DATA, file), 'utf8'));

export function loadShippedDictionary(): Record<string, any> {
	const core = readFileSync(join(DATA, json('dictionary-manifest.json').compact.core.file));
	const dictionary = compactDictionaryRecord(CompactDictionary.open(new Uint8Array(core.buffer, core.byteOffset, core.byteLength)));
	setStressDictionary(dictionary);
	setGlossDictionary(dictionary);
	setSingerSupplement(json('singer-supplement.json'));
	return dictionary;
}

/** The poem library's entries, as the app fetches them. */
export const shippedPoems = (): Array<{ id: string; textModern: string }> => json(json('dictionary-manifest.json').poemFiles[0]).entries;
