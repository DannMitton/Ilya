/** N.204, ledger row n-D9: a word at the end of a line never prints as an arrow alone, and «надо» is read as the word it is. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setSingerSupplement, setStressDictionary } from '@ilya/phonology';
import { CompactDictionary, compactDictionaryRecord, setGlossDictionary } from '@ilya/dictionary';
import { processText } from './pipeline';

const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const manifest = JSON.parse(readFileSync(join(DATA, 'dictionary-manifest.json'), 'utf8'));
	const buf = readFileSync(join(DATA, manifest.compact.core.file));
	const dict = compactDictionaryRecord(CompactDictionary.open(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)));
	setStressDictionary(dict);
	setGlossDictionary(dict);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
});

const words = (line: string, language: 'en' | 'fr' = 'en') => processText(line, { language })[0].words;
const ipa = (line: string) => words(line).map((w) => w.ipaDisplay);

describe('«надо»', () => {
	it('is the stressed word "necessary" at the end of a line and in the middle of one', () => {
		expect(ipa('и надо')).toEqual(['i', 'ˈnɑ dʌ']);
		expect(ipa('ничего не надо...')).toEqual(['ɲi tʃʲɪ ˈvo', '→', 'ɲɪ ˈnɑ dʌ']);
		const [, nado] = words('Как надо молодость лелеять');
		expect(nado.ipaDisplay).toBe('ˈnɑ dʌ');
		expect(nado.gloss).toContain('necessary');
		expect(words('Как надо молодость лелеять', 'fr')[1].gloss).toBe('il faut');
	});

	it('is still the preposition before мной, мною, and всем', () => {
		for (const line of ['надо мной', 'надо мною', 'надо всем']) {
			expect(ipa(line)[0], line).toBe('→');
			expect(ipa(line)[1], line).toMatch(/^nɑ dɑ /);
		}
	});

	it('is the word again where punctuation parts it from мной', () => {
		expect(ipa('надо, мной')[0]).toBe('ˈnɑ dʌ');
	});
});

describe('a preposition or particle with nothing after it on its line', () => {
	it('prints its own sounds', () => {
		expect(ipa('я не\nзнаю')[1]).toMatch(/^ɲ/);
		expect(ipa('он в')[1]).not.toBe('→');
		expect(ipa('он в')[1]).toMatch(/^[vf]$/);
	});

	it('still leans on the word after it where there is one', () => {
		expect(ipa('я не знаю')[1]).toBe('→');
	});
});
