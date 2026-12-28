/**
 * LANE 148 (Dann 2026-12-14): the phone fixes leave the desk as it was (1440 by 900), and a tablet (820 by 1180) gets no "phone" wording.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=chromium phone-fixes-desk
 */
import { test, expect, type Page } from '@playwright/test';

const POEM = 'Средь шумного бала, случайно,\nВ тревоге мирской суеты';

async function open(page: Page) {
	await page.addInitScript(() => { localStorage.setItem('ilya:language', 'en'); });
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
async function paste(page: Page) {
	await page.evaluate((t) => navigator.clipboard.writeText(t), POEM);
	await page.locator('textarea.text-input').focus();
	await page.keyboard.press('ControlOrMeta+V');
}

test('desk: no pull, the page and no reading view, and a paste writes no history', async ({ page }) => {
	await open(page);
	await expect(page.locator('.drawer-pull')).toHaveCount(0);
	const before = await page.evaluate(() => history.length);
	await paste(page);
	await expect(page.locator('.paper-container [data-word-index="1-1"]')).toBeAttached({ timeout: 45_000 });
	await expect(page.locator('.stage-aid')).toHaveCount(0);
	expect(await page.evaluate(() => history.length)).toBe(before);
	await expect(page.locator('textarea.text-input')).toBeVisible();
});

test('desk: GUIDE from the studio, then Back, returns to the tab left', async ({ page }) => {
	await open(page);
	await page.locator('#tab-markup').click();
	await page.locator('#tab-guide').click();
	await page.goBack();
	await expect(page.locator('#tab-markup')).toHaveAttribute('aria-selected', 'true');
});

test.describe('tablet', () => {
	test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
	test('a paste closes CONTROLS, TEXT opens on the page, and the reading view carries no phone line', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page);
		await page.locator('.drawer-pull').click();
		await paste(page);
		await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
		await expect(page.locator('.stage-aid')).toHaveAttribute('inert', '', { timeout: 45_000 });
		await page.locator('.portrait-action').click();
		await expect(page.locator('.aid-label')).toBeVisible();
		await expect(page.locator('.aid-sideways')).toHaveCount(0);
	});
});
