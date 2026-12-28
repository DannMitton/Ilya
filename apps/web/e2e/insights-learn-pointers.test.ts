/**
 * Lane 197 (Dann 2026-10-26 15:36 to 16:34): an observation points to the LEARN passage on its vowel, and one click opens LEARN there; a song
 * with a long consonant cluster carries one cited note about it. Tchaikovsky op. 38 no. 3, a declared baritone with nothing recorded.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const NOW = '2026-12-24T10:00:00.000Z';
const VOICE = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Voice 1', createdAt: NOW, updatedAt: NOW, formants: {}, voiceType: 'baritone' }] };
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml');

async function open(page: Page, language: 'en' | 'fr') {
	await page.addInitScript(([s, l]) => { localStorage.setItem('ilya:language', l); localStorage.setItem('shane.profiles.v2', s); localStorage.setItem('ilya:welcomeSeen', '1'); }, [JSON.stringify(VOICE), language] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container .learn-link').first()).toBeVisible({ timeout: 30_000 });
}

for (const [language, clusterWords, headings] of [
	['en', 'Four or more consonants sound in a row here', ['Stressed Vowels', 'Regressive Palatalization in Clusters']],
	['fr', 'Quatre consonnes ou plus se suivent ici', ['Les voyelles accentuées', 'La palatalisation régressive dans les groupes consonantiques']],
] as const) {
	test(`${language}: the cluster note is on the page, and each pointer opens LEARN at its heading`, async ({ page }) => {
		test.setTimeout(150_000);
		await open(page, language);
		const note = page.locator('.insights-container .comment.event', { hasText: clusterWords }).first();
		await expect(note).toContainText('xsplʲ');
		await expect(note).toContainText('Grayson 2012');
		for (const heading of headings) {
			await page.locator('#tab-insights').click();
			await page.locator('.insights-container .learn-link', { hasText: heading }).first().click();
			await expect(page.locator('.insights-container')).toHaveCount(0);
			await expect(page.locator('h3, h4').filter({ hasText: heading }).filter({ visible: true }).first()).toBeInViewport({ timeout: 10_000 });
		}
		// No passaggi are typed, so the section ends by asking for both, and the VOICE link opens their fields.
		await page.locator('#tab-insights').click();
		const ask = page.locator('.insights-container .ask').first();
		await expect(ask).toContainText(language === 'en' ? 'To see which notes sit near your passaggi' : 'Pour voir quelles notes se situent près de vos passaggi');
		await ask.getByRole('button').click();
		await expect(page.locator('[data-describe="passaggi"]')).toBeInViewport({ timeout: 10_000 });
	});
}
