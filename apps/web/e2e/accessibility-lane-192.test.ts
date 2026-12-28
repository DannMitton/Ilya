/**
 * Lane 192: what the full accessibility check of 2026-12-24 found and fixed (WCAG 2.2 AA), each pinned where Chromium can
 * see it. No screen reader is driven here; how VoiceOver speaks these is confirmed by a person.
 */
import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary, transcribe } from './helpers';

const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const active = (page: Page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.className || '');

test.describe('accessibility, desktop', () => {
	test.setTimeout(90_000);

	for (const [tab, name] of [['#tab-learn', '1 · The Letters'], ['#tab-guide', 'QuickStarts']] as const) {
		test(`from ${tab}, a keyboard reaches TEXT, and a closed list of contents takes no Tab stop`, async ({ page }) => {
			await page.goto('/');
			await waitForDictionary(page);
			await page.locator(tab).click();
			await expect(page.locator(tab)).toHaveAttribute('aria-current', 'page');
			await expect(page.locator('#tab-text')).toHaveAttribute('tabindex', '0');

			const chevron = page.getByRole('button', { name: `Expand or collapse, ${name}` });
			await expect(chevron).toHaveAttribute('aria-expanded', /true|false/);
			if ((await chevron.getAttribute('aria-expanded')) === 'true') await chevron.press('Enter');
			await expect(chevron).toHaveAttribute('aria-expanded', 'false');
			await expect(page.locator('.toc-children:not(.expanded) .toc-sub').first()).toBeHidden();
			await chevron.focus();
			await page.keyboard.press('Tab');
			await page.keyboard.press('Tab');
			expect(await active(page)).not.toMatch(/toc-sub|toc-deep/);
			await chevron.press('Enter');
			await expect(chevron).toHaveAttribute('aria-expanded', 'true');
			await page.keyboard.press('Tab');
			await page.keyboard.press('Tab');
			expect(await active(page)).toContain('toc-sub');

			await page.locator('#tab-text').focus();
			await page.keyboard.press('Enter');
			await expect(page.locator('#tab-text')).toHaveAttribute('aria-selected', 'true');
		});
	}

	test('Shift and an arrow move a consonant to the next syllable, and focus stays on it', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, 'чистой');
		await page.locator('[data-word-index="0-0"]').click();
		const syllable = (n: number) => page.locator('.ribbon-body [role="group"]').nth(n).locator('.atom-char');
		await expect(syllable(0)).toHaveText(['ч', 'и', 'с']);
		const s = page.locator('.ribbon-body .atom', { has: page.locator('.atom-char', { hasText: /^с$/ }) });
		await expect(s).toHaveAttribute('aria-keyshortcuts', 'Shift+ArrowRight');
		await page.locator('.ribbon-body .atom').first().focus();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('ArrowRight');
		await expect(s).toBeFocused();
		await page.keyboard.press('Shift+ArrowRight');
		await expect(syllable(0)).toHaveText(['ч', 'и']);
		await expect(s).toBeFocused();
		await page.keyboard.press('Shift+ArrowLeft');
		await expect(syllable(0)).toHaveText(['ч', 'и', 'с']);
		await expect(s).toBeFocused();
	});

	for (const how of ['a click', 'a screen reader’s cursor'] as const)
		test(`Shift and an arrow move the consonant that ${how} reached`, async ({ page }) => {
			await page.goto('/');
			await waitForDictionary(page);
			await transcribe(page, 'чистой');
			await page.locator('[data-word-index="0-0"]').click();
			const s = page.locator('.ribbon-body .atom', { has: page.locator('.atom-char', { hasText: /^с$/ }) });
			await (how === 'a click' ? s.click() : s.focus()); // the cursor moves focus with no arrow key
			await expect(s).toBeFocused();
			await page.keyboard.press('Shift+ArrowRight');
			await expect(page.locator('.ribbon-body [role="group"]').first().locator('.atom-char')).toHaveText(['ч', 'и']);
			await expect(s).toBeFocused();
		});

	test('the ё button on a letter opens its chooser from the keyboard', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, 'небо');
		await page.locator('[data-word-index="0-0"]').click();
		await page.locator('.ribbon-body .atom').first().focus();
		await page.keyboard.press('ArrowRight');
		await expect(page.locator('.ribbon-body .atom').nth(1)).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.locator('.yo-sigla')).toBeFocused();
		await expect(page.locator('button button, button [role="button"]')).toHaveCount(0);
		await page.keyboard.press('Enter');
		await expect(page.locator('.yo-chooser')).toBeVisible();
		await expect(page.locator('.blurb-box')).toHaveCount(0);
	});

	test('Russian says it is Russian: the poem, the word card, a dictionary reading, and the sung syllables', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await expect(page.locator('textarea.text-input')).not.toHaveAttribute('lang', 'ru');
		await transcribe(page, 'помню');
		await expect(page.locator('textarea.text-input')).toHaveAttribute('lang', 'ru');
		await page.locator('[data-word-index="0-0"]').click();
		await expect(page.getByRole('region', { name: 'помню' }).locator('h2')).toHaveAttribute('lang', 'ru');
		await expect(page.locator('.atom-char').first()).toHaveAttribute('lang', 'ru');
		await page.locator('.dict-button').click();
		// The headword is part of the button's name, in its own language; a label used to flatten it.
		await expect(page.locator('.dict-lemma').first()).toHaveAttribute('lang', 'ru');
		await page.locator('input.hidden-input').first().setInputFiles(FIXTURE);
		await page.locator('#tab-markup').click();
		await expect(page.locator('.score-page svg text[lang="ru"]').first()).toBeAttached({ timeout: 20_000 });
	});

	test('a character typed on a button outside the Loupe leaves the music alone', async ({ page }) => {
		await page.goto('/');
		await page.locator('input.hidden-input').first().setInputFiles(FIXTURE);
		await page.locator('#tab-markup').click();
		const note = page.locator('.score-page [data-hit][role="button"]').first();
		await note.waitFor({ state: 'attached' });
		await page.waitForTimeout(4_000);
		await note.focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('.loupe')).toBeFocused();
		await page.locator('.loupe [role="tab"]').nth(1).click();
		const readout = page.locator('.loupe .readout');
		const before = (await readout.textContent())!;
		await page.locator('#tab-guide').focus();
		await page.keyboard.press('7');
		await page.keyboard.press('Delete');
		await page.waitForTimeout(300);
		await expect(readout).toHaveText(before);
		await page.locator('.loupe').focus();
		await page.keyboard.press('7');
		await expect(readout).not.toHaveText(before);
	});

	test('with motion reduced, the app scrolls at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.addInitScript(() => {
			const w = window as unknown as { smooth: number };
			w.smooth = 0;
			const real = Element.prototype.scrollIntoView;
			Element.prototype.scrollIntoView = function (o) {
				if (typeof o === 'object' && o?.behavior === 'smooth') w.smooth++;
				real.call(this, o);
			};
		});
		await page.goto('/');
		await page.locator('#tab-learn').click();
		await page.locator('[data-heading-id="learn-notation"]').click();
		await expect(page.locator('#learn-notation')).toBeVisible();
		await page.waitForTimeout(800);
		expect(await page.evaluate(() => (window as unknown as { smooth: number }).smooth)).toBe(0);
	});
});
