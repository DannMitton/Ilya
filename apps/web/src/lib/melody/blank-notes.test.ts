import { describe, expect, it } from 'vitest';
import type { Vowel } from '$lib/voice/engine/types';
import { melodyAsk, melodyNotes } from './blank-notes';
import type { BlankPart } from '$lib/components/Paper/blank-state';

/* Lane 78, brief step 2: MELODY's state table. The pane reads `adapted.completeness.formants` and `adapted.generic`; this file reads what each row asks and says. */

const flat = (paragraphs: BlankPart[][]) => paragraphs.map((p) => p.map((r) => r.text).join(''));
const base = { generic: false, sampledCount: 10, personal: true, core: ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'] as Vowel[], provisional: [] as Vowel[], language: 'en' as const };

describe('MELODY with no score: what it asks', () => {
	it('asks for both when the voice has nothing, and for the score otherwise (Dann 2026-11-19 09:35: marking is what MELODY is for)', () => {
		expect(melodyAsk(true)).toBe('both');
		expect(melodyAsk(false)).toBe('score');
	});
});

describe('MELODY with no score: what NOTES says, by the voice’s state', () => {
	it('a type chosen and nothing sung: none; the title line already says whose values', () => {
		expect(melodyNotes({ ...base, generic: true, sampledCount: 0, personal: false, core: [] })).toEqual([]);
	});
	it('below seven core vowels: none (lane 162: no partial profile, B5; the title line says whose values)', () => {
		expect(melodyNotes({ ...base, sampledCount: 3, personal: false, core: ['i', 'e', 'u'] })).toEqual([]);
	});
	it('complete: the status line alone (lane 162: the provisional sentence is retired, B13)', () => {
		expect(flat(melodyNotes({ ...base, provisional: ['e'] }))).toEqual(['Your profile is now set with ten vowels recorded.']);
		expect(flat(melodyNotes({ ...base, language: 'fr' }))).toEqual(['Votre profil est maintenant établi, avec dix voyelles captées.']);
	});
});
