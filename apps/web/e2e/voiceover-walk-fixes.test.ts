/**
 * Lane 178: the findings of Dann's VoiceOver walk in Safari (2026-12-21), each pinned where Chromium can see it.
 * VoiceOver itself is not driven here; the desk confirms the spoken words on the iMac.
 */
import { test, expect } from '@playwright/test';
import { waitForDictionary, transcribe } from './helpers';

const POEM = 'Я помню чудное мгновенье:\nПередо мной явилась ты,';

test.describe('VoiceOver walk fixes (lane 178)', () => {
	test.setTimeout(90_000);

	test('in a narrow window, Tab goes from CONTROLS into the drawer it raised, and the covered paper is out of reach', async ({ page }) => {
		await page.setViewportSize({ width: 800, height: 900 });
		await page.goto('/');
		await waitForDictionary(page);
		const pull = page.locator('.drawer-pull');
		await pull.focus();
		await page.keyboard.press('Enter');
		await expect(pull).toHaveAttribute('aria-expanded', 'true');
		await page.keyboard.press('Tab');
		await expect(page.locator('.band-toggle').first()).toBeFocused();
		await expect(page.locator('main.main-content')).toHaveAttribute('inert', '');
	});

	test('the CONTROLS bands are buttons with their state, not headings', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await expect(page.getByRole('button', { name: 'REPERTOIRE' })).toHaveAttribute('aria-expanded', 'false');
		await expect(page.locator('.drawer h2 .band-toggle, .drawer h3 .station-disclosure')).toHaveCount(0);
	});

	test('with nothing in, the tab title is the app and the page, never an Untitled song', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await expect.poll(() => page.title()).toBe('Ilya - TEXT');
	});

	test('choose a file stays once a poem is in, so a keyboard can still add a score', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, POEM);
		await expect(page.getByRole('button', { name: 'choose a file' })).toBeVisible();
	});

	test('a clitic is never shown stressed, and its card says why, then takes focus', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, POEM);
		await page.locator('[data-word-index="1-0"]').first().click();
		const card = page.locator('.inspector-panel');
		await expect(card).toBeFocused();
		await expect(card.locator('.stress-circle[aria-pressed="true"]')).toHaveCount(0);
		await expect(card.locator('.clitic-note')).toHaveText('This word is usually unstressed and attaches to the next word.');
		await expect(card.locator('.atom-arrow').first()).toHaveAttribute('aria-hidden', 'true');
	});
});
