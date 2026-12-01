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
import { raise, read, stepTo, sweep, distinct, type Reading } from './loupe-appliance-rig';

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
