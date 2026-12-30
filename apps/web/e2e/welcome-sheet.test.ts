import { expect, test, type Page } from '@playwright/test';

/**
 * THE WELCOME SHEET, in a browser. Rebuilt 2026-12-04 to the design Dann ratified 2026-12-03 (`docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`, section 9).
 * These are the only tests that start as a FIRST visit: every other test starts as a returning browser through the config's shared `storageState` (`playwright.config.ts`).
 * The plate, the motion, the station labels, and the scrolling text are gone with the old sheet; the sheet is measured here at 1280 x 800 and 1280 x 600, and at a phone width in `e2e-phone/welcome-sheet.test.ts`.
 */
test.use({ storageState: { cookies: [], origins: [] } });

/** The first load on a cold dev server compiles the page and can take longer than an assertion's default 5 s; wait for the sheet itself, generously. */
async function visit(page: Page) {
	await page.goto('/');
	await page.locator('.sheet[role="dialog"]').waitFor({ state: 'visible', timeout: 45_000 });
}

const TITLE_EN = 'Sung Russian made easier.';
const TITLE_FR = 'Le russe chanté, simplifié.';
const dialog = (page: Page) => page.getByRole('dialog', { name: /Sung Russian made easier|Le russe chanté, simplifié/ });
const flag = (page: Page) => page.evaluate(() => localStorage.getItem('ilya:welcomeSeen'));
const sheetBox = (page: Page) => page.locator('.sheet[role="dialog"]');

test.describe('a first visit', () => {
	test('shows the sheet over the app, labelled by its title, with focus inside it', async ({ page }) => {
		await visit(page);
		await expect(dialog(page)).toBeVisible();
		await expect(page.getByRole('heading', { level: 1, name: TITLE_EN })).toBeVisible();
		await expect(sheetBox(page)).toHaveAttribute('aria-modal', 'true');
		await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector('.sheet[role="dialog"]'))).toBe(true);
		// The app behind it takes nothing: inert, and the sheet is the topmost thing at the middle of the screen.
		await expect(page.locator('.app-shell')).toHaveAttribute('inert', '');
		const topIsSheet = await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.sheet[role="dialog"]'));
		expect(topIsSheet).toBe(true);
	});

	test('has Begin on screen from the first frame, and the made-in line and the licence line above it', async ({ page }) => {
		await visit(page);
		const begin = page.getByRole('button', { name: 'Begin' });
		await expect(begin).toBeVisible();
		const box = (await begin.boundingBox())!;
		const vp = page.viewportSize()!;
		expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
		await expect(sheetBox(page)).toContainText('Made with love in Canada, in English and French.');
		await expect(sheetBox(page)).toContainText('Free and open source under the GNU Affero General Public License, version 3.');
	});

	test('Escape does nothing, and Tab never leaves the sheet', async ({ page }) => {
		await visit(page);
		await expect(dialog(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(dialog(page)).toBeVisible();
		for (let i = 0; i < 12; i++) {
			await page.keyboard.press('Tab');
			expect(await page.evaluate(() => !!document.activeElement?.closest('.sheet[role="dialog"]'))).toBe(true);
		}
		for (let i = 0; i < 12; i++) {
			await page.keyboard.press('Shift+Tab');
			expect(await page.evaluate(() => !!document.activeElement?.closest('.sheet[role="dialog"]'))).toBe(true);
		}
	});

	test('Begin writes the flag and opens the first page, and once that closes the app is usable', async ({ page }) => {
		await visit(page);
		await page.getByRole('button', { name: 'Begin' }).click();
		await expect(dialog(page)).toHaveCount(0);
		expect(await flag(page)).toBe('1');
		const first = page.getByRole('dialog', { name: 'Ilya: what you can do' });
		await expect(first).toBeFocused();
		await first.getByRole('button', { name: 'Close' }).click();
		await expect(page.locator('.app-shell')).not.toHaveAttribute('inert', /.*/);
		await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	});

	test('after Begin, where the first page has been seen, focus is on a real control in the header, never on the document', async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('ilya:firstPageSeen', '1'));
		await visit(page);
		await page.getByRole('button', { name: 'Begin' }).click();
		await expect(dialog(page)).toHaveCount(0);
		// The language pill, not the CONTROLS button before it: a second Enter there would hide CONTROLS.
		await expect
			.poll(() => page.evaluate(() => {
				const a = document.activeElement;
				return { isBody: !a || a === document.body || a === document.documentElement, inHeader: !!a?.closest('header'), tag: a?.tagName };
			}))
			.toEqual({ isBody: false, inHeader: true, tag: 'BUTTON' });
		expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.classList.contains('lang-pill'))).toBe(true);
		// A key press now reaches the app: Tab moves on from the pill, and focus stays inside the app rather than falling back to the top of the document.
		await page.keyboard.press('Tab');
		expect(await page.evaluate(() => {
			const a = document.activeElement as HTMLElement | null;
			return { inApp: !!a?.closest('.app-shell'), onPill: !!a?.classList.contains('lang-pill') };
		})).toEqual({ inApp: true, onPill: false });
	});

	test('a returning browser never sees it', async ({ page }) => {
		await visit(page);
		await page.getByRole('button', { name: 'Begin' }).click();
		await expect(dialog(page)).toHaveCount(0);
		await page.reload();
		await expect(page.locator('.app-shell')).toBeVisible();
		await expect(dialog(page)).toHaveCount(0);
	});

	test('does not hold the dictionary back: the field enables while the sheet is up', async ({ page }) => {
		await visit(page);
		await expect(dialog(page)).toBeVisible();
		await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await expect(dialog(page)).toBeVisible();
	});

	test('never prints', async ({ page }) => {
		await visit(page);
		await expect(dialog(page)).toBeVisible();
		await page.emulateMedia({ media: 'print' });
		await expect(page.locator('.overlay')).toBeHidden();
	});
});

test.describe('language', () => {
	test('the pill is the app\'s own: it switches the app, the sheet follows, and the choice is stored as the app\'s own', async ({ page }) => {
		await visit(page);
		const pill = page.locator('.sheet .pill');
		await expect(pill).toHaveText('Français');
		await expect(pill).toHaveAttribute('lang', 'fr');
		await pill.click();
		await expect(page.getByRole('heading', { level: 1, name: TITLE_FR })).toBeVisible();
		await expect(pill).toHaveText('English');
		await expect(page.getByRole('button', { name: 'Commencer' })).toBeVisible();
		expect(await page.evaluate(() => localStorage.getItem('ilya:language'))).toBe('fr');
		await pill.click();
		await expect(page.getByRole('heading', { level: 1, name: TITLE_EN })).toBeVisible();
		expect(await page.evaluate(() => localStorage.getItem('ilya:language'))).toBe('en');
	});

	test('a French app opens a French sheet', async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('ilya:language', 'fr'));
		await visit(page);
		await expect(page.getByRole('heading', { level: 1, name: TITLE_FR })).toBeVisible();
		await expect(sheetBox(page)).toContainText('Fait avec cœur au Canada, en anglais et en français.');
		await expect(sheetBox(page)).toContainText('Gratuit et à code ouvert, sous licence publique générale GNU Affero, version 3.');
	});
});

test.describe('when storage throws', () => {
	test('the sheet shows, Begin still closes it, and nothing crashes', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.addInitScript(() => {
			const get = Storage.prototype.getItem;
			const set = Storage.prototype.setItem;
			Storage.prototype.getItem = function (k: string) {
				if (k === 'ilya:welcomeSeen') throw new DOMException('denied', 'SecurityError');
				return get.call(this, k);
			};
			Storage.prototype.setItem = function (k: string, v: string) {
				if (k === 'ilya:welcomeSeen') throw new DOMException('full', 'QuotaExceededError');
				return set.call(this, k, v);
			};
		});
		await visit(page);
		await expect(dialog(page)).toBeVisible();
		await page.getByRole('button', { name: 'Begin' }).click();
		await expect(dialog(page)).toHaveCount(0);
		expect(errors).toEqual([]);
	});
});

const CAUTION = {
	en: ['Ilya can make mistakes.', 'Confirm everything with your teacher or coach.'],
	fr: ['Ilya peut se tromper.', 'Vérifiez toujours les informations auprès de votre professeure, de votre professeur ou de votre coach.']
} as const;
const FOOT = {
	en: {
		credit: ["Made by Dann Mitton, voice teacher and researcher, on the method in Craig Grayson’s Russian Lyric Diction (Washington, 2012) and on Dann’s own doctoral research, Sung Russian for the Low Male Voice Classical Singer (Toronto, 2020)."],
		canada: 'Made with love in Canada, in English and French.',
		licence: 'Free and open source under the GNU Affero General Public License, version 3.',
		begin: 'Begin'
	},
	fr: {
		credit: ['Créé par Dann Mitton, professeur de chant et chercheur, d’après la méthode de Craig Grayson, Russian Lyric Diction (Washington, 2012), et les recherches doctorales de Dann, Sung Russian for the Low Male Voice Classical Singer (Toronto, 2020).'],
		canada: 'Fait avec cœur au Canada, en anglais et en français.',
		licence: 'Gratuit et à code ouvert, sous licence publique générale GNU Affero, version 3.',
		begin: 'Commencer'
	}
} as const;

/** Every text the sheet carries, shown in both languages: the caution, the credit, the Canada line with its flag, the licence line, and Begin. */
test.describe('what the sheet holds', () => {
	test.use({ viewport: { width: 1280, height: 800 } });
	for (const lang of ['en', 'fr'] as const) {
		test(`${lang}: the caution, the credit, the Canada line with its flag, the licence line, and Begin`, async ({ page }) => {
			if (lang === 'fr') await page.addInitScript(() => localStorage.setItem('ilya:language', 'fr'));
			await visit(page);
			const sheet = sheetBox(page);
			await expect(page.locator('#welcome-caution')).toContainText(CAUTION[lang][0]);
			await expect(page.locator('#welcome-caution')).toContainText(CAUTION[lang][1]);
			await expect(page.locator('.sheet .credit')).toHaveText(FOOT[lang].credit[0]);
			await expect(page.locator('.sheet .canada')).toContainText(FOOT[lang].canada);
			await expect(page.locator('.sheet .canada')).toContainText(FOOT[lang].licence);
			await expect(page.locator('.sheet .canada svg[role="img"][aria-label="Canada"]')).toHaveCount(1);
			await expect(sheet.getByRole('button', { name: FOOT[lang].begin })).toBeVisible();
			// The flag ends the first sentence: it sits after the made-in text and before the licence sentence.
			const order = await page.evaluate(() => {
				const p = document.querySelector('.sheet .canada')!;
				const flag = p.querySelector('svg')!.getBoundingClientRect();
				const link = p.querySelector('a')!.getBoundingClientRect();
				return { flagAboveLicence: flag.bottom <= link.top + 1 };
			});
			expect(order.flagAboveLicence).toBe(true);
		});
	}
});

/** TYPE AND COLOUR ARE ASSERTED, NOT DESCRIBED (brief section 9, items 7 and 12): getComputedStyle for each size and colour in section 3, and the bounding-box order of the eight elements. */
test.describe('type, colour, and place, measured at 1280 x 800', () => {
	test.use({ viewport: { width: 1280, height: 800 } });
	const INK = 'rgb(26, 22, 18)';
	const TERTIARY = 'rgb(106, 101, 95)';
	const SAGE_HEAD = 'rgb(196, 211, 193)';
	const SAGE_JEWEL = 'rgb(69, 105, 60)';
	const SAGE_INK = 'rgb(54, 94, 45)';
	const CREAM = 'rgb(240, 235, 224)';
	const DRAWER = 'rgb(250, 248, 245)';
	const style = (page: Page, sel: string, props: string[]) =>
		page.locator(sel).first().evaluate((el, ps) => {
			const cs = getComputedStyle(el);
			return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)]));
		}, props);

	test('the wordmark, tagline, and caution: sizes, line heights, colours, and the right edge', async ({ page }) => {
		await visit(page);
		expect(await style(page, '.sheet .mark', ['font-size', 'line-height', 'color', 'text-align', 'font-weight'])).toEqual({ 'font-size': '48px', 'line-height': '54px', color: INK, 'text-align': 'right', 'font-weight': '400' });
		expect(await style(page, '#welcome-title', ['font-size', 'line-height', 'color'])).toEqual({ 'font-size': '16px', 'line-height': '24px', color: TERTIARY });
		expect(await style(page, '#welcome-caution', ['font-size', 'line-height', 'color'])).toEqual({ 'font-size': '16px', 'line-height': '24px', color: INK });
		expect(await page.locator('.sheet .mark').evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Source Sans 3');
		expect(await page.locator('.sheet .mark').textContent()).toBe('Ilya');
		// The caution is 380 px wide and its right edge is the wordmark's, the tagline's, and the pill's.
		const edges = await page.evaluate(() => {
			const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
			return { mark: r('.sheet .mark').right, tag: r('#welcome-title').right, caution: r('#welcome-caution').right, pill: r('.sheet .pill').right, go: r('.sheet .go').right, width: r('#welcome-caution').width };
		});
		expect(edges.tag).toBeCloseTo(edges.mark, 0);
		expect(edges.caution).toBeCloseTo(edges.mark, 0);
		expect(edges.pill).toBeCloseTo(edges.mark, 0);
		expect(edges.go).toBeCloseTo(edges.mark, 0);
		expect(Math.round(edges.width)).toBe(380);
		// `welcome.lead` renders `Ilya` italic, and the only hard break is between the sentences.
		expect(await page.locator('#welcome-caution em').evaluate((el) => getComputedStyle(el).fontStyle)).toBe('italic');
		expect(await page.locator('#welcome-caution br').count()).toBe(1);
	});

	test('the pill, the foot, the links, and Begin: sizes, colours, and the hairline', async ({ page }) => {
		await visit(page);
		expect(await style(page, '.sheet .pill', ['font-size', 'color', 'background-color', 'border-top-color', 'border-top-width', 'padding'])).toEqual({
			'font-size': '13px', color: SAGE_JEWEL, 'background-color': DRAWER, 'border-top-color': SAGE_HEAD, 'border-top-width': '1px', padding: '10px 18px'
		});
		expect(await style(page, '.sheet .foot', ['font-size', 'line-height', 'color', 'border-top-color', 'border-top-width', 'padding-right'])).toEqual({
			'font-size': '11px', 'line-height': '17px', color: TERTIARY, 'border-top-color': SAGE_HEAD, 'border-top-width': '1px', 'padding-right': '150px'
		});
		// Lane 171: ragged right; justification opened wide word gaps in the credit line.
		expect(await style(page, '.sheet .credit', ['text-align'])).toEqual({ 'text-align': 'left' });
		expect(await style(page, '.sheet .canada', ['text-align'])).toEqual({ 'text-align': 'left' });
		expect(await style(page, '.sheet .go', ['font-size', 'font-weight', 'color', 'background-color', 'padding', 'border-top-left-radius'])).toEqual({
			'font-size': '16px', 'font-weight': '600', color: CREAM, 'background-color': SAGE_JEWEL, padding: '13px 32px', 'border-top-left-radius': '999px'
		});
		expect(await style(page, '.sheet .credit a', ['color', 'text-decoration-color', 'text-underline-offset'])).toEqual({ color: SAGE_INK, 'text-decoration-color': SAGE_HEAD, 'text-underline-offset': '2px' });
		const flag = await page.locator('.sheet .flag').evaluate((el) => {
			const b = el.getBoundingClientRect();
			const cs = getComputedStyle(el);
			return { w: b.width, h: b.height, va: cs.verticalAlign, ml: cs.marginLeft, role: el.getAttribute('role'), label: el.getAttribute('aria-label') };
		});
		expect(flag).toEqual({ w: 22, h: 11, va: '-1px', ml: '6px', role: 'img', label: 'Canada' });
		// The dissertation title does not break above the phone breakpoint.
		expect(await style(page, '.sheet .nowrap', ['white-space'])).toEqual({ 'white-space': 'nowrap' });
		// The sheet: a squircle (Dann 2026-12-30), the app's float shadow, 760 wide.
		const sheet = await page.locator('.sheet').evaluate((el) => ({ radius: getComputedStyle(el).borderTopLeftRadius, shadow: getComputedStyle(el).boxShadow, width: el.getBoundingClientRect().width, bg: getComputedStyle(el).backgroundColor }));
		expect(sheet.radius).toBe('96px');
		expect(await style(page, '.sheet', ['corner-shape'])).toEqual({ 'corner-shape': 'superellipse(2.32)' });
		expect(sheet.shadow).not.toBe('none');
		expect(sheet.width).toBe(760);
		expect(sheet.bg).toBe(DRAWER);
	});

	test('order and position: pill, wordmark, tagline, caution, hairline, credit, Canada paragraph, Begin; Begin at right 40 and bottom 36; Canada is the lowest text', async ({ page }) => {
		await visit(page);
		const m = await page.evaluate(() => {
			const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
			const r = (s: string) => {
				const b = document.querySelector(s)!.getBoundingClientRect();
				return { top: b.top - sheet.top, bottom: b.bottom - sheet.top, right: sheet.right - b.right, bottomGap: sheet.bottom - b.bottom };
			};
			return { sheetH: sheet.height, pill: r('.sheet .pill'), mark: r('.sheet .mark'), tag: r('#welcome-title'), caution: r('#welcome-caution'), foot: r('.sheet .foot'), credit: r('.sheet .credit'), canada: r('.sheet .canada'), go: r('.sheet .go') };
		});
		// The hairline is the foot's top border: it is the foot's top edge. Order is by the top edge, and Begin, which stands beside the foot, by its bottom edge (it ends the sheet).
		const tops = [m.pill.top, m.mark.top, m.tag.top, m.caution.top, m.foot.top, m.credit.top, m.canada.top];
		expect([...tops].sort((a, b) => a - b)).toEqual(tops);
		expect(m.go.bottom).toBeGreaterThanOrEqual(m.canada.bottom - 0.5);
		expect(m.go.top).toBeGreaterThan(m.foot.top);
		expect(Math.round(m.go.right)).toBe(40);
		expect(Math.round(m.go.bottomGap)).toBe(36);
		// The Canada paragraph is the lowest text: nothing but Begin's own box reaches as far down, and its bottom is the foot's bottom.
		expect(m.canada.bottom).toBeGreaterThanOrEqual(m.credit.bottom);
		expect(Math.round(m.canada.bottomGap)).toBe(36);
		// The foot's text stops 150 px clear of Begin.
		const gap = await page.evaluate(() => {
			const go = document.querySelector('.sheet .go')!.getBoundingClientRect();
			const foot = document.querySelector('.sheet .foot')!;
			const fr = foot.getBoundingClientRect();
			return { textRight: fr.right - 150, goLeft: go.left, footRight: fr.right };
		});
		expect(gap.goLeft).toBeGreaterThanOrEqual(gap.textRight);
	});

	test('the sheet fits: scrollHeight equals clientHeight at 1280 x 800', async ({ page }) => {
		await visit(page);
		const d = await page.locator('.sheet').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
		expect(d.scroll).toBe(d.client);
	});

	for (const lang of ['en', 'fr'] as const) {
		test(`${lang}: the licence sentence sets on one line, and the Canada paragraph is two lines`, async ({ page }) => {
			if (lang === 'fr') await page.addInitScript(() => localStorage.setItem('ilya:language', 'fr'));
			await visit(page);
			const lines = await page.locator('.sheet .canada a').evaluate((a) => a.getClientRects().length);
			expect(lines).toBe(1);
			const h = await page.locator('.sheet .canada').evaluate((el) => el.getBoundingClientRect().height);
			expect(h).toBe(34);
		});
	}

	test('the detail is 0.751 of the sheet\'s width, plus or minus 0.005, and bleeds off the top left', async ({ page }) => {
		await visit(page);
		const m = await page.evaluate(() => {
			const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
			const d = document.querySelector('.sheet .detail')!.getBoundingClientRect();
			return { ratio: d.width / sheet.width, left: (d.left - sheet.left) / sheet.width, top: (d.top - sheet.top) / sheet.width, hidden: document.querySelector('.sheet .detail')!.getAttribute('aria-hidden') };
		});
		expect(Math.abs(m.ratio - 0.751)).toBeLessThanOrEqual(0.005);
		expect(m.left).toBeCloseTo(-115 / 760, 3);
		expect(m.top).toBeCloseTo(-95 / 760, 3);
		expect(m.hidden).toBe('true');
	});
});

/** FOCUS, MEASURED (brief section 9, item 10). */
test.describe('focus at open, and the order of Tab', () => {
	test.use({ viewport: { width: 1280, height: 800 } });
	for (const lang of ['en', 'fr'] as const) {
		test(`${lang}: the dialog has focus, its description is the caution, and it shows a focus ring`, async ({ page }) => {
			if (lang === 'fr') await page.addInitScript(() => localStorage.setItem('ilya:language', 'fr'));
			await visit(page);
			await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector('.sheet[role="dialog"]'))).toBe(true);
			const m = await page.evaluate(() => {
				const d = document.querySelector('.sheet[role="dialog"]')!;
				const id = d.getAttribute('aria-describedby')!;
				const el = document.getElementById(id);
				return { id, same: el === document.querySelector('#welcome-caution'), text: el?.textContent ?? '', outline: getComputedStyle(d).outlineStyle, labelledby: d.getAttribute('aria-labelledby') };
			});
			expect(m.same).toBe(true);
			expect(m.text).toContain(CAUTION[lang][1]);
			expect(m.outline).not.toBe('none');
			expect(m.labelledby).toBe('welcome-title');
		});
	}

	test('Tab visits the pill, the three credit links, the licence link, then Begin, and Shift+Tab from the dialog reaches Begin', async ({ page }) => {
		await visit(page);
		const seen: string[] = [];
		const here = () => page.evaluate(() => {
			const a = document.activeElement as HTMLElement | null;
			return a?.classList.contains('pill') ? 'pill' : a?.classList.contains('go') ? 'begin' : a?.tagName === 'A' ? (a as HTMLAnchorElement).href : (a?.getAttribute('role') ?? a?.tagName ?? '');
		});
		for (let i = 0; i < 6; i++) {
			await page.keyboard.press('Tab');
			seen.push(await here());
		}
		expect(seen).toEqual(['pill', 'https://dannmitton.com/', 'https://hdl.handle.net/1773/20548', 'https://hdl.handle.net/1807/100864', 'https://www.gnu.org/licenses/agpl-3.0.html', 'begin']);
		// Back at the dialog, Shift+Tab reaches Begin in one.
		await page.evaluate(() => (document.querySelector('.sheet[role="dialog"]') as HTMLElement).focus());
		await page.keyboard.press('Shift+Tab');
		expect(await here()).toBe('begin');
	});
});

/** THE SHORT WINDOW (brief section 9, item 9): at 1280 x 600 the scrim's 24 px padding leaves 552 px for a 560 px sheet. */
test.describe('a short window (1280 x 600)', () => {
	test.use({ viewport: { width: 1280, height: 600 } });
	const scrollTop = (page: Page) => page.locator('.sheet').evaluate((el) => el.scrollTop);

	test('Begin is inside the viewport at open, and End brings the foot and Begin into view', async ({ page }) => {
		await visit(page);
		await expect(page.getByRole('button', { name: 'Begin' })).toBeInViewport({ ratio: 1 });
		const dims = await page.locator('.sheet').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
		expect(dims.scroll, 'the sheet is taller than the window leaves it, or this test proves nothing').toBeGreaterThan(dims.client);
		expect(await scrollTop(page)).toBe(0);
		await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector('.sheet[role="dialog"]'))).toBe(true);
		await page.keyboard.press('End');
		await expect.poll(() => scrollTop(page)).toBe(dims.scroll - dims.client);
		await expect(page.getByRole('button', { name: 'Begin' })).toBeInViewport({ ratio: 1 });
		const canada = await page.locator('.sheet .canada').boundingBox();
		expect(canada!.y + canada!.height).toBeLessThanOrEqual(600);
		await page.waitForTimeout(400); // the scroll animation, as below
		await page.keyboard.press('Home');
		await expect.poll(() => scrollTop(page)).toBe(0);
	});

	test('the arrow keys, Space, and Page Down scroll the dialog, which is the element that has focus', async ({ page }) => {
		await visit(page);
		await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector('.sheet[role="dialog"]'))).toBe(true);
		for (const key of ['ArrowDown', 'Space', 'PageDown']) {
			// Let the scroll animation finish: a Home pressed in its last frames is lost (measured: it failed in sequence, passed alone).
			await page.waitForTimeout(400);
			await page.keyboard.press('Home');
			await expect.poll(() => scrollTop(page), { message: `Home returns to the top before ${key}` }).toBe(0);
			await page.keyboard.press(key);
			// To the bottom, not merely off the top: the browser animates the scroll, and a Home pressed mid-animation is lost.
			await expect.poll(() => scrollTop(page), { message: `${key} scrolls the sheet to its end` }).toBe(8);
		}
	});
});
