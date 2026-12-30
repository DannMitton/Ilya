/** The five names above the page stay on the smallest screen, 320 px wide, in both languages, inside the page's own margins (« REMARQUES », 2026-12-30, is the longest). */
import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 320, height: 640 } });

for (const [language, names] of [['en', ['TEXT', 'MELODY', 'INSIGHTS', 'LEARN', 'GUIDE']], ['fr', ['TEXTE', 'CHANT', 'REMARQUES', 'LEÇONS', 'GUIDE']]] as const) {
	test(`320 px, ${language}: every name is whole, and none touches the next`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		const head = page.locator('.desk-head');
		await expect(head.locator('.pair-member')).toHaveCount(3);
		await page.evaluate(() => document.fonts.ready);
		const boxes = await head.locator('.pair-member, .link').evaluateAll((els) => els.map((e) => ({ name: (e as HTMLElement).innerText.trim(), left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right })));
		expect(boxes.map((b) => b.name)).toEqual([...names]);
		const edge = await head.evaluate((e) => ({ left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right }));
		expect(boxes[0].left).toBeGreaterThanOrEqual(edge.left);
		expect(boxes[4].right).toBeLessThanOrEqual(edge.right + 0.5);
		for (let i = 1; i < 5; i++) expect(boxes[i].left, `${names[i]} after ${names[i - 1]}`).toBeGreaterThanOrEqual(boxes[i - 1].right - 1.5);
	});
}
