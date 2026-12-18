/**
 * Lane 161, through the app (processText, the real dictionary, shownIpa), both positions of the geminate toggle.
 *
 * 1. С, З, ИЗ, БЕЗ before Ш or Ж merge into one long consonant (Grayson 2012, pp. 235-236; бесшумно /bʲɪ ˈʃːum nʌ/,
 *    сжигать /ʒːɨ ˈgɑtʲ/, p. 236, read from the page image). Before lane 161 the host word's syllables slipped:
 *    с шумом printed [ˈʃu umʌm], из жизни [i ˈʒɨzʲ ʲɲi] (audit/geminate-toggle_r1_2026-12-16, Checked).
 * 2. The toggle is global (Dann, 2026-12-03 and 2026-12-16): doubled by default, a length mark when on, for EVERY long consonant.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';
import { applyOpenSyllabificationToLines, applySyllableOverride, reslicedSyllables } from '$lib/syllable-utils';
import { shownIpa, displayedWords, adjacentCliticReconFlags } from '$lib/components/Paper/shown-ipa';
import { geminateOnset, letterIpas, lettersOf, ribbonCells } from '$lib/geminate-letters';
import type { SyllableOverride } from '$lib/types';

beforeAll(() => loadRealDictionary());

const prefs = (geminate: boolean) => ({ reducedVowel: false, shcha: geminate, palatalNasal: false, geminate, reconstitution: false }) as any;
/** The words the page shows for `text`, joined by a space; a vowelless clitic shows as its arrow. `drag` is a dragged division. */
function shown(text: string, geminate: boolean, drag?: number[]): string {
	const overrides = drag ? new Map<string, SyllableOverride>([['0-0', { boundaries: drag }]]) : undefined;
	const words = displayedWords(applyOpenSyllabificationToLines(processText(text, { language: 'en' }), overrides, false)[0].words);
	const flags = adjacentCliticReconFlags(words, prefs(geminate), undefined);
	return words.map((w, i) => shownIpa(w, prefs(geminate), false, flags[i])).join(' ');
}

describe('с, з, из, без + ш, ж: one long consonant, the host word intact', () => {
	const CASES: Array<[string, string, string]> = [
		['с шумом', '→ ˈʃʃu mʌm', '→ ˈʃːu mʌm'],
		['без шума', '→ bʲɪ ˈʃʃu mɑ', '→ bʲɪ ˈʃːu mɑ'],
		['из шубы', '→ i ˈʃʃu bɨ', '→ i ˈʃːu bɨ'],
		['с жаром', '→ ˈʒʒɑ rʌm', '→ ˈʒːɑ rʌm'],
		['из жизни', '→ i ˈʒʒɨzʲ ɲi', '→ i ˈʒːɨzʲ ɲi'],
		['с жизнью', '→ ˈʒʒɨzʲ ɲju', '→ ˈʒːɨzʲ ɲju'],
		['без жалости', '→ bʲɪ ˈʒʒɑ ɫʌsʲ tʲi', '→ bʲɪ ˈʒːɑ ɫʌsʲ tʲi'],
		['голос шепчет', 'ˈɡo ɫʌ ˈʃʃɛp tʃʲɪt', 'ˈɡo ɫʌ ˈʃːɛp tʃʲɪt'],
		['нос жжёт', 'ˈno ˈʒʒot', 'ˈno ˈʒːot'],
	];
	for (const [text, doubled, mark] of CASES) {
		it(text, () => {
			expect(shown(text, false)).toBe(doubled);
			expect(shown(text, true)).toBe(mark);
		});
	}
});

describe('the toggle reaches every long consonant', () => {
	const CASES: Array<[string, string, string]> = [
		['ванна', 'ˈvɑ nnɑ', 'ˈvɑ nːɑ'],
		['отдать', 'ɑ ˈddɑtʲ', 'ɑ ˈdːɑtʲ'],
		['аббат', 'ɑ ˈbbɑt', 'ɑ ˈbːɑt'],
		['масс', 'ˈmɑss', 'ˈmɑsː'], // класс is single, /klɑs/ (Grayson p. 233)
		['с сыном', '→ ˈssɨ nʌm', '→ ˈsːɨ nʌm'],
		['бесшумно', 'bʲɪ ˈʃʃum nʌ', 'bʲɪ ˈʃːum nʌ'],
		['сжигать', 'ʒʒɨ ˈɡɑtʲ', 'ʒːɨ ˈɡɑtʲ'],
		['младший', 'ˈmɫɑ tʃʃɨj', 'ˈmɫɑ tʃːɨj'],
		['поджёг', 'pɑ ˈdʒʒok', 'pɑ ˈdʒːok'],
		['отца', 'ɑ ˈttsɑ', 'ɑ ˈtːsɑ'],
		['вотчина', 'ˈvo tʲtʃʲi nʌ', 'ˈvo tʲːʃʲi nʌ'],
		['от тебя', '→ ɑtʲ tʲi ˈbʲɑ', '→ ɑtʲ tʲi ˈbʲɑ'], // same consonant: soft across (p. 250, оттенок /ɑtʲ‿ˈtʲɛ nʌk/)
	];
	for (const [text, doubled, mark] of CASES) {
		it(text, () => {
			expect(shown(text, false)).toBe(doubled);
			expect(shown(text, true)).toBe(mark);
		});
	}
});

const word0 = (text: string) => processText(text, { language: 'en' })[0].words[0];

describe('the page keeps a long consonant whole in the later syllable by default (Dann, 2026-12-16 04:07 UTC)', () => {
	it('moves the letter, and its sound where the engine left it behind; the vowels stay', () => {
		const w = word0('ванна');
		expect(w.syllables.map((s) => s.cyrillic)).toEqual(['ван', 'на']);
		expect(geminateOnset(w.syllables, lettersOf(w))?.map((s) => [s.cyrillic, s.ipa])).toEqual([['ва', 'vɑ'], ['нна', 'nnɑ']]);
		const b = word0('бесшумно');
		expect(geminateOnset(b.syllables, lettersOf(b))?.map((s) => [s.cyrillic, s.ipa])).toEqual([['бе', 'bʲɪ'], ['сшум', 'ʃːum'], ['но', 'nʌ']]);
	});
	it('leaves a boundary the singer typed', () => {
		const w = word0('ванна');
		expect(geminateOnset(w.syllables, lettersOf(w), [3])).toBeUndefined();
	});
});

describe('each letter carries one half (Dann, 2026-12-16 04:08-04:10 UTC)', () => {
	it('lines the log up with the letters', () => {
		expect(lettersOf(word0('бесшумно'))!.slice(2, 4).map((l) => l.ipa)).toEqual(['ʃ', 'ʃ']);
		expect(lettersOf(word0('младший'))!.slice(3, 5).map((l) => l.ipa)).toEqual(['tʃ', 'ʃ']);
		expect(lettersOf(word0('отца'))!.slice(1, 3).map((l) => l.ipa)).toEqual(['t', 'ts']);
		expect(letterIpas(word0('купаться'))).toHaveLength('купаться'.length); // -ться logs its ь twice
	});
	it('chips follow the toggle: one length mark for a whole pair, two symbols once it is split', () => {
		const w = word0('бесшумно');
		const whole = geminateOnset(w.syllables, lettersOf(w));
		const split = applySyllableOverride(w.syllables, letterIpas(w), { boundaries: [2, 5] });
		const chips = (mode: 'doubled' | 'mark', syl: typeof whole) => ribbonCells(w, mode, syl).slice(2, 4).map((c) => c.ipa);
		expect(chips('doubled', whole)).toEqual(['ʃ', 'ʃ']);
		expect(chips('mark', whole)).toEqual(['', 'ʃː']);
		expect(chips('mark', split)).toEqual(['ʃ', 'ʃ']);
	});
});

describe('a dragged split prints two symbols in both notations, and rejoining restores the length mark (Dann, 04:10-04:11 UTC)', () => {
	const CASES: Array<[string, number[], number[], string, string, string]> = [
		// word, split, rejoined, split shown, rejoined doubled, rejoined length mark
		['ванна', [2], [1], 'ˈvɑn nɑ', 'ˈvɑ nnɑ', 'ˈvɑ nːɑ'],
		['бесшумно', [2, 5], [1, 5], 'bʲɪʃ ˈʃum nʌ', 'bʲɪ ˈʃʃum nʌ', 'bʲɪ ˈʃːum nʌ'],
		['младший', [3], [2], 'ˈmɫɑtʃ ʃɨj', 'ˈmɫɑ tʃʃɨj', 'ˈmɫɑ tʃːɨj'],
		['отца', [1], [0], 'ɑt ˈtsɑ', 'ɑ ˈttsɑ', 'ɑ ˈtːsɑ'],
	];
	for (const [text, split, rejoined, splitShown, doubled, mark] of CASES) {
		it(text, () => {
			expect(shown(text, false, split)).toBe(splitShown);
			expect(shown(text, true, split)).toBe(splitShown);
			expect(shown(text, false, rejoined)).toBe(doubled);
			expect(shown(text, true, rejoined)).toBe(mark);
		});
	}
});

describe('MELODY shares the page\'s division (Dann, 2026-12-16 04:33 UTC: one document from two sides)', () => {
	it('reslicedSyllables, the rule the score\'s notes read (pairings.ts drawPairings), gives ва|нна by default', () => {
		const w = word0('ванна');
		expect(reslicedSyllables(w, undefined, false)?.map((s) => s.ipa)).toEqual(['vɑ', 'nnɑ']);
	});
	it('a drag outranks it, as on the page', () => {
		const w = { ...word0('ванна'), lineIndex: 0, wordIndex: 0 };
		expect(reslicedSyllables(w, new Map([['0-0', { boundaries: [2] }]]), false)?.map((s) => s.ipa)).toEqual(['vɑn', 'nɑ']);
	});
});
