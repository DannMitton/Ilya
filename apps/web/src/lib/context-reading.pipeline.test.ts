/** Lane 155: «по горе» reads горе́ (hill), with its stress, IPA, and gloss; elsewhere го́ре (grief) stands. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

beforeAll(() => loadRealDictionary());

const word = (text: string, lang: 'en' | 'fr' = 'en', opts: Record<string, unknown> = {}) =>
	processText(text, { language: lang, ...opts })[0].words.find((w) => w.cleanWord.toLowerCase() === 'горе')!;

describe('context reading: горе', () => {
	it('after по, к, or ко it is the hill, in both languages', () => {
		for (const p of ['по', 'к', 'ко']) {
			const w = word(`${p} горе`);
			expect(w.stressedCyrillic, p).toBe('горе́');
			expect(w.gloss).toBe('mountain');
			expect(word(`${p} горе`, 'fr').gloss).toBe('montagne');
		}
	});

	it('elsewhere it is grief, the default (на горе included: на го́ре is real)', () => {
		for (const t of ['горе мне', 'о горе', 'на горе']) {
			const w = word(t);
			expect(w.stressedCyrillic).toBe('го́ре');
			expect(w.gloss).toBe('grief, sorrow');
		}
	});

	it('the singer\'s own stress outranks it', () => {
		const w = word('по горе', 'en', { userStressOverrides: new Map([['0-1', { stressIndex: 0, stressSource: 'user-override' }]]) });
		expect(w.stressedCyrillic).toBe('го́ре');
		expect(w.gloss).toBe('grief, sorrow');
	});
});
