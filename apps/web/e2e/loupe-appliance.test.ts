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
import { raise, raiseFresh, read, press, stepTo, sweep, distinct, installPointerStub, setCoarse, watching, collectLoupeLines, footPair, WIDEST_BAR, NARROWEST_BAR, MID_BAR, PAGE_W, SPAN_OF, SPACE, PAGE_H, type Reading } from './loupe-appliance-rig';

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

/* A4 (`brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md`, step 6, done-when 14). THE WIDE HALF THIS TEST HAD IS REMOVED: it made the engraving wider than the window with three
   presses of the foot's plus, which the ruling of 2026-12-01 18:54 retired (the engraving's zoom). Whether any bar of the rig now overflows is recorded below and pinned, not invented. */
test.describe('step 2: the engraving lives inside the card and is centred in the window', () => {
	test.setTimeout(240_000);
	test('under a fine pointer the narrowest bar and the widest bar that fits draw with equal air to a pixel, and the card is the same in both', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const pointer = await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, anyCoarse: matchMedia('(any-pointer: coarse)').matches }));
		const rows = await sweep(page, FROM, TO);
		const fits = rows.filter((r) => r.stripW <= r.win.clientW);
		const narrow = rows.reduce((a, b) => (b.stripW < a.stripW ? b : a));
		const widestFitting = fits.reduce((a, b) => (b.stripW > a.stripW ? b : a));
		const overflowing = rows.filter((r) => r.win.scrollW > r.win.clientW + 1).map((r) => r.bar);
		const air = () =>
			page.evaluate(() => {
				const w = document.querySelector('.loupe-window') as HTMLElement;
				const s = document.querySelector('.loupe-strip') as HTMLElement;
				const wr = w.getBoundingClientRect();
				const sr = s.getBoundingClientRect();
				return { left: sr.left - wr.left, right: wr.right - sr.right, clientW: w.clientWidth, scrollW: w.scrollWidth, stripW: sr.width };
			});
		await stepTo(page, narrow.bar);
		const nArr = await air();
		const nCard = await read(page);
		await stepTo(page, widestFitting.bar);
		const wArr = await air();
		const wCard = await read(page);
		record('step2', { pointer, widths: rows.map((r) => ({ bar: r.bar, stripW: r.stripW, clientW: r.win.clientW })), overflowing, narrow: { bar: narrow.bar, ...nArr }, widestFitting: { bar: widestFitting.bar, ...wArr } });
		expect(pointer, 'a fine pointer').toEqual({ coarse: false, anyCoarse: false });
		expect(Math.abs(nArr.left - nArr.right), 'the narrowest strip is centred, to a pixel').toBeLessThanOrEqual(1);
		expect(Math.abs(wArr.left - wArr.right), 'the widest strip that fits is centred, to a pixel').toBeLessThanOrEqual(1);
		expect(nArr.scrollW).toBeLessThanOrEqual(nArr.clientW + 1);
		expect(wCard.card.w).toBe(nCard.card.w);
		expect(wCard.card.x).toBe(nCard.card.x);
		/* With no zoom and the caret floor off, no bar of this rig overflows 920 px, so the wide half (a strip that starts at its left end, `Loupe.svelte` `safe center`) is UNREACHABLE on the rig and is not invented. */
		expect(overflowing, 'bars that overflow the window with no zoom').toEqual([]);
	});
});

const one = (xs: number[], places = 1): number[] => distinct(xs, places);

test.describe('step 3: zoom moves the contents and nothing else', () => {
	test.setTimeout(240_000);

	/* AT 800 x 800 so that the song's fit is below 1 (the room is narrower than the widest strip), which is the case the brief's mechanism is for. At 1680 x 1152 the fit is 1
	   on this fixture and this test could not fail. The window changes ONCE after open, when the fit settles; the next bar equals that; a foot press does not move it. */
	test('on a fresh load at 800 x 800 the window height changes once when the fit settles, and the next bar equals it', async ({ page }) => {
		await page.setViewportSize({ width: 800, height: 800 });
		/* EVERY HEIGHT THE WINDOW TAKES, FROM ITS FIRST FRAME (lane 174). The fit settles in idle turns a few hundred milliseconds after the Loupe opens, and the
		   first reading used to be taken only once the print's image had decoded. On a faster machine the fit could settle first, so that reading already held the
		   fitted height and the test failed with open equal to settled (183.344 and 183.344 in lane 111; settledAfterMs 10,239 in lane 160) though the window had
		   changed once, as it should. A frame-by-frame record from before the click cannot miss the opening height. */
		await page.addInitScript(() => {
			const seen: number[] = [];
			(window as unknown as { __winHeights: number[] }).__winHeights = seen;
			const tick = () => {
				const w = document.querySelector('.loupe-window');
				if (w) {
					const h = w.getBoundingClientRect().height;
					if (seen.length === 0 || Math.abs(seen[seen.length - 1] - h) >= 0.01) seen.push(h);
				}
				requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		});
		await raiseFresh(page);
		const heights = () => page.evaluate(() => [...(window as unknown as { __winHeights: number[] }).__winHeights]);
		const t0 = Date.now();
		let series = await heights();
		while (series.length < 2 && Date.now() - t0 < 10_000) {
			await page.waitForTimeout(250);
			series = await heights();
		}
		const settledAfterMs = Date.now() - t0;
		await page.waitForTimeout(1_500);
		series = await heights();
		const atOpen = series[0];
		const settled = series[1] ?? series[0];
		const stable = (await read(page)).win.h;
		await page.getByRole('button', { name: 'Next bar', exact: true }).click();
		await page.waitForTimeout(900);
		const second = await read(page);
		/* The press and its assertion ('a zoom press does not change it') went with the engraving's zoom, Dann 2026-12-01 18:54. */
		record('step3.fresh800', { series, atOpen, settled, settledAfterMs, stable, nextBar: { bar: second.bar, winH: second.win.h } });
		expect(Math.abs(settled - atOpen), 'the window changed once after open').toBeGreaterThan(0.5);
		expect(series, 'and only once: the opening height, then the fitted one').toHaveLength(2);
		expect(stable, 'and stayed where it settled').toBeCloseTo(settled, 1);
		expect(second.win.h, 'the next bar equals it').toBeCloseTo(settled, 1);
	});

	/* REMOVED by his ruling of 2026-12-01 18:54 (`OPEN.md`, THE ENGRAVING'S ZOOM RETIRES), which retired the engraving's zoom, each of these tested it: 'three presses of the foot pair: one card
	   width, one window height, one card top and left, an unchanged aperture, the drawing changes at each press'; 'plus twice at one bar, step to the next and back'; 'dismiss and reopen at that
	   zoom'; and 'the taken note is in view after each press'. The full-zoom half of the wheel test went with them (nothing sits below the window at zoom 0); its zoom-0 half stays. */
	test('at zoom 0 nothing is clipped on any bar', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const rows = await sweep(page, FROM, TO);
		const clipped = rows.filter((r) => r.win.scrollH > r.win.clientH + 1).map((r) => ({ bar: r.bar, scrollH: r.win.scrollH, clientH: r.win.clientH }));
		record('step3.wheel', { clippedAtZoom0: clipped });
		expect(clipped, 'bars with a clipped drawing at zoom 0').toEqual([]);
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
   in the phone's layout (`isMobile`, width under 1400). IT LOSES THE FOOT PAIR (Dann 2026-12-01 18:54, `OPEN.md:5542`, DESK DEFAULT) AND KEEPS THE STRIP'S OWN PAIR. The finger drag that
   brought the lower ink into view at full zoom went with the engraving's zoom: nothing sits below the window at zoom 0.
   THE WINDOW HEIGHT HOLDS PER SYSTEM SCALE, NOT PER PAGE (lane 111 r3, DESK DEFAULT 2026-12-07). The held height is `cropHeight * unitPx * baseMagnification * fit`, and its key
   includes `unitPx` (`loupe-hold.ts:332`), the page's scale for the system the bar sits on (`Loupe.svelte:540`), which differs a little from system to system. So the
   height divided by that scale is what holds; the raw height spreads by the scales' ratio (0.66 % on this page), which the earlier 1 px bound passed by margin only. */
test.describe('step 3 under a coarse pointer at 768 x 1024', () => {
	test.setTimeout(240_000);
	test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

	test('the foot pair is absent and the strip\'s own pair draws at 44 x 44; at zoom 0 nothing is clipped; the window height holds per system scale across bars', async ({ page }) => {
		await raise(page);
		await page.waitForTimeout(4_000);
		const pointer = await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, w: innerWidth, h: innerHeight }));
		const rows = await sweep(page, FROM, FROM + 4);
		const clipped = rows.filter((r) => r.win.scrollH > r.win.clientH + 1).map((r) => ({ bar: r.bar, scrollH: r.win.scrollH, clientH: r.win.clientH }));
		const foot = await footPair(page).count();
		const stripPair = await page.evaluate(() => [...document.querySelectorAll('.print .row [data-print-zoom]')].map((b) => [b.getAttribute('aria-label'), Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)]));
		const heights = rows.map((r) => r.win.h);
		// Each bar's system scale, as `Loupe.svelte:540` reads it: the page's `[data-system]` box width over its SVG width. `data-system` is the system's measure range, 0-based.
		const scales = await page.evaluate((bars) => bars.map((bar) => {
			const sys = [...document.querySelectorAll('.score-page [data-system]')].find((el) => { const [a, b] = (el.getAttribute('data-system') ?? '').split('-').map(Number); return bar - 1 >= a && bar - 1 <= b; });
			return sys ? sys.getBoundingClientRect().width / Number(sys.getAttribute('width')) : NaN;
		}), rows.map((r) => r.bar));
		const ratios = heights.map((h, i) => h / scales[i]);
		record('step3.coarse', { pointer, footPairCount: foot, stripPair, clippedAtZoom0: clipped, windowHeights: heights, systemScales: scales, heightOverScale: ratios });
		expect(pointer.coarse).toBe(true);
		expect(foot, 'the foot pair where isPhone is false').toBe(0);
		expect(stripPair, 'the strip\'s own pair').toEqual([[MINUS, 44, 44], [PLUS, 44, 44]]);
		expect(clipped, 'bars with a clipped drawing at zoom 0').toEqual([]);
		expect(scales.every((u) => u > 0), 'every swept bar has a system scale').toBe(true);
		expect(Math.max(...ratios) - Math.min(...ratios), 'the window height holds per system scale across bars (height over unitPx, loupe-hold.ts:332)').toBeLessThanOrEqual(0.5);
	});
});

test.describe('step 4: the aperture follows the card, which no longer moves', () => {
	test.setTimeout(240_000);
	test('across the sweep the aperture\'s width and height are one value each, and both hold across presses of the strip\'s pair', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const rows = await sweep(page, FROM, TO);
		const widths = one(rows.map((r) => r.aperture.w), 2);
		const heights = one(rows.map((r) => r.aperture.h), 2);
		await stepTo(page, FROM);
		const held: Awaited<ReturnType<typeof read>>[] = [await read(page)];
		/* The foot pair's presses (three plus, six minus) went with the engraving's zoom, Dann 2026-12-01 18:54. */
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
/** The page as the Loupe draws it: lane 176 caps a photograph's long side (`INK_LONG_SIDE`), so its own pixels are these, not the file's. */
const DRAWN_H = 2400;
const DRAWN_W = Math.round((PAGE_W * DRAWN_H) / PAGE_H);
const scaleOf = (r: Reading): number => r.imgW / DRAWN_W;
const stripBtn = (page: import('@playwright/test').Page, name: string) => page.getByRole('button', { name, exact: true });

/** What `apertureScale` answers for a bar at zoom 1 and no pinch: the span fitted to the aperture's CLIENT width (what `bind:clientWidth` gives it), never under the floor, never over 1 (`loupe-print.svelte.ts`). */
const fitted = (bar: number, apertureClientW: number): number => {
	const span = (SPAN_OF[bar] ?? NaN) * DRAWN_W;
	const floor = 18 / (1.59 * SPACE * DRAWN_H);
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

	/* REPLACED (Dann 2026-12-01 18:54): 'the foot pair changes the engraving and the print's drawn width does not' tested the engraving's zoom. Where `isPhone` is false there is no foot pair. */
	test('the foot pair is absent on the desktop, and the strip\'s pair is the print\'s only zoom', async ({ page }) => {
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(3_000);
		expect(await footPair(page).count(), 'the foot pair where isPhone is false').toBe(0);
		await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Zoom out', exact: true })).toHaveCount(0);
		await expect(stripBtn(page, MINUS)).toHaveCount(1);
		await expect(stripBtn(page, PLUS)).toHaveCount(1);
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
		record('step5.range', { steps, endScale: scaleOf(end), apertureBoxW: end.aperture.w, apertureClientW: inner, wholePageFit: inner / DRAWN_W, minusQuiet: await stripBtn(page, MINUS).isDisabled() });
		expect(await stripBtn(page, MINUS).isDisabled()).toBe(true);
		expect(scaleOf(end)).toBeCloseTo(inner / DRAWN_W, 3);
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
		// Since lane 176 drew the scan at no more than INK_LONG_SIDE, even the widest bar fits this window at 1, so no bar is fitted below it here.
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

/* ── A4: THE ENGRAVING'S ZOOM RETIRES, AND ROW E ────────────────────────────────────────────────────────────────────────────────────── */

test.describe('A4 done-when 11 and 12: the foot pair drives the print and never the engraving', () => {
	test.setTimeout(300_000);

	/* THE FINE PLUS `isPhone`-TRUE CELL. `isPhone` is `Math.min(innerWidth, innerHeight) < 768` (`routes/+page.svelte:3636`). MEASURED 2026-12-03: at 1440 x 700 (and 1440 x 760, 1100 x 760, 900 x 700) the Loupe raises, the pair is
	   present, but the desktop card is 888 px tall and the pair sits at y 861 to 893, BELOW the viewport, so a mouse cannot press it. 700 x 1000 works (card 846 tall, pair at y 917 to 949): `isPhone` true by width,
	   `isMobile` false, no touch, a fine pointer. That is the window used here. */
	test('fine pointer, isPhone true (700 x 1000) with a scan: the pair is present, a press changes the print\'s drawn width and not the engraving\'s', async ({ page }) => {
		await page.setViewportSize({ width: 700, height: 1000 });
		await raise(page);
		await page.waitForTimeout(3_000);
		const env = await page.evaluate(() => ({ coarse: matchMedia('(pointer: coarse)').matches, w: innerWidth, h: innerHeight }));
		const count = await footPair(page).count();
		const a = await read(page);
		await press(page, 'Zoom out', 2);
		const b = await read(page);
		record('done12.fine700', { env, footPairCount: count, before: { imgW: a.imgW, stripW: a.stripW, winH: a.win.h }, after: { imgW: b.imgW, stripW: b.stripW, winH: b.win.h } });
		expect(env.coarse).toBe(false);
		expect(count, 'the foot pair where isPhone is true and there is a scan').toBe(2);
		expect(b.imgW, 'a press changes the print\'s drawn width').toBeLessThan(a.imgW - 1);
		expect(b.stripW, 'and not the engraving\'s').toBeCloseTo(a.stripW, 1);
	});

	/* The isPhone FALSE half: steps held while `isPhone` was true must not reach the engraving once `isPhone` is false. */
	test('steps pressed in a window under 768 wide do not reach the engraving after a resize above it', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 1000 });
		await raise(page);
		await page.waitForTimeout(3_000);
		const before = await read(page);
		await page.setViewportSize({ width: 700, height: 1000 });
		await page.waitForTimeout(1_500);
		await press(page, 'Zoom out', 2);
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.waitForTimeout(2_000);
		const after = await read(page);
		record('done11.resize', { before: { stripW: before.stripW, winH: before.win.h }, after: { stripW: after.stripW, winH: after.win.h }, footPair: await footPair(page).count() });
		expect(await footPair(page).count(), 'the foot pair is gone where isPhone is false again').toBe(0);
		expect(after.stripW, 'the engraving ignores the held steps').toBeCloseTo(before.stripW, 1);
	});
});

test.describe('A4 done-when 10, 9, 14 and 15: the caret floor follows the pointer', () => {
	test.setTimeout(420_000);

	test('a pointer flip with the Loupe open and no reload changes what is drawn on a bar whose carets crowd, and the watcher is torn down on every dismiss', async ({ page }) => {
		await installPointerStub(page, false);
		const lines = collectLoupeLines(page);
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		const fine = await sweep(page, FROM, TO);
		const finePlan = lines.filter((l) => l.type === 'debug').map((l) => l.text);
		await setCoarse(page, true);
		await page.waitForTimeout(2_500);
		const coarse = await sweep(page, FROM, TO);
		const crowded = coarse.filter((r, i) => r.stripW > fine[i].stripW + 1).map((r) => r.bar);
		record('done10.sweep', { fine: fine.map((r) => ({ bar: r.bar, stripW: r.stripW })), coarse: coarse.map((r) => ({ bar: r.bar, stripW: r.stripW })), crowded });
		expect(crowded.length, 'bars whose carets crowd at the page\'s spacing').toBeGreaterThan(0);
		const bar = crowded[0];
		// THE FLIP ITSELF: held on that bar, coarse -> fine -> coarse, no reload, no stepping.
		await stepTo(page, bar);
		const c1 = await read(page);
		await setCoarse(page, false);
		await page.waitForTimeout(1_500);
		const f1 = await read(page);
		await setCoarse(page, true);
		await page.waitForTimeout(1_500);
		const c2 = await read(page);
		record('done10.flip', { bar, coarse: c1.stripW, fine: f1.stripW, coarseAgain: c2.stripW, fineConsole: finePlan.length });
		expect(f1.stripW, 'fine draws the bar narrower').toBeLessThan(c1.stripW - 1);
		expect(c2.stripW, 'and coarse again draws it wider, to the same width').toBeCloseTo(c1.stripW, 1);
		// DONE-WHEN 9: raise and dismiss the Loupe three times; the live listeners do not grow.
		const w0 = await watching(page);
		for (let i = 0; i < 3; i++) {
			await page.getByRole('button', { name: 'Close', exact: true }).click();
			await expect(page.locator('.loupe')).toHaveCount(0);
			await page.locator('.score-page [data-hit]').first().click();
			await page.locator('.loupe .loupe-header').waitFor();
		}
		const w1 = await watching(page);
		record('done9.listeners', { before: w0, after: w1 });
		expect(w1.live, 'live pointer listeners after three raises and dismisses').toBe(w0.live);
		expect(w1.added - w0.added, 'each raise added one').toBe(3);
		expect(w1.removed - w0.removed, 'and each dismiss removed one').toBe(3);
	});

	test('under a fine pointer minGap equals the page\'s where every ring clears, and the bars the ring clause held above the page\'s are counted and named', async ({ page }) => {
		const lines = collectLoupeLines(page);
		await page.setViewportSize({ width: 1680, height: 1152 });
		await raise(page);
		await page.waitForTimeout(4_000);
		await sweep(page, FROM, TO);
		const RE = /^\[loupe\] m\.(\d+) minGap ([\d.]+) \(page ([\d.]+)\), (\d+) renders in (\d+) ms, worst ([\d.]+|Infinity) px$/;
		const parsed = lines.filter((l) => l.type === 'debug').map((l) => RE.exec(l.text)).filter((m): m is RegExpExecArray => !!m).map((m) => ({ measure: Number(m[1]), minGap: Number(m[2]), page: Number(m[3]), line: m[0] }));
		const last = new Map(parsed.map((p) => [p.measure, p]));
		const held = [...last.values()].filter((p) => p.minGap > p.page + 0.005);
		const equal = [...last.values()].filter((p) => Math.abs(p.minGap - p.page) < 0.005);
		record('done15.fine', { bars: last.size, ringClauseHeldAbove: held.map((p) => p.line), equal: equal.length, quoted: equal[0]?.line ?? null, warnings: lines.filter((l) => l.type === 'warning').map((l) => l.text) });
		expect(last.size, 'bars read').toBeGreaterThan(0);
		expect(equal.length, 'at least one bar draws at the page\'s own spacing').toBeGreaterThan(0);
		for (const p of equal) expect(p.minGap).toBeCloseTo(p.page, 2);
	});

	test.describe('at 768 x 1024 under a coarse pointer', () => {
		test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
		test('a crowded bar reads minGap above the page\'s', async ({ page }) => {
			const lines = collectLoupeLines(page);
			await raise(page);
			await page.waitForTimeout(4_000);
			await sweep(page, FROM, TO);
			const RE = /^\[loupe\] m\.(\d+) minGap ([\d.]+) \(page ([\d.]+)\)/;
			const parsed = lines.filter((l) => l.type === 'debug').map((l) => ({ m: RE.exec(l.text), text: l.text })).filter((x) => x.m);
			const above = parsed.filter((x) => Number(x.m![2]) > Number(x.m![3]) + 0.005);
			record('done15.coarse768', { bars: parsed.length, crowdedLines: above.map((x) => x.text), warnings: lines.filter((l) => l.type === 'warning').map((l) => l.text) });
			expect(parsed.length, 'lines read').toBeGreaterThan(0);
			expect(above.length, 'bars whose carets crowd at this width').toBeGreaterThan(0);
		});
	});
});
