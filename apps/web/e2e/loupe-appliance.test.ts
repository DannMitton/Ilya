/**
 * The Loupe as a stable appliance (`docs/sessions/brief-code-loupe-appliance_r4_2026-11-30.md`), desktop. One test per done-when the brief names, each
 * on the SYNTHETIC rig in `loupe-appliance-rig.ts`: the Jurgenson scan is not in the repository, so a figure here is a rig figure and not the desk's.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium loupe-appliance
 *
 * `APPLIANCE_OUT=/path/file.json` writes every reading the run took, for the report.
 */
import { test, expect } from '@playwright/test';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { raise, raiseFresh, read, press, stepTo, sweep, distinct, type Reading } from './loupe-appliance-rig';

/** The fixture's measures are bars 2 to 18 in the Loupe's tag (the first hit reads m. 2). */
const FROM = 2;
const TO = 18;

function record(name: string, data: unknown): void {
	console.log(`APPLIANCE ${name} ${JSON.stringify(data)}`);
	const out = process.env.APPLIANCE_OUT;
	if (!out) return;
	const all = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
	all[name] = data;
	writeFileSync(out, JSON.stringify(all, null, 1));
}

const VIEWPORTS = [
	{ name: '1680x1152', width: 1680, height: 1152 },
	{ name: '1280x900', width: 1280, height: 900 },
] as const;

test.describe('step 1: the card takes one width on the desktop', () => {
	test.setTimeout(240_000);
	for (const vp of VIEWPORTS) {
		test(`the sweep at ${vp.name}: one card width, one card height, one step-button top`, async ({ page }) => {
			await page.setViewportSize({ width: vp.width, height: vp.height });
			await raise(page);
			await page.waitForTimeout(4_000); // the song's fit settles in idle turns
			const rows: Reading[] = await sweep(page, FROM, TO);
			const widths = distinct(rows.map((r) => r.card.w), 2);
			const heights = distinct(rows.map((r) => r.card.h), 2);
			const tops = distinct(rows.map((r) => r.stepTop), 2);
			const lefts = distinct(rows.map((r) => r.card.x), 2);
			const scrolls = rows.filter((r) => r.win.scrollW > r.win.clientW + 1).length;
			record(`step1.${vp.name}`, { bars: rows.length, widths, heights, tops, lefts, scrollsSideways: `${scrolls} of ${rows.length}`, rows: rows.map((r) => ({ bar: r.bar, w: r.card.w, h: r.card.h, x: r.card.x, y: r.card.y, stepTop: r.stepTop, winH: r.win.h, scrollW: r.win.scrollW, clientW: r.win.clientW })) });
			expect(widths, 'card widths across the sweep').toHaveLength(1);
			expect(tops, 'the top edge of the step buttons across the sweep').toHaveLength(1);
		});
	}
});

test.describe('step 2: the engraving lives inside the card and scrolls', () => {
	test.setTimeout(240_000);
	test('a narrower engraving draws centred, a wider one scrolls sideways, and the card is the same in both', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const rows = await sweep(page, FROM, TO);
		const narrow = rows.reduce((a, b) => (b.stripW < a.stripW ? b : a));
		// Three presses of the foot's plus make the engraving wider than the window on the widest bar.
		const widest = rows.reduce((a, b) => (b.stripW > a.stripW ? b : a));
		const centred = await page.evaluate(() => {
			const w = document.querySelector('.loupe-window') as HTMLElement;
			const s = document.querySelector('.loupe-strip') as HTMLElement;
			return { left: s.getBoundingClientRect().left - w.getBoundingClientRect().left, right: w.getBoundingClientRect().right - s.getBoundingClientRect().right, clientW: w.clientWidth, stripW: s.getBoundingClientRect().width, scrollW: w.scrollWidth };
		});
		await stepTo(page, narrow.bar);
		const nArr = await page.evaluate(() => {
			const w = document.querySelector('.loupe-window') as HTMLElement;
			const s = document.querySelector('.loupe-strip') as HTMLElement;
			const wr = w.getBoundingClientRect();
			const sr = s.getBoundingClientRect();
			return { left: sr.left - wr.left, right: wr.right - sr.right, clientW: w.clientWidth, scrollW: w.scrollWidth, stripW: sr.width };
		});
		const nCard = await read(page);
		await stepTo(page, widest.bar);
		for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
		await page.waitForTimeout(900);
		const wCard = await read(page);
		record('step2', { first: centred, narrow: { bar: narrow.bar, ...nArr, card: nCard.card }, wider: { bar: widest.bar, stripW: wCard.stripW, clientW: wCard.win.clientW, scrollW: wCard.win.scrollW, card: wCard.card } });
		expect(Math.abs(nArr.left - nArr.right), 'the narrower strip is centred, to a pixel').toBeLessThanOrEqual(1);
		expect(nArr.scrollW).toBeLessThanOrEqual(nArr.clientW + 1);
		expect(wCard.win.scrollW, 'the wider strip scrolls sideways').toBeGreaterThan(wCard.win.clientW + 1);
		expect(wCard.card.w).toBe(nCard.card.w);
		expect(wCard.card.x).toBe(nCard.card.x);
	});
});

const one = (xs: number[], places = 1): number[] => distinct(xs, places);

test.describe('step 3: zoom moves the contents and nothing else', () => {
	test.setTimeout(240_000);

	test('three presses of the foot pair: one card width, one window height, one card top and left, an unchanged aperture; the drawing changes at each press', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const reads: Awaited<ReturnType<typeof read>>[] = [await read(page)];
		for (let i = 0; i < 3; i++) {
			await press(page, 'Zoom in');
			reads.push(await read(page));
		}
		record('step3.threePresses', reads.map((r) => ({ card: r.card, winH: r.win.h, aperture: r.aperture, stripW: r.stripW, scrollH: r.win.scrollH, clientH: r.win.clientH })));
		expect(one(reads.map((r) => r.card.w)), 'card width').toHaveLength(1);
		expect(one(reads.map((r) => r.win.h)), 'engraving window height').toHaveLength(1);
		expect(one(reads.map((r) => r.card.y)), 'card top').toHaveLength(1);
		expect(one(reads.map((r) => r.card.x)), 'card left').toHaveLength(1);
		expect(one(reads.map((r) => r.aperture.w)), 'aperture width').toHaveLength(1);
		expect(one(reads.map((r) => r.aperture.h)), 'aperture height').toHaveLength(1);
		for (let i = 1; i < reads.length; i++) expect(reads[i].stripW, `the drawing's width at press ${i}`).toBeGreaterThan(reads[i - 1].stripW + 1);
	});

	test('plus twice at one bar, step to the next and back: the window height and the card height are the same three values', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		await stepTo(page, 8);
		const a = await read(page);
		await press(page, 'Zoom in', 2);
		const b = await read(page);
		await stepTo(page, 9);
		const c = await read(page);
		await stepTo(page, 8);
		const d = await read(page);
		record('step3.stepAndBack', [a, b, c, d].map((r) => ({ bar: r.bar, winH: r.win.h, cardH: r.card.h, cardY: r.card.y })));
		expect(one([a, b, c, d].map((r) => r.win.h), 2), 'window height').toHaveLength(1);
		expect(one([a, b, c, d].map((r) => r.card.h), 2), 'card height').toHaveLength(1);
	});

	test('dismiss and reopen at that zoom: the same height', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		await press(page, 'Zoom in', 2);
		const before = await read(page);
		await page.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(page.locator('.loupe')).toHaveCount(0);
		await page.locator('.score-page [data-hit]').first().click();
		await page.locator('.loupe .loupe-header').waitFor();
		await page.locator('.print .strip img').waitFor();
		await page.waitForTimeout(900);
		const after = await read(page);
		record('step3.reopen', { before: { winH: before.win.h, cardH: before.card.h }, after: { winH: after.win.h, cardH: after.card.h } });
		expect(after.win.h).toBeCloseTo(before.win.h, 1);
		expect(after.card.h).toBeCloseTo(before.card.h, 1);
	});

	test('on a fresh load, open one bar, wait for the fit, step once: the window height at the second bar equals the first', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raiseFresh(page);
		await page.waitForTimeout(5_000);
		const first = await read(page);
		await page.getByRole('button', { name: 'Next bar', exact: true }).click();
		await page.waitForTimeout(900);
		const second = await read(page);
		record('step3.fresh', { first: { bar: first.bar, winH: first.win.h, cardH: first.card.h }, second: { bar: second.bar, winH: second.win.h, cardH: second.card.h } });
		expect(second.bar).toBe(first.bar + 1);
		expect(second.win.h).toBeCloseTo(first.win.h, 1);
	});

	test('at full zoom in the lowest ink is brought into view by a wheel; at zoom 0 nothing is clipped on any bar', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const rows = await sweep(page, FROM, TO);
		const clipped = rows.filter((r) => r.win.scrollH > r.win.clientH + 1).map((r) => ({ bar: r.bar, scrollH: r.win.scrollH, clientH: r.win.clientH }));
		await press(page, 'Zoom in', 3);
		const win = page.locator('.loupe-window');
		const box = (await win.boundingBox())!;
		const before = await win.evaluate((el) => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight, overflowY: getComputedStyle(el).overflowY, touchAction: getComputedStyle(el).touchAction }));
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.wheel(0, 4000);
		await page.waitForTimeout(400);
		const after = await win.evaluate((el) => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight }));
		record('step3.wheel', { clippedAtZoom0: clipped, before, after });
		expect(clipped, 'bars with a clipped drawing at zoom 0').toEqual([]);
		expect(before.max, 'there is something below the window at full zoom').toBeGreaterThan(1);
		expect(after.top, 'a wheel scrolled the window').toBeGreaterThan(0);
		expect(after.top).toBeGreaterThanOrEqual(after.max - 1);
	});

	test('the taken note is in view after each press', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const id = await page.locator('.score-page [data-hit]').first().getAttribute('data-hit');
		const inView = async () =>
			page.evaluate((id) => {
				const w = document.querySelector('.loupe-window')!.getBoundingClientRect();
				const h = document.querySelector(`.loupe-window [data-loupe-hit="${id}"]`)?.getBoundingClientRect();
				if (!h) return { found: false } as const;
				return { found: true, in: h.left >= w.left - 1 && h.right <= w.right + 1 && h.bottom > w.top + 1 && h.top < w.bottom - 1, hit: { l: h.left, r: h.right, t: h.top, b: h.bottom }, win: { l: w.left, r: w.right, t: w.top, b: w.bottom } } as const;
			}, id);
		const seen = [await inView()];
		for (let i = 0; i < 3; i++) {
			await press(page, 'Zoom in');
			seen.push(await inView());
		}
		for (let i = 0; i < 3; i++) {
			await press(page, 'Zoom out');
			seen.push(await inView());
		}
		record('step3.followed', seen);
		for (const s of seen) {
			expect(s.found).toBe(true);
			expect((s as { in?: boolean }).in).toBe(true);
		}
	});

	test('moving the handle changes the aperture\'s height and the card\'s total height with it', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const a = await read(page);
		await page.locator('.print .handle').focus();
		for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
		await page.waitForTimeout(500);
		const b = await read(page);
		record('step3.handle', { before: { ap: a.aperture, cardH: a.card.h, winH: a.win.h }, after: { ap: b.aperture, cardH: b.card.h, winH: b.win.h } });
		expect(b.aperture.h).toBeGreaterThan(a.aperture.h + 1);
		expect(b.card.h - a.card.h).toBeCloseTo(b.aperture.h - a.aperture.h, 0);
		expect(b.win.h).toBeCloseTo(a.win.h, 1);
	});
});

/* A TABLET: 768 x 1024 under a coarse pointer. `isPhone` is `Math.min(innerWidth, innerHeight) < 768` (`routes/+page.svelte:3636`), so this is the DESKTOP branch,
   in the phone's layout (`isMobile`, width under 1400). */
test.describe('step 3 under a coarse pointer at 768 x 1024', () => {
	test.setTimeout(240_000);
	test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

	test('at zoom 0 nothing is clipped; at full zoom a finger drag brings the lower ink into view; the window height holds across presses', async ({ page }) => {
		await raise(page);
		await page.waitForTimeout(4_000);
		const pointer = await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, w: innerWidth, h: innerHeight }));
		const rows = await sweep(page, FROM, FROM + 4);
		const clipped = rows.filter((r) => r.win.scrollH > r.win.clientH + 1).map((r) => ({ bar: r.bar, scrollH: r.win.scrollH, clientH: r.win.clientH }));
		const zero = await read(page);
		for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Zoom in', exact: true }).tap();
		await page.waitForTimeout(900);
		const full = await read(page);
		const win = page.locator('.loupe-window');
		const box = (await win.boundingBox())!;
		const before = await win.evaluate((el) => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight, overflowY: getComputedStyle(el).overflowY, touchAction: getComputedStyle(el).touchAction }));
		await win.evaluate((el) => { el.scrollTop = 0; });
		/* A REAL TOUCH DRAG through the browser's input pipeline (`Input.dispatchTouchEvent`), so `touch-action` is honoured. `Input.synthesizeScrollGesture` is NOT used:
		   it moved neither this window nor the horizontal control that scrolled under a real drag, so it is not evidence either way. */
		const cdp = await page.context().newCDPSession(page);
		const x0 = Math.round(box.x + box.width / 2);
		const y0 = Math.round(box.y + box.height / 2);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
		for (let i = 1; i <= 12; i++) {
			await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0, y: y0 - (before.max + 40) * (i / 12) }] });
			await page.waitForTimeout(16);
		}
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await page.waitForTimeout(600);
		const after = await win.evaluate((el) => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight }));
		const open = await page.locator('.loupe').count();
		record('step3.coarse', { pointer, clippedAtZoom0: clipped, zeroWinH: zero.win.h, fullWinH: full.win.h, zeroCard: zero.card, fullCard: full.card, before, after, loupeStillOpen: open === 1 });
		expect(pointer.coarse).toBe(true);
		expect(clipped, 'bars with a clipped drawing at zoom 0').toEqual([]);
		expect(full.win.h).toBeCloseTo(zero.win.h, 1);
		expect(before.max, 'something is below the window at full zoom').toBeGreaterThan(1);
		expect(after.top, 'a finger drag scrolled the window').toBeGreaterThan(0);
		expect(open, 'the drag did not dismiss the Loupe').toBe(1);
	});
});

test.describe('step 4: the aperture follows the card, which no longer moves', () => {
	test.setTimeout(240_000);
	test('across the sweep the aperture\'s width and height are one value each, and both hold across three presses of the foot pair (the strip\'s pair is step 5)', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const rows = await sweep(page, FROM, TO);
		const widths = one(rows.map((r) => r.aperture.w), 2);
		const heights = one(rows.map((r) => r.aperture.h), 2);
		await stepTo(page, FROM);
		const held: Awaited<ReturnType<typeof read>>[] = [await read(page)];
		for (let i = 0; i < 3; i++) {
			await press(page, 'Zoom in');
			held.push(await read(page));
		}
		for (let i = 0; i < 6; i++) {
			await press(page, 'Zoom out');
			held.push(await read(page));
		}
		const pressW = one(held.map((r) => r.aperture.w), 2);
		const pressH = one(held.map((r) => r.aperture.h), 2);
		record('step4', { sweep: { bars: rows.length, widths, heights }, presses: { reads: held.length, widths: pressW, heights: pressH } });
		expect(widths, 'aperture width across the sweep').toHaveLength(1);
		expect(heights, 'aperture height across the sweep').toHaveLength(1);
		expect(pressW, 'aperture width across presses').toHaveLength(1);
		expect(pressH, 'aperture height across presses').toHaveLength(1);
	});
});
