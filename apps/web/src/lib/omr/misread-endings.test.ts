import { describe, expect, it } from 'vitest';
import { misreadEnding } from './misread-endings';
import { repairMisreadVowels } from './misread-vowels';
import type { Token } from './underlay-seat';

const held = new Set(['улыбкой', 'святой', 'каждый', 'сказать', 'луннаго', 'любимого', 'герои', 'сон', 'звонъ', 'сынъ', 'той']);
const isWord = (w: string): boolean => held.has(w);
const to = (word: string): string | undefined => misreadEnding(word, isWord)?.to;
const t = (text: string, x0: number): Token => ({ text, x0, x1: x0 + 10 });

describe('misreadEnding', () => {
	it('puts back «й», «ь», and «г» where the ending can be nothing else', () => {
		expect(['улыбкон', 'святон', 'каждыи', 'сказатъ', 'луннато', 'любимото'].map(to)).toEqual(['улыбкой', 'святой', 'каждый', 'сказать', 'луннаго', 'любимого']);
	});

	it('leaves a known word, a short one, and one that no change makes a word', () => {
		for (const word of ['герои', 'звонъ', 'тон', 'клон', 'магометъ']) expect(to(word)).toBeUndefined();
	});
});

describe('a misread ending in a row', () => {
	it('is put right in its token, whatever the count of notes, and reported', () => {
		const got = repairMisreadVowels([t('улыб-', 0), t('кон,', 20), t('свя-', 40), t('тон', 60)], 4, isWord);
		expect(got.tokens.map((x) => x.text)).toEqual(['улыб-', 'кой,', 'свя-', 'той']);
		expect(got.repairs.map((r) => [r.from, r.to])).toEqual([['улыбкон', 'улыбкой'], ['святон', 'святой']]);
	});

	it('is left where a hyphen carries the row’s last word on, and in a name', () => {
		expect(repairMisreadVowels([t('свя-', 0), t('тон-', 20)], 2, isWord).repairs).toEqual([]);
		expect(repairMisreadVowels([t('сон', 0), t('Свя-', 20), t('тон', 40)], 3, isWord).repairs).toEqual([]);
	});
});
