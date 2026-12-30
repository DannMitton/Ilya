import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

/*
 * SAFARI ON A MAC PRINTS EVERY SHEET WHOLE (Dann, 2026-12-30). Its print window forgets `@page { margin: 0 }` and stands the page on a bottom
 * margin of its own, so the top went off the paper. This suite has no Safari, so it takes the rules app.css keeps for Safari, applies them in
 * Chromium, and measures what they leave.
 * WHEN IT FAILS: the Safari rules in app.css no longer keep a whole sheet on the paper.
 */
const PT = 96 / 72;
/** The bottom margin measured on Dann's two Safari previews: 38.5pt, and 62.5pt with "Print headers and footers" ticked. */
const SAFARI_BOTTOM = 62.5 * PT;
const pdfPageCount = (pdf: Buffer): number => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;

const safariRules = (page: Page) =>
	page.evaluate(() => {
		const found: string[] = [];
		const walk = (rules: CSSRuleList): void => {
			for (const rule of rules) {
				if (rule instanceof CSSSupportsRule && rule.conditionText.includes('-apple-system-body')) found.push([...rule.cssRules].map((r) => r.cssText).join('\n'));
				else if (rule instanceof CSSGroupingRule) walk(rule.cssRules);
			}
		};
		for (const sheet of document.styleSheets) walk(sheet.cssRules);
		return found.join('\n');
	});

for (const [size, height] of [['letter', 11 * 96], ['a4', (297 / 25.4) * 96]] as const) {
	test(`${size}: with Safari's rules a sheet stands whole above Safari's own margin, one to a page`, async ({ page }) => {
		await page.addInitScript((s) => localStorage.setItem('ilya:paperSize', s), size);
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator('textarea.text-input').fill(Array.from({ length: 16 }, () => 'Забыть так скоро, Боже мой,').join('\n'));
		await expect(page.locator('.paper-page:visible')).toHaveCount(2);
		expect(await page.evaluate(() => CSS.supports('font: -apple-system-body')), 'no other browser takes these rules').toBe(false);

		const rules = await safariRules(page);
		const margin = Number(/@page[^}]*margin:\s*([\d.]+)pt 0/.exec(rules)?.[1]) * PT;
		const box = height - 2 * margin;
		expect(box + SAFARI_BOTTOM, 'the box Safari lifts still ends on the paper').toBeLessThanOrEqual(height);

		await page.addStyleTag({ content: `@media print { ${rules} }` });
		await page.emulateMedia({ media: 'print' });
		for (const sheet of await page.locator('.paper-page:visible').all()) expect((await sheet.boundingBox())!.height, 'the sheet fits that box').toBeLessThanOrEqual(box);
		await page.emulateMedia({ media: null });
		expect(pdfPageCount(await page.pdf({ preferCSSPageSize: true }))).toBe(2);
	});
}
