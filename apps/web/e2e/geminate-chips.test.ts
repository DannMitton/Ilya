import { test, expect } from '@playwright/test';
import { expandStation, transcribe, waitForDictionary } from './helpers';

/**
 * Lane 161: the Inspector's consonant chips follow the geminate toggle (Dann, 2026-12-16). Each letter is its own chip; бесшумно's
 * ⟨с⟩ and ⟨ш⟩ each carry one [ʃ] with doubled symbols, and the pair shows one [ʃː] with length marks. The page's IPA keeps the long
 * consonant whole in the later syllable.
 */
test('бесшумно: chips and IPA in both positions of the geminate toggle', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await transcribe(page, 'бесшумно');
	await expect(page.locator('[data-word-index="0-0"]')).toContainText('бесшумно');
	await page.locator('[data-word-index="0-0"]').click();
	await expandStation(page, 'Analysis');
	const read = async () => ({
		ipa: (await page.locator('.word-ipa').first().innerText()).trim(),
		chips: await page.locator('.ribbon-body .atom').evaluateAll((els) => els.map((e) => `${e.querySelector('.atom-char')?.textContent}${e.querySelector('.atom-ipa')?.textContent}`)),
		groups: await page.locator('.ribbon-body [role="group"][aria-label^="Syllable"]').count(),
	});
	const doubled = await read();
	expect(doubled.ipa).toBe('bʲɪ ˈʃʃum nʌ');
	// The page itself, not only the Inspector, keeps the default division (ванна below)
	expect(doubled.chips.slice(2, 4)).toEqual(['сʃ', 'шʃ']);
	expect(doubled.groups).toBe(3);

	await expandStation(page, 'IPA');
	const toggle = page.getByRole('switch', { name: 'Length markers [tː]' });
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-checked', 'true');
	await expect(page.locator('.word-ipa').first()).toHaveText('bʲɪ ˈʃːum nʌ');
	const mark = await read();
	expect(mark.chips.slice(2, 4)).toEqual(['с–', 'шʃː']);

	// Drag ⟨с⟩ back into the first syllable: the pair is split, two symbols even with length marks; drag it back and ː returns
	const drag = async (dx: number) => {
		const chip = page.locator('.ribbon-body .atom').nth(2);
		await chip.scrollIntoViewIfNeeded(); // opening IPA can leave the chips below the window, where the mouse cannot take one
		const box = (await chip.boundingBox())!;
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.down();
		for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + box.width / 2 + (dx * i) / 8, box.y + box.height / 2);
		await page.mouse.up();
	};
	await drag(-80);
	await expect(page.locator('.word-ipa').first()).toHaveText('bʲɪʃ ˈʃum nʌ');
	expect((await read()).chips.slice(2, 4)).toEqual(['сʃ', 'шʃ']);
	await drag(80);
	await expect(page.locator('.word-ipa').first()).toHaveText('bʲɪ ˈʃːum nʌ');
});

test('ванна on the page: the long consonant whole in the later syllable, in both notations', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await transcribe(page, 'ванна');
	const word = page.locator('[data-word-index="0-0"]');
	await expect(word).toContainText('ванна');
	await expect(word).toContainText('ˈvɑ nnɑ');
	await expandStation(page, 'IPA');
	await page.getByRole('switch', { name: 'Length markers [tː]' }).click();
	await expect(word).toContainText('ˈvɑ nːɑ');
});
