import { test, expect, type Page } from '@playwright/test';
import path from 'path';

/**
 * Rulings row 61: MELODY breaks the Russian where the score breaks it (Dann 2026-10-14: "I want o be true to the score as a default").
 * The real path: a score with words is dropped on an empty song, its words fill LYRICS, and every note is seated.
 */
test.use({ viewport: { width: 1440, height: 1300 } });

const FIXTURES = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures');

async function underlay(page: Page, file: string): Promise<string[]> {
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(path.join(FIXTURES, file));
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-markup').click();
	await expect(page.locator('.markup-paper-container .score-window').first()).toBeVisible({ timeout: 20_000 });
	const texts = page.locator('.markup-paper-container svg text');
	await expect(texts.filter({ hasText: /^[а-яё]+$/i }).first()).toBeAttached();
	return (await texts.allTextContents()).map((s) => s.trim()).filter((s) => /[а-яё]/i.test(s));
}

/** Does `parts` stand somewhere in the line, one after the other? */
const holds = (line: string[], parts: string[]) => line.some((_, i) => parts.every((p, k) => line[i + k]?.replace(/[.,;]/g, '') === p));

test('Mussorgsky, Sunless 1: «про-гляд-на-я» and «сча-стье», as printed', async ({ page }) => {
	const line = await underlay(page, 'sunless-01-engraved.musicxml');
	expect(holds(line, ['про', 'гляд', 'на', 'я']), line.join(' ')).toBe(true);
	expect(holds(line, ['сча', 'стье']), line.join(' ')).toBe(true);
});

test('Tchaikovsky, op. 38 no. 3: «по-кры-ва-ла», as printed', async ({ page }) => {
	const line = await underlay(page, 'tchaikovsky-op38-3-voice.musicxml');
	expect(holds(line, ['по', 'кры', 'ва', 'ла']), line.join(' ')).toBe(true);
});
