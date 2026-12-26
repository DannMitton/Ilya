import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

/*
 * AN EMPTY TEXT IS ONE PAGE ON AN IPHONE (Dann, 2026-12-21). iOS keeps print margins of its own, so the full letter sheet
 * ran over onto a second page. This suite has no iOS browser, so it stands one in: it drops the app's `@page` rules, prints
 * with margins, and, for the second count, applies the rules app.css keeps for iOS. The first count shows the fault.
 * WHEN IT FAILS: the iOS rules in app.css no longer keep one sheet on one page.
 */
test.use({ viewport: { width: 390, height: 844 } });

const pdfPageCount = (pdf: Buffer): number => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
const printed = async (page: Page): Promise<number> =>
	/* 8 in of paper for an 8.5 in sheet: iOS shrinks the page to its width, and Chromium's PDF does not, so the scale says it. */
	pdfPageCount(await page.pdf({ scale: 8 / 8.5, format: 'Letter', margin: { top: '0.75in', bottom: '0.75in', left: '0.25in', right: '0.25in' } }));

test('an empty TEXT prints one page when the browser keeps its own margins', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await expect(page.locator('.paper-page')).toHaveCount(1);

	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('.drawer-pull'), 'the CONTROLS bar stays off paper').toBeHidden();
	await page.emulateMedia({ media: null });

	const iosRules = await page.evaluate(() => {
		let ios = '';
		const walk = (owner: CSSStyleSheet | CSSGroupingRule): void => {
			for (let i = owner.cssRules.length - 1; i >= 0; i--) {
				const rule = owner.cssRules[i];
				if (rule instanceof CSSPageRule) owner.deleteRule(i);
				else if (rule instanceof CSSSupportsRule && rule.conditionText.includes('-webkit-touch-callout')) ios += [...rule.cssRules].map((r) => r.cssText).join('\n');
				else if (rule instanceof CSSGroupingRule) walk(rule);
			}
		};
		for (const sheet of document.styleSheets) walk(sheet);
		return ios;
	});
	expect(iosRules).toContain('zoom: 0.9');

	expect(await printed(page), 'the fault: the sheet runs over').toBe(2);
	await page.addStyleTag({ content: `@media print { ${iosRules} }` });
	expect(await printed(page)).toBe(1);
});
