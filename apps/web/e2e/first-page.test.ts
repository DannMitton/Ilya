/** The first page: Text, Score, and Voice, the ring around the next thing to do, and VOICE in the bar (Dann, 2026-12-28 and 29). */
import { test, expect, type Page } from '@playwright/test';
import { voiceStore } from './helpers';

async function open(page: Page, { lang = 'en', store = null, seen = false }: { lang?: 'en' | 'fr'; store?: string | null; seen?: boolean } = {}) {
	await page.addInitScript(([l, s, was]) => {
		if (sessionStorage.getItem('test-seeded')) return;
		sessionStorage.setItem('test-seeded', '1');
		localStorage.setItem('ilya:language', l as string);
		if (s) localStorage.setItem('shane.profiles.v2', s as string);
		if (!was) localStorage.removeItem('ilya:firstPageSeen');
	}, [lang, store, seen] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
const sheet = (page: Page) => page.getByRole('dialog', { name: /^Ilya(: what you can do|\s: ce que vous pouvez faire)$/ });
const field = (page: Page) => page.locator('textarea.text-input');

for (const lang of ['en', 'fr'] as const) {
	test(`it opens once by itself, closes three ways, comes back by the name, and Text and Voice lead where they say (${lang})`, async ({ page }) => {
		await open(page, { lang });
		await expect(sheet(page)).toBeVisible();
		await expect(sheet(page).getByRole('button')).toHaveCount(4);
		await page.keyboard.press('Escape');
		await expect(sheet(page)).toHaveCount(0);
		await expect(page.locator('.sigil')).toBeFocused();
		await page.reload();
		await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await expect(sheet(page)).toHaveCount(0);
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^(Close|Fermer)$/ }).click();
		await expect(sheet(page)).toHaveCount(0);
		await page.locator('.sigil').click();
		await page.mouse.click(5, 400);
		await expect(sheet(page)).toHaveCount(0);

		await page.locator('#tab-guide').click();
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^Texte?/ }).click();
		await expect(page.locator('.header-bar.tab-text')).toBeVisible();
		await expect(field(page)).toBeInViewport();
		await expect(field(page)).toBeFocused();
		await expect(field(page)).toHaveCSS('outline-width', '3px');
		await page.keyboard.type('мой');
		await expect(field(page)).not.toHaveCSS('outline-width', '3px'); // the singer has acted

		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^(Voice|Voix)/ }).click();
		const start = page.locator('.ps-first .ps-primary');
		await expect(start).toBeFocused();
		await expect(start).toHaveCSS('outline-style', 'solid');
		await start.click();
		await expect(page.locator('.vp-door').first()).toBeVisible();
	});
}

test('a singer with a voice: VOICE in the bar opens it, and the first page rings the door to the vowels', async ({ page }) => {
	await open(page, { store: voiceStore(), seen: true });
	await expect(sheet(page)).toHaveCount(0);
	await page.locator('#tab-learn').click();
	await page.locator('.voice-pill').click();
	await expect(page.locator('.header-bar.tab-text')).toBeVisible();
	await expect(page.locator('.vp-door').first()).toBeInViewport();
	await page.locator('.sigil').click();
	await sheet(page).getByRole('button', { name: /^Voice/ }).click();
	await expect(page.locator('.vp-door').first()).toBeFocused();
});
