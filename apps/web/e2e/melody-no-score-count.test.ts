import { test, expect, type Page } from '@playwright/test';

/*
 * Lane 69 Step 3, rewritten by lane 162: MELODY with no score attached. Its page draws a squircle, and under it NOTES, whose first line says where the voice stands.
 * Lane 162 (Dann 2026-12-16 05:13 to 05:18 UTC; B5): below the seven core vowels there is no partial profile, so NOTES prints no status line; the title line says
 * whose values the page uses. With the seven it is "Your profile is now set with seven vowels recorded."
 * No test before lane 69 read the sentence, and the wiring guard in `melody/profile-status.test.ts` cannot see the page.
 *
 * Every seeded reading carries `confidence: 'high'`: a reading with `confidence: 'low'` is not stable (`voice/engine/sung.ts`).
 */
test.use({ viewport: { width: 1440, height: 1000 } });

const READING = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });

async function openMelodyWithNoScore(page: Page, formants: Record<string, unknown>) {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants, voiceType: 'soprano' }] };
	await page.addInitScript(([lang, s]) => {
		localStorage.setItem('ilya:language', lang);
		localStorage.setItem('shane.profiles.v2', s);
	}, ['en', JSON.stringify(store)] as const);
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('#tab-markup').click();
	await expect(page.locator('[data-blank-state]').first()).toBeVisible({ timeout: 20_000 });
}
// NOTES under the blank state's squircle (`components/Paper/BlankState.svelte`) holds the status line, then the provisional sentence if any, so the first is the status line.
const statusLine = async (page: Page) => (await page.locator('[data-blank-notes] .notes-line').first().innerText()).replace(/\s+/g, ' ').trim();

test.describe('MELODY with no score: the line that says where the voice stands', () => {
	test('one core vowel sampled: no status line (lane 162: below seven there is no partial profile)', async ({ page }) => {
		await openMelodyWithNoScore(page, { i: READING(300, 2200) });
		await expect(page.locator('[data-blank-notes] .notes-line')).toHaveCount(0);
	});

	test('the seven core vowels sampled: the profile is set, with seven vowels recorded', async ({ page }) => {
		await openMelodyWithNoScore(page, { i: READING(300, 2200), e: READING(450, 2000), 'ɛ': READING(600, 1800), a: READING(850, 1450), 'ɑ': READING(800, 1200), o: READING(500, 900), u: READING(350, 800) });
		await expect(page.locator('[data-blank-notes] .notes-line').first()).toBeVisible({ timeout: 20_000 });
		expect(await statusLine(page)).toBe('Your profile is now set with seven vowels recorded.');
	});
});
