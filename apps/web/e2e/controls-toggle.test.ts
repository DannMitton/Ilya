import { expect, test } from '@playwright/test';

/* 2026-12-22: CONTROLS stands beside the page from 1,024 px, and one button in the header hides it and brings it back. */
test.use({ viewport: { width: 1100, height: 800 } });

const drawerWidth = (page: import('@playwright/test').Page) => page.locator('.drawer').evaluate((e) => e.getBoundingClientRect().width);

test('CONTROLS opens beside the page, hides, says its name for a moment, and comes back', async ({ page }) => {
	await page.goto('/');
	const toggle = page.getByRole('banner').getByRole('button', { name: /^controls$/i });
	await expect(toggle).toHaveAttribute('aria-expanded', 'true', { timeout: 20_000 });
	await expect.poll(() => drawerWidth(page)).toBe(400);
	const box = await toggle.boundingBox();
	expect(box!.height).toBeGreaterThanOrEqual(44);
	expect(box!.width).toBeGreaterThanOrEqual(44);
	const word = page.locator('.controls-word');
	await expect(word).toHaveCSS('opacity', '0');
	await expect(word).toHaveCSS('text-transform', 'uppercase');

	await toggle.click();
	await page.mouse.move(600, 600);
	await toggle.blur();
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect.poll(() => drawerWidth(page)).toBe(0);
	await expect(word).toHaveCSS('opacity', '1');
	await expect(word).toHaveCSS('opacity', '0', { timeout: 6000 });
	expect((await toggle.boundingBox())!.x).toBe(box!.x);

	await page.reload(); // the choice is kept, and the word shows again on arrival
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect(word).toHaveCSS('opacity', '1');

	await toggle.focus();
	await page.keyboard.press('Enter');
	await expect.poll(() => drawerWidth(page)).toBe(400);
});

test('below 1,024 px the pull at the foot is the one way in', async ({ page }) => {
	await page.setViewportSize({ width: 1000, height: 800 });
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible();
	await expect(page.locator('.controls-toggle')).toHaveCount(0);
});

/* The merge with lane 184, 2026-12-24: a song that cannot be read is an empty page, and only its row in REPERTOIRE says why. */
test('a song that cannot be read brings a hidden CONTROLS back, and the kept choice stands', async ({ page }) => {
	await page.addInitScript(() => {
		if (sessionStorage.getItem('refuse') !== '1') return;
		const get = IDBObjectStore.prototype.get;
		IDBObjectStore.prototype.get = function (key) {
			if (this.name === 'songs') throw new DOMException('Failed to read large IndexedDB value', 'DataError');
			return get.call(this, key);
		};
	});
	await page.goto('/');
	const field = page.locator('textarea.text-input');
	await expect(field).toBeEnabled({ timeout: 60_000 });
	await field.fill('Я тебя любил');
	await page.waitForTimeout(3000); // the save is debounced
	await page.locator('.controls-toggle').click();
	await expect.poll(() => drawerWidth(page)).toBe(0);

	await page.evaluate(() => sessionStorage.setItem('refuse', '1'));
	await page.reload();
	await expect(page.getByText('Ilya can’t read this song just now.')).toBeInViewport({ timeout: 20_000 });
	await expect(page.locator('.controls-toggle')).toHaveAttribute('aria-expanded', 'true');
	expect(await page.evaluate(() => localStorage.getItem('ilya:controlsHidden'))).toBe('true');
});
