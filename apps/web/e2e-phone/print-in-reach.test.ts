/** Lane 192, on the phone: the foot of a long page, where PRINT is, stays in reach. */
import { test, expect } from '@playwright/test';
import { showTab } from '../e2e/helpers';

test.setTimeout(90_000);

test('the page ends inside the window, so its last line and PRINT stand clear of the CONTROLS pull', async ({ page }) => {
	await page.goto('/');
	await showTab(page, 'guide');
	const pull = page.locator('.drawer-pull');
	if ((await pull.getAttribute('aria-expanded')) === 'true') await pull.click();
	const reach = await page.locator('.main-content').evaluate((main) => {
		main.scrollTop = main.scrollHeight;
		return { bottom: main.getBoundingClientRect().bottom, window: innerHeight, scrolled: main.scrollTop + main.clientHeight - main.scrollHeight };
	});
	expect(reach.bottom).toBeLessThanOrEqual(reach.window);
	expect(Math.abs(reach.scrolled)).toBeLessThanOrEqual(1);
});
