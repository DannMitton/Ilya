/**
 * Lane 151 on a phone (390 by 844, touch): a tap on "bar 42" / « mesure 42 » brings the observation it names into view on the
 * scaled page (`PageFit`), focused and lit. The desk's cases are in `e2e/insights-bar-jump.test.ts`.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';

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
	await page.locator('input[type="file"].hidden-input').first().setInputFiles(FIXTURE);
	await page.locator('#tab-insights').click();
	await expect(page.locator('.insights-container .jump-link').first()).toBeAttached({ timeout: 45_000 });
}

/* Lane 151b: the entry's tag ("m. 42", « mes. 42 ») lands clear of the sticky desk head (TEXT, MELODY, INSIGHTS), measured as drawn. */
async function clearOfHead(page: Page, target: ReturnType<Page['locator']>) {
	await expect.poll(async () => {
		const head = await page.locator('.desk-head').first().boundingBox();
		const tag = await target.locator('.tag').boundingBox();
		return head && tag ? tag.y - (head.y + head.height) : -999;
	}, { timeout: 3_000 }).toBeGreaterThanOrEqual(0);
}

for (const language of ['en', 'fr'] as const) {
	test(`${language}: a tap on the pointer brings its observation into view, focused and lit`, async ({ page }) => {
		test.setTimeout(120_000);
		await open(page, language);
		const link = page.locator('.insights-container .jump-link').first();
		await expect(link).toHaveText(language === 'en' ? 'bar 42' : 'mesure 42');
		await link.scrollIntoViewIfNeeded();
		await link.tap();
		const id = await page.evaluate(() => document.activeElement?.getAttribute('data-observation') ?? null);
		expect(id).not.toBeNull();
		const target = page.locator(`.insights-container .comment[data-observation="${id}"]`).first();
		await expect(target).toBeInViewport();
		await expect(target.locator('.tag')).toContainText('42');
		await clearOfHead(page, target);
		await expect(page.locator('.insights-container .comment[data-jump-flash]')).toHaveCount(0, { timeout: 4_000 });
	});
}
