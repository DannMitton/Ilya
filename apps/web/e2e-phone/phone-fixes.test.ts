/**
 * LANE 148, THE PHONE FIXES FOR 2027a (Dann 2026-12-14), at 390 by 844, touch, in English and in French. Desktop and tablet are in
 * `e2e/phone-fixes-desk.test.ts`.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone phone-fixes
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const POEM = 'Средь шумного бала, случайно,\nВ тревоге мирской суеты';
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
const W = { en: { text: 'Text', notice: 'or turn your phone sideways', page: 'Page layout', door: 'Open VOICE', reason: 'on this phone' }, fr: { text: 'Texte', notice: 'ou tournez votre téléphone à l’horizontale', page: 'Mise en page', door: 'Ouvrir VOIX', reason: 'sur ce téléphone' } };

async function open(page: Page, lang: 'en' | 'fr', declined = true) {
	await page.addInitScript(([l, d]) => { localStorage.setItem('ilya:language', l); if (d) localStorage.setItem('ilya:installDeclinedAt', new Date().toISOString()); }, [lang, declined] as const);
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').click();
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
async function paste(page: Page, text: string) {
	await page.evaluate((t) => navigator.clipboard.writeText(t), text);
	await page.locator('textarea.text-input').focus();
	await page.keyboard.press('ControlOrMeta+V');
}
/** What is on top at an element's centre is the element itself (or inside it). */
const onTop = (page: Page, sel: string) => page.evaluate((s) => { const el = document.querySelector(s)!; const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!top && (top === el || el.contains(top)); }, sel);

for (const lang of ['en', 'fr'] as const) {
	test.describe(lang, () => {
		test('fixes 1 and 2: the pull names the tab; a paste closes CONTROLS and TEXT opens in the reading view; the page is one tap away', async ({ page }) => {
			test.setTimeout(120_000);
			await open(page, lang);
			await expect(page.locator('.drawer-pull')).toHaveText(new RegExp(W[lang].text));
			await paste(page, POEM);
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
			await expect(page.locator('.stage-aid .aid-sideways')).toHaveText(W[lang].notice, { timeout: 45_000 });
			await expect(page.locator('.aid-return'), 'the band is named THE PAGE alone').toHaveAccessibleName(W[lang].page);
			await expect(page.locator('.aid-return')).toHaveAccessibleDescription(W[lang].notice);
			await expect(page.locator('.stage-page')).toHaveAttribute('inert', '');
			await page.locator('.aid-return').click();
			await expect(page.locator('.stage-aid')).toHaveAttribute('inert', '');
			await expect(page.locator('.stage-page')).not.toHaveAttribute('inert', '');
		});

		test('fix 1: typing does not close CONTROLS', async ({ page }) => {
			await open(page, lang);
			await page.locator('textarea.text-input').pressSequentially('Средь');
			await page.waitForTimeout(1000);
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'true');
		});

		test('fix 1: a score read closes CONTROLS', async ({ page }) => {
			test.setTimeout(120_000);
			await open(page, lang);
			await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
			await expect(page.locator('.receipt-score')).toBeAttached({ timeout: 30_000 });
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
		});

		test('fix 3: the install banner waits for the first success, then stands clear of the pull and PRINT, with the phone line and a plain name', async ({ page }) => {
			test.setTimeout(120_000);
			await page.clock.install();
			await open(page, lang, false);
			await page.evaluate(() => { const e = new Event('beforeinstallprompt') as Event & Record<string, unknown>; e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed', platform: '' }); window.dispatchEvent(e); });
			await page.clock.runFor(20_000);
			await expect(page.locator('.install-prompt')).toHaveCount(0);
			await paste(page, POEM);
			await expect(page.locator('.stage-aid .aid-line').first()).toBeAttached({ timeout: 45_000 });
			await page.clock.runFor(9_000);
			await expect(page.locator('.install-prompt')).toBeVisible();
			await expect(page.locator('.install-prompt')).toContainText(W[lang].reason);
			expect(await page.locator('.install-prompt').getAttribute('aria-label')).not.toContain('<');
			expect(await onTop(page, '.drawer-pull'), 'the pull, drawer down').toBe(true);
			await page.locator('.aid-return').click();
			expect(await onTop(page, '.sheet-print-btn'), 'PRINT').toBe(true);
			await page.locator('.drawer-pull').click();
			expect(await onTop(page, '.drawer-pull'), 'the pull, drawer up').toBe(true);
		});

		test('lane 158: the install banner never rises over typing, and waits until CONTROLS is down', async ({ page }) => {
			test.setTimeout(120_000);
			await page.clock.install();
			await open(page, lang, false);
			await page.evaluate(() => { const e = new Event('beforeinstallprompt') as Event & Record<string, unknown>; e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed', platform: '' }); window.dispatchEvent(e); });
			await page.locator('textarea.text-input').pressSequentially('Средь шумного бала');
			await expect(page.locator('.stage-aid .aid-line').first()).toBeAttached({ timeout: 45_000 });
			await page.clock.runFor(20_000);
			await expect(page.locator('.install-prompt'), 'not while the field has focus').toHaveCount(0);
			await page.locator('textarea.text-input').blur();
			await page.clock.runFor(5_000);
			await expect(page.locator('.install-prompt'), 'not while CONTROLS is up').toHaveCount(0);
			await page.locator('.drawer-pull').click();
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
			await page.clock.runFor(2_000);
			await expect(page.locator('.install-prompt')).toBeVisible();
			await page.locator('.drawer-pull').click();
			await expect(page.locator('.install-prompt'), 'steps aside when CONTROLS rises').toHaveCount(0);
		});

		test('lane 158: the chosen view is kept across visits; sideways shows the page; the way back is at the top', async ({ page }) => {
			test.setTimeout(120_000);
			await open(page, lang);
			await paste(page, POEM);
			await expect(page.locator('.stage-aid .aid-line').first()).toBeAttached({ timeout: 45_000 });
			await page.locator('.aid-return').click();
			await page.waitForTimeout(3000); // the song's save settles before the visit ends
			await page.reload();
			await expect(page.locator('.portrait-action')).toBeVisible({ timeout: 45_000 });
			await expect(page.locator('.stage-page')).not.toHaveAttribute('inert', '');
			const back = await page.locator('.portrait-action').boundingBox();
			expect(back!.y + back!.height, 'the way back is on screen').toBeLessThan(page.viewportSize()!.height);
			await page.locator('.portrait-action').click();
			await expect(page.locator('.stage-page')).toHaveAttribute('inert', '');
			await page.setViewportSize({ width: 844, height: 390 });
			await expect(page.locator('.stage-aid')).toHaveAttribute('inert', '');
			await page.setViewportSize({ width: 390, height: 844 });
			await expect(page.locator('.stage-page')).toHaveAttribute('inert', '');
		});

		test('fix 5: Back lowers the drawer and returns from GUIDE to the tab left, inside Ilya', async ({ page }) => {
			await open(page, lang);
			await page.goBack();
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
			expect(page.url()).toMatch(/localhost:5173\/?/);
			await page.locator('#tab-markup').click();
			await page.locator('#tab-guide').click();
			await page.goBack();
			await expect(page.locator('#tab-markup')).toHaveAttribute('aria-selected', 'true');
		});

		test('fix 6: tabs, LEARN, GUIDE, and the language pill take a 44 px tap', async ({ page }) => {
			await open(page, lang);
			await page.locator('.drawer-pull').click();
			for (const sel of ['#tab-text', '#tab-guide', '#tab-learn', '.lang-pill']) {
				const ok = await page.evaluate((s) => { const el = document.querySelector(s)!; const r = el.getBoundingClientRect(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const own = (x: number, y: number) => { const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)); }; return own(cx, cy - 21) && own(cx, cy + 21) && own(cx - Math.max(21, r.width / 2 - 1), cy) && own(cx + Math.max(21, r.width / 2 - 1), cy); }, sel);
				expect(ok, sel).toBe(true);
			}
		});

		test('fixes 4 and 9: the clef chooser sits in the page flow; empty INSIGHTS offers VOICE', async ({ page }) => {
			test.setTimeout(120_000);
			await open(page, lang);
			await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
			await expect(page.locator('.receipt-score')).toBeAttached({ timeout: 30_000 });
			await page.locator('#tab-markup').click();
			const chip = page.locator('[data-clef-chip]');
			await expect(chip).toBeVisible({ timeout: 20_000 });
			const [c, tabs, sheet] = await Promise.all([chip.boundingBox(), page.locator('.desk-head').boundingBox(), page.locator('.score-page').first().boundingBox()]);
			expect(c!.y, 'under the tabs').toBeGreaterThanOrEqual(tabs!.y + tabs!.height - 1);
			expect(c!.y + c!.height, 'above the page').toBeLessThanOrEqual(sheet!.y + 1);
			expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-clef-chip]')!).position)).toBe('static');
			await page.locator('#tab-insights').click();
			const doors = page.locator('button.voice-door', { hasText: W[lang].door });
			await expect(doors.first()).toBeAttached({ timeout: 20_000 });
			for (const d of await doors.all()) { const b = await d.boundingBox(); if (b && b.x >= 0 && b.x < 390) { await d.click(); break; } }
			await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'true');
			await expect(page.locator('.wizard-phase')).toHaveCount(0); // the band, never the takeover
		});

		test('fix 7: a browser that prefers French opens in French on a first visit; a saved choice wins', async ({ browser }) => {
			const ctx = await browser.newContext({ locale: lang === 'fr' ? 'fr-CA' : 'en-CA', viewport: { width: 390, height: 844 }, storageState: { cookies: [], origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'ilya:welcomeSeen', value: '1' }] }] } });
			const p = await ctx.newPage();
			await p.goto('http://localhost:5173/');
			await expect(p.locator('html')).toHaveAttribute('lang', lang, { timeout: 30_000 });
			await p.evaluate((l) => localStorage.setItem('ilya:language', l === 'fr' ? 'en' : 'fr'), lang);
			await p.reload();
			await expect(p.locator('html')).toHaveAttribute('lang', lang === 'fr' ? 'en' : 'fr', { timeout: 30_000 });
			expect(await p.evaluate(() => localStorage.getItem('ilya:language'))).toBe(lang === 'fr' ? 'en' : 'fr');
			await ctx.close();
		});
	});
}
