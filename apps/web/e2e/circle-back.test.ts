/**
 * THE CIRCLE-BACK (Dann 2026-12-26 07:24 UTC), in a browser on the stub (`?capture=stub`): a vowel whose two frys stand apart is kept, marked as uncertain, and asked for once
 * more at the end of the session. Real time: about 20 s for a take of two frys, and 12 s for the third.
 */
import { test, expect, type Page } from '@playwright/test';

const READING = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });
const SEVEN = { i: READING(296, 1705), e: READING(381, 1532), 'ɛ': READING(577, 1311), a: READING(711, 1113), 'ɑ': READING(617, 1013), o: READING(489, 826), u: READING(346, 804) };
const TEN = { ...SEVEN, 'ɨ': READING(404, 1100), 'ɪ': READING(393, 1600), 'ʌ': READING(616, 1167) };
/** The stub's [i] is 296 Hz, so these are 296, 355, 302, and 444: the first two stand 18% apart. */
const APART = ['captured', { f1Times: 1.2 }];
const ASK = 'Your two samples of [i] don’t match, and a third will help Ilya choose between them. Please record [i] once more.';

/** Opens the capture screen of a saved voice and re-takes [i]. */
async function retake(page: Page, formants: Record<string, unknown>, next: unknown[]) {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Sample', createdAt: now, updatedAt: now, calibratedAt: now, formants, voiceType: 'bass' }] };
	await page.addInitScript(([s, n]) => {
		if (!localStorage.getItem('shane.profiles.v2')) localStorage.setItem('shane.profiles.v2', s as string);
		(window as unknown as { __ilyaStubNext: unknown }).__ilyaStubNext = n;
	}, [JSON.stringify(store), next] as const);
	await openCapture(page);
	await page.locator('.vowel-btn').first().click();
	await page.locator('.main').click();
	await expect(page.locator('.take-line .part')).toHaveCount(6);
	await settled(page);
}
async function openCapture(page: Page) {
	await page.goto('/?capture=stub&recording=earlier');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	const door = page.getByRole('button', { name: /^(carry on recording|record (?:a|your) vowel again)$/i });
	await page.waitForTimeout(1000); // a later visit opens VOICE by itself, and a click would shut it
	if (!(await door.isVisible())) await page.getByRole('button', { name: /^voice$/i }).click();
	await door.click();
	await expect(page.locator('.capture')).toBeVisible();
}
const settled = (page: Page) => expect(page.locator('.main')).toBeEnabled({ timeout: 40_000 });
const reading = (page: Page) =>
	page.evaluate(() => {
		const i = JSON.parse(localStorage.getItem('shane.profiles.v2')!).voices[0].formants.i;
		return { ...i, f1: Math.round(i.f1) };
	});
const ring = (page: Page) => page.locator('.vowel-chart [data-uncertain="i"]');
const later = (page: Page) => page.getByRole('button', { name: 'Come back to it later' });

test.describe('the circle-back', () => {
	test.describe.configure({ timeout: 120_000 });

	test('a third fry settles two that stood apart: the closest two are averaged, and the ring goes', async ({ page }) => {
		await retake(page, TEN, [...APART, { f1Times: 1.02 }]);
		expect(await reading(page)).toMatchObject({ f1: 326, samples: 2, uncertain: true });
		await expect(ring(page)).toBeVisible();
		await expect(page.locator('.stuck p')).toHaveText(ASK);
		await expect(page.locator('.vowel-btn').first()).toHaveAttribute('aria-label', /recorded, uncertain, selected$/);
		await expect(page.locator('.take-line .part')).toHaveCount(4); // one fry
		await page.locator('.main').click();
		await settled(page);
		expect(await reading(page)).toMatchObject({ f1: 299, samples: 2 });
		expect((await reading(page)).uncertain).toBeUndefined();
		await expect(ring(page)).toHaveCount(0);
		await expect(later(page)).toHaveCount(0);
		const frys = await page.evaluate(() => JSON.parse(localStorage.getItem('shane.profiles.v2')!).voices[0].takes.map((t: { fry: number }) => t.fry));
		expect(frys).toEqual([1, 2, 3]);
	});

	test('a third that settles nothing keeps the closest two, still marked, says so, and does not ask again', async ({ page }) => {
		await retake(page, TEN, [...APART, { f1Times: 1.5 }]);
		await page.locator('.main').click();
		await settled(page);
		expect(await reading(page)).toMatchObject({ f1: 326, uncertain: true });
		await expect(ring(page)).toBeVisible();
		await expect(page.locator('.cue')).toHaveText('Your three samples of [i] still don’t match, so Ilya averages the two closest and marks [i] as uncertain. Re-take it anytime.');
		await expect(later(page)).toHaveCount(0);
		await expect(page.locator('.take-line .part')).toHaveCount(6); // a new take is a fresh pair
	});

	test('a third that is unclear says so, stores nothing, and leaves the way out in view', async ({ page }) => {
		await retake(page, TEN, [...APART, 'provisional-low', { f1Times: 1.02 }]);
		await page.locator('.main').click();
		await settled(page);
		await expect(page.locator('.cue')).toContainText('Try once more');
		await expect(page.locator('.sr-only[role="status"]').filter({ hasText: 'Try once more' })).toHaveCount(1);
		await expect(page.locator('.stuck p')).toHaveCount(0);
		await expect(later(page)).toBeVisible();
		expect(await reading(page)).toMatchObject({ f1: 326, uncertain: true });
		await page.locator('.main').click();
		await settled(page);
		expect(await reading(page)).toMatchObject({ f1: 299, samples: 2 });
	});

	test('putting it off keeps the average, marked, through a reload; a tap on the vowel asks again in the same visit, and a later visit takes a fresh pair', async ({ page }) => {
		await retake(page, TEN, APART);
		await later(page).click();
		await expect(page.locator('.stuck')).toHaveCount(0);
		await expect(ring(page)).toBeVisible();
		await page.locator('.vowel-btn').first().click();
		await expect(page.locator('.stuck p')).toHaveText(ASK);
		await openCapture(page);
		expect(await reading(page)).toMatchObject({ f1: 326, uncertain: true });
		await page.locator('.vowel-btn').first().click();
		await expect(ring(page)).toBeVisible();
		await expect(page.locator('.stuck')).toHaveCount(0);
		await expect(page.locator('.hint')).toContainText('A ring marks an uncertain vowel');
		await expect(page.locator('.take-line .part')).toHaveCount(6);
	});

	test('at seven, Ilya goes on to the next vowel first, and asks when the singer finishes without the last three', async ({ page }) => {
		await retake(page, SEVEN, APART);
		await expect(page.locator('.stuck')).toHaveCount(0); // not a third one right away
		await expect(page.locator('.vowel-btn.selected .btn-glyph')).toHaveText('ɨ');
		await page.getByRole('button', { name: 'Let Ilya synthesize the other three' }).click();
		await expect(page.locator('.stuck p')).toHaveText(ASK);
		await later(page).click();
		await expect(page.getByRole('heading', { name: 'Your vowel space' })).toBeVisible();
		await expect(page.locator('.vowel-sheet [data-uncertain="i"]').first()).toBeVisible();
		await expect(page.locator('.vowel-sheet tr[data-row="i"]')).toContainText('uncertain');
		await expect(page.locator('.legend')).toContainText('A ring marks an uncertain vowel');
	});

	test('finishing at seven, a third that settles the vowel leads on to the summary', async ({ page }) => {
		await retake(page, SEVEN, [...APART, { f1Times: 1.02 }]);
		await page.locator('.vowel-btn').first().click(); // before the end of the session, a tap asks nothing and a re-take is a fresh pair
		await expect(page.locator('.stuck')).toHaveCount(0);
		await expect(page.locator('.take-line .part')).toHaveCount(6);
		await page.getByRole('button', { name: 'Let Ilya synthesize the other three' }).click();
		await expect(page.locator('.sr-only[role="status"]').filter({ hasText: 'don’t match' })).toHaveCount(1); // spoken too
		await page.locator('.main').click();
		await expect(page.getByRole('heading', { name: 'Your vowel space' })).toBeVisible({ timeout: 40_000 });
		expect(await reading(page)).toMatchObject({ f1: 299 });
	});

	test('a singer who changes their mind and records on is not sent to the summary', async ({ page }) => {
		await retake(page, SEVEN, [...APART, { f1Times: 1.5 }, 'captured', 'captured']);
		await page.getByRole('button', { name: 'Let Ilya synthesize the other three' }).click();
		await page.locator('.main').click();
		await settled(page); // still apart: the notice stands, and nothing moves on
		await page.locator('.vowel-btn', { hasText: 'ɨ' }).click();
		await page.locator('.main').click();
		await expect(page.locator('.vowel-btn.selected .btn-glyph')).toHaveText('ɪ', { timeout: 40_000 });
		await expect(page.locator('.capture')).toBeVisible();
	});
});
