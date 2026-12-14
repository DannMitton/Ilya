/**
 * Lane 149: the circled T after a machine-translated French gloss, its hand-off to the torso when the singer types
 * her own, the legend that decodes both, and the word card's line (ruled by Dann 2026-12-14, 05:59 to 06:01 UTC).
 * мимолётное has no French in Wiktionnaire; its lemma мимолётный was machine-translated by the gloss fill.
 */
import { test, expect, type Page } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

async function open(page: Page, language: 'en' | 'fr') {
	await page.addInitScript((l) => {
		if (!sessionStorage.getItem('sigil-init')) {
			sessionStorage.setItem('sigil-init', '1');
			localStorage.setItem('ilya:language', l);
			localStorage.setItem('ilya:welcomeSeen', '1');
		}
	}, language);
	await page.goto('/');
	await waitForDictionary(page);
}

async function openField(page: Page, word = '0-1') {
	await page.locator(`[data-word-index="${word}"]`).first().click();
	const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
	if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
	if (!(await page.locator('.dict-gloss-input').isVisible())) await page.locator('.dict-button').click();
	return page.locator('.dict-gloss-input');
}

const shots = process.env.SIGIL_SHOTS;

test.describe('the machine-translation sigil', () => {
	test('French: T after the gloss, decoded by the legend; the card invites an edit; her gloss takes the torso', async ({ page }) => {
		await open(page, 'fr');
		await transcribe(page, 'явилась мимолётное');
		const word = page.locator('.paper-page [data-word-index="0-1"]').first();
		await expect(word.locator('.gloss-row')).toHaveText('fugace, passager');
		await expect(word.locator('.gloss-row [data-sigil="machine"]')).toHaveCount(1);
		await expect(page.locator('.paper-page [data-word-index="0-0"] .gloss-row').first()).toHaveText('apparaître');
		const legend = page.locator('.provenance-legend').first();
		await expect(legend).toContainText('Traduction automatique');
		if (shots) await page.locator('.paper-page').first().screenshot({ path: `${shots}/fr-page-T.png` });

		const field = await openField(page);
		const line = page.locator('#dict-machine-line');
		await expect(line).toContainText('Traduction automatique. Vérifiez-la, et saisissez la vôtre ci-dessous si vous préférez.');
		await expect(field).toHaveAttribute('aria-describedby', 'dict-machine-line');
		await expect(page.locator('.dict-senses [data-sigil="machine"]').first()).toBeVisible();
		if (shots) await page.locator('.dict-expansion').screenshot({ path: `${shots}/fr-card-T.png` });

		await field.fill('éphémère');
		await expect(word.locator('.gloss-row')).toHaveText('éphémère');
		await expect(word.locator('.gloss-row [data-sigil="own"]')).toHaveCount(1);
		await expect(word.locator('.gloss-row [data-sigil="machine"]')).toHaveCount(0);
		await expect(line).toHaveCount(0);
		await expect(legend).toContainText('Saisie manuelle');
		await expect(legend).not.toContainText('Traduction automatique');
		if (shots) await page.locator('.paper-page').first().screenshot({ path: `${shots}/fr-page-torso.png` });

		await field.fill(''); // back to the dictionary: the T returns
		await expect(word.locator('.gloss-row [data-sigil="machine"]')).toHaveCount(1);
	});

	test('English: no T; the singer’s own gloss gains the torso and "Manual entry"', async ({ page }) => {
		await open(page, 'en');
		await transcribe(page, 'явилась мимолётное');
		const word = page.locator('.paper-page [data-word-index="0-1"]').first();
		await expect(page.locator('.paper-page [data-word-index="0-0"] .gloss-row').first()).toHaveText('to appear');
		await expect(word.locator('[data-sigil]')).toHaveCount(0);
		const field = await openField(page);
		await field.fill('passing');
		await expect(word.locator('.gloss-row [data-sigil="own"]')).toHaveCount(1);
		await expect(page.locator('.provenance-legend').first()).toContainText('Manual entry');
		if (shots) await page.locator('.paper-page').first().screenshot({ path: `${shots}/en-page-torso.png` });
	});
});
