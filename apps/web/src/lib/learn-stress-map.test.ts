/**
 * LEARN Section 4's stress map (`LearnStressMap.svelte`, lane 168): the IPA under each Russian syllable, and the IPA in
 * both captions, is Ilya's own engine's reading of неодинаковый, and the place names are the word card's.
 * WHY: AGENTS.md, "IPA comes verbatim from the GraysonEngine". The figure is hand-written, so this test keeps it honest.
 * WHEN IT FAILS: the figure was edited by hand or the engine changed. Copy the engine's output into the figure (never
 * hand-write IPA), or fix the engine if it is wrong. It reads `LearnStressMap.svelte` and `pipeline.ts` only.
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
}, 30_000);
afterAll(() => {
	setStressDictionary({});
	setGlossDictionary({});
	setSingerSupplement({});
});

const source = readFileSync(join(__dirname, 'components/Reading/LearnStressMap.svelte'), 'utf8');
const list = (name: string): string[] => JSON.parse(source.match(new RegExp(`const ${name} = (\\[[^\\]]*\\]);`))![1].replace(/'/g, '"'));

describe('LEARN stress map', () => {
	/* Read inside each test: the dictionary loads in beforeAll, after describe has run. */
	const engine = (): string => processText('неодинаковый')[0].words[0].ipaDisplay;
	it('prints the engine’s IPA, syllable by syllable', () => {
		expect(list('ipa').join(' ')).toBe(engine());
	});
	it('splits the word it names', () => {
		expect(list('russian').join('')).toBe('неодинаковый');
	});
	it('puts the stress on the fourth syllable, as the engine does', () => {
		expect(list('ipa')[3].startsWith('ˈ')).toBe(true);
	});
	it('quotes the same IPA in both captions', () => {
		const quoted = [...source.matchAll(/<code>\[([^\]<]*)\]<\/code>/g)].map((m) => m[1]);
		expect(quoted).toEqual([engine(), engine()]);
	});
	it('names the places with the word card’s keys', () => {
		for (const k of ['remotePre', 'immediatePre', 'stressed', 'immediatePost', 'remotePost']) expect(source).toContain(`'ribbon.${k}'`);
	});
});
