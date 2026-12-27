/**
 * Blend, between screens and for CONTROLS (Dann 2026-12-26; `blend.ts`, `Drawer.svelte`), on a phone.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=phone blend
 */
import { expect, test, type Page } from '@playwright/test';

/** Counts the browser's view transitions, and notes what LEARN shows at the moment its picture is taken. */
async function open(page: Page) {
	await page.addInitScript(() => {
		const w = window as unknown as { moves: number; shown: (string | null)[] };
		w.moves = 0;
		w.shown = [];
		const start = Document.prototype.startViewTransition;
		Document.prototype.startViewTransition = function (update) {
			w.moves++;
			return start.call(this, async () => {
				await (update as () => Promise<void>)();
				w.shown.push(document.querySelector('.reading-inner .learn-card')?.textContent ?? null);
			});
		};
	});
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
const moves = (page: Page) => page.evaluate(() => (window as unknown as { moves: number }).moves);

test('a tap blends into LEARN with its opening drawn, and the lessons behind it follow', async ({ page }) => {
	await open(page);
	// The development server builds LEARN on its first request, which can outlast the wait. So LEARN is fetched once first.
	await page.locator('#tab-learn').tap();
	await page.locator('a.learn-card').first().waitFor();
	await page.locator('#tab-text').tap();
	await expect(page.locator('#tab-text')).toHaveAttribute('aria-selected', 'true');
	await page.locator('#tab-learn').tap();
	await expect(page.locator('#tab-learn')).toHaveAttribute('aria-current', 'page');
	expect(await moves(page)).toBe(3);
	expect(await page.evaluate(() => (window as unknown as { shown: string[] }).shown[2])).toContain('letters');
	await expect(page.locator('[data-screen^="learn-"]')).toHaveCount(13);
	await page.locator('a.learn-card').nth(6).tap();
	await expect(page.locator('#learn-unit-7')).toBeInViewport();
	await page.goBack();
	await page.goBack();
	await expect(page.locator('#tab-text')).toHaveAttribute('aria-selected', 'true');
	expect(await moves(page)).toBe(4);
});

test('a card tapped before the lessons are drawn still opens its lesson', async ({ page }) => {
	await open(page);
	await page.evaluate(async () => {
		document.querySelector<HTMLElement>('#tab-learn')!.click();
		while (!document.querySelector('a.learn-card')) await new Promise((r) => setTimeout(r, 5));
		document.querySelector<HTMLElement>('a[href="#learn-unit-7"]')!.click();
	});
	await expect(page.locator('#learn-unit-7')).toBeInViewport();
});

test('a tap during a blend reaches the screen, and the last tap wins', async ({ page }) => {
	await open(page);
	await page.addStyleTag({ content: '::view-transition-old(root), ::view-transition-new(root) { animation-duration: 3s !important; }' });
	const at = (await page.locator('#tab-guide').boundingBox())!;
	const blending = () =>
		page.evaluate(() => document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')));
	for (const press of ['touchscreen', 'mouse'] as const) {
		await page.locator('#tab-text').evaluate((el: HTMLElement) => el.click());
		await expect.poll(blending).toBe(false);
		await page.locator('#tab-learn').evaluate((el: HTMLElement) => el.click());
		await expect.poll(blending).toBe(true);
		if (press === 'mouse') await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
		else await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
		await expect(page.locator('#tab-guide'), press).toHaveAttribute('aria-current', 'page');
		await expect.poll(blending).toBe(false);
	}
});

test('a press that was down before the change lands when it comes up in the fade', async ({ page }) => {
	await open(page);
	await page.addStyleTag({ content: '::view-transition-old(root), ::view-transition-new(root) { animation-duration: 3s !important; }' });
	const at = (await page.locator('#tab-guide').boundingBox())!;
	await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
	await page.mouse.down();
	await page.locator('#tab-insights').evaluate((el: HTMLElement) => el.click());
	await expect
		.poll(() => page.evaluate(() => document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'))))
		.toBe(true);
	await page.mouse.up();
	await expect(page.locator('#tab-guide')).toHaveAttribute('aria-current', 'page');
});

test('screens change at once when reduced motion is asked for', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	const now = await page.evaluate(async () => {
		document.querySelector<HTMLElement>('#tab-markup')!.click();
		await Promise.resolve();
		return document.querySelector('#tab-markup')!.getAttribute('aria-selected');
	});
	expect(now).toBe('true');
	expect(await moves(page)).toBe(0);
});

test('CONTROLS rises a short way, and is out of sight and out of reach when lowered', async ({ page }) => {
	await open(page);
	const drawer = page.locator('.drawer');
	await expect(drawer).toBeHidden();
	await page.locator('.drawer-pull').tap();
	await expect(drawer).toBeVisible();
	await expect(drawer).toHaveCSS('opacity', '1');
	await page.locator('.drawer-pull').tap();
	await expect(drawer).toHaveCSS('pointer-events', 'none');
	await expect(drawer).toBeHidden();
	expect((await drawer.boundingBox())!.y, 'it stays near its place').toBeLessThan(40);
	await page.locator('#tab-learn').tap();
	await expect(page.locator('#tab-learn')).toHaveAttribute('aria-current', 'page');
});
