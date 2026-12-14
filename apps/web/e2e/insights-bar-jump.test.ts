/**
 * Lane 151 (desk, 1440 by 900): a later observation's "bar 42" / « mesure 42 » is a link to the full entry it points back to
 * (`insights/observation-jump.ts`). A click or Enter brings the entry into view, focuses it, and lights it; the URL and history
 * stay as they were; print draws plain text. Tchaikovsky op. 38 no. 3, a baritone typed with a low primo passaggio: the [ɛ] turn
 * at bar 42 is the full entry, and a later [ɛ] points back to it.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';

test.use({ viewport: { width: 1440, height: 900 } });

const NOW = '2026-12-14T10:00:00.000Z';
const P = (step: string, octave: number) => ({ step, octave, alter: 0 });
const VOICE = {
	version: 2,
	activeId: 'v',
	voices: [{ id: 'v', name: 'Voice 1', createdAt: NOW, updatedAt: NOW, formants: {}, voiceType: 'baritone',
		characteristics: { rangeLow: P('G', 2), rangeHigh: P('G', 4), tessituraLow: P('C', 3), tessituraHigh: P('C', 4), passaggioPrimary: P('A', 3), passaggioSecondary: P('D', 4), source: 'manual' } }],
};
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml');

async function open(page: Page, language: 'en' | 'fr') {
	await page.addInitScript(([s, l]) => { localStorage.setItem('ilya:language', l); localStorage.setItem('shane.profiles.v2', s); localStorage.setItem('ilya:welcomeSeen', '1'); }, [JSON.stringify(VOICE), language] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container .jump-link').first()).toBeVisible({ timeout: 30_000 });
}
const link = (page: Page) => page.locator('.insights-container .jump-link').first();
const focusedObservation = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('data-observation') ?? null);

/* Lane 151b: the entry's tag ("m. 42", « mes. 42 ») lands clear of the sticky desk head (TEXT, MELODY, INSIGHTS), measured as drawn. */
async function clearOfHead(page: Page, target: ReturnType<Page['locator']>) {
	await expect.poll(async () => {
		const head = await page.locator('.desk-head').first().boundingBox();
		const tag = await target.locator('.tag').boundingBox();
		return head && tag ? tag.y - (head.y + head.height) : -999;
	}, { timeout: 3_000 }).toBeGreaterThanOrEqual(0);
}

for (const language of ['en', 'fr'] as const) {
	test(`${language}: a click brings bar 42's observation into view, focused and lit, and leaves the URL alone`, async ({ page }) => {
		test.setTimeout(120_000);
		await open(page, language);
		await expect(link(page)).toHaveText(language === 'en' ? 'bar 42' : 'mesure 42');
		await expect(link(page)).toHaveAttribute('role', 'link');
		const url = page.url();
		const history = await page.evaluate(() => window.history.length);
		await link(page).click();
		const id = await focusedObservation(page);
		expect(id).not.toBeNull();
		const target = page.locator(`.insights-container .comment[data-observation="${id}"]`).first();
		await expect(target).toBeInViewport();
		await expect(target.locator('.tag')).toContainText('42');
		await clearOfHead(page, target);
		await expect(page.locator('.insights-container .comment[data-jump-flash]').first()).toBeAttached();
		await expect(page.locator('.insights-container .comment[data-jump-flash]')).toHaveCount(0, { timeout: 4_000 });
		expect(page.url()).toBe(url);
		expect(await page.evaluate(() => window.history.length)).toBe(history);
	});
}

test('Enter on the focused link jumps from anywhere on the page; the entry gives up its tabindex on blur', async ({ page }) => {
	test.setTimeout(120_000);
	await open(page, 'en');
	await page.locator('.main-content').evaluate((m) => m.scrollBy(0, 3000));
	await link(page).focus();
	await page.keyboard.press('Enter');
	const id = await focusedObservation(page);
	expect(id).not.toBeNull();
	const target = page.locator(`.insights-container .comment[data-observation="${id}"]`).first();
	await expect(target).toBeInViewport();
	await clearOfHead(page, target);
	expect(await target.evaluate((e) => e.matches(':focus-visible'))).toBe(true);
	await page.keyboard.press('Tab');
	await expect(page.locator(`.insights-container .comment[data-observation="${id}"][tabindex]`)).toHaveCount(0);
});

test('in print the link is plain text', async ({ page }) => {
	test.setTimeout(120_000);
	await open(page, 'en');
	await page.emulateMedia({ media: 'print' });
	expect(await link(page).evaluate((e) => [getComputedStyle(e).textDecorationLine, getComputedStyle(e).color === getComputedStyle(e.parentElement!).color])).toEqual(['none', true]);
});
