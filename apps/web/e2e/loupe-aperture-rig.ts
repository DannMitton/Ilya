/**
 * The rig lane A's aperture tests share (desktop project `e2e/`, phone project `e2e-phone/`). No scan fixture exists under `apps/web`, so the
 * test hands the running app a SYNTHETIC scan page (a drawn staff on white, 1700 by 2200) through the same `loupePrint.attach` the page uses,
 * by importing the module from the dev server (one module, one instance). The page then draws what it would for a stored scan. Nothing here
 * says anything about the two real editions: those are the desk's walk (`brief-code-loupe-aperture-lane-a_r2_2026-11-29.md`, the test harness).
 */
import type { Page } from '@playwright/test';

export const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';

/** The synthetic page: the band's top edge at 0.30 of the page, a staff space of 0.006 of its height, every bar 1 to 200 spanning 0.40 to 0.50 across (or, with `withExtents` false, no bar's extent kept; with `firstBar` raised, the system begins there, so the bars before it are in no system: step 4 row 3). */
export async function attachSyntheticScan(page: Page, withExtents = true, firstBar = 1): Promise<void> {
	await page.evaluate(async ({ withExtents, firstBar }) => {
		const W = 1700;
		const H = 2200;
		const canvas = document.createElement('canvas');
		canvas.width = W;
		canvas.height = H;
		const ctx = canvas.getContext('2d')!;
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, W, H);
		ctx.fillStyle = '#000';
		const space = 0.006 * H;
		const top = 0.3 * H - 5.5 * space;
		for (let i = 0; i < 5; i++) ctx.fillRect(0, top + i * space, W, 2);
		ctx.font = `${space * 1.6}px serif`;
		ctx.fillText('синтетический', 0.4 * W, 0.3 * H + space);
		const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b!), 'image/png'));
		const file = new File([blob], 'synthetic-scan.png', { type: 'image/png' });
		const path = '/src/lib/score/loupe-print.svelte.ts';
		const { loupePrint } = await import(/* @vite-ignore */ path);
		const barXs = !withExtents ? [] : Array.from({ length: 201 - firstBar }, (_, i) => ({ bar: firstBar + i, x0: 0.4, x1: 0.5 }));
		loupePrint.attach({
			songId: () => 'e2e-aperture',
			scan: () => ({ systems: [{ page: 1, system: 1, bars: [firstBar, 200], why: null, band: { x0: 0, x1: 1, y0: 0.3, y1: 0.36, space: 0.006 }, barXs }], file, kind: 'image' }),
			toCheck: () => [],
			bars: () => Array.from({ length: 200 }, (_, i) => i + 1),
			// The bars the arrows asked to open, in order, for the test to read.
			openAt: (bar: number) => ((window as unknown as { __opened: number[] }).__opened ??= []).push(bar),
		});
	}, { withExtents, firstBar });
}
