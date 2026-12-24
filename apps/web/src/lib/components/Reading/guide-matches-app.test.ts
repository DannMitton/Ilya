/**
 * GUIDE lines that sent a reader to something the app does not show, or said two things (the newcomer walk of 2026-12-24, lane 201).
 * Each test names what the app does; the words are DRAFTS until Dann rules them, so a new wording changes the line here with it.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const guide = readFileSync(new URL('./GuideContent.svelte', import.meta.url), 'utf8').replace(/<[^>]+>|\{'\. '\}/g, '');
/** The numbered steps of the QuickStart that holds `mark`, each on its own source line. */
const lineWith = (mark: string) => {
	const at = guide.indexOf(mark);
	expect(at, mark).toBeGreaterThan(-1);
	return guide.slice(guide.lastIndexOf('\n', at) + 1, guide.indexOf('\n', at)).trim();
};

describe('Build your resonance profile: the vowels come first, and the chart is opened from VOICE, after Back', () => {
	it('English', () => {
		expect(lineWith('Record the seven core vowels, in any order')).toMatch(/^5/);
		expect(lineWith('Choose ← Back, then open Your vowel space in VOICE.')).toMatch(/^6/);
	});
	it('French', () => {
		expect(lineWith('Captez les sept voyelles de base, dans l’ordre')).toMatch(/^5/);
		expect(lineWith('Choisissez ← Retour, puis ouvrez Votre espace vocalique dans VOIX.')).toMatch(/^6/);
	});
});

describe('Read INSIGHTS: Try this key opens MELODY, so the step says to come back', () => {
	it('English and French', () => {
		expect(guide).toContain('MELODY opens in that key. Return to INSIGHTS to see what changes.');
		expect(guide).toContain('CHANT s’ouvre dans cette tonalité. Revenez à APERÇUS pour voir ce qui change.');
	});
});
