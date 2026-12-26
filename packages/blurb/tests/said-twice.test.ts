/**
 * A card note never explains a sound by itself. "[v] sounds like [v]" stood on the ⟨г⟩ of -ого and -его: the line first set Ilya's
 * bracket against a slash form, and lost its meaning when every form took brackets (Dann, 2026-12-18 02:39 UTC). The process before
 * it already names the sound, so the note keeps only its second half. WHEN IT FAILS: a template prints the same sound on both
 * sides of "sounds like"; say what the singer doesn't yet know, or cut the clause.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { composeBlurb, setBlurbData } from '../src/index';
import type { TranscriptionLogEntry } from '../src/types';

const source = readFileSync(fileURLToPath(new URL('../../../data/blurb-composer.json', import.meta.url)), 'utf8');
beforeAll(() => setBlurbData(JSON.parse(source)));

describe('a note explains a sound once', () => {
	it('the ⟨г⟩ of the genitive says it is [v], then why', () => {
		const note = composeBlurb({ char: 'г', ipa: 'v', features: { type: 'consonant', genitiveEnding: true } } as unknown as TranscriptionLogEntry)!;
		expect(note.blurb.en).toContain('⟨г⟩ is traditionally pronounced [v]. This is a Russian spelling convention, not a phonological rule.');
		expect(note.blurb.fr).toContain('⟨г⟩ se prononce traditionnellement [v]. C’est une convention orthographique russe, et non une règle phonologique.');
	});

	// "[ɑ] is more open and centralized than the full stressed [ɑ]" cut by Dann, 2026-12-26 20:07 UTC, as it was for ⟨а⟩ on 2026-12-18.
	// No "always" either (Dann, 20:08 UTC): Grayson p. 97 names exceptions for ⟨о⟩.
	it('the ⟨о⟩ just before the stress says which vowel to sing, and stops', () => {
		const note = composeBlurb({ char: 'о', ipa: 'ɑ', features: { type: 'vowel', position: 'pretonic' } } as unknown as TranscriptionLogEntry)!;
		expect(note.blurb.en).toBe('In the syllable just before the stress, ⟨о⟩ reduces to [ɑ] (akanye).');
		expect(note.blurb.fr).toBe('Dans la syllabe immédiatement avant l’accent, ⟨о⟩ se réduit à [ɑ] (akanié).');
	});

	it('no template sets a sound beside itself', () => {
		const templates = [...source.matchAll(/"template": "(.*)"/g)].map((m) => m[1]);
		expect(templates.length).toBeGreaterThan(500);
		expect(templates.filter((t) => /\[[^\]]+\] (?:usually |always )?(?:sounds like|is pronounced|se prononce)(?: comme)? \[/.test(t))).toEqual([]);
	});
});
