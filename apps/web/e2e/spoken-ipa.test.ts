/**
 * Lane 215: IPA said in words. What Chromium gives a screen reader, in English and in French: a word of TEXT, the word card, a
 * syllable of MELODY, and LEARN. The symbols stay drawn, and neither the page's text nor a copy of it holds the words. How a
 * voice speaks them is confirmed by a person.
 */
import { test, expect } from '@playwright/test';
import { waitForDictionary, transcribe } from './helpers';

const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const SAID = {
	en: { word: 'p, stressed Russian-o, soft m; soft n, cardinal-u', syllable: 'k, stressed Russian-o, m', vowel: 'velar-i' },
	fr: { word: 'p, o russe accentué, m mou; n mou, u cardinal', syllable: 'k, o russe accentué, m', vowel: 'i vélaire' },
};

for (const lang of ['en', 'fr'] as const) {
	test(`a screen reader is given the sounds in words, and the page keeps its symbols (${lang})`, async ({ page }) => {
		test.setTimeout(120_000);
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, 'помню');
		const word = page.locator('.paper-container [data-word-index="0-0"]');
		await expect(word).toHaveAccessibleName(new RegExp(`^помню ${SAID[lang].word}\\. `));
		await expect(word.locator('.ipa-row')).toHaveText('ˈpomʲ ɲu');
		const copied = await page.evaluate(() => { const s = getSelection()!; s.selectAllChildren(document.querySelector('.paper-container')!); return s.toString(); });
		expect(copied).toContain('ˈpomʲ ɲu');
		expect(copied).not.toMatch(/stressed|accentué/);

		await word.click();
		await expect(page.locator('.word-ipa')).toHaveAttribute('data-said', SAID[lang].word);

		await page.locator('input.hidden-input').first().setInputFiles(FIXTURE);
		await page.locator('#tab-markup').click();
		const syllable = page.locator('.score-page text[data-ipa-of]').first();
		await expect(syllable).toHaveAttribute('aria-label', SAID[lang].syllable, { timeout: 20_000 });
		await expect(syllable).toHaveText('ˈkom');

		await page.locator('#tab-learn').click();
		await expect(page.locator(`#learn-unit-1, [data-screen="learn-unit-1"]`).first()).toBeAttached();
		expect(await page.locator(`[data-screen^="learn-"] [data-said="${SAID[lang].vowel}"]`).count()).toBeGreaterThan(5);
	});
}
