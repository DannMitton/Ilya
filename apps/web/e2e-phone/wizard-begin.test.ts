/**
 * THE CHOICE COMES FIRST, THEN BEGIN (lane 148 fix 10, Dann 2026-12-14), on three short phones, in English and in French. This replaces lane 75 item 3's guard
 * (QUEUE row 167), which held Begin on screen at the moment of choice by laying the picker after it on a short touch screen; Dann ruled the order instead:
 * the voice-type choice, then Begin. With contralto chosen (so the picker's note is shown), Begin sits below the nine choices and the note, and a scroll
 * brings the whole of it into view with nothing on top of it.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone wizard-begin
 *
 * It is a guard on geometry, not on wording: no sentence is asserted.
 */
import { test, expect, type Page } from '@playwright/test';

const NOW = '2026-11-01T10:00:00.000Z';
const SIZES = [
	{ width: 390, height: 667 },
	{ width: 375, height: 667 },
	{ width: 360, height: 640 }
];

async function openWelcome(page: Page, language: 'en' | 'fr') {
	// A voice with no type, so the welcome screen asks for one (`askTypeFirst`).
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, calibratedAt: NOW, formants: {} }] };
	await page.addInitScript(([s, lang]) => { localStorage.setItem('ilya:language', lang); localStorage.setItem('shane.profiles.v2', s); }, [JSON.stringify(store), language] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').click();
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.getByRole('button', { name: /^(voice|voix)$/i }).click();
	// The door is named for the state: nothing recorded (`calib.pane.door.record`).
	await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles)$/i }).click();
	await expect(page.locator('.vt-first')).toBeVisible();
}

/** Everything the claim needs, read in one pass from the live render: Begin's box, the scroll box's, what is on top at Begin's centre, and the boxes Begin must not cover. */
async function geometry(page: Page) {
	return page.evaluate(() => {
		const box = (e: Element) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
		const body = document.querySelector('.takeover-body')!;
		const begin = [...document.querySelectorAll('.wizard-phase .wizard-primary')].find((b) => b.closest('.wizard-phase'))!;
		const r = begin.getBoundingClientRect();
		const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
		return {
			scrollTop: body.scrollTop,
			viewport: innerHeight,
			begin: box(begin),
			scroller: box(body),
			onTop: !!top && (top === begin || begin.contains(top)),
			choices: [...document.querySelectorAll('.vt-first .vt-option')].map(box),
			note: box(document.querySelector('.vt-first .vt-note')!),
			noteText: (document.querySelector('.vt-first .vt-note')!.textContent ?? '').trim()
		};
	});
}
type Box = { top: number; bottom: number; left: number; right: number };
const overlaps = (a: Box, b: Box) => a.top < b.bottom && b.top < a.bottom && a.left < b.right && b.left < a.right;

for (const size of SIZES) {
	test.describe(`${size.width} by ${size.height}`, () => {
		test.use({ viewport: size });
		for (const language of ['en', 'fr'] as const) {
			test(`${language}: contralto chosen, the choice comes before Begin, and Begin scrolls whole into view, uncovered`, async ({ page }) => {
				await openWelcome(page, language);
				await page.locator('input[name="voice-type-first"][value="contralto"]').check();
				// The note is shown (it is what makes the screen too tall). The scroll is left where the singer's own tap put it: nothing is reset.
				await expect(page.locator('.vt-first .vt-note p')).toBeVisible();
				const g = await geometry(page);
				expect(g.noteText.length, 'the note is shown').toBeGreaterThan(0);
				expect(g.choices.length, 'the nine choices').toBe(9);
				// 1. The choice comes first: Begin starts below the nine choices and the note.
				for (const [k, c] of g.choices.entries()) expect(g.begin.top, `Begin below choice ${k + 1}`).toBeGreaterThanOrEqual(c.bottom);
				expect(g.begin.top, 'Begin below the note').toBeGreaterThanOrEqual(g.note.bottom);
				// 2. Begin is in reach: brought into view, it is whole inside the scroll box and the window, and nothing sits over it.
				await page.locator('.wizard-phase .wizard-primary').first().scrollIntoViewIfNeeded();
				const h = await geometry(page);
				expect(h.begin.top, 'Begin starts inside the scroll box').toBeGreaterThanOrEqual(h.scroller.top);
				expect(h.begin.bottom, 'Begin ends inside the scroll box').toBeLessThanOrEqual(h.scroller.bottom);
				expect(h.begin.bottom, 'Begin ends inside the window').toBeLessThanOrEqual(h.viewport);
				expect(h.onTop, 'nothing sits over Begin').toBe(true);
				for (const [k, c] of h.choices.entries()) expect(overlaps(h.begin, c), `choice ${k + 1}`).toBe(false);
			});
		}
	});
}
