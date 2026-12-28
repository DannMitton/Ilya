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
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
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

/**
 * Dann 2026-12-26: "yes the russian should follow. We want consistency between manual alterations executed via word card and the
 * syllabification shown in the WYSIWYG". Every surface that shows the word divides it as the card does, and the card's reset undoes it.
 */
test('a consonant dragged in the word card moves the IPA and the Russian together, and the reset takes both back', async ({ page }) => {
	const word = page.locator('[data-word-index]').filter({ hasText: 'проглядная' }).first();
	const melody = page.locator('.markup-paper-container svg text');
	const underNotes = async (parts: string[]) => {
		await page.locator('#tab-markup').click();
		await expect.poll(async () => holds((await melody.allTextContents()).map((s) => s.trim()).filter(Boolean), parts)).toBe(true);
	};
	await underlay(page, 'sunless-01-engraved.musicxml');
	const printed = ['про', 'prɑɡ', 'гляд', 'ˈlʲɑd', 'на', 'nɑ', 'я', 'jɑ'];
	const dragged = ['прогл', 'prɑɡlʲ', 'яд', 'ˈɑd', 'на', 'nɑ', 'я', 'jɑ'];
	await underNotes(printed);

	await page.locator('#tab-text').click();
	await word.click();
	const letter = page.locator('.atom.draggable').filter({ hasText: 'л' }).first();
	await letter.scrollIntoViewIfNeeded();
	const box = (await letter.boundingBox())!;
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x - 60, y, { steps: 8 });
	await page.mouse.up();
	await expect(page.locator('.word-ipa').first()).toHaveText('prɑɡlʲ ˈɑd nɑ jɑ');
	await expect(word).toContainText('prɑɡlʲ ˈɑd nɑ jɑ');
	await underNotes(dragged);
	// The score still divides every other word.
	expect(holds((await melody.allTextContents()).map((t) => t.trim()).filter((t) => /[а-яё]/i.test(t)), ['сча', 'стье'])).toBe(true);

	const note = melody.filter({ hasText: /^прогл$/ }).first();
	await note.scrollIntoViewIfNeeded();
	const at = (await note.boundingBox())!;
	await page.mouse.click(at.x + at.width / 2, at.y - 35);
	await page.getByRole('button', { name: /^syllables$/i }).first().click();
	await expect(page.locator('.loupe-syl-slot').filter({ hasText: /^прогл/ })).toBeVisible();
	await page.keyboard.press('Escape');

	await page.locator('#tab-text').click();
	const reset = page.getByRole('button', { name: 'Reset word to engine defaults' });
	if (!(await reset.isVisible())) await word.click();
	await reset.click();
	await expect(page.locator('.word-ipa').first()).toHaveText('prɑɡ ˈlʲɑd nɑ jɑ');
	await underNotes(printed);
});

/** Lyrics emptied by hand: the score lends its words, and nothing is transcribed for them after a reload. MELODY used to draw Ilya's breaks and forget the drag. */
test('with Lyrics emptied, the score’s breaks and the drag outlive a reload', async ({ page }) => {
	await underlay(page, 'sunless-01-engraved.musicxml');
	await page.locator('#tab-text').click();
	await page.locator('[data-word-index]').filter({ hasText: 'проглядная' }).first().click();
	const letter = page.locator('.atom.draggable').filter({ hasText: 'л' }).first();
	await letter.scrollIntoViewIfNeeded();
	const box = (await letter.boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2, { steps: 8 });
	await page.mouse.up();
	await expect(page.locator('.word-ipa').first()).toHaveText('prɑɡlʲ ˈɑd nɑ jɑ');
	await page.locator('textarea.text-input').first().fill('');
	await page.waitForTimeout(2_000); // the save
	await page.reload();
	await page.locator('#tab-markup').click();
	const melody = page.locator('.markup-paper-container svg text');
	const line = async () => (await melody.allTextContents()).map((s) => s.trim()).filter(Boolean);
	await expect.poll(async () => holds(await line(), ['прогл', 'prɑɡlʲ', 'яд', 'ˈɑd']), { timeout: 30_000 }).toBe(true);
	expect(holds((await line()).filter((s) => /[а-яё]/i.test(s)), ['сча', 'стье'])).toBe(true);
});
