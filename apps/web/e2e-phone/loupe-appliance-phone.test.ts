/**
 * The Loupe's foot pair on the phone (`docs/sessions/brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md`, step 7; first written for `brief-code-loupe-appliance_r4_2026-11-30.md`). At 390 x 844 on real touch:
 * the row holds its two text glyphs and no zoom pair; `.loupe-window` keeps `overflow-y: hidden` and `touch-action: pan-x`; the dismiss swipe still closes the Loupe; and the foot pair,
 * present only where there is a scan (Dann 2026-12-02 23:35, `OPEN.md:5544`), drives the PRINT and never the engraving: a press changes the print's drawn width and nothing about the
 * engraving's strip or window, and the pair goes grey where the print can go no further. The scan is the SYNTHETIC rig (`e2e/loupe-appliance-rig.ts`), so these are rig figures.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=phone loupe-appliance-phone
 */
import { test, expect, type Page } from '@playwright/test';
import { FIXTURE, attachScan, footPair } from '../e2e/loupe-appliance-rig';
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

/** The engraving window's height at every reading, CSS pixels. NOT DERIVED: taken from a run on 2026-12-03 (A4 step 7).
 *  IT IS A MACHINE'S FIGURE, NOT THE SONG'S (lane 174). The height is the page's ink band at the page's scale (`pageMetrics`, `loupe-ink.ts`), and the band
 *  reads the rendered text's own ink, so it moves with the machine's fonts: 102.125 in the cloud lanes' Linux Chromium, 100.5625 on Dann's iMac (the desk,
 *  every run since 2026-12-04, `review-fable-lane104-as-built_r1_2026-12-04.md` N8). What done-when 11 asks is that the height HOLDS across the pair's presses,
 *  so each reading is held to reading 0 to a tenth of a pixel; this figure only guards against a window gone far from the rig's size. */
const WIN_H = 102.17;
const WIN_H_BAND = 2.5;

const reading = (page: Page) =>
	page.evaluate(() => {
		const win = document.querySelector('.loupe-window') as HTMLElement;
		const cs = getComputedStyle(win);
		return {
			imgW: document.querySelector('.print .strip img')!.getBoundingClientRect().width,
			winH: win.getBoundingClientRect().height,
			cardW: document.querySelector('.loupe')!.getBoundingClientRect().width,
			stripW: document.querySelector('.loupe-strip')!.getBoundingClientRect().width,
			overflowY: cs.overflowY,
			touchAction: cs.touchAction,
		};
	});

test.describe('the phone: the foot pair drives the print and never the engraving', () => {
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

	/* THE PHONE SEQUENCE: foot minus, minus, then plus twice. On this rig the print opens at the scan's own pixels (1759 wide, since lane 176 draws it at no more than INK_LONG_SIDE), so a plus first has nowhere to go (done-when 13). The ENGRAVING does not
	   follow the pair any more (Dann 2026-12-01 18:54): its strip and its window hold one figure at every reading (done-when 11). Readings 5 and 6 of the old sequence pressed a plus that is now grey,
	   and are replaced by the grey assertions in the next tests. The window height below is NOT DERIVED: it was taken from a run on 2026-12-03. */
	test('foot minus, minus, then plus twice: the print follows the pair, the engraving holds one width and one height, and the card stays at the phone\'s cap', async ({ page }) => {
		await raise(page);
		const seen = [await reading(page)];
		for (const name of ['Zoom out', 'Zoom out', 'Zoom in', 'Zoom in']) {
			await page.getByRole('button', { name, exact: true }).tap();
			await page.waitForTimeout(900);
			seen.push(await reading(page));
		}
		record('phone.sequence', seen);
		const imgW = [1, 1 / 1.25, 1 / 1.25 ** 2, 1 / 1.25, 1].map((zoom) => 1759 * zoom);
		seen.forEach((r, i) => {
			expect(r.imgW, `the print's drawn width at reading ${i}`).toBeCloseTo(imgW[i], 0);
			expect(Math.abs(r.winH - WIN_H), `the engraving window's height at reading ${i} is near the rig's size`).toBeLessThanOrEqual(WIN_H_BAND);
			expect(r.winH, `the engraving window's height at reading ${i} holds reading 0's`).toBeCloseTo(seen[0].winH, 1);
			expect(r.stripW, `the engraving strip's width at reading ${i}`).toBeCloseTo(seen[0].stripW, 1);
			expect(r.cardW, `the card's width at reading ${i}`).toBeCloseTo(299.25, 1);
		});
	});

	test('the foot pair is ABSENT where there is no scan, and present with two buttons once there is one', async ({ page }) => {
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
		const without = await footPair(page).count();
		await attachScan(page);
		await page.getByRole('button', { name: 'Close', exact: true }).tap();
		await expect(page.locator('.loupe')).toHaveCount(0);
		await hit.tap();
		await page.locator('.loupe .loupe-header').waitFor();
		await page.locator('.print .strip img').waitFor();
		await page.waitForTimeout(600);
		const withScan = await footPair(page).count();
		record('phone.footPairScanGate', { without, withScan });
		expect(without, 'isPhone true and no scan').toBe(0);
		expect(withScan, 'isPhone true with a scan').toBe(2);
	});

	/* DONE-WHEN 13, the four grey assertions. The third has the print's own range in it: a grey that ignored her pinch would pass the first two. */
	test('the pair goes grey: the plus at the clamp, the minus at step -3, and the plus after two minus presses and one tap on the aperture', async ({ page }) => {
		await raise(page);
		const minus = page.getByRole('button', { name: 'Zoom out', exact: true });
		const plus = page.getByRole('button', { name: 'Zoom in', exact: true });
		const atClamp = { plus: await plus.isDisabled(), minus: await minus.isDisabled() };
		expect(atClamp, 'at the clamp the plus is disabled and the minus enabled').toEqual({ plus: true, minus: false });
		for (let i = 0; i < 3; i++) {
			await minus.tap();
			await page.waitForTimeout(700);
		}
		const atFloorStep = { minus: await minus.isDisabled(), plus: await plus.isDisabled() };
		expect(atFloorStep.minus, 'at step -3 the minus is disabled').toBe(true);
		expect(atFloorStep.plus, 'and the plus is live').toBe(false);
		await plus.tap();
		await page.waitForTimeout(700);
		await plus.tap();
		await page.waitForTimeout(700);
		await plus.tap();
		await page.waitForTimeout(700);
		expect(await plus.isDisabled(), 'back at step 0 the print is at its own pixels, so the plus is disabled').toBe(true);
		await minus.tap();
		await minus.tap();
		await page.waitForTimeout(700);
		expect(await plus.isDisabled(), 'at step -2 the plus is live').toBe(false);
		await page.locator('.print .strip').tap({ position: { x: 100, y: 40 } });
		await page.waitForTimeout(700);
		const afterTap = { plus: await plus.isDisabled(), minus: await minus.isDisabled(), imgW: (await reading(page)).imgW };
		record('phone.grey', { atClamp, atFloorStep, afterTap });
		expect(afterTap.plus, 'after two minus presses and one tap the print is at its own pixels and the plus is disabled').toBe(true);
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
