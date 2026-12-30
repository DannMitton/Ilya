/**
 * THE BREATHING CIRCLE (ratified by Dann 2026-12-29), the vowel recording screen, in a browser on the stub (`?capture=stub`). Real time: a take is 20 s, and the lock-in 2 s.
 */
import { test, expect, type Page } from '@playwright/test';

const READING = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });
const SEVEN = { i: READING(296, 1705), e: READING(381, 1532), 'ɛ': READING(577, 1311), a: READING(711, 1113), 'ɑ': READING(617, 1013), o: READING(489, 826), u: READING(346, 804) };

async function open(page: Page, formants: Record<string, unknown>, next: unknown[] = [], lang = 'en') {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Sample', createdAt: now, updatedAt: now, calibratedAt: now, formants, voiceType: 'bass' }] };
	await page.addInitScript(([s, n, l]) => {
		localStorage.setItem('ilya:language', l as string);
		if (!localStorage.getItem('shane.profiles.v2')) localStorage.setItem('shane.profiles.v2', s as string);
		(window as unknown as { __ilyaStubNext: unknown }).__ilyaStubNext = n;
	}, [JSON.stringify(store), next, lang] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	const door = page.getByRole('button', { name: /^(record your vowels|carry on recording|record (?:a|your) vowel again|enregistrer vos voyelles|captez? vos voyelles|continuer la captation)$/i });
	await page.waitForTimeout(1000);
	if (!(await door.isVisible())) await page.getByRole('button', { name: /^(voice|voix)$/i }).click();
	await door.click();
	if (Object.keys(formants).length === 0) {
		await page.getByRole('button', { name: /^begin$/i }).click();
		await page.getByRole('button', { name: /^start$/i }).click();
		await page.getByRole('button', { name: /^continue$/i }).click({ timeout: 30_000 });
	}
	await expect(stage(page)).toBeVisible();
}
const stage = (page: Page) => page.locator('[data-circle]');
const circle = (page: Page) => page.locator('.stage .circle');
const words = (page: Page) => page.locator('.stage .words');
const vowel = (page: Page, v: string) => page.locator(`[data-circle-vowel="${v}"]`);
const phase = (page: Page, p: string, timeout = 30_000) => expect(stage(page)).toHaveAttribute('data-circle', p, { timeout });
const stored = (page: Page, v: string) => page.evaluate((k) => JSON.parse(localStorage.getItem('shane.profiles.v2')!).voices[0].formants[k], v);

test.describe('the breathing circle', () => {
	test.describe.configure({ timeout: 150_000 });

	test('a fry that is slow to come meets the door; each miss gives the next way in, and the third miss the door again', async ({ page }) => {
		await open(page, { i: SEVEN.i }, ['no-fry', 'no-fry', 'no-fry']);
		const [door, pops, bubbles] = ['Make your voice creak, like an old door opening slowly.', 'Relax your voice until it sounds in separate pops.', 'Stay loose, as if you’re about to speak, and let a little air bubble through, pop by pop.'];
		for (const [during, after] of [[door, pops], [pops, bubbles], [bubbles, door]]) {
			await circle(page).click();
			await phase(page, 'listening');
			await expect(words(page)).toContainText(during);
			await expect(words(page)).toContainText('No fry yet', { timeout: 15_000 });
			await expect(words(page)).toContainText(after);
		}
	});

	test('a first vowel: one word at a time, then the lock-in, the tick, and the next vowel, which waits', async ({ page }) => {
		await open(page, {}, Array(4).fill('captured'));
		await expect(words(page)).toContainText('Seven vowels');
		await expect(page.locator('.stage .vowels')).toBeHidden(); // nothing ahead of the singer yet
		await circle(page).click();
		for (const [p, word] of [['breathe', 'Breathe'], ['sing', 'Sing'], ['shape', 'Silence'], ['sweep', 'Fry'], ['rest', 'Breathe'], ['sweep', 'Fry'], ['settling', 'Rest']] as const) {
			await phase(page, p);
			await expect(words(page)).toHaveText(word);
		}
		await phase(page, 'landing');
		await expect(words(page)).toHaveText('[i] is captured.');
		await phase(page, 'idle');
		await expect(words(page)).toHaveText('Ready for [e].');
		await expect(vowel(page, 'i').locator('.tick')).toBeVisible();
		await expect(circle(page)).toHaveAccessibleName(/^Record /);
		await page.waitForTimeout(1500);
		await phase(page, 'idle'); // it waits for a press
	});

	test('Escape, or a press on the circle, stops a take, and nothing is said about it', async ({ page }) => {
		await open(page, SEVEN);
		await vowel(page, 'a').click();
		await circle(page).click();
		await phase(page, 'sing');
		await page.keyboard.press('Escape');
		await phase(page, 'idle');
		await expect(words(page)).toHaveText('Ready for [a].');
		await circle(page).click();
		await phase(page, 'breathe');
		await circle(page).click();
		await phase(page, 'idle');
		expect((await stored(page, 'a')).f1).toBe(711);
	});

	test('seven are plenty: an eighth can still be recorded, and the circle becomes the chart, with the way to record the rest under it', async ({ page }) => {
		await open(page, SEVEN, Array(2).fill('captured'));
		await expect(words(page)).toHaveText('Ready for [ɨ].'); // the door said "Carry on recording"
		await vowel(page, 'ɪ').click();
		await expect(words(page)).toHaveText('Ready for [ɪ].');
		await circle(page).click();
		await phase(page, 'landing', 40_000);
		await phase(page, 'idle');
		await expect(words(page)).toContainText('That’s plenty.');
		await expect(words(page)).toContainText('remaining two');
		await expect(circle(page)).toHaveAccessibleName('See your vowel space');
		await circle(page).click();
		await expect(page.getByRole('heading', { name: 'Your vowel space' })).toBeFocused({ timeout: 10_000 });
		await expect(page.locator('.vowel-sheet.arriving')).toHaveCount(1);
		await expect(page.locator('.vowel-sheet.arriving')).toHaveCount(0, { timeout: 10_000 });
		await expect(page.locator('.vowel-sheet [data-zone]')).toHaveCount(10);
		await expect(page.locator('.vowel-sheet [data-sung]')).toHaveCount(8);
		await expect(page.locator('.remaining')).toContainText('remaining two');
		await page.locator('.remaining button').last().click();
		await expect(words(page)).toHaveText('Ready for [ʌ].');
	});

	test('under reduced motion the chart is there at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page, SEVEN, Array(2).fill('captured'));
		await circle(page).click();
		await phase(page, 'landing', 40_000);
		await phase(page, 'idle');
		await circle(page).click();
		await expect(page.locator('.vowel-sheet [data-zone]')).toHaveCount(10);
		await expect(page.locator('.vowel-sheet.arriving')).toHaveCount(0);
	});

	test('two frys that differ: no captured, no tick, then a third sample settles it', async ({ page }) => {
		await open(page, SEVEN, ['captured', { f1Times: 1.2 }, { f1Times: 1.02 }]);
		await vowel(page, 'i').click();
		await circle(page).click();
		await phase(page, 'landing', 40_000);
		await expect(words(page)).toHaveText('');
		await phase(page, 'idle');
		await expect(vowel(page, 'i').locator('.tick')).toHaveCount(0);
		await expect(words(page)).toHaveText('Your two samples of [i] don’t match, and a third will help Ilya choose between them. Please record [i] once more.');
		await circle(page).click();
		await phase(page, 'landing', 40_000);
		await expect(words(page)).toHaveText('[i] is captured.');
		await phase(page, 'idle');
		await expect(vowel(page, 'i').locator('.tick')).toBeVisible();
		await expect(words(page)).toContainText('That’s plenty.');
		expect((await stored(page, 'i')).uncertain).toBeUndefined();
	});

	test("a stray sound taken for fR2: Dann's false [i] at 980 Hz is set aside, the good one stays, and the next press tries again", async ({ page }) => {
		await open(page, SEVEN, [{ f2Times: 980 / 1705 }]);
		await vowel(page, 'i').click();
		await circle(page).click();
		await phase(page, 'landing');
		await expect(words(page)).toContainText('outside the resonances of any adult voice');
		await phase(page, 'idle');
		expect((await stored(page, 'i')).f2).toBe(1705);
		await circle(page).click();
		await phase(page, 'breathe');
	});

	test('a take that is not kept says so at the circle, and the next press tries again', async ({ page }) => {
		await open(page, SEVEN, ['provisional-low', 'captured', 'captured']);
		await vowel(page, 'ʌ').click();
		await circle(page).click();
		await phase(page, 'landing', 40_000);
		await expect(words(page)).toHaveText('Ilya didn’t get a clear reading that time. Try once more.');
		await expect(vowel(page, 'ʌ').locator('.tick')).toHaveCount(0);
		await circle(page).click();
		await phase(page, 'breathe');
	});
});
