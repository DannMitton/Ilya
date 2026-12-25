import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Vowel } from '$lib/voice/engine/types';
import { listSep } from '$lib/phrasing';
import { statusLineFor } from './profile-status';

// Pins the words moved out of `MarkupPane.svelte` (N.94 slice 1 addendum): the
// same strings the pane drew before the move.
const SEVEN: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'];
const set = (sampledCount: number) => ({ sampledCount, personal: true, core: SEVEN });
const below = (sampledCount: number, core: Vowel[]) => ({ sampledCount, personal: false, core });

describe('the Markup profile status lines', () => {
	it('names the recorded count in words, lowercased, in both languages (lane 162: always seven or more)', () => {
		expect(statusLineFor(set(0), 'en')).toBe('Your profile is now set.');
		expect(statusLineFor(set(7), 'en')).toBe('Your profile is now set with seven vowels recorded.');
		expect(statusLineFor(set(7), 'fr')).toBe('Votre profil est maintenant établi, avec sept voyelles captées.');
	});

	it('past ten, the count is a numeral', () => {
		expect(statusLineFor(set(11), 'en')).toBe('Your profile is now set with 11 vowels recorded.');
	});

	it('below seven core vowels there is no partial-profile sentence (lane 162, B5 retired)', () => {
		expect(statusLineFor(below(4, ['i', 'e', 'ɛ', 'ɑ']), 'en')).toBe('Your profile is now set.');
	});

	it('counts the vowels the singer sampled, never the values the forecast holds', () => {
		const pane = readFileSync(new URL('./MarkupPane.svelte', import.meta.url), 'utf8');
		expect(pane).toMatch(/const sampledVowels = \$derived\(TOUR_ORDER\.filter\(\(g\) => isSung\(formants\[g\]\)\)\);/);
		// Lane 78: the pane hands the count to `melodyNotes`, which calls `statusLineFor` (`melody/blank-notes.ts`).
		expect(pane).toMatch(/melodyNotes\(\{ generic: adapted\.generic, sampledCount: sampledVowels\.length, personal: isPersonal\(formants\), core: stableCore\(formants\)/);
		expect(readFileSync(new URL('./blank-notes.ts', import.meta.url), 'utf8')).toMatch(/statusLineFor\(\{ sampledCount: o\.sampledCount, personal: o\.personal, core: o\.core \}, o\.language\)/);
		expect(pane).not.toMatch(/snapshot\.fR1\[/);
	});

	it('joins with the Oxford comma in English and without it in French', () => {
		expect([0, 1, 2].map((i) => listSep(i, 3, 'en'))).toEqual(['', ', ', ', and ']);
		expect([0, 1, 2].map((i) => listSep(i, 3, 'fr'))).toEqual(['', ', ', ' et ']);
		expect(listSep(1, 2, 'en')).toBe(' and ');
	});
});
