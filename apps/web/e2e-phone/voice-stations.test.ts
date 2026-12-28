/**
 * N.203 lane 61, Step 1 (phone, 390 by 844): on a phone the VOICE pane's stations are one at a time across the whole station tier, so opening
 * one shuts the other and shuts IPA (the row that was NOTATION until lane 112). The ruled behaviour (brief r3, Step 1).
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone voice-stations
 */
import { test, expect, type Page } from '@playwright/test';

const NOW = '2026-11-01T10:00:00.000Z';
async function open(page: Page) {
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, calibratedAt: NOW, formants: {} }] };
	await page.addInitScript(([s]) => { localStorage.setItem('ilya:language', 'en'); localStorage.setItem('shane.profiles.v2', s); }, [JSON.stringify(store)] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').click();
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.getByRole('button', { name: /^voice$/i }).and(page.locator(':not([data-link])')).click(); // lane 78: not the blank page's VOICE link
}
const band = (page: Page, name: RegExp) => page.getByRole('button', { name }).and(page.locator(':not([data-link])')); // not a page's VOICE link

test('opening one VOICE station shuts the other, and shuts IPA', async ({ page }) => {
	await open(page);
	// IPA first: open ANALYSIS (which shuts the VOICE band), then IPA, then back to VOICE.
	await band(page, /^analysis$/i).click();
	await band(page, /^ipa$/i).click();
	await expect(band(page, /^ipa$/i)).toHaveAttribute('aria-expanded', 'true');
	await band(page, /^voice$/i).click();
	const describe = band(page, /^describe your voice$/i);
	const shares = band(page, /^what insights shares, and how$/i);
	await describe.click();
	await expect(describe).toHaveAttribute('aria-expanded', 'true');
	await shares.scrollIntoViewIfNeeded();
	await shares.click();
	await expect(shares).toHaveAttribute('aria-expanded', 'true');
	await expect(describe).toHaveAttribute('aria-expanded', 'false');
	await describe.click();
	await expect(describe).toHaveAttribute('aria-expanded', 'true');
	await expect(shares).toHaveAttribute('aria-expanded', 'false');
	// Opening a VOICE station shut IPA: back in ANALYSIS it is closed.
	await band(page, /^analysis$/i).click();
	await expect(band(page, /^ipa$/i)).toHaveAttribute('aria-expanded', 'false');
});

/* N.203 lane 61, Step 2: "Add your range" on a phone lands on the Range pickers with the Drawer lowered and with it raised. */
import path from 'path';
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
const R = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });

async function openWithScore(page: Page, formants: Record<string, unknown> = { i: R(296, 1705), e: R(381, 1532), u: R(346, 804), a: R(600, 1250) }) {
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, calibratedAt: NOW, formants, voiceType: 'bass' }] };
	await page.addInitScript(([s]) => { localStorage.setItem('ilya:language', 'en'); localStorage.setItem('shane.profiles.v2', s); }, [JSON.stringify(store)] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeAttached({ timeout: 30_000 });
	await page.locator('#tab-insights').click();
}
const offer = (page: Page) => page.getByRole('button', { name: 'Add your range' });

for (const raised of [false, true]) {
	test(`"Add your range" with the Drawer ${raised ? 'raised' : 'lowered'} lands on the Range pickers, in view`, async ({ page }) => {
		test.setTimeout(90_000);
		await openWithScore(page);
		if (raised) {
			// The Drawer was open on the VOICE pane before the singer went back to the page.
			await page.locator('.drawer-pull').click();
			await band(page, /^voice$/i).click();
			await page.locator('.drawer-pull').click();
		}
		await expect(offer(page)).toBeVisible({ timeout: 20_000 });
		await offer(page).click();
		const describe = band(page, /^describe your voice$/i);
		await expect(describe).toHaveAttribute('aria-expanded', 'true');
		// Asked until the Drawer has finished rising. Less than a pixel: a scroll lands on whole pixels, and the pickers' own place is a fraction.
		const top = async () => (await page.locator('[data-describe="range"]').boundingBox())!.y;
		await expect.poll(top, { message: 'the Range pickers are inside the window' }).toBeLessThan(844);
		await page.waitForTimeout(500);
		expect(await top()).toBeGreaterThan(-1);
		expect(await top()).toBeLessThan(844);
	});
}

test('"Add your range" with the takeover up on Welcome leaves the takeover and lands on a phone', async ({ page }) => {
	test.setTimeout(90_000);
	await openWithScore(page, {});
	await page.locator('.drawer-pull').click();
	await band(page, /^voice$/i).click();
	await page.locator('aside.drawer').getByRole('button', { name: /^record your vowels$/i }).click();
	await expect(page.locator('.takeover-back')).toBeVisible();
	await page.locator('.drawer-pull').click(); // lowered over the takeover: INSIGHTS is the page
	await expect(offer(page)).toBeVisible({ timeout: 20_000 });
	await offer(page).click();
	await expect(band(page, /^describe your voice$/i)).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('.takeover-back')).toBeHidden();
	await page.waitForTimeout(800);
	const box = await page.locator('[data-describe="range"]').boundingBox();
	expect(box!.y).toBeGreaterThanOrEqual(0);
	expect(box!.y).toBeLessThan(800);
});

/* LANE 66, Step 3 (phone, 390 by 844): the VOICE pane's three rows open one at a time. The voice type row is a station of the tier (`voiceType`), so
   opening it shuts an open station, opening a station shuts it, and a link that opens a station while the type row is open still lands on it. */
const typeRow = (page: Page) => page.locator('[data-vp-row="voiceType"] button.station-disclosure, [data-vp-row="voiceType"] [aria-expanded]').first();

test('the voice type row open, then "Describe your voice": the type row is closed', async ({ page }) => {
	await open(page);
	const row = typeRow(page);
	await expect(row).toHaveAttribute('aria-expanded', 'false');
	await row.click();
	await expect(row).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('#voice-type-body')).toBeVisible();
	const describe = band(page, /^describe your voice$/i);
	await describe.scrollIntoViewIfNeeded();
	await describe.click();
	await expect(describe).toHaveAttribute('aria-expanded', 'true');
	await expect(row).toHaveAttribute('aria-expanded', 'false');
	await expect(page.locator('#voice-type-body')).toHaveCount(0);
	// And the reverse: the type row shuts Describe.
	await row.scrollIntoViewIfNeeded();
	await row.click();
	await expect(row).toHaveAttribute('aria-expanded', 'true');
	await expect(describe).toHaveAttribute('aria-expanded', 'false');
});

test('the voice type row open, then a link to a station: the station lands in view and the type row is closed', async ({ page }) => {
	test.setTimeout(90_000);
	await openWithScore(page);
	await page.locator('.drawer-pull').click();
	await band(page, /^voice$/i).click();
	const row = typeRow(page);
	await row.click();
	await expect(row).toHaveAttribute('aria-expanded', 'true');
	await page.locator('.drawer-pull').click(); // lowered over INSIGHTS, the type row left open
	await expect(offer(page)).toBeVisible({ timeout: 20_000 });
	await offer(page).click();
	await expect(band(page, /^describe your voice$/i)).toHaveAttribute('aria-expanded', 'true');
	await expect(row).toHaveAttribute('aria-expanded', 'false');
	await page.waitForTimeout(800);
	const box = await page.locator('[data-describe="range"]').boundingBox();
	// A top aligned to the window's top can land a fraction of a pixel above it (measured -0.09 here): one pixel of slack, no more.
	expect(box!.y, 'the Range pickers are inside the window').toBeGreaterThanOrEqual(-1);
	expect(box!.y).toBeLessThan(844);
});
