/**
 * The word card's small controls under a finger (audit row g-4.3).
 *
 * WCAG 2.5.5 asks for 44 by 44 px. The stress circles, the ё sign, and the
 * reset were drawn 16 to 22 px wide and were exactly as large to the touch. A
 * control's touch area is what `elementFromPoint` gives back around it, so
 * each is probed 21 px out from the centre of its area, on both axes.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone word-card-touch
 */
import { test, expect, type Locator } from '@playwright/test';
import { choosePage } from './phone-view';

/** The run of pixels, across and down through its centre, that reaches the control. */
async function area(control: Locator): Promise<{ width: number; height: number }> {
	await control.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	return control.evaluate((el) => {
		const box = el.getBoundingClientRect();
		const cx = box.x + box.width / 2;
		const cy = box.y + box.height / 2;
		const hits = (x: number, y: number) => el.contains(document.elementFromPoint(x, y));
		const run = (dx: number, dy: number) => {
			let n = 0;
			while (n < 200 && hits(cx + dx * (n + 1), cy + dy * (n + 1))) n++;
			return n;
		};
		return { width: run(-1, 0) + run(1, 0) + 1, height: run(0, -1) + run(0, 1) + 1 };
	});
}

test('the stress circles, the ё sign, the choices, and the reset are 44 px to a finger', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').click();
	const poem = page.locator('textarea.text-input');
	await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await poem.fill('тайна летела');
	await page.locator('.paper-container [data-word-index="0-1"]').waitFor({ state: 'attached' });
	await page.locator('.drawer-pull').click();
	await choosePage(page);
	await page.locator('.paper-container [data-word-index="0-1"]').click();

	const floor = async (control: Locator, name: string) => {
		const { width, height } = await area(control);
		expect(width, `${name}, width`).toBeGreaterThanOrEqual(44);
		expect(height, `${name}, height`).toBeGreaterThanOrEqual(44);
	};

	const circles = page.locator('.stress-circle');
	await expect(circles).toHaveCount(3);
	// The Drawer rises and the card breathes in; probe them at rest.
	await page.waitForTimeout(800);
	for (let i = 0; i < 3; i++) await floor(circles.nth(i), `stress circle ${i + 1}`);
	await floor(page.locator('.yo-sigla').first(), 'the ё sign');

	// The letter above the ё sign keeps its own area.
	const letter = page.locator('.atom-cell:has(.yo-sigla)').first();
	const above = await letter.evaluate((el) => {
		const box = el.getBoundingClientRect();
		const hit = document.elementFromPoint(box.x + box.width / 2, box.y + 22);
		return el.contains(hit) && !hit?.closest('.yo-sigla');
	});
	expect(above).toBe(true);

	await circles.nth(0).click();
	const choices = page.locator('.stress-chooser .provenance-choice');
	for (let i = 0; i < (await choices.count()); i++) await floor(choices.nth(i), `choice ${i + 1}`);
	await choices.first().click();
	await floor(page.locator('.reset-button'), 'the reset');

	// REPERTOIRE's Rename and Delete, the rest of the row.
	await page.locator('button.band-toggle', { hasText: /repertoire/i }).click();
	await page.waitForTimeout(500);
	const song = page.locator('.song-btn');
	await expect(song.first()).toBeVisible();
	for (let i = 0; i < (await song.count()); i++) await floor(song.nth(i), `song button ${i + 1}`);
});

// The reset arrow lay on the last letter of a long word once the card's word was drawn larger (batch 5, 2026-12-26).
for (const width of [390, 320]) {
	test(`the reset stands clear of a long word, ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/');
		await page.locator('.drawer-pull').click();
		const poem = page.locator('textarea.text-input');
		await expect(poem).toBeEnabled({ timeout: 45_000 });
		await poem.fill('Альпухары достопримечательность');
		await page.locator('.paper-container [data-word-index="0-1"]').waitFor({ state: 'attached' });
		await page.locator('.drawer-pull').click();
		await choosePage(page);
		for (const index of ['0-0', '0-1']) {
			await page.locator(`.paper-container [data-word-index="${index}"]`).click();
			await page.waitForTimeout(800);
			await page.locator('.stress-circle').nth(1).click();
			await page.locator('.stress-chooser .provenance-choice').first().click();
			await expect(page.locator('.reset-button')).toBeVisible();
			const room = await page.locator('.word-stack:has(.reset-button)').evaluate((card) => {
				const word = document.createRange();
				word.selectNodeContents(card.querySelector('.word-cyrillic')!);
				const box = card.getBoundingClientRect();
				return { gap: card.querySelector('.reset-button')!.getBoundingClientRect().left - word.getBoundingClientRect().right, left: box.left, right: innerWidth - box.right };
			});
			expect(room.gap, 'the word and the arrow').toBeGreaterThanOrEqual(4);
			expect(room.left, 'the card, left').toBeGreaterThanOrEqual(0);
			expect(room.right, 'the card, right').toBeGreaterThanOrEqual(0);
			await page.screenshot({ path: test.info().outputPath(`card-${index}.png`) });
			await page.locator('.drawer-pull').click();
			await page.waitForTimeout(500);
		}
	});
}
