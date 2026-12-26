/**
 * Lane 212 (2026-12-25): Report takes a screenshot for the singer in Chrome and Edge on a computer. The capture here is
 * the browser's REAL one: the two flags stand in for the singer's Allow, and nothing is stubbed on that path. What this
 * cannot reach is the browser's own question, a real mail app, and macOS.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium report-screenshot
 */
import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const EXECUTABLE = process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {};
test.use({
	launchOptions: { ...EXECUTABLE, args: ['--auto-select-tab-capture-source-by-title=Ilya', '--use-fake-ui-for-media-stream'] },
});

const POEM = 'Средь шумного бала\nслучайно блорфа тайна';
const FLAG = 'ilya:reportScreenshotAllowed';

test.beforeEach(async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('textarea.text-input').fill(POEM);
	await page.locator('.paper-container [data-word-index="0-1"]').click();
	// Every mailto: press is counted and stopped, so no test can open a mail app.
	await page.evaluate(() => {
		const w = window as unknown as { mails: string[] };
		w.mails = [];
		window.addEventListener('click', (e) => {
			const a = (e.target as Element).closest?.('a[href^="mailto:"]') as HTMLAnchorElement | null;
			if (a && !e.defaultPrevented) {
				w.mails.push(a.href);
				e.preventDefault();
			}
		});
	});
});

const report = (page: Page) => page.locator('button[data-report="word"]');
const thumb = (page: Page) => page.locator('[data-report-picture-thumb]');
const mails = (page: Page) => page.evaluate(() => (window as unknown as { mails: string[] }).mails);

async function takeOne(page: Page) {
	await report(page).click();
	await page.getByRole('button', { name: 'Take a screenshot' }).click();
	await expect(thumb(page)).toBeVisible();
}

/** The mean difference per channel, 0 to 255, between the picture in the panel and a screenshot of the page. */
async function difference(page: Page, reference: Buffer) {
	return page.evaluate(async (ref) => {
		const pixels = async (src: string) => {
			const img = new Image();
			img.src = src;
			await img.decode();
			const c = new OffscreenCanvas(720, 450);
			const pen = c.getContext('2d')!;
			pen.drawImage(img, 0, 0, 720, 450);
			return { data: pen.getImageData(0, 0, 720, 450).data, width: img.naturalWidth, height: img.naturalHeight };
		};
		const a = await pixels(document.querySelector<HTMLImageElement>('[data-report-picture-thumb] img')!.src);
		const b = await pixels(ref);
		let sum = 0;
		for (let i = 0; i < a.data.length; i++) sum += Math.abs(a.data[i] - b.data[i]);
		return { mean: sum / a.data.length, width: a.width, height: a.height };
	}, `data:image/png;base64,${reference.toString('base64')}`);
}

test('the picture is the page as the singer saw it, without the Report panel', async ({ page }) => {
	const before = await page.screenshot();
	await report(page).click();
	const withPanel = await page.screenshot();
	await expect(page.locator('[data-report-picture-offer]')).toContainText('please choose Allow');
	await page.getByRole('button', { name: 'Take a screenshot' }).click();
	await expect(thumb(page)).toBeFocused();
	const same = await difference(page, before);
	expect([same.width, same.height]).toEqual([1440, 900]);
	expect(same.mean).toBeLessThan(4);
	expect((await difference(page, withPanel)).mean).toBeGreaterThan(20);
	await expect(page.locator('.report-overlay')).toHaveCSS('opacity', '1');
	await page.screenshot({ path: test.info().outputPath('taken.png') });
});

test('Remove takes the picture away, and nothing of it reaches the clipboard or the email', async ({ page }) => {
	await page.evaluate(() => navigator.clipboard.writeText('before'));
	await takeOne(page);
	await page.getByRole('button', { name: 'Remove' }).click();
	await expect(page.locator('[data-report-picture]')).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Take a screenshot' })).toBeFocused();
	await page.locator('a[data-report-send]').click();
	expect(await mails(page)).toHaveLength(1);
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('before');
});

test('Open in email copies the picture first, then opens the same addressed email once', async ({ page }) => {
	await takeOne(page);
	await page.getByLabel('Your message').fill('Hello');
	// Two fast presses, as a double click makes: still one email.
	await page.locator('a[data-report-send]').dblclick({ delay: 0 });
	await expect(page.locator('[data-report-status]')).toHaveText('Your screenshot is on your clipboard. Please paste it into your email.');
	const sent = await mails(page);
	expect(sent).toHaveLength(1);
	expect(sent[0].startsWith('mailto:ilya.feedback@proton.me?subject=')).toBe(true);
	expect(decodeURIComponent(sent[0])).toContain('Hello');
	expect(await page.evaluate(async () => (await navigator.clipboard.read())[0].types)).toEqual(['image/png']);
	await page.getByRole('button', { name: 'Remove' }).click();
	await expect(page.locator('[data-report-status]')).toHaveText('');
});

test('when the browser blocks the copy, the email still opens and the panel points to the file', async ({ page }) => {
	await takeOne(page);
	await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { write: () => Promise.reject(new Error('blocked')) }, configurable: true }));
	await page.locator('a[data-report-send]').click();
	await expect(page.locator('[data-report-status]')).toContainText('Please choose Save as a file');
	expect(await mails(page)).toHaveLength(1);
	const download = page.waitForEvent('download');
	await page.getByRole('link', { name: 'Save as a file' }).click();
	expect((await download).suggestedFilename()).toMatch(/^ilya-report-\d{4}-\d\d-\d\d-\d{4}\.png$/);
});

test('Copy report with a picture says how to send the picture too', async ({ page }) => {
	await takeOne(page);
	await page.getByRole('button', { name: 'Copy report' }).click();
	await expect(page.locator('[data-report-status]')).toHaveText(
		'Report copied. Paste it into a new email to ilya.feedback@proton.me. To send the screenshot too, please choose Save as a file, then attach the file to your email.',
	);
});

test('a message too long for the email link sends the singer to the file, not to Open in email', async ({ page }) => {
	await takeOne(page);
	await page.getByLabel('Your message').fill('ж'.repeat(400));
	await expect(page.locator('button[data-report-send]')).toBeDisabled();
	await expect(page.locator('[data-report-picture]')).toContainText('choose Save as a file');
	await expect(page.locator('[data-report-picture]')).not.toContainText('Open in email');
});

test('the full-size view keeps Tab inside, and Escape closes it before the panel', async ({ page }) => {
	await takeOne(page);
	await thumb(page).click();
	const large = page.locator('[data-report-picture-large]');
	await expect(page.getByRole('button', { name: 'Back to your report' })).toBeFocused();
	const shown = (await large.locator('img').boundingBox())!;
	expect(shown.width).toBeGreaterThan(1300);
	await page.screenshot({ path: test.info().outputPath('large.png') });
	for (let i = 0; i < 5; i++) {
		await page.keyboard.press('Tab');
		expect(await large.evaluate((d) => d.contains(document.activeElement))).toBe(true);
	}
	await page.keyboard.press('Escape');
	await expect(large).toHaveCount(0);
	await expect(thumb(page)).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('once allowed, Report takes the screenshot itself; focus stays in the writing box', async ({ page }) => {
	await takeOne(page);
	await page.getByRole('button', { name: 'Close' }).click();
	await report(page).click();
	await expect(thumb(page)).toBeVisible();
	await expect(page.getByLabel('Your message')).toBeFocused();
});

test('a Cancel leaves the report whole, and the next Report explains again before it asks', async ({ page }) => {
	await page.evaluate((flag) => {
		localStorage.setItem(flag, '1');
		navigator.mediaDevices.getDisplayMedia = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
	}, FLAG);
	await report(page).click();
	await expect(page.getByRole('button', { name: 'Take a screenshot' })).toBeVisible();
	await expect.poll(() => page.evaluate((flag) => localStorage.getItem(flag), FLAG)).toBeNull();
	await expect(page.locator('a[data-report-send]')).toBeVisible();
	await expect(page.locator('.report-overlay')).toHaveCSS('opacity', '1');
});

test('a whole screen or window is never kept, and sharing stops', async ({ page }) => {
	await page.evaluate(() => {
		const real = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
		navigator.mediaDevices.getDisplayMedia = async (o) => {
			const s = await real(o);
			const track = s.getVideoTracks()[0];
			(window as unknown as { track: MediaStreamTrack }).track = track;
			track.getSettings = () => ({ displaySurface: 'monitor' });
			return s;
		};
	});
	await report(page).click();
	await page.getByRole('button', { name: 'Take a screenshot' }).click();
	await expect(page.locator('[data-report-screenshot]')).toBeVisible();
	await expect(page.locator('[data-report-picture]')).toHaveCount(0);
	expect(await page.evaluate(() => (window as unknown as { track: MediaStreamTrack }).track.readyState)).toBe('ended');
});

test('in French, the screenshot speaks French', async ({ page }) => {
	await page.getByRole('button', { name: /Français/ }).first().click();
	await report(page).click();
	await page.getByRole('button', { name: 'Prendre une capture d’écran' }).click();
	await expect(thumb(page)).toBeVisible();
	await expect(page.locator('[data-report-picture-remove]')).toBeVisible();
	await page.screenshot({ path: test.info().outputPath('taken-fr.png') });
});
