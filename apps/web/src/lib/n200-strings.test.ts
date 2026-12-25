/**
 * N.200 Step 7: the ratified strings and sources that ride with the extractor change, pinned character for character. Each pair was
 * copied from `docs/memory/OPEN.md` (the line is named at each test) by a script, not typed. Ratification is approval at a moment
 * (CONTRACT 11a): when Dann changes one, change it here in the same breath.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { t } from './i18n';

const guide = readFileSync(new URL('./components/Reading/GuideContent.svelte', import.meta.url), 'utf8');

describe('the four "Resonance profile" strings (OPEN.md line 3791, ratified 2026-11-14 21:22)', () => {
	it('say "resonance profile" and « profil de résonances », and nothing else changed', () => {
		expect(t('calib.welcome.lede', 'en')).toContain('to build a resonance profile, which is a map of your voice\'s resonances');
		expect(t('calib.welcome.lede', 'fr')).toContain('afin de constituer un profil de résonances, c\u2019est-à-dire une carte des résonances de votre voix');
		expect(t('profile.subtitleNamed', 'en')).toBe('Resonance profile: a map of {voice}\u2019s resonances');
		expect(t('profile.subtitleNamed', 'fr')).toBe('Profil de résonances\u00a0: une carte des résonances de la voix \u00ab\u00a0{voice}\u00a0\u00bb');
		expect(t('profile.subtitleYours', 'en')).toBe('Resonance profile: a map of your voice\u2019s resonances');
		expect(t('profile.subtitleYours', 'fr')).toBe('Profil de résonances\u00a0: une carte des résonances de votre voix');
		expect(t('profile.subtitlePlaceholder', 'en')).toBe('Resonance profile: research-based values for a {voiceType} voice. These are not yet your personal resonances.');
		expect(t('profile.subtitlePlaceholder', 'fr')).toBe('Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix {voiceType}. Ce ne sont pas encore vos résonances personnelles.');
	});
	it('leaves no "formant profile" in any of the four', () => {
		for (const k of ['calib.welcome.lede', 'profile.subtitleNamed', 'profile.subtitleYours', 'profile.subtitlePlaceholder'] as const)
			for (const l of ['en', 'fr'] as const) expect(t(k, l)).not.toMatch(/formant profile|profil de formants/i);
	});
});

describe('« Reprendre » for the summary\'s re-take (OPEN.md line 3796, ruled 2026-11-14 21:28)', () => {
	it('is the key\'s French, and « Réessayer » stays on tryAgain', () => {
		expect(t('calib.common.retake', 'en')).toBe('Re-take');
		expect(t('calib.common.retake', 'fr')).toBe('Reprendre');
		expect(t('calib.roster.tryAgain', 'fr')).toBe('Réessayer');
	});
});

describe('the fRn and Fn sentence in the Guide (OPEN.md line 3792, ratified 2026-11-14 21:26)', () => {
	const EN = "Strictly, the values <em>Ilya</em> reads from fry are formants, the peaks that your vocal tract imprints in the sound, which trace your resonances (<em>f</em><sub>R1</sub>, <em>f</em><sub>R2</sub>). <em>Ilya</em> follows most singing voice literature in treating the two as functionally equivalent (Titze, Maxfield, and Walker 2017; Bozeman 2013, p. 11, n. 7).";
	const FR = "À strictement parler, les valeurs qu’<em>Ilya</em> lit dans la friture vocale sont des formants, les pics que votre conduit vocal imprime dans le son, et qui retracent vos résonances (<em>f</em><sub>R1</sub>, <em>f</em><sub>R2</sub>). Comme la plupart des écrits sur la voix chantée, <em>Ilya</em> traite les deux comme fonctionnellement équivalents (Titze, Maxfield et Walker 2017; Bozeman 2013, p. 11, n. 7).";
	it('stands in English and in French, after the first sentence of "What INSIGHTS forecasts"', () => {
		expect(guide).toContain('An ordinary microphone is enough. ' + EN + ' Your voice may align');
		expect(guide).toContain('Un microphone ordinaire suffit. ' + FR + ' Votre voix');
	});
	it('sets F and f in italics with upright subscripts, and « qu’Ilya » with U+2019', () => {
		for (const s of [EN, FR]) {
			// Dann's fix 4 (RATIFIED 2026-12-10 03:22 UTC, lane 132) names the formants in words; only the resonances keep symbols.
			expect(s).not.toContain('<em>F</em><sub>1</sub>');
			expect(s).toContain('<em>f</em><sub>R2</sub>');
		}
		expect(FR).toContain('qu\u2019<em>Ilya</em>');
		expect(FR).not.toContain("qu'");
	});
});
