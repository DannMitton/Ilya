/**
 * Lane 68: the strings of the brief's section 5, RATIFIED by Dann 2026-11-18 13:53 to 14:00, pinned character for character, English and French.
 * French: U+00A0 before each colon (OQLF) and the typographic apostrophe, as the table writes them.
 */
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const A = '\u2019';
const NB = '\u00a0';
const INS_EN = (more: string, dash: string, where: string) => `To complete your personal vowel space, Ilya needs you to sample at least 5 of these 6 core vowels: [i], [e], [\u025b], [\u0251], [o], and [u]. You have sampled {n} so far ({vowels}). Until you provide ${more} more, unsampled vowels are assigned placeholder values. Findings that rest on a placeholder are drawn ${dash}. You can add new fry samples anytime ${where}.`;
const INS_FR = (more: string, dash: string, where: string) => `Pour compl\u00e9ter votre espace vocalique personnel, Ilya a besoin que vous \u00e9chantillonniez au moins 5 de ces 6 voyelles de base${NB}: [i], [e], [\u025b], [\u0251], [o] et [u]. Vous en avez \u00e9chantillonn\u00e9 {n} jusqu${A}ici ({vowels}). D${A}ici \u00e0 ce que vous en fournissiez ${more} de plus, les voyelles non \u00e9chantillonn\u00e9es re\u00e7oivent des valeurs par d\u00e9faut. Les constats qui en d\u00e9pendent sont trac\u00e9s ${dash}. Vous pouvez ajouter de nouveaux \u00e9chantillons en friture vocale \u00e0 tout moment ${where}.`;
const PANE_EN = (more: string) => `You have sampled {n} of the 6 core vowels so far ({vowels}). To complete your personal vowel space, Ilya needs at least 5 stable fry samples. Until you provide ${more} more, unsampled vowels are assigned placeholder values.`;
const PANE_FR = (more: string) => `Vous avez \u00e9chantillonn\u00e9 {n} des 6 voyelles de base jusqu${A}ici ({vowels}). Pour compl\u00e9ter votre espace vocalique personnel, Ilya a besoin d${A}au moins 5 \u00e9chantillons stables en friture vocale. D${A}ici \u00e0 ce que vous en fournissiez ${more} de plus, les voyelles non \u00e9chantillonn\u00e9es re\u00e7oivent des valeurs par d\u00e9faut.`;

const PINS: [string, string, string][] = [
	['placeholder.line.belowCore', INS_EN('{m}', 'dashed', 'in VOICE'), INS_FR('{m}', 'en pointill\u00e9', 'dans VOIX')],
	['placeholder.line.belowCoreOne', INS_EN('1', 'dashed', 'in VOICE'), INS_FR('une', 'en pointill\u00e9', 'dans VOIX')],
	['placeholder.line.markup.belowCore', INS_EN('{m}', 'hollow or dashed', 'in VOICE'), INS_FR('{m}', '\u00e9vid\u00e9s ou en pointill\u00e9', 'dans VOIX')],
	['placeholder.line.markup.belowCoreOne', INS_EN('1', 'hollow or dashed', 'in VOICE'), INS_FR('une', '\u00e9vid\u00e9s ou en pointill\u00e9', 'dans VOIX')],
	['calib.pane.belowCore', PANE_EN('{m}'), PANE_FR('{m}')],
	['calib.pane.belowCoreOne', PANE_EN('1'), PANE_FR('une')],
	['calib.summary.unstableOne', 'This reading was unstable: {vowels}. Another try may help.', `Cette lecture \u00e9tait instable${NB}: {vowels}. Une reprise pourrait aider.`]
];

describe('the ratified strings of lane 68', () => {
	for (const [key, en, fr] of PINS) {
		it(key, () => {
			expect(t(key, 'en')).toBe(en);
			expect(t(key, 'fr')).toBe(fr);
		});
	}
});

/**
 * Lane 119 (brief `brief-code-advice-lines-name-their-section_r3_2026-12-03.md`, step 5): MELODY's below-five sentence
 * is INSIGHTS' sentence with the hollow head named, and nothing else. Dann has asked four times that the two pages
 * present consistently (`CONTRACT.md` §8); this keeps the pointer, or any other clause, from drifting on one page alone.
 */
describe('MELODY and INSIGHTS say the same below-five sentence', () => {
	it('each MELODY key differs from its INSIGHTS twin only by "hollow or " and « évidés ou »', () => {
		for (const [melody, insights] of [
			['placeholder.line.markup.belowCore', 'placeholder.line.belowCore'],
			['placeholder.line.markup.belowCoreOne', 'placeholder.line.belowCoreOne'],
		] as const) {
			expect(t(melody, 'en').replace('hollow or ', ''), melody).toBe(t(insights, 'en'));
			expect(t(melody, 'fr').replace('évidés ou ', ''), melody).toBe(t(insights, 'fr'));
			expect(t(melody, 'en'), melody).not.toBe(t(insights, 'en'));
			expect(t(melody, 'fr'), melody).not.toBe(t(insights, 'fr'));
		}
	});
});
