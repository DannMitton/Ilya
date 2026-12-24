/** What an import says stands under the Import button. It was drawn inside the VOICE band, so while VOICE was closed the import seemed to do nothing. */
import { expect, test } from '@playwright/test';
import { expandStation, waitForDictionary } from './helpers';

for (const [language, band, station, voice, said] of [
	['en', 'Repertoire', 'Export and import', 'Voice', 'Nothing has changed.'],
	['fr', 'Répertoire', 'Exportation et importation', 'Voix', 'Rien n’a été modifié.'],
] as const) {
	test(`a file Ilya did not make is refused in sight, under the Import button (${language})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:lastLanguage', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		await expandStation(page, band);
		await expandStation(page, station);
		await expect(page.locator('aside.drawer').getByRole('button', { name: new RegExp(`^${voice}$`, 'i') })).toHaveAttribute('aria-expanded', 'false');
		await page.locator('input.binder-input').setInputFiles({ name: 'song.ilya', mimeType: 'application/zip', buffer: Buffer.from('not a song') });
		const notice = page.locator('#station-binder [role="status"]').getByText(said);
		await expect(notice).toBeInViewport();
		const button = (await page.locator('#station-binder .action-btn').last().boundingBox())!;
		expect((await notice.boundingBox())!.y).toBeGreaterThan(button.y + button.height);
	});
}
