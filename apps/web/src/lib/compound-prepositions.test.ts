/**
 * Lane 163, with the REAL compact dictionary: the compound prepositions из-за and из-под are proclitics, unstressed,
 * and join the word they govern, as из and под do when printed apart (Grayson p. 334). Entries: `cliticData` in
 * packages/phonology/src/engine.ts, keyed as `cleanWord` spells them, without the hyphen.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary, CompactDictionary, compactDictionaryRecord } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';

const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const manifest = JSON.parse(readFileSync(join(DATA, 'dictionary-manifest.json'), 'utf8'));
	const buf = readFileSync(join(DATA, manifest.compact.core.file));
	const dict = compactDictionaryRecord(CompactDictionary.open(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)));
	setStressDictionary(dict);
	setGlossDictionary(dict);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
});
afterAll(() => {
	setStressDictionary({});
	setGlossDictionary({});
	setSingerSupplement({});
});

describe('из-за and из-под take no stress', () => {
	it.each([
		['из-за туч', 'iz zɑ ˈtutʃʲ'],
		['Из-за гор', 'iz zɑ ˈɡor'],
		['из-под снега', 'is pɑtʲ ˈsʲɲɛ ɡɑ'], // из-под takes the genitive, сне́га (lane 217; it read the plural снега́ until then); д softens before soft с, as под сенью /pɑtʲ ˈsʲe ɲu/ (p. 238)
	])('%s reads as one phrase, stressed only on its noun', (text, ipa) => {
		const [prep, noun] = processText(text)[0].words;
		expect(prep.isProclitic).toBe(true);
		expect(noun.ipaDisplay).toBe(ipa);
	});

	it('из-под reads as из под printed apart', () => {
		expect(processText('из-под снега')[0].words[1].ipaDisplay).toBe(processText('из под снега')[0].words[2].ipaDisplay);
	});
});
