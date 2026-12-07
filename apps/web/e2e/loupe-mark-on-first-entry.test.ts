/**
 * Lane 110 (`docs/sessions/brief-code-loupe-mark-on-a-first-entry_r2_2026-12-07.md`): the Loupe keeps its bar when a
 * mark sits over the bar's first entry, and its box on the entry taken.
 *
 * «Средь шумного бала», bar 11 opens on two eighth rests (`m10-0-1`, `m10-1-8`). The Loupe draws them in its carry
 * panel, the crop between the meter and the body. On the base (`a6ae4644`) a fermata on the first rest became the
 * bar's least music ink, so the head ended on it, the carry panel vanished, and both rests and the fermata fell outside
 * every panel. Separately, with or without the fermata, the box was laid in the body's coordinates and stood about
 * 84 px right of the rest the carry panel draws. Every box here is read off the mounted Loupe, in CSS pixels.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium loupe-mark-on-first-entry
 */
import { test, expect, type Page } from '@playwright/test';

const FIXTURE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';
type Span = { left: number; right: number; top: number; bottom: number };

async function raise(page: Page, id: string) {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	// The page redraws the score once its poem is seated; let that settle first.
	await page.waitForTimeout(6_000);
	const hit = page.locator(`.score-page [data-hit="${id}"]`);
	await hit.scrollIntoViewIfNeeded();
	await hit.click({ force: true });
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-corrections').click();
	await page.locator('[data-mark-cell="fermata"]').first().waitFor();
	await page.waitForTimeout(800);
}

/** The taken entry's glyph, the fermata, the ring, and the carry panel, each on screen. A glyph's box is its
    INK, not its layout box: `textInk` (`loupe-ink.ts`) vertically, `getBBox` across, mapped through the carry
    panel's own viewBox. */
function read(page: Page, id: string) {
	return page.evaluate(async (id) => {
		const path = '/src/lib/score/loupe-ink.ts';
		const { textInk } = await import(/* @vite-ignore */ path);
		const loupe = document.querySelector('.loupe')!;
		const box = (el: Element | null): Span | null => {
			if (!el) return null;
			const b = el.getBoundingClientRect();
			return { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
		};
		const carry = loupe.querySelector('svg.loupe-carry');
		let rest: Span | null = null;
		let fermata: Span | null = null;
		if (carry) {
			const p = carry.getBoundingClientRect();
			const [vx, vy, vw, vh] = (carry.getAttribute('viewBox') ?? '').split(' ').map(Number);
			const toPx = (x: number, y: number) => ({ x: p.left + ((x - vx) * p.width) / vw, y: p.top + ((y - vy) * p.height) / vh });
			const inkPx = (glyph: Element | null | undefined): Span | null => {
				if (!glyph) return null;
				const b = (glyph as SVGGraphicsElement).getBBox();
				const ink = textInk(glyph) ?? { top: b.y, bottom: b.y + b.height };
				const a = toPx(b.x, ink.top);
				const z = toPx(b.x + b.width, ink.bottom);
				return { left: a.x, right: z.x, top: a.y, bottom: z.y };
			};
			rest = inkPx(carry.querySelector(`[data-loupe-hit="${CSS.escape(id)}"]`)?.parentElement?.querySelector('text'));
			fermata = inkPx(carry.querySelector('[data-marking="fermata"]'));
		}
		return { carry: box(carry), rest, fermata, ring: box(loupe.querySelector('.loupe-ring rect')) };
	}, id);
}

const inside = (inner: Span, outer: Span) =>
	inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 && inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5;

test.describe('the Loupe on a bar that opens on rests, with a fermata on the first', () => {
	test.setTimeout(120_000);

	for (const id of ['m10-0-1', 'm10-1-8']) {
		/* Soft assertions throughout, so the base run names every way it fails, not only the first. */
		test(`bar 11, rest ${id}: the carry panel stays, the fermata is whole in it, and the box is on the rest`, async ({ page }) => {
			await raise(page, id);
			const before = await read(page, id);
			expect(before.carry, 'the carry panel draws the opening rests').not.toBeNull();
			expect(before.rest).not.toBeNull();
			expect(before.ring).not.toBeNull();
			expect.soft(inside(before.rest!, before.ring!), `the box ${JSON.stringify(before.ring)} holds the rest ${JSON.stringify(before.rest)}`).toBe(true);

			await page.locator('[data-mark-cell="fermata"]').first().click();
			await expect(page.locator('[data-mark-cell="fermata"]').first()).toHaveAttribute('aria-pressed', 'true');
			await page.waitForTimeout(1_200);
			const after = await read(page, id);
			expect.soft(after.carry, 'no .loupe-carry panel after the fermata').not.toBeNull();
			expect.soft(after.fermata, 'no fermata in the carry panel').not.toBeNull();
			expect.soft(after.fermata && after.carry && inside(after.fermata, after.carry), `the fermata ${JSON.stringify(after.fermata)} lies in the carry panel ${JSON.stringify(after.carry)}`).toBe(true);
			expect.soft(after.rest, 'no taken rest in the carry panel').not.toBeNull();
			expect(after.ring).not.toBeNull();
			expect.soft(after.rest && inside(after.rest, after.ring!), `the box ${JSON.stringify(after.ring)} holds the rest ${JSON.stringify(after.rest)}`).toBe(true);
		});
	}

	/* r2: a taken CARET's box stays on the caret. The carets are drawn in the body, so a caret among the opening rests
	   is placed by the body's map, and its box must be too; r1 sent it to the carry panel, among the rests. */
	for (const after of ['m10-0-1', 'm10-1-8']) {
		test(`bar 11, the caret after ${after}: the box stands on the caret taken`, async ({ page }) => {
			await raise(page, 'm10-0-1');
			const tap = await page.evaluate((after) => {
				const b = document.querySelector(`.loupe-body [data-loupe-gap="${after}"]`)!.getBoundingClientRect();
				return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
			}, after);
			await page.mouse.click(tap.x, tap.y);
			await page.waitForTimeout(900);
			const seen = await page.evaluate((after) => {
				const body = document.querySelector('.loupe svg.loupe-body')!;
				const p = body.getBoundingClientRect();
				const [vx, , vw] = (body.getAttribute('viewBox') ?? '').split(' ').map(Number);
				const g = body.querySelector(`[data-loupe-gap="${after}"]`)!;
				const x = Number(g.getAttribute('x')) + Number(g.getAttribute('width')) / 2;
				const ring = document.querySelector('.loupe .loupe-ring rect')?.getBoundingClientRect();
				return { caret: p.left + ((x - vx) * p.width) / vw, ring: ring ? { left: ring.left, right: ring.right } : null };
			}, after);
			expect(seen.ring, 'a box is drawn for the caret taken').not.toBeNull();
			expect(seen.caret >= seen.ring!.left && seen.caret <= seen.ring!.right, `the box ${JSON.stringify(seen.ring)} stands on the caret at ${seen.caret}`).toBe(true);
		});
	}
});
