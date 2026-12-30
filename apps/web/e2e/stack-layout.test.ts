import { test, expect, type Page } from '@playwright/test';
import { ROW_GAP, ROW_HEIGHT, STACK_STEP } from '../src/lib/stack-layout';
import { waitForDictionary } from './helpers';

/*
 * THE STACK AS THE BROWSER DRAWS IT (Dann, 2026-12-28; `src/lib/stack-layout.ts` holds the layout and its numbers). Heights and
 * baselines need a browser, so they are measured here: even steps, one gap, a translation under the last line it covers, and
 * rows and page breaks that stay where they are when the translations are off, on screen and in print.
 *
 * The lines below are given their translations on the way out of `pipeline.ts`, as the dev server serves it, so the case does
 * not depend on the library's own translations (`fourth-line.test.ts` reads those).
 */
const POEM = ['Как над горячею золой', 'Дымится свиток и сгорает', 'И огнь сокрытый и глухой', 'Слова и строки пожирает,', 'Так грустно тлится жизнь моя', 'И с каждым днем уходит дымом,', 'Так постепенно гасну я', 'В однообразье нестерпимом!', 'О Небо, если бы хоть раз', 'Сей пламень развился по воле,', 'И, не томясь, не мучась доле,', 'Я просиял бы и погас!'];
const LONG = 'and, like the smoke that rises from the ashes of a scroll, it goes off slowly into the dark sky each day, never to come back to me again';
type Given = Record<number, { translation?: string; joinsNext?: boolean }>;
const GIVEN: Given = { 0: { joinsNext: true }, 1: { translation: 'As a scroll smokes and burns away over hot ashes,' }, 2: { joinsNext: true }, 3: { translation: LONG }, 4: { translation: 'so my life sadly smoulders' }, 6: { joinsNext: true }, 7: { translation: 'so I gradually go out' }, 8: { joinsNext: true }, 9: { joinsNext: true }, 10: { joinsNext: true }, 11: { translation: LONG } };

async function open(page: Page, language: string, given: Given, shown: boolean) {
	const patch = async (glob: RegExp, find: RegExp, put: string) =>
		page.route(glob, async (route) => {
			const response = await route.fetch();
			const body = await response.text();
			expect(body, `${glob} has the text this test patches`).toMatch(find);
			await route.fulfill({ response, body: body.replace(find, put) });
		});
	await patch(/\/src\/lib\/pipeline\.ts/, /endsStanza: endsStanza\[lineIdx\] \?\? false/, `$&, ...(${JSON.stringify(given)}[lineIdx] ?? {})`);
	await page.route(/dictionary\.fourth-line\./, (route) => route.abort());
	await page.addInitScript((on) => localStorage.setItem('ilya:showTranslations', String(on)), shown);
	await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('textarea.text-input').fill(POEM.join('\n'));
	await expect(page.locator('.paper-page:visible .verse-row')).toHaveCount(POEM.length);
	await page.evaluate(() => document.fonts.ready);
	await settled(page);
}

/** The rows, once two readings a moment apart agree: the pages are cut again as fonts arrive, and when the medium changes. */
async function settled(page: Page) {
	await page.bringToFront(); // a page behind another reports no change of size
	let last = '';
	await expect
		.poll(async () => {
			const now = JSON.stringify(await rows(page));
			const same = now === last;
			last = now;
			return same;
		}, { intervals: [0, 400] })
		.toBe(true);
	return rows(page);
}

/** Every page's rows: top and height from the page's top, the baselines of the row's lines of type, and the room above the footer. */
const rows = (page: Page) =>
	page.locator('.paper-page:visible').evaluateAll((pages) => {
		const round = (n: number) => Math.round(n * 100) / 100;
		const baseline = (e: Element) => {
			const mark = document.createElement('span');
			mark.style.cssText = 'display:inline-block;width:0;height:0';
			e.prepend(mark);
			const y = mark.getBoundingClientRect().bottom;
			mark.remove();
			return y;
		};
		return pages.map((pg) => {
			const top = pg.getBoundingClientRect().top;
			const footer = Math.min(...[...pg.querySelectorAll('.page-footer .provenance-legend, .page-footer .footer-hairline')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top - top));
			return {
				footer,
				rows: [...pg.querySelectorAll('.verse-row')].map((row) => {
					const r = row.getBoundingClientRect();
					const last = row.querySelector('.translation-row');
					const type = [...['.ipa-row', '.cyrillic-row', '.gloss-row'].map((s) => row.querySelector(`.word-stack:last-child ${s}`)!), ...(last ? [last] : [])].map(baseline);
					return { top: round(r.top - top), height: round(r.height), steps: type.slice(1).map((y, i) => round(y - type[i])), visible: last ? getComputedStyle(last).visibility : null };
				}),
			};
		});
	});

for (const language of ['en', 'fr']) {
	test(`${language}: even steps, one gap, and nothing moves when the translations go off, on screen and in print`, async ({ page, context }) => {
		test.setTimeout(120_000);
		await open(page, language, GIVEN, true);
		const off = await context.newPage();
		await open(off, language, GIVEN, false);

		for (const media of ['screen', 'print'] as const) {
			const seen = async (p: Page) => {
				await p.bringToFront();
				await p.emulateMedia({ media });
				return settled(p);
			};
			const [shown, hidden] = [await seen(page), await seen(off)];
			const place = (pages: typeof shown) => pages.map((p) => p.rows.map((r) => [r.top, r.height]));
			expect(place(hidden), media).toEqual(place(shown));

			for (const [n, p] of shown.entries()) {
				for (const [i, r] of p.rows.entries()) {
					expect(r.steps.every((s) => Math.abs(s - STACK_STEP) < 0.1), `${media}, page ${n + 1}, row ${i + 1}: ${r.steps}`).toBe(true);
					if (i > 0) expect(r.top - (p.rows[i - 1].top + p.rows[i - 1].height)).toBeCloseTo(ROW_GAP, 1);
				}
				const end = p.rows.at(-1)!;
				expect(end.top + end.height).toBeLessThan(p.footer);
			}
			const drawn = shown.flatMap((p) => p.rows);
			expect(drawn.map((r) => (r.height - ROW_HEIGHT) / STACK_STEP)).toEqual(POEM.map((_, i) => (GIVEN[i]?.translation === LONG ? 2 : GIVEN[i]?.translation ? 1 : 0)));
			expect(drawn.map((r) => r.visible)).toEqual(POEM.map((_, i) => (GIVEN[i]?.translation ? 'visible' : null)));
			expect(hidden.flatMap((p) => p.rows).every((r) => r.visible !== 'visible')).toBe(true);
		}
	});
}

test('a poem with no translations keeps plain three-line rows', async ({ page }) => {
	await open(page, 'en', {}, true);
	expect((await settled(page)).flatMap((p) => p.rows).map((r) => r.height)).toEqual(POEM.map(() => ROW_HEIGHT));
});

test('a poem measured while it prints is cut as it is on screen, and stays so', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await page.emulateMedia({ media: 'print' });
	// CONTROLS leave in print, so the poem goes in by script.
	await page.locator('textarea.text-input').evaluate((e: HTMLTextAreaElement, text) => {
		e.value = text;
		e.dispatchEvent(new Event('input', { bubbles: true }));
	}, POEM.slice(0, 8).join('\n'));
	const perPage = async () => (await settled(page)).map((p) => p.rows.length);
	await expect(page.locator('.paper-page:visible .verse-row')).toHaveCount(8);
	await page.waitForTimeout(1000);
	expect(await perPage()).toEqual([8]);
	await page.emulateMedia({ media: 'screen' });
	expect(await perPage()).toEqual([8]);
});
