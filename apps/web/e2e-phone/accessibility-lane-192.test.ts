/** Lane 192, on the phone: LEARN's wide tables can be scrolled from a keyboard, and the raised CONTROLS leaves nothing covered in the Tab order. */
import { test, expect } from '@playwright/test';

test.setTimeout(90_000);

test('a LEARN table wider than the phone is a Tab stop; one that fits is not', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	await page.locator('a[href="#learn-unit-1"]').first().click();
	const tables = page.locator('section[data-screen="learn-unit-1"] table');
	await expect(tables.first()).toBeVisible();
	await expect.poll(() => tables.evaluateAll((all) => all.every((t) => (t.scrollWidth > t.clientWidth + 1) === (t.getAttribute('tabindex') === '0')))).toBe(true);
	expect(await tables.evaluateAll((all) => all.filter((t) => t.getAttribute('tabindex') === '0').length)).toBeGreaterThan(0);
});

test('while CONTROLS is raised, the bar it covers is out of reach', async ({ page }) => {
	await page.goto('/');
	const pull = page.locator('.drawer-pull');
	if ((await pull.getAttribute('aria-expanded')) !== 'true') await pull.click();
	await expect(page.locator('.header-bar')).toHaveAttribute('inert', '');
	await pull.click();
	await expect(page.locator('.header-bar')).not.toHaveAttribute('inert', '');
});

test('the page ends inside the window, so its last line and PRINT stand clear of the CONTROLS pull', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-guide').click();
	const pull = page.locator('.drawer-pull');
	if ((await pull.getAttribute('aria-expanded')) === 'true') await pull.click();
	const reach = await page.locator('.main-content').evaluate((main) => {
		main.scrollTop = main.scrollHeight;
		return { bottom: main.getBoundingClientRect().bottom, window: innerHeight, scrolled: main.scrollTop + main.clientHeight - main.scrollHeight };
	});
	expect(reach.bottom).toBeLessThanOrEqual(reach.window);
	expect(Math.abs(reach.scrolled)).toBeLessThanOrEqual(1);
});
