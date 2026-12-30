/** VOICE's opening, for a singer with no vowels recorded: one button, Ilya's example, and the singer's turn (Dann, 2026-12-29). The microphone is the stub. */
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, lang: 'en' | 'fr' = 'en') {
	await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.locator('.voice-pill').click();
	await expect(page.locator('.opening')).toBeVisible();
}
const one = (page: Page) => page.locator('.opening .one');
const shown = (page: Page) => page.locator('.opening .words > .on h2');
const voices = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('shane.profiles.v2') ?? '{"voices":[]}').voices as { name: string; voiceType?: string }[]).map((v) => [v.name, v.voiceType]));

for (const [lang, w] of [['en', ['Listen', 'Vocal fry', 'Your turn', 'Stop the example', 'Start your vocal fry', 'Seven vowels']], ['fr', ['Écoutez', 'Friture vocale', 'À vous', 'Arrêter l’exemple', 'Commencer votre friture vocale', 'Sept voyelles']]] as const) {
	test(`Ilya plays the example, then it is the singer's turn, then the vowels (${lang})`, async ({ page }) => {
		await open(page, lang);
		await expect(one(page)).toBeFocused();
		await expect(shown(page)).toHaveText(w[0]);
		const squircle = await page.locator('.opening .fill').getAttribute('d');
		await page.keyboard.press('Enter');
		await expect(one(page)).toHaveAttribute('aria-label', w[3]);
		await expect(shown(page)).toHaveText(w[1], { timeout: 10_000 });
		await expect(shown(page)).toHaveText(w[2], { timeout: 15_000 });
		await expect(one(page)).toHaveAttribute('aria-label', w[4]);
		expect(await page.locator('.opening .fill').getAttribute('d')).not.toBe(squircle);
		expect(await voices(page)).toEqual([]); // nothing is made until the singer's turn is taken
		await page.keyboard.press('Enter');
		await expect(page.locator('.vt-first')).toBeVisible({ timeout: 30_000 });
		await expect(page.locator('#wizard-title')).toHaveText(w[5]);
		await page.locator('.vt-first input[value="mezzo-soprano"]').check();
		expect((await voices(page)).map(([, type]) => type)).toEqual(['mezzo-soprano']);
		await page.locator('.wizard-primary').click();
		await expect(page.locator('.vt-first')).toHaveCount(0);
		await expect(page.locator('.calibration-wizard')).toContainText('[i]');
	});
}

test('Stop returns to Listen, and Back puts the opening away, silent, with no voice made', async ({ page }) => {
	await page.addInitScript(() => {
		const Real = window.Audio;
		const made: HTMLAudioElement[] = ((window as unknown as { made: HTMLAudioElement[] }).made = []);
		window.Audio = function (src: string) { const a = new Real(src); made.push(a); return a; } as unknown as typeof Audio;
	});
	const playing = () => page.evaluate(() => (window as unknown as { made: HTMLAudioElement[] }).made.filter((a) => !a.paused).length);
	await open(page);
	await one(page).click();
	await expect.poll(playing).toBe(1);
	await one(page).click();
	await expect(shown(page)).toHaveText('Listen');
	expect(await playing()).toBe(0);
	await one(page).click();
	await expect.poll(playing).toBe(1);
	await page.getByRole('button', { name: /Back/ }).click();
	await expect(page.locator('.opening')).toHaveCount(0);
	expect(await playing()).toBe(0);
	expect(await voices(page)).toEqual([]);
	await page.locator('.voice-pill').click();
	await expect(shown(page)).toHaveText('Listen');
});

test('a singer who met the door in the opening gets the next way in after a miss', async ({ page }) => {
	test.setTimeout(120_000);
	await page.addInitScript(() => ((window as unknown as { __ilyaStubReadiness: string }).__ilyaStubReadiness = 'no-fry'));
	await open(page);
	await one(page).click();
	await expect(shown(page)).toHaveText('Your turn', { timeout: 30_000 });
	await expect(page.locator('.opening .words > .on')).toContainText('Make your voice creak, like an old door opening slowly.');
	await one(page).click();
	await expect(page.locator('[data-test-fry]')).toHaveAttribute('data-test-fry', 'refused', { timeout: 20_000 });
	await expect(page.locator('[data-test-fry]')).toContainText('Relax your voice until it sounds in separate pops.');
});
