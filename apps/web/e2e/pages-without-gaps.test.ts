import { test, expect, type Page } from '@playwright/test';
import path from 'path';

/*
 * ILYA CHECKS ITSELF (QUEUE row 79; Dann 2026-10-11 21:50, `PRODUCT.md` "No
 * empty space mid-document", rule 6): on the tracked fixtures, every page but
 * the last of Text, Markup, and Insights, in English and French, is at most 15
 * percent empty above its footer (DESK DEFAULT). The page is measured as drawn,
 * since a page can pass its arithmetic and still be wrong on paper.
 *
 * A PAGE THE RULES COULD NOT FILL IS NOT A FAILURE, AND IT IS NAMED. Where the
 * next page's first item (a system, a row, or a block that may not break, or
 * one that breaking would leave with fewer than two lines) needs more than the
 * page's room, the page is reported as FULL with the numbers, not failed. On
 * Markup that room counts the slack its gaps already took above the floor, so a
 * page whose gaps stand at the maximum (rule 4) reads CAPPED.
 */
test.use({ viewport: { width: 1440, height: 1300 } });

const FIX = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures');
const SONGS = { 'Without Sun, no. 1': `${FIX}/sunless-01-engraved.musicxml`, 'Tchaikovsky Op. 38 no. 3': `${FIX}/tchaikovsky-op38-3-voice.musicxml` };
const LIMIT = 0.15;
const P = (step: string, octave: number, alter = 0) => ({ step, octave, alter });
const FORMANTS: Record<string, [number, number]> = { i: [280, 2250], e: [400, 2100], 'ɪ': [330, 1900], 'ɨ': [350, 1500], 'ɛ': [520, 1800], a: [700, 1300], 'ɑ': [650, 1000], 'ʌ': [600, 1200], o: [450, 900], u: [240, 800] };
function storedVoice() {
	const formants: Record<string, unknown> = {};
	for (const [v, [f1, f2]] of Object.entries(FORMANTS)) formants[v] = { f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', plausibility: 'plausible' };
	const now = '2026-09-27T12:00:00.000Z';
	return { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Voice 1', createdAt: now, updatedAt: now, calibratedAt: now, formants, voiceType: 'bass', characteristics: { rangeLow: P('B', 1, -1), rangeHigh: P('F', 4, 1), tessituraLow: P('B', 2), tessituraHigh: P('B', 3, -1), passaggioPrimary: P('A', 3), passaggioSecondary: P('D', 4, 1), source: 'manual' } }] };
}

interface Measured {
	content: number;
	empty: number;
	/** Room the page could still give: its empty space, plus its system gaps above the floor (Markup). */
	room: number;
	/** What the page's first item needs, with its gap. */
	first: number;
}

async function measure(page: Page): Promise<Measured[]> {
	return page.locator('.paper-page:visible').evaluateAll((pages) =>
		pages.map((pg) => {
			const pr = pg.getBoundingClientRect();
			const rel = (r: DOMRect) => ({ t: r.top - pr.top, b: r.bottom - pr.top });
			const skip = (e: Element) => e.closest('.page-footer, .running-header, .tab-mark') || (e.closest('details:not([open])') && !e.closest('summary'));
			let top = Infinity;
			let bottom = -Infinity;
			for (const e of pg.querySelectorAll('*')) {
				// A paragraph with a link inside it still carries its own words: when a page break puts the link overleaf, those words are all this page shows.
				const ownWords = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== '');
				if (skip(e) || (e.children.length > 0 && !ownWords && !(e instanceof SVGElement)) || (e instanceof SVGElement && e.tagName !== 'svg')) continue;
				const cs = getComputedStyle(e);
				if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
				const r = e.getBoundingClientRect();
				if (r.width < 1 || r.height < 1 || r.height > pr.height * 0.95) continue;
				const q = rel(r);
				const clip = e.closest('.part');
				if (clip) {
					const c = rel(clip.getBoundingClientRect());
					q.t = Math.max(q.t, c.t);
					q.b = Math.min(q.b, c.b);
					if (q.b <= q.t) continue;
				}
				top = Math.min(top, q.t);
				bottom = Math.max(bottom, q.b);
			}
			const head = pg.querySelector('.running-header');
			const contentTop = head ? rel(head.getBoundingClientRect()).b : top;
			let footer = pr.height;
			for (const c of pg.querySelectorAll('.page-footer .apparatus > *, .page-footer .provenance-legend, .page-footer .broad-legend, .page-footer .footer-hairline')) {
				const r = c.getBoundingClientRect();
				if (r.height > 0) footer = Math.min(footer, r.top - pr.top);
			}
			const systems = [...pg.querySelectorAll('svg[data-system]')].map((s) => rel(s.getBoundingClientRect()));
			const gaps = systems.slice(1).map((s, k) => s.t - systems[k].b);
			// Insights: the first BLOCK, not its whole squircle; a squircle adds its border and padding (17 px each edge).
			const firstEl = pg.querySelector('.column > :first-child');
			const block = firstEl?.classList.contains('squircle') ? firstEl.firstElementChild : firstEl;
			const items = systems.length ? systems : block ? [rel(block.getBoundingClientRect())] : [...pg.querySelectorAll('.verse-line')].map((e) => rel(e.getBoundingClientRect()));
			const first = items.length ? items[0].b - items[0].t + (block && block !== firstEl ? 34 : 0) : 0;
			const floor = gaps.length ? Math.min(...gaps) : 0;
			// Insights keeps 16 px clear above its footer (the frame's `HEADER_GAP`, lane 80; it was its own 40) and 16 px between segments: not room.
			const reserved = pg.classList.contains('insights-page') ? 16 + 16 : 0;
			return { content: footer - contentTop, empty: footer - bottom, room: footer - bottom - reserved + gaps.reduce((t, g) => t + (g - floor), 0), first: first + floor };
		}),
	);
}

for (const [song, file] of Object.entries(SONGS)) {
	for (const doc of ['text', 'markup', 'insights'] as const) {
		for (const language of ['en', 'fr'] as const) {
			test(`${song}, ${doc}, ${language}: no page but the last is more than 15 percent empty`, async ({ page }) => {
				test.setTimeout(180_000);
				await page.addInitScript(([l, s]) => {
					localStorage.setItem('ilya:language', l);
					localStorage.setItem('shane.profiles.v2', s);
				}, [language, JSON.stringify(storedVoice())]);
				await page.goto('/');
				await page.locator('input[type="file"].hidden-input').setInputFiles(file);
				await page.waitForTimeout(8000);
				await page.evaluate((d) => (document.querySelector(`#tab-${d}`) as HTMLElement | null)?.click(), doc);
				await page.waitForTimeout(doc === 'markup' ? 10_000 : 7000);
				const pages = await measure(page);
				expect(pages.length).toBeGreaterThan(0);
				const failures: string[] = [];
				pages.slice(0, -1).forEach((p, n) => {
					const share = p.empty / p.content;
					if (share <= LIMIT) return;
					const next = pages[n + 1];
					const label = `${song}, ${doc}, ${language}, page ${n + 1}: ${Math.round(share * 1000) / 10} percent empty (${Math.round(p.empty)} px)`;
					if (next.first > p.room) {
						console.log(`${doc === 'markup' && p.room > p.empty ? 'CAPPED' : 'FULL'}: ${label}; page ${n + 2}'s first item needs ${Math.round(next.first)} px, the page has ${Math.round(p.room)}`);
					} else failures.push(label);
				});
				expect(failures, failures.join('\n')).toEqual([]);
			});
		}
	}
}

/*
 * NOTHING RUNS INTO THE FOOTER (QUEUE row 96; Dann 2026-10-14 03:10, "That is unaccveptable and must not be allowed
 * in production", transcribed as written). On every page, the last included, of Text, Markup, and Insights, in
 * English and French, on screen and under print, nothing painted reaches the top of the page's footer: `measure()`'s
 * `empty` is never below zero. Insights is measured again with "N more observations" opened, its one screen-only block.
 */
async function overlaps(page: Page, label: string): Promise<string[]> {
	const out: string[] = [];
	for (const media of ['screen', 'print'] as const) {
		await page.emulateMedia({ media });
		await page.waitForTimeout(500);
		(await measure(page)).forEach((p, n) => {
			if (p.empty < 0) out.push(`${label}, ${media}, page ${n + 1}: content runs ${Math.round(-p.empty * 10) / 10} px into the footer`);
		});
	}
	/* `null` RESETS the override. `'screen'` left it set, and `page.pdf()` prints with whatever media is set (Playwright: it uses `print` unless the page was
	   told otherwise), so the PDF the caller then took was a SCREEN-media print: INSIGHTS printed 1 page against its 2 sheets (closing polish lane, step 12). */
	await page.emulateMedia({ media: null });
	return out;
}

for (const [song, file] of Object.entries(SONGS)) {
	for (const doc of ['text', 'markup', 'insights'] as const) {
		for (const language of ['en', 'fr'] as const) {
			test(`${song}, ${doc}, ${language}: nothing on any page reaches its footer`, async ({ page }) => {
				test.setTimeout(180_000);
				await page.addInitScript(([l, s]) => {
					localStorage.setItem('ilya:language', l);
					localStorage.setItem('shane.profiles.v2', s);
				}, [language, JSON.stringify(storedVoice())]);
				await page.goto('/');
				await page.locator('input[type="file"].hidden-input').setInputFiles(file);
				await page.waitForTimeout(8000);
				await page.evaluate((d) => (document.querySelector(`#tab-${d}`) as HTMLElement | null)?.click(), doc);
				await page.waitForTimeout(doc === 'markup' ? 10_000 : 7000);
				expect(await page.locator('.paper-page:visible').count()).toBeGreaterThan(0);
				const failures = await overlaps(page, `${song}, ${doc}, ${language}${doc === 'insights' ? ', list closed' : ''}`);
				if (doc === 'insights') {
					const more = page.locator('.paper-page:visible details.more > summary');
					if ((await more.count()) === 0) console.log(`NO MORE BLOCK: ${song}, ${language}; the opened case passes`);
					else {
						await more.first().click();
						await page.waitForTimeout(1000);
						failures.push(...(await overlaps(page, `${song}, ${doc}, ${language}, list opened`)));
					}
				}
				expect(failures, failures.join('\n')).toEqual([]);
			});
		}
	}
}

/*
 * TEXT FITS ITS PAGE FOR ANY SONG, NOT ONLY THE TRACKED FIXTURES (poem library build 1, step 7, part 1; Dann
 * 2026-11-03 20:37 to 20:39: "fix it correctly and for posterity"; `page-fit.ts` says what was wrong). Three songs that
 * the two fixtures above do not reach, typed into Lyrics, in both languages and both media:
 *   - MANY SHORT LINES (36 one-row lines, with a legend in the footer): the rows and the gap come from measured heights;
 *   - LINES THAT WRAP: seven long words a line, which the old seven-words-a-row estimate counted as one row and the
 *     browser wraps to three, so the page's rows must be counted from the wrap, not the words;
 *   - A TALLER FOOTER: the legend given 20 px more, standing for a footer of two legend rows, which the page reserves
 *     because it measures the footer (a reserve of a constant 80 would run into it).
 * The A4 case cannot be reached here (Text passes `"letter"`); it is a unit test (`page-fit.test.ts`).
 */
const SHORT_LINES = Array.from({ length: 36 }, () => 'елка зеленый ежик').join('\n');
const WRAPPING_LINES = Array.from({ length: 14 }, () => 'достопримечательностями достопримечательностями достопримечательностями достопримечательностями достопримечательностями достопримечательностями достопримечательностями').join('\n');

/** The pages this far down the document's height that are more than 15 percent empty and could have taken the next item. */
async function emptyBands(page: Page, label: string): Promise<string[]> {
	const pages = await measure(page);
	const failures: string[] = [];
	pages.slice(0, -1).forEach((p, n) => {
		if (p.empty / p.content <= LIMIT) return;
		if (pages[n + 1].first <= p.room) failures.push(`${label}, page ${n + 1}: ${Math.round((p.empty / p.content) * 1000) / 10} percent empty (${Math.round(p.empty)} px)`);
	});
	return failures;
}

for (const [name, lyrics, taller] of [['36 short lines', SHORT_LINES, false], ['14 wrapping lines', WRAPPING_LINES, false], ['36 short lines under a taller footer', SHORT_LINES, true]] as const) {
	for (const language of ['en', 'fr'] as const) {
		test(`${name}, text, ${language}: every page ends above its footer, on screen and in print, and none is left half empty`, async ({ page }) => {
			test.setTimeout(180_000);
			await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
			await page.goto('/');
			await page.locator('textarea.text-input').waitFor();
			await page.waitForFunction(() => (document.querySelector('textarea.text-input') as HTMLTextAreaElement).dataset.dictionary === 'settled', null, { timeout: 60_000 });
			if (taller) await page.addStyleTag({ content: '.provenance-legend { padding-bottom: 20px; }' });
			await page.locator('#intake-tab-lyrics').click();
			await page.locator('textarea.text-input').focus();
			await page.keyboard.insertText(lyrics);
			await page.waitForTimeout(3000);
			await page.evaluate(() => (document.querySelector('#tab-text') as HTMLElement | null)?.click());
			await page.waitForTimeout(7000);
			const count = await page.locator('.paper-page:visible').count();
			expect(count, 'the song needs more than one page').toBeGreaterThan(2);
			const label = `${name}, text, ${language}`;
			const failures = [...(await overlaps(page, label)), ...(await emptyBands(page, label))];
			expect(failures, failures.join('\n')).toEqual([]);
		});
	}
}

/*
 * A PLACEHOLDER VOICE (QUEUE row 166; Fable's review of steps 5 to 7, step 8 (d)). A stored voice with a declared type
 * and no formants, French, song 1: MELODY and then INSIGHTS draw from the type's placeholder values (`generic`), with a
 * subtitle that wraps and a lede above the findings. On each: nothing on any page reaches its footer, on screen and under
 * print, and the pages Chromium prints equal the sheets on screen.
 */
const pdfPageCount = (pdf: Buffer): number => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;

test('a placeholder baritone, French, song 1: MELODY then INSIGHTS reach no footer, and print as many pages as there are sheets', async ({ page }) => {
	test.setTimeout(240_000);
	const now = '2026-11-10T12:00:00.000Z';
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Voix 1', createdAt: now, updatedAt: now, formants: {}, voiceType: 'baritone' }] };
	await page.addInitScript(([l, s]) => {
		localStorage.setItem('ilya:language', l);
		localStorage.setItem('shane.profiles.v2', s);
	}, ['fr', JSON.stringify(store)]);
	await page.goto('/');
	await page.locator('input[type="file"].hidden-input').setInputFiles(SONGS['Without Sun, no. 1']);
	await page.waitForTimeout(8000);
	for (const doc of ['markup', 'insights'] as const) {
		await page.evaluate((d) => (document.querySelector(`#tab-${d}`) as HTMLElement | null)?.click(), doc);
		await page.waitForTimeout(doc === 'markup' ? 10_000 : 7000);
		const sheets = await page.locator('.paper-page:visible').count();
		expect(sheets, `${doc}: there is something to print`).toBeGreaterThan(0);
		// It is the placeholder page, not the withheld one: the French lede or the placeholder subtitle is on it.
		const text = await page.locator(doc === 'markup' ? '.markup-paper-container' : '.insights-container').innerText();
		expect(text, `${doc}: drawn from research-based values`).toMatch(/valeurs fondées sur la recherche/i); // lane 162's term (Dann 2026-12-16 18:09 UTC)
		expect(await overlaps(page, `placeholder baritone, ${doc}, fr`), `${doc}: nothing reaches a footer`).toEqual([]);
		const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
		expect(pdfPageCount(pdf), `${doc}: pages printed against sheets on screen`).toBe(sheets);
	}
});
