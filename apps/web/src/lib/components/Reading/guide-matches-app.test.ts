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

describe('GUIDE and LEARN count LEARN the same way', () => {
	const learn = readFileSync(new URL('./LearnContent.svelte', import.meta.url), 'utf8');
	it('eight sections, in English and French', () => {
		expect(learn).toContain('organized into eight sections');
		expect(guide).toContain('Eight sections run from the letters to what the rules do not teach; two notes follow.');
		expect(learn).toContain('organisé en huit sections');
		expect(guide).toContain('Huit sections mènent des lettres aux inclassables; deux notes suivent.');
	});
});

describe('a vowel is never sung in fry (Dann 2026-12-20: "intone", never "sing")', () => {
	it('English and French', () => {
		expect(guide).not.toMatch(/sing (each|the|your) vowels? in (vocal )?fry/i);
		expect(guide).not.toMatch(/chante[zr] (chaque|la|vos) voyelles? en friture/i);
	});
});

describe('the voice-type values are values, not a staff (Dann 2026-12-16: "research-based values")', () => {
	it('English and French', () => {
		expect(lineWith('When Ilya has not yet heard your voice')).not.toMatch(/staff|staves/);
		expect(lineWith('Tant qu’Ilya n’a pas entendu votre voix')).not.toMatch(/portée/);
	});
});
