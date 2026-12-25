/**
 * placeholder-line.test.ts: the line at the top of Markup and Insights names
 * the placeholder vowels the page uses (QUEUE row 69). The English and the
 * French are Dann's ratified words of 2026-10-11 (the French singular 19:51,
 * Markup's own last sentence 20:06, the comment's remedy 19:49), pinned here
 * character for character. Lane 162 (Dann 2026-12-16, C6 to C8): the
 * values these lines name are synthetic (« valeurs de synthèse »), and they
 * exist only once all seven core vowels are recorded.
 */
import { describe, expect, it } from 'vitest';
import type { AnalyzedScore } from '@ilya/score-parser';
import { placeholderCommentSentence, placeholderLine, placeholderVowels } from './placeholder-line';
import { vowelList } from '$lib/phrasing';
import type { CalibratedFormant, Vowel } from '$lib/voice/engine/types';

const analysed = (events: Array<[string, boolean]>): AnalyzedScore =>
	({
		events: Object.fromEntries(events.map(([vowel, ph], i) => [`n${i}`, { eventId: `n${i}`, vowel, ...(ph ? { placeholder: true } : {}) }])),
	}) as unknown as AnalyzedScore;

describe('which vowels', () => {
	it('names the placeholder vowels the page uses, once each, in roster order', () => {
		expect(placeholderVowels(analysed([['u', true], ['ɛ', true], ['a', false], ['o', true], ['u', true]]))).toEqual(['ɛ', 'o', 'u']);
	});
	it('names none without an analysis or without a placeholder', () => {
		expect(placeholderVowels(null)).toEqual([]);
		expect(placeholderVowels(analysed([['a', false]]))).toEqual([]);
	});
});

describe('the line (C6, C7, RATIFIED 2026-12-16)', () => {
	it('prints nothing when the page uses no synthetic value', () => {
		expect(placeholderLine([], 'en')).toBeNull();
	});
	it('English, several', () => {
		expect(placeholderLine(['ɨ', 'ɪ', 'ʌ'], 'en')).toBe(
			'Your [ɨ], [ɪ], and [ʌ] use synthetic values until you sample them in vocal fry, which you can do anytime in VOICE. Findings that rest on synthetic values are drawn dashed.',
		);
	});
	it('English, one', () => {
		expect(placeholderLine(['ɨ'], 'en')).toBe(
			'Your [ɨ] uses a synthetic value until you sample it in vocal fry, which you can do anytime in VOICE. Findings that rest on a synthetic value are drawn dashed.',
		);
	});
	it('French, several (the apostrophe typographic)', () => {
		expect(placeholderLine(['ɨ', 'ɪ', 'ʌ'], 'fr')).toBe(
			'Vos voyelles [ɨ], [ɪ] et [ʌ] reposent sur des valeurs de synthèse jusqu’à ce que vous les échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur des valeurs de synthèse sont tracés en pointillé.',
		);
	});
	it('French, one', () => {
		expect(placeholderLine(['ɨ'], 'fr')).toBe(
			'Votre voyelle [ɨ] repose sur une valeur de synthèse jusqu’à ce que vous l’échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur une valeur de synthèse sont tracés en pointillé.',
		);
	});
	it('Markup ends "drawn hollow or dashed", in either language', () => {
		expect(placeholderLine(['ɨ', 'ʌ'], 'en', 'markup')).toBe(
			'Your [ɨ] and [ʌ] use synthetic values until you sample them in vocal fry, which you can do anytime in VOICE. Findings that rest on synthetic values are drawn hollow or dashed.',
		);
		expect(placeholderLine(['ɨ'], 'fr', 'markup')).toBe(
			'Votre voyelle [ɨ] repose sur une valeur de synthèse jusqu’à ce que vous l’échantillonniez en friture vocale, ce que vous pouvez faire à tout moment dans VOIX. Les constats qui reposent sur une valeur de synthèse sont tracés évidés ou en pointillé.',
		);
	});
	it('a comment names the synthetic value, then the remedy, in either language (C8)', () => {
		expect(placeholderCommentSentence('ɪ', 'en')).toBe(
			'This finding rests on a synthetic value for [ɪ]. To replace it with your own value, sample [ɪ] in vocal fry.',
		);
		expect(placeholderCommentSentence('ɪ', 'fr')).toBe(
			'Ce constat repose sur une valeur de synthèse pour la voyelle [ɪ]. Pour obtenir votre propre valeur, échantillonnez [ɪ] en friture vocale.',
		);
	});
	it('joins a pair on the profile separators', () => {
		expect(vowelList(['o', 'u'], 'en')).toBe('[o] and [u]');
		expect(vowelList(['o', 'u'], 'fr')).toBe('[o] et [u]');
	});
});

describe('seven core vowels gate the line (lane 162)', () => {
	const fm = (f1: number): CalibratedFormant => ({ f1, f2: 1500, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;
	const of = (vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, fm(400)])) as Partial<Record<Vowel, CalibratedFormant>>;
	const six: Vowel[] = ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'];

	it('below seven core vowels there is no line: the page shows research-based values and its lede says so once', () => {
		expect(placeholderLine(['ɨ'], 'en', 'insights', { formants: of(six), analysed: true })).toBeNull();
		expect(placeholderLine(['ɨ'], 'en', 'markup', { formants: of(['i']), analysed: true })).toBeNull();
		expect(placeholderLine(['ɨ'], 'en', 'insights', { formants: {}, analysed: true })).toBeNull();
	});
	it('with all seven, the plain line', () => {
		expect(placeholderLine(['ɨ'], 'en', 'insights', { formants: of([...six, 'a']), analysed: true })).toBe(placeholderLine(['ɨ'], 'en'));
	});
});
