/**
 * The appliance lane does not change the phone (`docs/sessions/brief-code-loupe-appliance_r4_2026-11-30.md`, "The phone, named rather than assumed"). At 390 x 844 on real touch:
 * the row holds its two text glyphs and no zoom pair; `.loupe-window` keeps `overflow-y: hidden` and `touch-action: pan-x`; the dismiss swipe still closes the Loupe; and a press of
 * the foot plus changes the print's drawn width, the engraving window's height, and the card's width. The scan is the SYNTHETIC rig (`e2e/loupe-appliance-rig.ts`), so these are rig figures.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=phone loupe-appliance-phone
 */
import { test, expect, type Page } from '@playwright/test';
import { FIXTURE, attachScan } from '../e2e/loupe-appliance-rig';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';

function record(name: string, data: unknown): void {
	console.log(`APPLIANCE ${name} ${JSON.stringify(data)}`);
	const out = process.env.APPLIANCE_OUT;
	if (!out) return;
	const all = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
	all[name] = data;
	writeFileSync(out, JSON.stringify(all, null, 1));
}

async function raise(page: Page) {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).tap();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().tap();
	const hit = page.locator('.score-page [data-hit]').first();
	await hit.scrollIntoViewIfNeeded();
	await hit.tap();
	await page.locator('.loupe .loupe-header').waitFor();
	await attachScan(page);
	await page.getByRole('button', { name: 'Close', exact: true }).tap();
	await expect(page.locator('.loupe')).toHaveCount(0);
	await hit.tap();
	await page.locator('.loupe .loupe-header').waitFor();
	await page.locator('.print .strip img').waitFor();
	await page.waitForTimeout(900);
}

const reading = (page: Page) =>
	page.evaluate(() => {
		const win = document.querySelector('.loupe-window') as HTMLElement;
		const cs = getComputedStyle(win);
		return {
			imgW: document.querySelector('.print .strip img')!.getBoundingClientRect().width,
			winH: win.getBoundingClientRect().height,
			cardW: document.querySelector('.loupe')!.getBoundingClientRect().width,
			overflowY: cs.overflowY,
			touchAction: cs.touchAction,
		};
	});

test.describe('the appliance lane leaves the phone as it was', () => {
	test.setTimeout(180_000);

	test('the row keeps its two text glyphs and no zoom pair; the window keeps overflow-y hidden and pan-x', async ({ page }) => {
		await raise(page);
		const row = await page.evaluate(() => {
			const bs = [...document.querySelectorAll('.print .row > button')].map((b) => ({ label: b.getAttribute('aria-label'), text: (b.textContent ?? '').trim(), svg: !!b.querySelector('svg'), zoom: b.hasAttribute('data-print-zoom') }));
			return { bs, desk: document.querySelector('.print .row')!.classList.contains('desk') };
		});
		const r = await reading(page);
		record('phone.row', { row, window: { overflowY: r.overflowY, touchAction: r.touchAction } });
		expect(row.bs.map((b) => b.text)).toEqual(['‹', '›']);
		expect(row.bs.some((b) => b.svg || b.zoom)).toBe(false);
		expect(row.desk).toBe(false);
		expect(r.overflowY).toBe('hidden');
		expect(r.touchAction).toBe('pan-x');
	});

	/* THE PHONE SEQUENCE (step 6 of the appliance lane): foot minus, minus, then plus four times. On this rig the print opens at the scan's own pixels (3598) and the card at the phone's
	   cap, so a plus first has nowhere to go, then the zoom climbs back through 1 and past it. The expected figures are what the `0e2d6b35` source gives, read from the lane report. */
	test('foot minus, minus, then plus four times: the print, the window and the card follow the Loupe\'s zoom as before, and the card stays at the phone\'s cap', async ({ page }) => {
		await raise(page);
		const seen = [await reading(page)];
		for (const name of ['Zoom out', 'Zoom out', 'Zoom in', 'Zoom in', 'Zoom in', 'Zoom in']) {
			await page.getByRole('button', { name, exact: true }).tap();
			await page.waitForTimeout(900);
			seen.push(await reading(page));
		}
		record('phone.sequence', seen);
		const imgW = [3598, 2878.39, 2302.72, 2878.39, 3598, 3598, 3598];
		const winH = [102.17, 81.73, 65.39, 81.73, 102.17, 127.72, 159.64];
		seen.forEach((r, i) => {
			expect(r.imgW, `the print's drawn width at reading ${i}`).toBeCloseTo(imgW[i], 0);
			expect(r.winH, `the engraving window's height at reading ${i}`).toBeCloseTo(winH[i], 0);
			expect(r.cardW, `the card's width at reading ${i}`).toBeCloseTo(299.25, 1);
		});
	});

	test('the dismiss swipe still closes the Loupe', async ({ page }) => {
		await raise(page);
		const tag = (await page.locator('.loupe-tag').boundingBox())!;
		const from = { x: Math.round(tag.x + 40), y: Math.round(tag.y + tag.height / 2) };
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
		for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x, y: from.y + (220 * i) / 12 }] });
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await page.waitForTimeout(800);
		const open = await page.locator('.loupe').count();
		record('phone.swipe', { loupeCountAfter: open });
		expect(open).toBe(0);
	});
});
