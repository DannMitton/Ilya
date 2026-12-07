/**
 * A7 (N.190 part 2), lane 111: the bracket cell in the Loupe's CORRECTIONS pane (`a7-printed-accidentals.musicxml`).
 * Bar 2's A4 draws no sign; one press draws Finale Maestro's bracketed natural (U+F5D6) on MELODY and lights the cell,
 * and a second takes it away. The pitch never changes.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=chromium correction-parens
 */
import { test, expect, type Page } from '@playwright/test';

const FIXTURE = '../../packages/score-parser/src/fixtures/a7-printed-accidentals.musicxml';
const NOTE = 'm1-3-4';

/** The codepoints of the accidental-family glyphs MELODY draws on the note, in document order. */
const glyphsOn = (page: Page, id: string) =>
	page.locator(`.score-page text[data-of-event="${id}"]`).evaluateAll((els) =>
		els.map((e) => (e.textContent ?? '').codePointAt(0)!).filter((cp) => (cp >= 0xe260 && cp <= 0xe26b) || (cp >= 0xf5d5 && cp <= 0xf5d9)),
	);

test('the bracket cell brackets a note that draws no sign, and a second press takes the brackets away', async ({ page }) => {
	test.setTimeout(180_000);
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 30_000 });
	await page.waitForTimeout(3_000);
	const hit = page.locator(`.score-page [data-hit="${NOTE}"]`).first();
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-corrections').click();
	const cell = page.locator('.loupe [data-parens-cell]');
	await expect(cell).toHaveAccessibleName('Parentheses');
	await expect(cell).toHaveAttribute('aria-pressed', 'false');
	expect(await glyphsOn(page, NOTE)).toEqual([]);
	await cell.click();
	await expect(cell).toHaveAttribute('aria-pressed', 'true');
	await expect.poll(() => glyphsOn(page, NOTE)).toEqual([0xf5d6]);
	await cell.click();
	await expect(cell).toHaveAttribute('aria-pressed', 'false');
	await expect.poll(() => glyphsOn(page, NOTE)).toEqual([]);
});

/*
 * A7 r2 (DESK DEFAULT): where MELODY is drawn in another key, the cell reads the line the page DRAWS. Corrections is reachable there
 * (the Loupe opens on a transposed page). Sunless no. 1 down a whole tone, to C major: bar 3's first note (`m2-0-1`) draws the rule's
 * courtesy natural in brackets, because the print is dropped in another key (`engraveInKey`). The cell is lit, and one press takes the
 * brackets away on the page.
 */
const SUNLESS = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const BAR3 = 'm2-0-1';

test('in another key the cell reads the drawn line: lit on the rule\'s courtesy, and one press removes the brackets', async ({ page }) => {
	test.setTimeout(180_000);
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input.hidden-input').setInputFiles(SUNLESS);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-markup').click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 30_000 });
	await page.getByRole('button', { name: 'As written', exact: true }).last().click({ timeout: 4_000 }).catch(() => {});
	const piece = page.locator('.piece-key');
	if (!(await piece.isVisible())) await page.getByRole('button', { name: /^piece/i }).first().click();
	expect(await glyphsOn(page, BAR3)).toEqual([]);
	await page.locator('.piece-key-pill').first().click();
	await page.locator('[data-transposition-ribbon] .node-hit[data-semitones="-2"]').click();
	await expect(page.locator('.piece-key span').first()).toHaveText('Key: C major, transposed');
	await page.keyboard.press('Escape');
	await expect.poll(() => glyphsOn(page, BAR3)).toEqual([0xf5d6]);
	const hit = page.locator(`.score-page [data-hit="${BAR3}"]`).first();
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-corrections').click();
	const cell = page.locator('.loupe [data-parens-cell]');
	await expect(cell).toHaveAttribute('aria-pressed', 'true');
	await cell.click();
	await expect(cell).toHaveAttribute('aria-pressed', 'false');
	await expect.poll(() => glyphsOn(page, BAR3)).toEqual([0xe261]);
});
