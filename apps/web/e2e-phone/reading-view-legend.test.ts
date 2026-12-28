/**
 * The reading view shows the small marks beside its words, so it shows their key (lane 201, fault 8).
 *
 * A phone opens TEXT in this view, and only the page's footer explained the marks, so a singer who set a stress
 * met a symbol with no meaning in reach.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone reading-view-legend
 */
import { test, expect } from '@playwright/test';

test('a mark the singer places is explained in the reading view, and no mark means no key', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').tap();
	const poem = page.locator('textarea.text-input');
	await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await poem.fill('тайна');
	await page.locator('.drawer-pull').tap();
	const aid = page.locator('.reading-aid');
	await expect(aid.locator('.word-stack').first()).toBeVisible();
	await expect(aid.locator('.legend-item')).toHaveCount(0);

	await aid.locator('.word-stack').first().tap();
	await page.locator('.stress-circle').nth(1).tap();
	await page.locator('.stress-chooser .provenance-choice', { hasText: 'Composer' }).tap();
	await page.locator('.drawer-pull').tap();
	const key = aid.locator('.legend-item');
	await expect(key).toHaveCount(1);
	await expect(key).toContainText('Composer');
	await expect(key).toBeInViewport();
});
