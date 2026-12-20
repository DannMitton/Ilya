/**
 * N.203 lane 59 Step 6: finish early. The state comes from the chart's own resolution (Fable's review, amendment 10), so each case below is one the count of
 * recorded vowels alone would get wrong. And the ratified counted forms and consent captions, in both languages, for every count. Lane 162: the
 * control shows only once all seven core vowels are recorded; "Use what I’ve recorded" is retired (A9).
 */
import { describe, expect, it } from 'vitest';
import { finishEarlyState, finishEarlyText, numberWord, vowelList, type FinishEarly } from './finish-early';
import { TOUR_SEVEN } from './tour';
import { VOWELS, type CalibratedFormant, type Vowel } from '../engine/types';

const R = (f1: number, f2: number | undefined, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
	({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible', ...extra }) as CalibratedFormant;
const VALUES: Record<Vowel, [number, number]> = {
	i: [300, 2200], e: [450, 2000], ɪ: [400, 1900], ɨ: [350, 1400], ɛ: [550, 1800], a: [700, 1400], ɑ: [650, 1100], ʌ: [600, 1200], o: [450, 900], u: [350, 800]
};
const profileOf = (vowels: readonly Vowel[], over: Partial<Record<Vowel, CalibratedFormant>> = {}) => {
	const p: Partial<Record<Vowel, CalibratedFormant>> = {};
	for (const v of vowels) p[v] = R(VALUES[v][0], VALUES[v][1]);
	return { ...p, ...over };
};
const state = (p: Partial<Record<Vowel, CalibratedFormant>>, voiceType: string | undefined = 'bass') => finishEarlyState(p, voiceType);

describe('the state of the control', () => {
	it('after the seven in Ilya’s order: work out the other three, [ɪ], [ɨ], [ʌ], in VOWELS order', () => {
		expect(state(profileOf(TOUR_SEVEN))).toEqual({ kind: 'work-out', remaining: ['ɪ', 'ɨ', 'ʌ'], anyUsable: true });
	});

	it('with nothing recorded: all ten remain, use-recorded, nothing usable; with all ten: none remain', () => {
		expect(state({})).toEqual({ kind: 'use-recorded', remaining: [...VOWELS], anyUsable: false });
		expect(state(profileOf(VOWELS))).toEqual({ kind: 'use-recorded', remaining: [], anyUsable: true });
	});

	it('is pure: the same profile gives the same answer, and the profile is not changed', () => {
		const p = profileOf(TOUR_SEVEN);
		const before = JSON.stringify(p);
		expect(state(p)).toEqual(state(p));
		expect(JSON.stringify(p)).toBe(before);
	});

	it('below seven core vowels nothing recorded is used, so nothing is synthesized (lane 162): use-recorded, nothing usable', () => {
		for (const vs of [['i'], ['i', 'e', 'u'], ['i', 'e', 'ɛ', 'a', 'ɑ', 'u']] as Vowel[][]) {
			for (const type of ['bass', 'not-sure', undefined]) {
				const s = state(profileOf(vs), type);
				expect(s.kind, `${vs.join()} ${type}`).toBe('use-recorded');
				expect(s.anyUsable, `${vs.join()} ${type}`).toBe(false);
			}
		}
	});

	it('[o] recorded but implausible and not kept counts as a kept one does (lane 66, Step 5): the rest is synthesized', () => {
		const p = profileOf(TOUR_SEVEN, { o: R(1063, 900, { plausibility: 'implausible' }) });
		expect(state(p)?.kind).toBe('work-out');
		expect(state(p)).toEqual(state(profileOf(TOUR_SEVEN, { o: R(1063, 900, { plausibility: 'implausible', plausibilityOverride: true } as Partial<CalibratedFormant>) })));
	});

	it('an anchor recorded without fR2 still completes the core: its fR2 is synthesized, and the rest too', () => {
		expect(state(profileOf(TOUR_SEVEN, { i: R(300, undefined) })).kind).toBe('work-out');
	});

	it('a kept implausible reading counts, and so does one not kept', () => {
		const p = profileOf(TOUR_SEVEN, { o: R(1063, 900, { plausibility: 'implausible', plausibilityOverride: true } as Partial<CalibratedFormant>) });
		expect(state(p)?.kind).toBe('work-out');
	});
});

describe('the ratified words', () => {
	it('lists the vowels in brackets: an Oxford comma in English, none in French', () => {
		expect(vowelList(['ɪ', 'ɨ', 'ʌ'], 'en')).toBe('[ɪ], [ɨ], and [ʌ]');
		expect(vowelList(['ɪ', 'ʌ'], 'en')).toBe('[ɪ] and [ʌ]');
		expect(vowelList(['ɪ'], 'en')).toBe('[ɪ]');
		expect(vowelList(['ɪ', 'ɨ', 'ʌ'], 'fr')).toBe('[ɪ], [ɨ] et [ʌ]');
		expect(vowelList(['ɪ', 'ʌ'], 'fr')).toBe('[ɪ] et [ʌ]');
	});

	it('names the numbers two to nine', () => {
		expect([2, 3, 4, 5, 6, 7, 8, 9].map((n) => numberWord(n, 'en'))).toEqual(['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']);
		expect([2, 3, 4, 5, 6, 7, 8, 9].map((n) => numberWord(n, 'fr'))).toEqual(['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']);
	});

	it('synthesize, three left: the link and the consent caption, both languages (A10, RATIFIED 2026-12-16)', () => {
		const s: FinishEarly = { kind: 'work-out', remaining: ['ɪ', 'ɨ', 'ʌ'], anyUsable: true };
		expect(finishEarlyText(s, 'en')).toEqual({
			link: 'Let Ilya synthesize the other three',
			caption: 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record [ɪ], [ɨ], and [ʌ] to complete your profile. If these vowels are still new to you, let Ilya synthesize them until you do.'
		});
		expect(finishEarlyText(s, 'fr').link).toBe('Laisser Ilya synthétiser les trois autres');
		expect(finishEarlyText(s, 'fr').caption).toMatch(/^Vous avez capté les sept voyelles de base : Ilya travaille maintenant à partir de votre propre voix\. Captez \[ɪ\], \[ɨ\] et \[ʌ\] pour compléter votre profil\. Si ces voyelles vous sont encore nouvelles, laissez Ilya les synthétiser d’ici là\./);
	});

	it('synthesize, two and one left', () => {
		expect(finishEarlyText({ kind: 'work-out', remaining: ['ɪ', 'ʌ'], anyUsable: true }, 'en').link).toBe('Let Ilya synthesize the other two');
		expect(finishEarlyText({ kind: 'work-out', remaining: ['ɪ', 'ʌ'], anyUsable: true }, 'fr').link).toBe('Laisser Ilya synthétiser les deux autres');
		const one: FinishEarly = { kind: 'work-out', remaining: ['ʌ'], anyUsable: true };
		expect(finishEarlyText(one, 'en')).toEqual({ link: 'Let Ilya synthesize the last one', caption: 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record [ʌ] to complete your profile. If this vowel is still new to you, let Ilya synthesize it until you do.' });
		expect(finishEarlyText(one, 'fr').link).toBe('Laisser Ilya synthétiser la dernière');
	});

	it('{m} and the head’s count add to ten', () => {
		for (const n of [1, 3, 5, 9]) {
			const p = profileOf(VOWELS.slice(0, n));
			const s = state(p);
			expect(s.remaining.length + n).toBe(10);
		}
	});
});
