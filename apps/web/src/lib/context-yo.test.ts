/**
 * Lane 163, with the REAL compact dictionary the app loads: моем, нем, and чем read as моём, нём, and чём
 * straight after a preposition that takes the prepositional case. Rule: `withContextYo` in context-reading.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary, CompactDictionary, compactDictionaryRecord } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';
import type { YoToggle } from '$lib/types';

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

const second = (text: string) => processText(text)[0].words[1];
const en = (gloss: unknown) => (typeof gloss === 'string' ? gloss : (gloss as { en: string }).en);

describe('ё read from the preposition before it', () => {
	it('«в моем сердце» (Tchaikovsky, «Средь шумного бала») reads моём, "my"', () => {
		const w = second('в моем сердце');
		expect(w.cyrillic).toBe('моём');
		expect(w.stressSource).toBe('yo-restored');
		expect(w.originalInput).toBe('моем');
		expect(w.yoAlternateForm).toBe('моем');
		expect(processText('в моем')[0].words[1].ipaDisplay).toBe('vmɑ ˈjom');
		expect(en(w.gloss)).toMatch(/^my/);
	});

	it.each([
		['В моем', 'моём', 'vmɑ ˈjom'],
		['о моем', 'моём', 'ɑ mɑ ˈjom'],
		['в нем', 'нём', 'ˈvʲɲom'], // в softens before [ɲ] (Grayson pp. 249-250, 329),
		['на нем', 'нём', 'nɑ ˈɲom'],
		['при нем', 'нём', 'prʲi ˈɲom'],
		['о чем', 'чём', 'ɑ ˈtʃʲom'],
		['в чем', 'чём', 'ˈftʃʲom'],
	])('%s reads %s', (text, restored, ipa) => {
		const w = processText(text)[0].words[1];
		expect(w.cyrillic).toBe(restored);
		expect(w.stressSource).toBe('yo-restored');
		expect(w.ipaDisplay).toBe(ipa);
	});

	it('нём glosses "him", not the dictionary\'s "I"', () => {
		expect(en(second('в нем').gloss)).toBe('him');
	});

	it.each([['мы моем руки'], ['он нем'], ['с чем'], ['лучше чем'], ['о, моем']])('%s keeps the printed е', (text) => {
		const w = processText(text)[0].words[1];
		expect(w.cyrillic).not.toMatch(/ё/);
		expect(w.stressSource).not.toBe('yo-restored');
	});

	it('the ⟨ё⟩ toggle switches моём back to моем, the verb', () => {
		const toggles = new Map<string, YoToggle>([['0-1-2', { source: 'user-override' } as YoToggle]]);
		const w = processText('в моем сердце', { yoToggles: toggles })[0].words[1];
		expect(w.cyrillic).toBe('моем');
		expect(w.stressSource).not.toBe('yo-restored');
		expect(en(w.gloss)).toBe('to wash');
	});
	// Lane 180: the score of op. 38 no. 3 prints «въ моемъ сердцѣ». The hard sign on both words is pre-1918 spelling.
	it.each([
		['въ моемъ сердцѣ', 'моём', 'vmɑ ˈjom', /^my/],
		['въ моем сердце', 'моём', 'vmɑ ˈjom', /^my/],
		['объ немъ', 'нём', 'ɑb ˈɲom', /^him/],
		['въ чемъ', 'чём', 'ˈftʃʲom', /^what/],
	])('pre-1918 %s reads %s', (text, restored, ipa, gloss) => {
		const w = processText(text)[0].words[1];
		expect(w.cyrillic).toBe(restored);
		expect(w.stressSource).toBe('yo-restored');
		expect(w.ipaDisplay).toBe(ipa);
		expect(en(w.gloss)).toMatch(gloss);
	});
});
