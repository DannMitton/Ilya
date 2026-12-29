/** The first page: Text, Score, and Voice, the ring around the next thing to do, and VOICE in the bar (Dann, 2026-12-28 and 29). */
import { readFileSync } from 'node:fs';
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
	await expect(page.locator('.voice-pill')).toHaveAccessibleName('Voice: your vowels'); // CONTROLS has a button named Voice
	await page.locator('.voice-pill').click();
	await expect(page.locator('.header-bar.tab-text')).toBeVisible();
	await expect(page.locator('.vp-door').first()).toBeInViewport();
	await page.locator('.sigil').click();
	await sheet(page).getByRole('button', { name: /^Voice/ }).click();
	await expect(page.locator('.vp-door').first()).toBeFocused();
});

for (const lang of ['en', 'fr'] as const) {
	test(`after Score, INPUT asks for the score: the ring is around its box, the file link has the focus, and a dropped score opens in MELODY (${lang})`, async ({ page }) => {
		let pickers = 0;
		page.on('filechooser', () => (pickers += 1)); // from the start: a listener set beside the key press comes too late
		await open(page, { lang });
		await sheet(page).getByRole('button', { name: /^(Score|Partition)/ }).click();
		const box = page.locator('.intake');
		await expect(page.locator('.header-bar.tab-markup')).toBeVisible();
		await expect(page.locator('.intake .caption-link')).toBeFocused();
		await expect(box).toHaveCSS('outline-style', 'solid');
		await expect(field(page)).toHaveAttribute('placeholder', /^(Add your score here|Ajoutez ici votre partition)/);
		await page.keyboard.press('Enter');
		await expect.poll(() => pickers).toBe(1);
		await box.evaluate((el, xml) => {
			const dataTransfer = new DataTransfer();
			dataTransfer.items.add(new File([xml], 'song.musicxml'));
			el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
		}, readFileSync(new URL('../src/lib/omr/fixtures/barline-clean-4-4.musicxml', import.meta.url), 'utf8'));
		await expect(page.locator('.receipt-score')).toContainText('song.musicxml', { timeout: 30_000 });
		await expect(box).toHaveCSS('outline-style', 'none');
		await expect(page.locator('.header-bar.tab-markup')).toBeVisible();
	});
}

test('Text after Score asks for the text again', async ({ page }) => {
	await open(page);
	await sheet(page).getByRole('button', { name: /^Score/ }).click();
	await expect(field(page)).toHaveAttribute('placeholder', /^Add your score/);
	await page.locator('.sigil').click();
	await sheet(page).getByRole('button', { name: /^Text/ }).click();
	await expect(field(page)).toHaveAttribute('placeholder', /poem/);
	await expect(page.locator('.intake')).toHaveCSS('outline-style', 'none');
});
