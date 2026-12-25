import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from './types';
import { CORE_BANDS, type BozemanVowel } from './plausibility';
import { closestSet, hearVoiceType, ovalType, type TypeSet } from './type-guess';

type Voice = Partial<Record<Vowel, CalibratedFormant>>;
const f = (f1: number, f2: number): CalibratedFormant => ({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;
/** The published bass's seven core vowels (Mitton 2020, Table 5.3). */
const BASS = { i: f(296, 1705), e: f(381, 1532), ɛ: f(577, 1311), a: f(711, 1113), ɑ: f(617, 1013), o: f(489, 826), u: f(346, 804) } satisfies Voice;
/** A voice that sits `shift` semitones from a set's centres. */
function voiceAt(set: TypeSet, shift = 0): Voice {
	const out: Voice = { a: { ...BASS.a } };
	for (const v of ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'] as BozemanVowel[]) {
		const [low, high] = CORE_BANDS[set][v];
		out[v] = { ...BASS[v], f1: Math.sqrt(low * high) * 2 ** (shift / 12) };
	}
	return out;
}
const without = (v: Voice, vowel: Vowel): Voice => ({ ...v, [vowel]: undefined });

describe('the guess, for a singer who has named no type', () => {
	it('names a type for each set, and mezzo-soprano and tenor together', () => {
		expect(hearVoiceType(voiceAt('bass'), undefined)).toEqual({ kind: 'guess', types: ['bass'], key: 'none>bass' });
		expect(hearVoiceType(voiceAt('baritone'), 'not-sure')).toEqual({ kind: 'guess', types: ['baritone'], key: 'none>baritone' });
		expect(hearVoiceType(voiceAt('tenor-mezzo'), undefined)).toEqual({ kind: 'guess', types: ['mezzo-soprano', 'tenor'], key: 'none>tenor-mezzo' });
		expect(hearVoiceType(voiceAt('soprano'), undefined)).toEqual({ kind: 'guess', types: ['soprano'], key: 'none>soprano' });
	});
	it('names both sets when two are too close to call', () => {
		expect(hearVoiceType(voiceAt('bass', 0.71), undefined)).toMatchObject({ kind: 'guess', types: ['baritone', 'bass'] });
	});
	it('hears a bass in the published bass (Mitton 2020, Table 5.3)', () => {
		expect(hearVoiceType(BASS, undefined)).toMatchObject({ kind: 'guess', types: ['bass'] });
	});
	it('says nothing before the seventh core vowel, [a] included', () => {
		expect(hearVoiceType({}, undefined)).toBeNull();
		expect(hearVoiceType(without(voiceAt('bass'), 'a'), undefined)).toBeNull();
	});
	it('says nothing when the vowels lie far from every set', () => {
		expect(hearVoiceType(voiceAt('soprano', 5.5), undefined)).toBeNull();
	});
});

describe('the type whose ovals the chart draws', () => {
	it('is the chosen type, whatever the vowels say', () => {
		for (const type of ['soprano', 'contralto', 'bass']) expect(ovalType(voiceAt('baritone'), type)).toBe(type);
	});
	it('with none chosen, is the closest set, near tie or not, even when not every vowel falls in it', () => {
		expect(ovalType(voiceAt('soprano'), undefined)).toBe('soprano');
		expect(ovalType(voiceAt('tenor-mezzo'), 'not-sure')).toBe('countertenor');
		expect(closestSet(voiceAt('bass', 0.71))).toBe('bass');
		expect(ovalType(voiceAt('bass', 0.71), undefined)).toBe('bass');
		const odd = voiceAt('bass');
		odd.i = { ...odd.i!, f1: odd.i!.f1 * 1.25 };
		expect(ovalType(odd, undefined)).toBe('bass');
	});
	it('is none before the seventh core vowel, or far from every set', () => {
		expect(ovalType(without(voiceAt('bass'), 'u'), undefined)).toBeUndefined();
		expect(ovalType(voiceAt('soprano', 5.5), 'not-sure')).toBe('not-sure');
	});
});

describe('the response, for a singer whose vowels sit clearly closer to another type', () => {
	it('speaks across a set, with a key for "Keep"', () => {
		expect(hearVoiceType(voiceAt('tenor-mezzo'), 'bass')).toEqual({ kind: 'differs', types: ['mezzo-soprano', 'tenor'], key: 'bass>tenor-mezzo' });
		expect(hearVoiceType(voiceAt('bass'), 'contralto')).toMatchObject({ kind: 'differs', types: ['bass'] });
	});
	it('says nothing between neighbours, or when the type agrees', () => {
		expect(hearVoiceType(voiceAt('baritone'), 'bass')).toBeNull();
		expect(hearVoiceType(voiceAt('bass'), 'baritone')).toBeNull();
		expect(hearVoiceType(voiceAt('tenor-mezzo'), 'soprano')).toBeNull();
		expect(hearVoiceType(voiceAt('soprano'), 'mezzo-soprano')).toBeNull();
		for (const type of ['bass', 'bass-baritone']) expect(hearVoiceType(voiceAt('bass'), type)).toBeNull();
	});
	it('is never raised by one odd vowel', () => {
		const odd = voiceAt('bass', 0.6);
		odd.i = { ...odd.i!, f1: odd.i!.f1 * 2 };
		expect(hearVoiceType(odd, 'bass')).toBeNull();
	});
	it('offers no type the singer\'s range rules out', () => {
		expect(hearVoiceType(voiceAt('bass', 0.71), undefined, (t) => t !== 'bass')).toMatchObject({ types: ['baritone'] });
		expect(hearVoiceType(voiceAt('bass'), undefined, () => false)).toBeNull();
		expect(hearVoiceType(voiceAt('bass'), 'tenor', (t) => t !== 'bass')).toBeNull();
	});
	it('is never raised for a countertenor', () => {
		expect(hearVoiceType(voiceAt('bass'), 'countertenor')).toBeNull();
	});
});
