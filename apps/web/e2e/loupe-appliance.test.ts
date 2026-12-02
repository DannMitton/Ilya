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
import { raise, raiseFresh, read, press, stepTo, sweep, distinct, WIDEST_BAR, NARROWEST_BAR, MID_BAR, PAGE_W, SPAN_OF, SPACE, PAGE_H, type Reading } from './loupe-appliance-rig';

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
			expect(heights, 'card heights across the sweep').toHaveLength(1);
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

	/* AT 800 x 800 so that the song's fit is below 1 (the room is narrower than the widest strip), which is the case the brief's mechanism is for. At 1680 x 1152 the fit is 1
	   on this fixture and this test could not fail. The window changes ONCE after open, when the fit settles; the next bar equals that; a foot press does not move it. */
	test('on a fresh load at 800 x 800 the window height changes once when the fit settles, the next bar equals it, and a zoom press does not change it', async ({ page }) => {
		await page.setViewportSize({ width: 800, height: 800 });
		await raiseFresh(page);
		const atOpen = (await read(page)).win.h;
		let settled = atOpen;
		const t0 = Date.now();
		while (Math.abs(settled - atOpen) < 0.5 && Date.now() - t0 < 10_000) {
			await page.waitForTimeout(250);
			settled = (await read(page)).win.h;
		}
		const settledAfterMs = Date.now() - t0;
		await page.waitForTimeout(1_500);
		const stable = (await read(page)).win.h;
		await page.getByRole('button', { name: 'Next bar', exact: true }).click();
		await page.waitForTimeout(900);
		const second = await read(page);
		await press(page, 'Zoom in');
		const pressed = await read(page);
		record('step3.fresh800', { atOpen, settled, settledAfterMs, stable, nextBar: { bar: second.bar, winH: second.win.h }, afterFootPlus: pressed.win.h });
		expect(Math.abs(settled - atOpen), 'the window changed once after open').toBeGreaterThan(0.5);
		expect(stable, 'and stayed where it settled').toBeCloseTo(settled, 1);
		expect(second.win.h, 'the next bar equals it').toBeCloseTo(settled, 1);
		expect(pressed.win.h, 'a zoom press does not change it').toBeCloseTo(settled, 1);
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
	test('across the sweep the aperture\'s width and height are one value each, and both hold across presses of the foot pair and of the strip\'s pair', async ({ page }) => {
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
		/* The strip's own pair: three presses of the minus. */
		for (let i = 0; i < 3; i++) {
			await stripBtn(page, MINUS).click();
			await page.waitForTimeout(300);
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


/* ── STEP 5, the navigation strip ──────────────────────────────────────────────────────────────────────────────────────────────────────── */
const MINUS = 'Show more of the print';
const PLUS = 'Show the print closer';
/** The print's scale, CSS pixels per scan pixel, as drawn. */
const scaleOf = (r: Reading): number => r.imgW / PAGE_W;
const stripBtn = (page: import('@playwright/test').Page, name: string) => page.getByRole('button', { name, exact: true });

/** What `apertureScale` answers for a bar at zoom 1 and no pinch: the span fitted to the aperture's CLIENT width (what `bind:clientWidth` gives it), never under the floor, never over 1 (`loupe-print.svelte.ts`). */
const fitted = (bar: number, apertureClientW: number): number => {
	const span = (SPAN_OF[bar] ?? NaN) * PAGE_W;
	const floor = 18 / (1.59 * SPACE * PAGE_H);
	return Math.min(1, Math.max(Math.min(1, apertureClientW / span), floor));
};

test.describe('step 5: the navigation strip on the desktop', () => {
	test.setTimeout(300_000);

	test('four buttons in one row under the aperture, flush to its edges, the chevron as the 10 x 10 polyline, every box 32 x 32', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(2_000);
		const m = await page.evaluate(() => {
			const ap = document.querySelector('.print .strip')!.getBoundingClientRect();
			const row = document.querySelector('.print .row')!.getBoundingClientRect();
			const bs = [...document.querySelectorAll('.print .row > button')].map((b) => {
				const r = b.getBoundingClientRect();
				const svg = b.querySelector('svg');
				const poly = svg?.querySelector('polyline');
				const sr = svg?.getBoundingClientRect();
				return { label: b.getAttribute('aria-label'), x: r.x, right: r.right, y: r.y, w: r.width, h: r.height, text: (b.textContent ?? '').trim(), svg: svg ? { w: sr!.width, h: sr!.height, viewBox: svg.getAttribute('viewBox'), stroke: svg.getAttribute('stroke-width'), cap: svg.getAttribute('stroke-linecap'), points: poly?.getAttribute('points') } : null };
			});
			return { ap: { left: ap.left, right: ap.right, bottom: ap.bottom }, row: { top: row.top }, bs };
		});
		record('step5.row', m);
		expect(m.bs.map((b) => b.label)).toEqual(['Previous bar', 'Next bar', MINUS, PLUS]);
		expect(Math.abs(m.bs[0].x - m.ap.left), 'the chevrons\' left edge to the aperture\'s').toBeLessThanOrEqual(1);
		expect(Math.abs(m.bs[3].right - m.ap.right), 'the plus button\'s right edge to the aperture\'s').toBeLessThanOrEqual(1);
		expect(one(m.bs.map((b) => b.y), 0), 'one row').toHaveLength(1);
		for (const b of m.bs) {
			expect([Math.round(b.w), Math.round(b.h)], b.label ?? '').toEqual([32, 32]);
		}
		for (const b of m.bs.slice(0, 2)) {
			expect(b.text, 'the chevron is not text').toBe('');
			expect(b.svg).toMatchObject({ viewBox: '0 0 10 10', stroke: '1.8', cap: 'round', points: '3,1.5 7,5 3,8.5' });
			expect([Math.round(b.svg!.w), Math.round(b.svg!.h)]).toEqual([10, 10]);
		}
		expect(m.bs.slice(2).map((b) => b.text)).toEqual(['\u2212', '+']);
	});

	test('the strip\'s minus changes the print\'s drawn width at the widest bar and at the narrowest, and the engraving\'s size does not; the plus returns it to the scan\'s own pixels and goes quiet', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(3_000);
		const out: Record<string, unknown> = {};
		for (const [name, bar] of [['widest', WIDEST_BAR], ['narrowest', NARROWEST_BAR]] as const) {
			await stepTo(page, bar);
			const a = await read(page);
			await stripBtn(page, MINUS).click();
			await page.waitForTimeout(400);
			const b = await read(page);
			out[name] = { bar, before: { imgW: a.imgW, scale: scaleOf(a), stripW: a.stripW }, after: { imgW: b.imgW, scale: scaleOf(b), stripW: b.stripW } };
			expect(b.imgW, `${name}: the print's drawn width changed`).toBeLessThan(a.imgW - 1);
			expect(b.stripW, `${name}: the engraving's size did not change`).toBeCloseTo(a.stripW, 1);
		}
		/* Two minus presses were made above (the held scale carries to the next bar), so plus is pressed until it goes quiet, and the presses are counted. */
		let plusPresses = 0;
		while (!(await stripBtn(page, PLUS).isDisabled()) && plusPresses < 12) {
			await stripBtn(page, PLUS).click();
			plusPresses++;
			await page.waitForTimeout(300);
		}
		expect(plusPresses, 'two minus presses were made, so two plus presses return the print to 1').toBe(2);
		const back = await read(page);
		out.plus = { presses: plusPresses, imgW: back.imgW, scale: scaleOf(back), quiet: await stripBtn(page, PLUS).isDisabled() };
		record('step5.minusPlus', out);
		expect(scaleOf(back), 'the scan\'s own pixels').toBeCloseTo(1, 3);
		expect(await stripBtn(page, PLUS).isDisabled(), 'plus goes quiet at the end').toBe(true);
	});

	test('press minus, then tap the print, then press minus again: the drawn width changes at the second press', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(3_000);
		await stepTo(page, MID_BAR);
		await stripBtn(page, MINUS).click();
		await page.waitForTimeout(400);
		const afterMinus = await read(page);
		await page.locator('.print .strip').click({ position: { x: 100, y: 60 } });
		await page.waitForTimeout(400);
		const afterTap = await read(page);
		await stripBtn(page, MINUS).click();
		await page.waitForTimeout(400);
		const second = await read(page);
		record('step5.tap', { afterMinus: scaleOf(afterMinus), afterTap: scaleOf(afterTap), second: scaleOf(second) });
		expect(scaleOf(afterTap), 'the tap enlarged the print').toBeGreaterThan(scaleOf(afterMinus) + 0.01);
		expect(second.imgW, 'the second minus changed the drawn width').toBeLessThan(afterTap.imgW - 1);
	});

	test('the foot pair changes the engraving and the print\'s drawn width does not', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(3_000);
		const a = await read(page);
		await press(page, 'Zoom in', 2);
		const b = await read(page);
		record('step5.footPair', { before: { imgW: a.imgW, stripW: a.stripW }, after: { imgW: b.imgW, stripW: b.stripW } });
		expect(b.stripW).toBeGreaterThan(a.stripW + 1);
		expect(b.imgW).toBeCloseTo(a.imgW, 1);
	});

	test('the strip\'s pair goes quiet at the far end, which is the page\'s whole width in the aperture', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(3_000);
		const steps: number[] = [];
		for (let i = 0; i < 12 && !(await stripBtn(page, MINUS).isDisabled()); i++) {
			await stripBtn(page, MINUS).click();
			await page.waitForTimeout(250);
			steps.push(scaleOf(await read(page)));
		}
		const end = await read(page);
		/* The scale reads the aperture's `clientWidth` (`bind:clientWidth`), read here from the DOM and not derived from the box. */
		const inner = end.aperture.clientW;
		record('step5.range', { steps, endScale: scaleOf(end), apertureBoxW: end.aperture.w, apertureClientW: inner, wholePageFit: inner / PAGE_W, minusQuiet: await stripBtn(page, MINUS).isDisabled() });
		expect(await stripBtn(page, MINUS).isDisabled()).toBe(true);
		expect(scaleOf(end)).toBeCloseTo(inner / PAGE_W, 3);
	});
});

/* A TABLET: the aperture is narrower than the widest bar's span, so `fit` differs by bar, which is the brief's reason for holding a scale and not a factor. */
test.describe('step 5 where the fit differs by bar (768 x 1024, coarse pointer, still the desktop branch)', () => {
	test.setTimeout(300_000);
	test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

	test('every bar opens fitted before her first press; every box is 44 x 44', async ({ page }) => {
		await raise(page);
		await page.waitForTimeout(3_000);
		const rows: { bar: number; scale: number; expected: number | null; apertureW: number }[] = [];
		for (const bar of [FROM, MID_BAR, WIDEST_BAR, NARROWEST_BAR, 10]) {
			await stepTo(page, bar);
			const r = await read(page);
			rows.push({ bar, scale: scaleOf(r), expected: SPAN_OF[bar] ? fitted(bar, r.aperture.clientW) : null, apertureW: r.aperture.clientW });
		}
		const boxes = await page.evaluate(() => [...document.querySelectorAll('.print .row > button')].map((b) => [Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)]));
		record('step5.opensFitted', { rows, boxes });
		for (const r of rows) if (r.expected !== null) expect(r.scale, `bar ${r.bar} opens fitted`).toBeCloseTo(r.expected, 3);
		expect(rows.find((r) => r.bar === WIDEST_BAR)!.scale, 'the widest bar is fitted below 1 here').toBeLessThan(0.99);
		expect(boxes).toEqual([[44, 44], [44, 44], [44, 44], [44, 44]]);
	});

	test('plus until quiet on the widest bar, step to the mid bar, minus once: the drawn width changes (a held factor would be dead)', async ({ page }) => {
		await raise(page);
		await page.waitForTimeout(3_000);
		await stepTo(page, WIDEST_BAR);
		for (let i = 0; i < 8 && !(await stripBtn(page, PLUS).isDisabled()); i++) {
			await stripBtn(page, PLUS).tap();
			await page.waitForTimeout(300);
		}
		const atEnd = await read(page);
		await stepTo(page, MID_BAR);
		const mid = await read(page);
		await stripBtn(page, MINUS).tap();
		await page.waitForTimeout(400);
		const after = await read(page);
		record('step5.heldScale', { widestAtEnd: scaleOf(atEnd), midBefore: scaleOf(mid), midAfter: scaleOf(after) });
		expect(scaleOf(atEnd)).toBeCloseTo(1, 3);
		expect(scaleOf(mid), 'the held scale is absolute on the next bar').toBeCloseTo(1, 3);
		expect(after.imgW, 'the press moved the print').toBeLessThan(mid.imgW - 1);
	});

	test('minus once at the mid bar, step to the widest: the print is drawn at the same scale', async ({ page }) => {
		await raise(page);
		await page.waitForTimeout(3_000);
		await stepTo(page, MID_BAR);
		await stripBtn(page, MINUS).tap();
		await page.waitForTimeout(400);
		const mid = await read(page);
		await stepTo(page, WIDEST_BAR);
		const widest = await read(page);
		record('step5.sameScale', { mid: scaleOf(mid), widest: scaleOf(widest) });
		expect(scaleOf(widest)).toBeCloseTo(scaleOf(mid), 3);
	});
});
