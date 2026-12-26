/**
 * Playback of the page (N.152): MELODY's Play, its moves, the measure field, the click track, the count-in, and what silences it.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=chromium playback
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';

const SUNLESS = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
const STROPHIC = path.resolve(process.cwd(), '../../packages/score-parser/src/fixtures/strophic-repeat.musicxml');

async function raise(page: Page, file = SUNLESS) {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(file);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.playback .pill').waitFor({ timeout: 30_000 });
}
const button = (page: Page, name: string) => page.locator('.playback').getByRole('button', { name, exact: true });
const measure = (page: Page) => page.getByRole('textbox', { name: 'Go to measure' });
const mark = (page: Page) => page.locator('[data-playback-mark]');

test('Play sounds the voice from its entry, marks the note, and Pause keeps the place', async ({ page }) => {
	await raise(page);
	await button(page, 'Play').click();
	await expect(button(page, 'Pause')).toBeFocused();
	await expect(measure(page)).toHaveValue('2');
	await expect(mark(page)).toHaveCount(1);
	const first = await mark(page).getAttribute('x');
	await expect.poll(() => mark(page).getAttribute('x'), { message: 'the mark moves with the music' }).not.toBe(first);
	await button(page, 'Pause').click();
	await expect(button(page, 'Play')).toBeVisible();
	const paused = await mark(page).getAttribute('x');
	await page.waitForTimeout(1_500);
	expect(await mark(page).getAttribute('x')).toBe(paused);
});

test('The arrows and the measure field move the song and the page', async ({ page }) => {
	await raise(page);
	await button(page, 'Play').click();
	await button(page, 'Pause').click();
	await button(page, 'Back one measure').click();
	await expect(measure(page)).toHaveValue('1');
	await expect(page.getByText('The voice enters in measure 2.')).toBeVisible();
	await button(page, 'Forward one measure').click();
	await button(page, 'Forward one measure').click();
	await expect(measure(page)).toHaveValue('3');
	await measure(page).fill('18');
	await measure(page).press('Enter');
	await expect(measure(page)).toHaveValue('18');
	await expect(mark(page), 'the page goes there, though nothing plays').toBeInViewport();
	await measure(page).fill('400');
	await measure(page).press('Enter');
	await expect(measure(page)).toHaveValue('18');
	// Measure 1 is a rest and carries no mark; the page still goes to it.
	await measure(page).fill('1');
	await measure(page).press('Enter');
	await expect(mark(page)).toHaveCount(0);
	await expect(page.locator('.score-page [data-system]').first()).toBeInViewport({ ratio: 0.5 });
	// Scrolled away by hand, Play returns to the music.
	await button(page, 'Forward one measure').click();
	await page.mouse.move(900, 400);
	await page.mouse.wheel(0, 3_000);
	await expect(mark(page)).not.toBeInViewport();
	await button(page, 'Play').click();
	await expect(mark(page)).toBeInViewport();
});

test('a song that plays on does not write over a measure being typed', async ({ page }) => {
	await raise(page);
	await button(page, 'Play').click();
	await measure(page).fill('1');
	await page.waitForTimeout(6_000);
	await expect(measure(page)).toHaveValue('1');
	await measure(page).pressSequentially('0');
	await measure(page).press('Enter');
	await expect(measure(page)).toHaveValue(/^1[01]$/);
});

test('the click track and the count-in have their own switches, kept for the next visit', async ({ page }) => {
	await raise(page);
	await button(page, 'Play').click();
	for (const name of ['Click track', 'Count-in']) {
		await expect(button(page, name)).toHaveAttribute('aria-pressed', 'false');
		await button(page, name).click();
		await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true');
	}
	await expect(button(page, 'Pause')).toBeVisible();
	await raise(page);
	await button(page, 'Play').click();
	await expect(button(page, 'Click track')).toHaveAttribute('aria-pressed', 'true');
	await expect(button(page, 'Count-in')).toHaveAttribute('aria-pressed', 'true');
	// The mark waits on the first note while the bar is counted, then moves.
	const first = await mark(page).getAttribute('x');
	await page.waitForTimeout(1_500);
	expect(await mark(page).getAttribute('x')).toBe(first);
	await expect.poll(() => mark(page).getAttribute('x'), { timeout: 15_000 }).not.toBe(first);
});

test('Close, Escape, and leaving MELODY each stop it, and nothing of it prints', async ({ page }) => {
	await raise(page);
	await button(page, 'Play').click();
	await expect(mark(page)).toHaveCount(1);
	await page.emulateMedia({ media: 'print' });
	await expect(page.locator('.playback')).toBeHidden();
	await expect(mark(page)).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await button(page, 'Close playback').click();
	await expect(button(page, 'Play')).toBeFocused();
	await expect(mark(page)).toHaveCount(0);
	await button(page, 'Play').click();
	await expect(button(page, 'Pause')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.locator('.playback .pill')).toBeVisible();
	await button(page, 'Play').click();
	await page.getByRole('tab', { name: 'TEXT' }).click();
	await expect(page.locator('.playback')).toHaveCount(0);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await expect(page.locator('.playback .pill')).toBeVisible();
});

test('a strophic song sounds verse after verse, and the mark follows into the later ones', async ({ page }) => {
	await raise(page, STROPHIC);
	await button(page, 'Play').click();
	await button(page, 'Pause').click();
	const onVerse = () =>
		page.evaluate(() => {
			const m = document.querySelector('[data-playback-mark]');
			const x = m?.getAttribute('x');
			return [...(m?.parentElement?.querySelectorAll('[data-verse-hit]') ?? [])].find((h) => h.getAttribute('x') === x)?.getAttribute('data-verse-hit')?.split('~')[1] ?? null;
		});
	const seen = new Set<string | null>();
	for (let i = 0; i < 20; i++) {
		seen.add(await onVerse());
		await button(page, 'Forward one measure').click();
	}
	expect([...seen].filter(Boolean)).toEqual(['v2', 'v3']);
});
