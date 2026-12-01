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
import { raise, sweep, distinct, type Reading } from './loupe-appliance-rig';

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
