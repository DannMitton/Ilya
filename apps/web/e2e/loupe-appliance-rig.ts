/**
 * The rig the appliance lane's measurements share (`docs/sessions/brief-code-loupe-appliance_r4_2026-11-30.md`). No scan fixture exists under
 * `apps/web`, and the Jurgenson 1878 scan of «Средь шумного бала» lives only in the maintainer's browser (`indexedDB` `ilya-library`), so
 * EVERY FIGURE THIS RIG PRODUCES IS A SYNTHETIC-RIG FIGURE and says nothing about that scan.
 *
 * What it does reproduce is the scan's geometry, taken from the brief ("What the desk measured"): a page of 3,598 by 4,910 scan pixels, a staff
 * space of 0.00586 of the page's HEIGHT (28.8 px), and bar spans from 0.0278 of the page (100 px) to 0.19372 (697 px), with 0.12118 (436 px)
 * between. Which bar of the song takes which span is this rig's choice (`SPAN_OF`), because the fixture song is «Sunless», not the Jurgenson song.
 *
 * `openAt` is made to work: the page's own `openAt` is not reachable from a test, so the arrows' bar is opened by a click on the first hit of
 * the measure the bar names (bar n is measure index n - 1 on this fixture, which `stepTo` checks against the Loupe's own tag).
 */
import { expect, type Page } from '@playwright/test';

export const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
export const PAGE_W = 3598;
export const PAGE_H = 4910;
/** The print the Loupe draws from that page: `INK_LONG_SIDE` (`page-image.ts`) keeps a picture at 2,400 pixels on its long side, so its own pixels are these. */
export const PRINT_H = 2400;
export const PRINT_W = Math.round((PAGE_W * PRINT_H) / PAGE_H);
export const SPACE = 0.00586;

/** Fraction of the page's width each named bar spans. Bar 5 keeps the 697 px it had before pictures were kept at 2,400 px, so one bar is still too wide for a tablet's aperture and is fitted below 1. Every other bar takes `FILLER[bar % FILLER.length]`. */
export const SPAN_OF: Record<number, number> = { 5: 697 / PRINT_W, 9: 0.0278, 3: 0.12118 };
export const FILLER = [0.15, 0.09, 0.05, 0.17, 0.11, 0.07, 0.13];
export const WIDEST_BAR = 5;
export const NARROWEST_BAR = 9;
export const MID_BAR = 3;

/** Raise the Loupe on the fixture's first note, attach the synthetic scan, and reopen so the strip meets it. */
export async function raise(page: Page): Promise<void> {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().click();
	const hit = page.locator('.score-page [data-hit]').first();
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-header').waitFor();
	await attachScan(page);
	await page.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(page.locator('.loupe')).toHaveCount(0);
	await hit.click();
	await page.locator('.loupe .loupe-header').waitFor();
	await page.locator('.print .strip img').waitFor();
	await page.waitForTimeout(600);
}

export async function attachScan(page: Page): Promise<void> {
	await page.evaluate(
		async ({ W, H, space, spanOf, filler }) => {
			/* A PDF, NOT A PICTURE. The scan this rig stands for is a PDF, which is drawn at 400 dpi and is not capped (`page-pdf.ts`). A
			   photograph's ink is capped at 2,400 px on its long side since lane 176 (`page-image.ts`, `INK_LONG_SIDE`), so a picture of
			   this size would be drawn 1,759 px wide and these figures would not be the scan's. One page, W by H at 400 dpi. */
			const pt = 72 / 400;
			const sp = space * H;
			const y = (fromTop: number) => ((H - fromTop) * pt).toFixed(3);
			const top = 0.3 * H - 5.5 * sp;
			const ops: string[] = ['0 g'];
			for (let i = 0; i < 5; i++) ops.push(`0 ${y(top + i * sp + 3)} ${(W * pt).toFixed(3)} ${(3 * pt).toFixed(3)} re f`);
			for (let x = 0.05; x < 0.95; x += 0.1) ops.push(`BT /F ${(sp * 1.6 * pt).toFixed(3)} Tf ${(x * W * pt).toFixed(3)} ${y(0.3 * H + sp * 3)} Td (synthetic) Tj ET`);
			const drawing = ops.join('\n');
			const objects = [
				'<< /Type /Catalog /Pages 2 0 R >>',
				'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
				`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${(W * pt).toFixed(3)} ${(H * pt).toFixed(3)}] /Contents 4 0 R /Resources << /Font << /F 5 0 R >> >> >>`,
				`<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream`,
				'<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>',
			];
			let pdf = '%PDF-1.4\n';
			const offsets = objects.map((body, i) => {
				const at = pdf.length;
				pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
				return at;
			});
			const xref = pdf.length;
			pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
			const file = new File([pdf], 'synthetic-scan.pdf', { type: 'application/pdf' });
			const path = '/src/lib/score/loupe-print.svelte.ts';
			const { loupePrint } = await import(/* @vite-ignore */ path);
			const spanFor = (bar: number): number => (spanOf as Record<number, number>)[bar] ?? (filler as number[])[bar % (filler as number[]).length];
			const barXs = Array.from({ length: 200 }, (_, i) => {
				const bar = i + 1;
				const x0 = 0.4 - spanFor(bar) / 2;
				return { bar, x0, x1: x0 + spanFor(bar) };
			});
			loupePrint.attach({
				songId: () => 'e2e-appliance',
				scan: () => ({ systems: [{ page: 1, system: 1, bars: [1, 200], why: null, band: { x0: 0, x1: 1, y0: 0.3, y1: 0.34, space }, barXs }], file, kind: 'pdf' }),
				toCheck: () => [],
				bars: () => Array.from({ length: 200 }, (_, i) => i + 1),
				openAt: (bar: number) => {
					((window as unknown as { __opened: number[] }).__opened ??= []).push(bar);
					const hit = document.querySelector(`.score-page [data-hit^="m${bar - 1}-"]`);
					if (!hit) return;
					const r = hit.getBoundingClientRect();
					hit.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
				},
			});
		},
		{ W: PAGE_W, H: PAGE_H, space: SPACE, spanOf: SPAN_OF, filler: FILLER },
	);
}

export interface Reading {
	bar: number;
	card: { x: number; y: number; w: number; h: number };
	win: { h: number; clientW: number; scrollW: number; clientH: number; scrollH: number; overflowY: string; touchAction: string };
	/** `w` and `h` are the aperture's border box; `clientW` is its inner width, which is the width the print's scale reads (`LoupePrintStrip.svelte`, `bind:clientWidth`). */
	aperture: { w: number; h: number; clientW: number };
	/** The top edge of the first button of the row under the aperture. */
	stepTop: number;
	/** The drawn width of the print, CSS pixels. */
	imgW: number;
	/** The width of the engraving's strip, CSS pixels. */
	stripW: number;
}

/** Every number the done-whens name, read from the live render. */
export async function read(page: Page): Promise<Reading> {
	return page.evaluate(() => {
		const q = <T extends Element>(s: string): T => document.querySelector(s) as T;
		const card = q<HTMLElement>('.loupe').getBoundingClientRect();
		const win = q<HTMLElement>('.loupe-window');
		const cs = getComputedStyle(win);
		const ap = q<HTMLElement>('.print .strip').getBoundingClientRect();
		const step = q<HTMLElement>('.print .row .step').getBoundingClientRect();
		const img = q<HTMLElement>('.print .strip img').getBoundingClientRect();
		const stripW = q<HTMLElement>('.loupe-strip').getBoundingClientRect().width;
		const tag = (q<HTMLElement>('.loupe-tag').innerText.match(/\d+/) ?? ['0'])[0];
		return {
			bar: Number(tag),
			card: { x: card.x, y: card.y, w: card.width, h: card.height },
			win: { h: win.getBoundingClientRect().height, clientW: win.clientWidth, scrollW: win.scrollWidth, clientH: win.clientHeight, scrollH: win.scrollHeight, overflowY: cs.overflowY, touchAction: cs.touchAction },
			aperture: { w: ap.width, h: ap.height, clientW: q<HTMLElement>('.print .strip').clientWidth },
			stepTop: step.top,
			imgW: img.width,
			stripW,
		};
	});
}

/** Press the row's Next or Previous until the Loupe's tag names `bar`, and let the card settle. */
export async function stepTo(page: Page, bar: number): Promise<void> {
	for (let guard = 0; guard < 40; guard++) {
		const now = Number(((await page.locator('.loupe-tag').innerText()).match(/\d+/) ?? ['0'])[0]);
		if (now === bar) break;
		await page.getByRole('button', { name: now < bar ? 'Next bar' : 'Previous bar', exact: true }).click();
		await page.waitForTimeout(450);
	}
	await page.waitForTimeout(450);
	const got = Number(((await page.locator('.loupe-tag').innerText()).match(/\d+/) ?? ['0'])[0]);
	expect(got, `the Loupe's tag after stepping to bar ${bar}`).toBe(bar);
}

/** One reading per bar from `from` to `to`, stepping with the row's arrows. */
export async function sweep(page: Page, from: number, to: number): Promise<Reading[]> {
	await stepTo(page, from);
	const out: Reading[] = [await read(page)];
	for (let bar = from + 1; bar <= to; bar++) {
		await stepTo(page, bar);
		out.push(await read(page));
	}
	return out;
}

export const distinct = (xs: number[], places = 1): number[] => [...new Set(xs.map((x) => Number(x.toFixed(places))))].sort((a, b) => a - b);

/**
 * The Loupe's foot pair. IT NO LONGER ZOOMS THE ENGRAVING (Dann 2026-12-01 18:54, `OPEN.md` THE ENGRAVING'S ZOOM RETIRES): it drives the print, and only where `isPhone`
 * is true and the song has a scan. A press, then the card settles.
 */
export async function press(page: Page, which: 'Zoom in' | 'Zoom out', times = 1): Promise<void> {
	for (let i = 0; i < times; i++) {
		await page.getByRole('button', { name: which, exact: true }).click();
		await page.waitForTimeout(500);
	}
}

/**
 * A POINTER THE TEST CAN FLIP WITH THE LOUPE OPEN (A4 done-when 10). Playwright's `emulateMedia` has no pointer option, so `matchMedia('(pointer: coarse)')` is
 * replaced in an init script by a list that answers `window.__pointer.coarse` and keeps its own `change` listeners; `window.__setCoarse(true)` flips it and tells them.
 * `added` and `removed` count the listeners, so a test can show the Loupe's watcher is torn down (done-when 9). Every other query is the browser's own.
 * Call before `page.goto`.
 */
export async function installPointerStub(page: Page, coarse = false): Promise<void> {
	await page.addInitScript((initial) => {
		const real = window.matchMedia.bind(window);
		const state = { coarse: initial, listeners: new Set<(e: { matches: boolean }) => void>(), added: 0, removed: 0 };
		(window as unknown as { __pointer: typeof state }).__pointer = state;
		window.matchMedia = ((q: string) => {
			if (q !== '(pointer: coarse)') return real(q);
			return {
				get matches() { return state.coarse; },
				media: q,
				addEventListener: (t: string, f: (e: { matches: boolean }) => void) => { if (t === 'change') { state.listeners.add(f); state.added++; } },
				removeEventListener: (t: string, f: (e: { matches: boolean }) => void) => { if (state.listeners.delete(f)) state.removed++; },
			};
		}) as typeof window.matchMedia;
		(window as unknown as { __setCoarse: (c: boolean) => void }).__setCoarse = (c: boolean) => {
			state.coarse = c;
			for (const f of [...state.listeners]) f({ matches: c });
		};
	}, coarse);
}

export const setCoarse = (page: Page, coarse: boolean): Promise<void> => page.evaluate((c) => (window as unknown as { __setCoarse: (c: boolean) => void }).__setCoarse(c), coarse);
export const watching = (page: Page): Promise<{ live: number; added: number; removed: number }> =>
	page.evaluate(() => {
		const s = (window as unknown as { __pointer: { listeners: Set<unknown>; added: number; removed: number } }).__pointer;
		return { live: s.listeners.size, added: s.added, removed: s.removed };
	});

/** Collect the Loupe's own console lines (`[loupe] m.N minGap ...`), in order. Call before `page.goto`. */
export function collectLoupeLines(page: Page): { type: string; text: string }[] {
	const out: { type: string; text: string }[] = [];
	page.on('console', (m) => {
		if (m.text().startsWith('[loupe]')) out.push({ type: m.type(), text: m.text() });
	});
	return out;
}

/** The Loupe's foot pair, as the buttons the page holds (zero where it is absent). */
export const footPair = (page: Page) => page.locator('.loupe-bar-right .loupe-zoom');

/** Raise the Loupe on a FRESH load with the scan attached BEFORE the first open, and leave it open: the song's fit has not been run before. */
export async function raiseFresh(page: Page): Promise<void> {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().click();
	await attachScan(page);
	const hit = page.locator('.score-page [data-hit]').first();
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-header').waitFor();
	await page.locator('.print .strip img').waitFor();
}
