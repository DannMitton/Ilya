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
		expect(lineWith('To see your vowels on a chart, choose ← Back, then open Your vowel space in VOICE.')).toMatch(/^6/);
	});
	it('French', () => {
		expect(lineWith('Captez les sept voyelles de base, dans l’ordre')).toMatch(/^5/);
		expect(lineWith('Pour voir vos voyelles sur un graphique, choisissez ← Retour, puis ouvrez Votre espace vocalique dans VOIX.')).toMatch(/^6/);
	});
});

describe('Read INSIGHTS: Try this key opens MELODY, so the step says to come back', () => {
	it('English and French', () => {
		expect(guide).toContain('Your song opens in that key, in MELODY. Return to INSIGHTS to find out what the new key changes.');
		expect(guide).toContain('Votre chant s’ouvre dans cette tonalité, dans CHANT. Revenez à APERÇUS pour découvrir ce que la nouvelle tonalité change.');
	});
});

describe('the GUIDE sends a newcomer to a section LEARN has (Dann 2026-12-25)', () => {
	const learn = readFileSync(new URL('./LearnContent.svelte', import.meta.url), 'utf8');
	it('English and French', () => {
		expect(guide).toContain('If you are new to Russian, start with “The Letters”. If one sound puzzles you, choose its section from the table of contents in CONTROLS.');
		expect(learn).toContain('<span class="card-title">The Letters</span>');
		expect(guide).toContain('Si vous découvrez le russe, commencez par «\u00a0Les lettres\u00a0». Si vous hésitez sur un son, choisissez sa section dans la table des matières, dans LES COMMANDES.');
		expect(learn).toContain('<span class="card-title">Les lettres</span>');
	});
});

describe('no values are used where no voice type is named (`resolveVowelValues`; Dann 2026-12-25)', () => {
	it('the GUIDE does not promise a middle one', () => {
		expect(guide).not.toMatch(/middle of its five|milieu de ses cinq/);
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
		expect(lineWith('Until you record your own vowels')).not.toMatch(/staff|staves/);
		expect(lineWith('Tant que vous n’avez pas capté vos propres voyelles')).not.toMatch(/portée/);
	});
});

describe('the GUIDE and LEARN are set as the rest of Ilya is (fault 19)', () => {
	const read = (name: string) =>
		readFileSync(new URL(name, import.meta.url), 'utf8')
			.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '')
			.replace(/\{[^{}]*\}/g, '');
	for (const name of ['./GuideContent.svelte', './LearnContent.svelte']) {
		it(`${name}: Ilya in italics, and no straight quotation mark or apostrophe`, () => {
			const source = read(name);
			// The two sentences about the name are italic whole; the hockey player keeps his own.
			const roman = source.replace(/<em>Ilya<\/em>/g, '').replace(/<em>Ilya (?:porte|is) [^\n]*/g, '').replace(/<[^>]+>/g, '');
			expect(roman.match(/.{0,30}\bIlya\b.{0,20}/g) ?? []).toEqual([]);
			expect(source.replace(/<[^>]+>/g, '').match(/.{0,20}['"].{0,20}/g) ?? []).toEqual([]);
		});
	}
	it('a French link carries the title of the entry it opens, and the phone\u2019s bar is named as the bar names itself', () => {
		expect(guide).not.toContain('Suivre une référence');
		expect(guide).not.toMatch(/tap .the page.|touchez «.la page.»/);
	});
});
