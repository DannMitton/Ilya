import { expect, test, type Page } from '@playwright/test';
import { addScore, waitForDictionary, waitForSeats } from './helpers';

/*
 * On a slow connection the dictionary takes many seconds, and a singer can paste or type a poem meanwhile. The transcription follows when
 * the dictionary is there. A song whose words carry work still waits, because a change of its words has to take that work along.
 */
const LINES = 'Я помню чудное мгновенье\nПередо мной явилась ты';
const SCORE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';
const field = (page: Page) => page.locator('textarea.text-input');
const words = (page: Page) => page.locator('[data-word-index]');

/** Holds the dictionary back until the function it returns is called. */
async function holdDictionary(page: Page): Promise<() => void> {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/data/dictionary.core.*', async (route) => {
		await held;
		await route.continue();
	});
	return release;
}

test('a poem pasted while the dictionary loads is transcribed when it lands', async ({ page }) => {
	const release = await holdDictionary(page);
	await page.goto('/');
	await field(page).fill(LINES);
	await expect(field(page)).toHaveAttribute('data-dictionary', 'loading');
	await expect(page.locator('.main-content')).toContainText('Loading dictionary');
	await expect(words(page)).toHaveCount(0);
	release();
	await waitForDictionary(page);
	await expect(page.locator('[data-word-index="1-3"]')).toBeVisible();
	await expect(page.locator('.main-content')).not.toContainText('Loading dictionary');
	await expect(field(page)).toHaveValue(LINES);
});

test('keys typed across the dictionary’s arrival are all kept, and the last text is the one transcribed', async ({ page }) => {
	const release = await holdDictionary(page);
	await page.goto('/');
	await field(page).focus();
	await page.keyboard.type('Я помню чудное', { delay: 20 });
	release();
	await page.keyboard.type(' мгновенье, передо мной явилась ты', { delay: 60 });
	await waitForDictionary(page);
	await expect(field(page)).toHaveValue('Я помню чудное мгновенье, передо мной явилась ты');
	await expect(field(page)).toBeFocused();
	await expect(words(page)).toHaveCount(8);
});

test('a poem written while the dictionary loads is there after a reload', async ({ page }) => {
	await holdDictionary(page);
	await page.goto('/');
	await field(page).fill(LINES);
	await page.waitForTimeout(1_500);
	await page.reload();
	await expect(field(page)).toHaveValue(LINES);
	await expect(field(page)).toBeEnabled();
});

test('where the download fails, the poem stays in the field and the app says what happened', async ({ page }) => {
	let fail = () => {};
	const held = new Promise<void>((resolve) => (fail = resolve));
	await page.route('**/data/dictionary.core.*', async (route) => {
		await held;
		await route.abort('internetdisconnected');
	});
	await page.goto('/');
	await field(page).fill(LINES);
	fail();
	await expect(page.locator('.dict-status[role=alert]')).toBeVisible();
	await expect(field(page)).toHaveValue(LINES);
	await expect(field(page)).toBeEnabled();
});

test('a song with a score waits for the dictionary, and keeps its syllables', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await addScore(page, SCORE);
	await waitForSeats(page);
	await page.waitForTimeout(1_000);
	const text = await field(page).inputValue();
	// The stored dictionary goes, as after a release that brings a new one.
	await page.goto('about:blank');
	const release = await holdDictionary(page);
	await page.addInitScript(() => void indexedDB.deleteDatabase('ilya-data'));
	await page.goto('/');
	// Letters of 1878 are modern at once. An ending in -аго waits, since only the dictionary tells «шумнаго» from «благо».
	await expect(field(page)).toHaveValue(text.replace('шумного', 'шумнаго'));
	await expect(field(page)).toBeDisabled();
	release();
	await waitForDictionary(page);
	await expect(field(page)).toHaveValue(text);
	await expect(field(page)).toBeEnabled();
	await waitForSeats(page);
});
