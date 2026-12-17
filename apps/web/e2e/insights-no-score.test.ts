import { test, expect, type Page } from '@playwright/test';

/*
 * N.203 lane 59 Step 8 (slice 5): INSIGHTS with no score. The ratified sentence (sheet line 27), and a true method line for each of the three voices the page can
 * meet: one that rests on the singer's own samples (line 28), one that rests on a voice type's generic values (line 29), and one with nothing usable and no generic
 * values (the new line, ratified by Dann 2026-11-16 01:28). No score is loaded, so the pane has no model; the method line reads what the voice rests on.
 */
test.use({ viewport: { width: 1440, height: 1000 } });

const READING = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });

async function openInsightsWithNoScore(page: Page, opts: { language: 'en' | 'fr'; voiceType?: string; formants?: Record<string, unknown> }) {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants: opts.formants ?? {}, ...(opts.voiceType ? { voiceType: opts.voiceType } : {}) }] };
	await page.addInitScript(([lang, s]) => {
		localStorage.setItem('ilya:language', lang);
		localStorage.setItem('shane.profiles.v2', s);
	}, [opts.language, JSON.stringify(store)] as const);
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container')).toBeVisible({ timeout: 20_000 });
}
const text = async (page: Page) => (await page.locator('.insights-container').innerText()).replace(/\s+/g, ' ').replace(/ /g, ' ');

// Lane 162: the singer's own profile needs all seven core vowels (Dann 2026-12-16 05:13 to 05:18 UTC); below seven the page uses the type's research-based values.
const SAMPLES = { i: READING(300, 2200), e: READING(450, 2000), 'ɛ': READING(600, 1800), a: READING(850, 1450), 'ɑ': READING(800, 1200), o: READING(500, 900), u: READING(350, 800) };

test.describe('INSIGHTS with no score', () => {
	for (const language of ['en', 'fr'] as const) {
		// Lane 78: the blank state is the page's blurb and its ask (`ratified-blank-state-blurbs_2026-11-19.md`). A voice that has anything asks for the score; one that has
		// nothing asks for both, and carries no NOTES (`insights.method.noScore.none` is retired).
		const blurb = language === 'en'
			? 'INSIGHTS looks at how your voice meets your score, and comments on what it finds.'
			: 'Les APERÇUS observent la rencontre de votre voix et de votre partition, et commentent ce qu’ils y trouvent.';
		const sentence = blurb + ' ' + (language === 'en' ? 'Add a score in INPUT to begin.' : 'Ajoutez une partition dans ENTRÉE pour commencer.');
		const both = blurb + ' ' + (language === 'en' ? 'Set up your voice in VOICE, and add a score in INPUT, to begin.' : 'Établissez votre voix dans VOIX et ajoutez une partition dans ENTRÉE pour commencer.');
		const methods = language === 'en'
			? ['Method: from your resonance profile, measured in VOICE.', 'Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020), until you sample the seven core vowels in vocal fry, in VOICE.', 'Method: record your vowels in VOICE, and this page computes from your voice.']
			: ['Méthode : à partir de votre profil de résonances, mesuré dans VOIX.', 'Méthode : tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020), jusqu’à ce que vous échantillonniez les sept voyelles de base en friture vocale, dans VOIX.', 'Méthode : captez vos voyelles dans VOIX, et cette page calcule à partir de votre voix.'];

		test(`${language}: a voice that rests on the singer's own samples`, async ({ page }) => {
			await openInsightsWithNoScore(page, { language, voiceType: 'bass', formants: SAMPLES });
			const t = await text(page);
			expect(t).toContain(sentence);
			expect(t).toContain(methods[0]);
			expect(t).not.toContain(methods[1]);
			expect(t).not.toContain(methods[2]);
		});

		test(`${language}: a voice type with generic values and nothing recorded`, async ({ page }) => {
			await openInsightsWithNoScore(page, { language, voiceType: 'baritone' });
			const t = await text(page);
			expect(t).toContain(sentence);
			expect(t).toContain(methods[1]);
			expect(t).not.toContain(methods[0]);
			expect(t).not.toContain(methods[2]);
		});

		test(`${language}: a voice with nothing usable and no generic values ("Not sure") asks for both, and says no NOTES`, async ({ page }) => {
			await openInsightsWithNoScore(page, { language, voiceType: 'not-sure' });
			const t = await text(page);
			expect(t).toContain(both);
			expect(t).not.toContain(methods[0]);
			expect(t).not.toContain(methods[1]);
			expect(t).not.toContain(methods[2]); // retired: no voice and no score is both asks and NOTES none
			await expect(page.locator('.insights-container [data-blank-notes]')).toHaveCount(0);
		});

		// QUEUE row 167, rewritten by lane 162: a contralto has research-based values (the mezzo-soprano staff's, Dann 2026-12-16 05:36 UTC: "perfect overlap" for now). The
		// borrowing line is retired; only the GUIDE's Reference names the staff.
		test(`${language}: a contralto with nothing recorded reads the research-based method line and no borrowing line`, async ({ page }) => {
			await openInsightsWithNoScore(page, { language, voiceType: 'contralto' });
			const t = await text(page);
			expect(t).toContain(sentence);
			expect(t).toContain(methods[1]);
			expect(t).not.toContain(language === 'en'
				? 'The field has not yet published resonance values for a contralto, so Ilya is using its mezzo-soprano values until you sample your own vowels in VOICE.'
				: 'La recherche n’a pas encore publié de valeurs de résonance pour un contralto. Ilya utilise donc ses valeurs de mezzo-soprano jusqu’à ce que vous échantillonniez vos propres voyelles dans VOIX.');
			expect(t).not.toContain(methods[2]);
		});
	}
});
