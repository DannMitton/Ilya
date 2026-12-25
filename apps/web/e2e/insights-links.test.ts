/**
 * N.203 lane 61, Steps 3 and 4 (desk, 1440 by 900): the links on the INSIGHTS page. L1, "What INSIGHTS shares, and how", opens that station
 * and brings it into view; nothing of it prints. The phone's cases are in `e2e-phone/insights-links.test.ts`.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { expandStation } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

const NOW = '2026-11-01T10:00:00.000Z';
const R = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });
const FOUR = { i: R(296, 1705), e: R(381, 1532), u: R(346, 804), a: R(600, 1250) };
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');

async function open(page: Page, voice: Record<string, unknown> | null = {}, language = 'en') {
	const store = voice && { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, calibratedAt: NOW, formants: FOUR, voiceType: 'bass', ...voice }] };
	await page.addInitScript(([s, l]) => { localStorage.setItem('ilya:language', l); if (s) localStorage.setItem('shane.profiles.v2', s); }, [store ? JSON.stringify(store) : null, language] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
}
async function toInsights(page: Page) {
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container')).toBeVisible({ timeout: 20_000 });
}
/* Lane 120: where the notes block breaks across a page, each page draws the whole block, clipped (`InsightsPane.svelte`, the `part`
   snippet), so its links are in the page twice. They close the block, so the last copy is the one the reader sees. */
const shares = (page: Page, language = 'en') => page.locator('.insights-container').getByRole('button', { name: language === 'fr' ? 'Ce que partagent les APERÇUS, et comment' : 'What INSIGHTS shares, and how' }).last();
const station = (page: Page, name: RegExp) => page.getByRole('button', { name });
const SHARES = /^what insights shares, and how$/i;

test.describe('L1: What INSIGHTS shares, and how', () => {
	test('is drawn after the Method line; with the VOICE band closed it opens the band and the station and brings the station into view', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page);
		await toInsights(page);
		await expect(shares(page)).toBeVisible({ timeout: 20_000 });
		await shares(page).click();
		await expect(station(page, SHARES).first()).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('[data-station="insightsShares"]')).toBeInViewport();
		await expect(page.locator('.takeover-back')).toBeHidden();
	});

	test('with INPUT and VOICE already open the Drawer scrolls to the station', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page);
		await expandStation(page, 'Input');
		await expandStation(page, 'Voice');
		await toInsights(page);
		await shares(page).click();
		await expect(page.locator('[data-station="insightsShares"]')).toBeInViewport();
		expect(await page.locator('.drawer-content').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
	});

	test('is not drawn with no voice saved', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, null);
		await toInsights(page);
		// Lane 148 (brief r2 §4, ruled 2026-12-14): the no-voice page now opens with "INSIGHTS begins with your voice" in place of the withheld heading.
		await expect(page.locator('.insights-container')).toContainText('INSIGHTS begins with your voice', { timeout: 20_000 });
		await expect(shares(page)).toHaveCount(0);
	});

	test('prints nothing of it: the link is display none in print, and the notes keep their Method line', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page);
		await toInsights(page);
		await expect(shares(page)).toBeVisible({ timeout: 20_000 });
		await page.emulateMedia({ media: 'print' });
		// Lane 120: a notes block split across two pages draws its links once per page (see `shares`); none of them prints.
		const copies = page.locator('.insights-container .notes-links');
		expect(await copies.count()).toBeGreaterThanOrEqual(1);
		expect(new Set(await copies.evaluateAll((els) => els.map((el) => getComputedStyle(el).display)))).toEqual(new Set(['none']));
		await expect(page.locator('.insights-container')).toContainText('Method:');
	});

	test('in French the link is « Ce que partagent les APERÇUS, et comment »', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, {}, 'fr');
		await toInsights(page);
		await expect(shares(page, 'fr')).toBeVisible({ timeout: 20_000 });
	});
});

/* ── Step 4: L4 and L6 ─────────────────────────────────────────────────────────────────────────────────────────────── */
const noScore = async (page: Page) => {
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container')).toBeVisible({ timeout: 20_000 });
};
const inputLink = (page: Page, language = 'en') => page.locator('.insights-container').getByRole('button', { name: language === 'fr' ? 'ENTRÉE' : 'INPUT', exact: true });

test.describe('L4: a link to record vowels, beside L1, where the findings rest on placeholder values', () => {
	/* `adapted.generic` is `!anySung && hasPlaceholderProfile(voiceType)` (`resolve-values.ts:210`): a placeholder Method line means nothing usable is
	   recorded, so in practice the door's words are "Record your vowels". With any vowel recorded the Method line rests on the samples and no link is drawn. */
	test('with nothing recorded and a voice type it says "Record your vowels" beside L1, and opens Welcome, also when pressed again', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, { formants: {} });
		await toInsights(page);
		const link = page.locator('.insights-container').getByRole('button', { name: 'Record your vowels' }).last();
		await expect(link).toBeVisible({ timeout: 20_000 });
		await expect(shares(page)).toBeVisible();
		await link.click();
		await expect(page.locator('.takeover-back')).toBeVisible();
		await expect(page.getByRole('button', { name: /^begin$/i })).toBeVisible();
		await link.click();
		await expect(page.getByRole('button', { name: /^begin$/i })).toBeVisible();
	});
	test('in French the link is the pane’s door: « Capter vos voyelles »', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, { formants: {} }, 'fr');
		await toInsights(page);
		await expect(page.locator('.insights-container').getByRole('button', { name: 'Capter vos voyelles' }).last()).toBeVisible({ timeout: 20_000 });
	});
	test('is not drawn when the singer\'s own profile stands, all seven core vowels (the Method line then rests on the singer’s samples; lane 162)', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, { formants: { ...FOUR, 'ɛ': R(577, 1311), 'ɑ': R(617, 1013), o: R(489, 826) } });
		await toInsights(page);
		await expect(shares(page)).toBeVisible({ timeout: 20_000 });
		await expect(page.locator('.insights-container').getByRole('button', { name: /^(Record your vowels|Carry on recording|Record a vowel again)$/ })).toHaveCount(0);
	});
});

test.describe('L6: INPUT and VOICE, in the blank page\u2019s squircle for a piece with no score (lane 78)', () => {
	const SENTENCE = 'INSIGHTS looks at how your voice meets your score, and comments on what it finds. Add a score in INPUT to begin.';
	const drawer = (page: Page) => page.locator('aside.drawer');
	const inputBand = (page: Page, name = /^input$/i) => drawer(page).getByRole('button', { name });
	/** INPUT is open on a first run; the link's job is to open it, so shut it first. */
	const shutInput = async (page: Page, name = /^input$/i) => { if ((await inputBand(page, name).getAttribute('aria-expanded')) === 'true') await inputBand(page, name).click(); await expect(inputBand(page, name)).toHaveAttribute('aria-expanded', 'false'); };
	test('the sentence reads as it always did, and INPUT opens the INPUT pane and brings its head into view', async ({ page }) => {
		await open(page);
		await expandStation(page, 'Voice');
		await shutInput(page);
		await noScore(page);
		expect((await page.locator('.insights-container [data-blank-state]').innerText()).replace(/\s+/g, ' ')).toContain(SENTENCE);
		await inputLink(page).click();
		await expect(inputBand(page)).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('[data-band-head="input"]')).toBeInViewport();
	});
	test('in French the word is ENTRÉE', async ({ page }) => {
		await open(page, {}, 'fr');
		await shutInput(page, /^entrée$/i);
		await noScore(page);
		await inputLink(page, 'fr').click();
		await expect(inputBand(page, /^entrée$/i)).toHaveAttribute('aria-expanded', 'true');
	});
	test('with the takeover up on the summary it leaves the takeover and opens INPUT', async ({ page }) => {
		await open(page);
		await shutInput(page);
		await expandStation(page, 'Voice');
		await noScore(page);
		await page.getByRole('button', { name: /^your vowel space$/i }).click();
		await expect(page.locator('.takeover-back')).toBeVisible();
		await inputLink(page).click();
		await expect(page.locator('.takeover-back')).toBeHidden();
		await expect(inputBand(page)).toHaveAttribute('aria-expanded', 'true');
		await page.waitForTimeout(800);
		await expect(page.locator('[data-band-head="input"]')).toBeInViewport();
	});
	test('over the capture screen it leaves the takeover and opens INPUT, and the vowel screen is there on the way back', async ({ page }) => {
		await open(page, { formants: { ...FOUR, 'ɛ': R(577, 1311), 'ɑ': R(617, 1013), o: R(489, 826) } }); // lane 162: "Carry on recording" needs the seven core vowels saved
		await shutInput(page);
		await expandStation(page, 'Voice');
		await noScore(page);
		await page.getByRole('button', { name: /^carry on recording$/i }).first().click();
		await expect(page.locator('.capture')).toBeVisible();
		await inputLink(page).click();
		await expect(page.locator('.capture')).toBeHidden();
		await expect(inputBand(page)).toHaveAttribute('aria-expanded', 'true');
		await page.getByRole('button', { name: /^carry on recording$/i }).first().click();
		await expect(page.locator('.capture')).toBeVisible();
	});
	test('the blank state does not print: the sheet keeps its header and footer, and the squircle is screen only (DESK DEFAULT)', async ({ page }) => {
		await open(page);
		await noScore(page);
		await expect(page.locator('.insights-container [data-blank-state]')).toBeVisible();
		await page.emulateMedia({ media: 'print' });
		expect(await page.locator('.insights-container .blank-window').evaluate((el) => getComputedStyle(el).display)).toBe('none');
	});
	/** The VOICE link reveals the band; it does not enter the recording screen, which `openVoice` does for a saved voice (brief of lane 78, step 3). */
	test('with a saved voice that has no type and nothing sampled, VOICE opens the VOICE band, its head in view, and never the takeover', async ({ page }) => {
		await open(page, { formants: {}, voiceType: undefined });
		await expandStation(page, 'Input');
		await noScore(page);
		const voiceBand = page.locator('aside.drawer').getByRole('button', { name: /^voice$/i });
		if ((await voiceBand.getAttribute('aria-expanded')) === 'true') await voiceBand.click();
		await expect(voiceBand).toHaveAttribute('aria-expanded', 'false');
		await page.locator('.insights-container').getByRole('button', { name: 'VOICE', exact: true }).click();
		await expect(voiceBand).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('.takeover-back')).toBeHidden();
		await page.waitForTimeout(800);
		await expect(page.locator('[data-band-head="scoreMarkup"]')).toBeInViewport();
	});
});
