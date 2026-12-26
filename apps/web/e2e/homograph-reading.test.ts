/**
 * Lanes 181 and 183: the singer chooses a reading, or one meaning, in the word card, and the page follows it.
 * вина́ is two words on one stress ("wine", genitive, and "guilt"); муки is two words on two stresses; месяц is one
 * word with two meanings, and the page prints both ("month, moon") until the singer chooses one.
 */
import { test, expect, type Page } from '@playwright/test';
import { openIlya, transcribe, waitForDictionary } from './helpers';

async function open(page: Page, language: 'en' | 'fr', text: string) {
	await openIlya(page, { language });
	await transcribe(page, text);
	await page.locator('[data-word-index="0-0"]').click();
	const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
	if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
	await openList(page);
}
/** A choice that moves the stress closes the list; this has it open either way. */
async function openList(page: Page) {
	const button = page.locator('.dict-button');
	if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
	await expect(page.locator('.dict-senses').first()).toBeVisible({ timeout: 30_000 });
}
const word = (page: Page, i = 0) => page.locator(`[data-word-index="0-${i}"]`);
const gloss = (page: Page, i = 0) => word(page, i).locator('.gloss-row');
/** The entry of the card that holds this meaning, its headword button, and the meaning's own button. */
const entry = (page: Page, text: string) => page.locator('.dict-entry').filter({ has: page.locator('.dict-senses', { hasText: text }) });
const reading = (page: Page, text: string) => entry(page, text).locator('.dict-entry-option');
const meaning = (page: Page, name: string | RegExp) => page.locator('.dict-senses').getByRole('button', { name, exact: typeof name === 'string' });
/** No person beside a choice: the torso is for words the singer wrote, on the page, in the field, and in the legend. */
const noTorso = async (page: Page) => {
	await expect(page.locator('[data-sigil="own"]')).toHaveCount(0);
	await expect(page.getByText(/Manual entry|Saisie manuelle/)).toHaveCount(0);
};

test('муки: a reading with another stress brings its stress and its gloss, and the first comes back clean', async ({ page }) => {
	await open(page, 'en', 'муки');
	await expect(gloss(page)).toContainText('pain, anguish');
	const ipa = await word(page).locator('.ipa-row').textContent();
	await page.locator('.dict-entry-option:not(.stress-matched)').first().click();
	await expect(gloss(page)).toContainText('flour, fine meal');
	await expect(word(page).locator('.ipa-row')).not.toHaveText(ipa!);
	await openList(page);
	await page.locator('.dict-entry-option:not(.stress-matched)').first().click();
	await expect(gloss(page)).toContainText('pain, anguish');
	await expect(word(page).locator('.ipa-row')).toHaveText(ipa!);
	await expect(page.getByRole('button', { name: /^Reset/ })).toHaveCount(0);
});

test('вина: a reading on the same stress can be chosen, on this word alone, and undone', async ({ page }) => {
	await open(page, 'en', 'вина вина');
	await reading(page, 'guilt, fault').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await expect(gloss(page, 1)).toContainText('wine');
	await noTorso(page);
	await openList(page);
	await expect(reading(page, 'guilt, fault')).toHaveAttribute('aria-current', 'true');
	await expect(page.locator('.dict-entry-option[aria-current="true"]')).toHaveCount(1);
	await reading(page, 'genitive singular of').click();
	await expect(gloss(page)).toContainText('wine');
	await openList(page);
	await reading(page, 'guilt, fault').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await page.getByRole('button', { name: /^Reset/ }).click();
	await expect(gloss(page)).toContainText('wine');
});

test('вина, chosen as guilt, survives a reload', async ({ page }) => {
	await open(page, 'en', 'вина');
	await reading(page, 'guilt, fault').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await page.waitForTimeout(1500); // the song saves after a quiet pause
	await page.reload();
	await waitForDictionary(page);
	await expect(gloss(page)).toContainText('guilt, fault');
	await noTorso(page);
});

test('French: вина́, guilt, prints « culpabilité, faute »; a reading with no French offers none', async ({ page }) => {
	await open(page, 'fr', 'вина');
	await expect(entry(page, 'veena').locator('.dict-meaning')).toHaveCount(0);
	await reading(page, 'culpabilité').click();
	await expect(gloss(page)).toContainText('culpabilité, faute');
	await noTorso(page);
});

/* The page opens on both meanings, the everyday one first (Dann, 2026-12-26). The card lists the pair, then each meaning alone. */
for (const [language, both, other] of [['en', 'month, moon', 'moon'], ['en', 'month, moon', 'month'], ['fr', 'mois, lune', 'lune']] as const) {
	test(`${language}: месяц prints the meaning tapped, ${other}, on this word alone; it survives a reload, and the opening meaning undoes it`, async ({ page }) => {
		await open(page, language, 'месяц месяц');
		await expect(meaning(page, both)).toHaveAttribute('aria-pressed', 'true');
		await meaning(page, other).click();
		await expect(gloss(page)).toHaveText(other);
		await expect(gloss(page, 1)).toHaveText(both);
		await expect(page.locator('.dict-gloss-input')).toHaveValue(other);
		await expect(meaning(page, other)).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('.dict-meaning[aria-pressed="true"]')).toHaveCount(1);
		await noTorso(page);
		await page.waitForTimeout(1500);
		await page.reload();
		await waitForDictionary(page);
		await expect(gloss(page)).toHaveText(other);
		await word(page).click();
		await openList(page);
		await meaning(page, both).click();
		await expect(gloss(page)).toHaveText(both);
		await expect(page.getByRole('button', { name: /^(Reset|Réinitialiser)/ })).toHaveCount(0);
	});
}

test('a meaning of another stress brings the stress, and a new stress clears the meaning', async ({ page }) => {
	await open(page, 'en', 'вина');
	await meaning(page, 'blame').click();
	await expect(gloss(page)).toHaveText('blame');
	await expect(reading(page, 'blame')).toHaveAttribute('aria-current', 'true');
	const ipa = await word(page).locator('.ipa-row').textContent();
	await meaning(page, 'veena').click();
	await expect(gloss(page)).toHaveText('veena');
	await expect(word(page).locator('.ipa-row')).not.toHaveText(ipa!);
	await openList(page);
	await expect(reading(page, 'veena')).toHaveAttribute('aria-current', 'true');
	await reading(page, 'genitive singular of').click();
	await expect(gloss(page)).toHaveText('wine');
});

test('a long meaning says what the page prints, and words the singer types keep the person', async ({ page }) => {
	await open(page, 'en', 'как');
	await expect(meaning(page, /^as, however/)).toContainText('Under the word: as, however');
	await meaning(page, /^as, however/).click();
	await expect(gloss(page)).toHaveText('as, however');
	await page.locator('.dict-gloss-input').fill('the way');
	await expect(gloss(page)).toHaveText('the way');
	await expect(word(page).locator('[data-sigil="own"]')).toHaveCount(1);
	await expect(page.locator('.dict-meaning[aria-pressed="true"]')).toHaveCount(0);
});

test('by keyboard: Tab reaches each meaning, and Enter and Space choose it', async ({ page }) => {
	await open(page, 'en', 'месяц');
	await page.locator('.dict-gloss-input').focus();
	await page.keyboard.press('Tab');
	await expect(meaning(page, 'month, moon')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(meaning(page, 'month')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(meaning(page, 'moon')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(gloss(page)).toHaveText('moon');
	await expect(meaning(page, 'moon')).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Space');
	await expect(gloss(page)).toHaveText('month');
});
