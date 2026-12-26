/**
 * Lane 164 (Dann 2026-12-17, "wire the tap before the beta"): on a phone held upright TEXT opens in the reading view (lane 148 fix 2),
 * and a word tapped there opens the same card as on the page. The singer stays in the reading view, and the tapped word is the one
 * marked selected. GUIDE QuickStart "Transcribe a Russian text", step 5 ("Select a word marked VERIFY"), rests on this.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone reading-view-word-tap
 */
import { test, expect } from '@playwright/test';

const POEM = 'Средь шумного бала\nслучайно блорфа тайна';

test('a word tapped in the reading view opens its card, and the reading view stays', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').tap();
	const ta = page.locator('textarea.text-input');
	await expect(ta).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await ta.fill(POEM);
	await page.locator('.paper-container [data-word-index="1-1"]').waitFor({ state: 'attached' });
	await page.locator('.drawer-pull').tap();

	// The reading view is where TEXT opens on a phone held upright.
	const aid = page.locator('.stage-aid:not([inert])');
	await expect(aid).toBeVisible();
	const band = (name: string) => page.getByRole('button', { name: new RegExp(`^${name}$`, 'i') });
	await expect(band('Analysis')).toHaveAttribute('aria-expanded', 'false');

	const word = aid.locator('[data-word-index="1-1"]');
	await word.tap();
	await expect(band('Analysis')).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'true');
	await expect(word).toHaveClass(/\bselected\b/);
	// The card names the word that was tapped.
	await expect(page.locator('[data-band-head="analysis"]').locator('..')).toContainText('блорфа');
	// The singer is still in the reading view: the page has not come forward.
	await expect(aid).toHaveCount(1);
	await expect(page.locator('.stage-page')).toHaveAttribute('inert', '');

	// A second word moves the mark; the first is no longer selected.
	await page.locator('.drawer-pull').tap();
	const other = aid.locator('[data-word-index="0-1"]');
	await other.tap();
	await expect(other).toHaveClass(/\bselected\b/);
	await expect(word).not.toHaveClass(/\bselected\b/);
	await expect(band('Analysis')).toHaveAttribute('aria-expanded', 'true');
});
