import { expect, test, type Page } from '@playwright/test';

/**
 * THE WELCOME SHEET AT 390 x 844, rebuilt 2026-12-04 (`docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`, sections 8 and 9). The phone layout is the desk's (DESK DEFAULT,
 * Dann's to overrule at the walk): the side margins drop to 20 px, the 150 px clearance beside Begin goes, and Begin moves above the hairline, flush right, so the Canada
 * paragraph stays the lowest text. A first visit, so the shared returning-browser state is cleared.
 */
test.use({ storageState: { cookies: [], origins: [] } });

/** The first load on a cold dev server compiles the page and can take longer than an assertion's default 5 s; wait for the sheet itself, generously. */
async function visit(page: Page) {
	await page.goto('/');
	await page.locator('.sheet[role="dialog"]').waitFor({ state: 'visible', timeout: 45_000 });
}

test('phone: the sheet fits the screen, nothing scrolls sideways, and Begin is reachable without scrolling, above the hairline', async ({ page }) => {
	await visit(page);
	const sheet = page.locator('.sheet[role="dialog"]');
	await expect(sheet).toBeVisible();
	const vp = page.viewportSize()!;
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	const m = await page.evaluate(() => {
		const s = document.querySelector('.sheet')!;
		const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
		return { scroll: s.scrollHeight, client: s.clientHeight, sheet: r('.sheet'), go: r('.sheet .go'), foot: r('.sheet .foot'), canada: r('.sheet .canada'), credit: r('.sheet .credit') };
	});
	// The sheet fits: the 342 px sheet holds everything without scrolling.
	expect(m.scroll).toBe(m.client);
	expect(Math.round(m.sheet.width)).toBe(342);
	// Begin is on screen at open, flush right at the 20 px margin, and ABOVE the hairline (the foot's top edge).
	const begin = page.getByRole('button', { name: 'Begin' });
	await expect(begin).toBeInViewport({ ratio: 1 });
	expect(m.go.bottom).toBeLessThanOrEqual(m.foot.top);
	expect(Math.round(m.sheet.right - m.go.right)).toBe(20);
	expect(m.go.bottom).toBeLessThanOrEqual(vp.height);
	// The Canada paragraph is the lowest text on the sheet.
	expect(m.canada.bottom).toBeGreaterThan(m.credit.bottom);
	expect(m.canada.bottom).toBeGreaterThanOrEqual(m.go.bottom);
	// The foot is not justified below 560 px, and the margins are 20 px.
	expect(await page.locator('.sheet .credit').evaluate((el) => getComputedStyle(el).textAlign)).toBe('left');
	expect(Math.round(m.foot.left - m.sheet.left)).toBe(20);
	// The dissertation title sits whole inside the foot's measure.
	const title = await page.locator('.sheet .nowrap').evaluate((el) => {
		const foot = document.querySelector('.sheet .foot')!.getBoundingClientRect();
		const rects = [...el.getClientRects()];
		return { lines: rects.length, right: Math.max(...rects.map((r) => r.right)), footRight: foot.right, ws: getComputedStyle(el).whiteSpace };
	});
	expect(title.right).toBeLessThanOrEqual(title.footRight + 0.5);
});

test('phone: the detail is 0.751 of the sheet\'s width, the same picture as on a desk', async ({ page }) => {
	await visit(page);
	const m = await page.evaluate(() => {
		const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
		const d = document.querySelector('.sheet .detail')!.getBoundingClientRect();
		return { ratio: d.width / sheet.width, left: (d.left - sheet.left) / sheet.width, top: (d.top - sheet.top) / sheet.width };
	});
	expect(Math.abs(m.ratio - 0.751)).toBeLessThanOrEqual(0.005);
	expect(m.left).toBeCloseTo(-115 / 760, 3);
	expect(m.top).toBeCloseTo(-95 / 760, 3);
});

test('phone: the wordmark, tagline, and caution keep their right edge, the pill sits at the 20 px margin, and the caution\'s measure is capped', async ({ page }) => {
	await visit(page);
	const m = await page.evaluate(() => {
		const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
		const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
		return { mark: sheet.right - r('.sheet .mark').right, tag: sheet.right - r('#welcome-title').right, caution: sheet.right - r('#welcome-caution').right, pill: sheet.right - r('.sheet .pill').right, cw: r('#welcome-caution').width };
	});
	expect(Math.round(m.mark)).toBe(20);
	expect(Math.round(m.tag)).toBe(20);
	expect(Math.round(m.caution)).toBe(20);
	expect(Math.round(m.pill)).toBe(20);
	expect(m.cw).toBeLessThanOrEqual(302);
});

test('phone: the made-in line and the licence line show once', async ({ page }) => {
	await visit(page);
	const sheet = page.locator('.sheet[role="dialog"]');
	await expect(sheet.getByText('Made with love in Canada, in English and French.')).toHaveCount(1);
	await expect(sheet.getByText('Free and open source under the', { exact: false })).toHaveCount(1);
	await expect(sheet.locator('svg[role="img"][aria-label="Canada"]')).toHaveCount(1);
	await expect(sheet.locator('.canada')).toContainText('Free and open source under the GNU Affero General Public License, version 3.');
});

test('phone: Begin closes the sheet and writes the flag; the pill switches to French', async ({ page }) => {
	await visit(page);
	await page.locator('.sheet .pill').click();
	await expect(page.getByRole('button', { name: 'Commencer' })).toBeVisible();
	await expect(page.locator('.sheet .canada')).toContainText('Gratuit et à code ouvert selon les termes de la licence publique générale GNU Affero, version 3.');
	await page.getByRole('button', { name: 'Commencer' }).click();
	await expect(page.locator('.sheet .canada')).toHaveCount(0);
	await expect(page.getByRole('dialog', { name: /ce que vous pouvez faire/ })).toBeVisible();
	expect(await page.evaluate(() => localStorage.getItem('ilya:welcomeSeen'))).toBe('1');
});

test('phone: below a 322 px window Dann\'s title may break, and above it the title does not (measured: it is 234 px wide at 11 px, and the foot\'s measure is the sheet less 40 px)', async ({ page }) => {
	await visit(page);
	const over = () =>
		page.evaluate(() => {
			const n = document.querySelector('.sheet .nowrap')!;
			const foot = document.querySelector('.sheet .foot')!.getBoundingClientRect();
			return { ws: getComputedStyle(n).whiteSpace, over: Math.max(...[...n.getClientRects()].map((r) => r.right)) - foot.right };
		});
	await page.setViewportSize({ width: 330, height: 700 });
	expect(await over()).toMatchObject({ ws: 'nowrap' });
	expect((await over()).over).toBeLessThanOrEqual(0.5);
	await page.setViewportSize({ width: 300, height: 700 });
	expect((await over()).ws).toBe('normal');
	expect((await over()).over).toBeLessThanOrEqual(0.5);
});
