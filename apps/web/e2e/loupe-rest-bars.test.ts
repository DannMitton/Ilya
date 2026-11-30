/**
 * Lane A step 8, BLOCKED, so `fixme`. The intended assertion: the Loupe opens on a bar of rests. `openAt` used to return silently where a bar had no sung note, so the arrow from bar 8
 * to bar 7 of «Средь шумного бала» did nothing. This runs the page's OWN `openAt` (through `loupePrint.goto`, imported from the dev server:
 * one module, one instance) on a synthetic score whose bars 1 and 2 are whole rests, and reads what the Loupe holds. It establishes that
 * MEASURED 2026-11-30 on this score: `openAt` found the rest's id and called `show`, `setCursor` held the measure, and NO `.loupe` rendered, because
 * the Loupe's frame needs non-rest ids (`held-measure.ts:26`, `Loupe.svelte:508-511`, `:2279`). The control, `goto(3)` on a sung bar, opened it.
 * It says nothing about the real edition.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium loupe-rest-bars
 */
import { test, expect } from '@playwright/test';

const note = (step: string, text: string) => `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type><lyric><syllabic>single</syllabic><text>${text}</text></lyric></note>`;
const restBar = (n: number) => `<measure number="${n}">${n === 1 ? '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>' : ''}<note><rest measure="yes"/><duration>4</duration></note></measure>`;
const XML = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list>
<part id="P1">${restBar(1)}${restBar(2)}<measure number="3">${note('C', 'ма')}${note('D', 'ма')}${note('E', 'ма')}${note('F', 'ма')}</measure><measure number="4">${note('G', 'ма')}${note('A', 'ма')}${note('B', 'ма')}${note('C', 'ма')}</measure></part></score-partwise>`;

test.describe('the Loupe on a bar of rests', () => {
	test.setTimeout(120_000);

	test.fixme('the page\'s own openAt reaches a bar with no sung note, and the Loupe holds that measure', async ({ page }) => {
		await page.goto('/');
		await page.locator('input.hidden-input').setInputFiles({ name: 'rests-first.musicxml', mimeType: 'application/xml', buffer: Buffer.from(XML) });
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
		await page.waitForTimeout(6_000);
		await expect(page.locator('.loupe')).toHaveCount(0);
		await page.evaluate(async () => {
			const path = '/src/lib/score/loupe-print.svelte.ts';
			const { loupePrint } = await import(/* @vite-ignore */ path);
			loupePrint.goto(2);
		});
		await page.locator('.loupe .loupe-header').waitFor();
		await expect(page.locator('.loupe-tag')).toContainText('2');
		await page.evaluate(async () => {
			const path = '/src/lib/score/loupe-print.svelte.ts';
			const { loupePrint } = await import(/* @vite-ignore */ path);
			loupePrint.goto(1);
		});
		await expect(page.locator('.loupe-tag')).toContainText('1');
		await expect(page.locator('.loupe')).toHaveCount(1);
	});
});
