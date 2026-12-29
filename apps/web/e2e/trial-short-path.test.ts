/**
 * THE TRIAL (`src/lib/voice/trial/short-path.ts`): the first-steps sheet, VOICE in the bar, and the shorter vowel path, on the stub. The first test
 * holds the promise that matters: without `?trial=vowels` nothing of it shows.
 */
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

async function open(page: Page, url: string, opts: { next?: string[]; room?: string; lang?: 'en' | 'fr' } = {}) {
	await page.addInitScript(([next, room, lang]) => {
		localStorage.setItem('ilya:language', lang);
		const w = window as unknown as { __ilyaStubNext?: string[]; __ilyaStubReadiness?: string };
		w.__ilyaStubNext = next;
		if (room) w.__ilyaStubReadiness = room;
	}, [opts.next ?? [], opts.room ?? '', opts.lang ?? 'en'] as const);
	await page.goto(url);
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
const sheet = (page: Page) => page.getByRole('dialog', { name: /^Ilya(: what you can do|\s: ce que vous pouvez faire)$/ });
const path = (page: Page) => page.locator('[data-trial-path]');
const go = (page: Page) => page.locator('.path .go');

test('without its word in the address, nothing of the trial shows, and Ilya’s name still opens TEXT', async ({ page }) => {
	await open(page, '/?capture=stub');
	await expect(sheet(page)).toHaveCount(0);
	await expect(page.locator('.voice-pill')).toHaveCount(0);
	await page.locator('.sigil').click();
	await expect(sheet(page)).toHaveCount(0);
	await expect(path(page)).toHaveCount(0);
});

for (const lang of ['en', 'fr'] as const) {
	test(`the sheet opens once by itself, closes three ways, comes back by the name, and its three ways lead where they say (${lang})`, async ({ page }) => {
		let pickers = 0;
		page.on('filechooser', () => (pickers += 1)); // from the start: a listener set beside the key press comes too late
		await open(page, '/?capture=stub&trial=vowels', { lang });
		await expect(sheet(page)).toBeVisible();
		await expect(sheet(page).getByRole('button')).toHaveCount(4); // Text, Score, Voice, and Close
		await page.keyboard.press('Escape');
		await expect(sheet(page)).toHaveCount(0);
		await expect(page.locator('.sigil')).toBeFocused();
		await page.reload();
		await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await expect(sheet(page)).toHaveCount(0);
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^(Close|Fermer)$/ }).click();
		await expect(sheet(page)).toHaveCount(0);
		await page.locator('.sigil').click();
		await page.mouse.click(5, 400);
		await expect(sheet(page)).toHaveCount(0);
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^(Score|Partition)/ }).click();
		await expect(page.locator('.header-bar.tab-markup')).toBeVisible();
		await expect(page.locator('textarea.text-input')).toBeInViewport();
		const link = page.locator('.intake .caption-link');
		const box = page.locator('.intake');
		const field = page.locator('textarea.text-input');
		await expect(link).toBeFocused();
		await expect(box).toHaveCSS('outline-style', 'solid');
		await expect(field).toHaveAttribute('placeholder', /^(Add your score here|Ajoutez ici votre partition)/);
		await page.keyboard.press('Enter');
		await expect.poll(() => pickers).toBe(1);
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^Texte?/ }).click();
		await expect(page.locator('.header-bar.tab-text')).toBeVisible();
		await expect(page.locator('textarea.text-input')).toBeInViewport();
		await expect(field).toHaveAttribute('placeholder', /poem|poème/); // Text asks for the text
		await expect(box).toHaveCSS('outline-style', 'none');
		await expect(page.locator('#intake-tab-poem')).toHaveAttribute('aria-selected', 'true');
		await expect(field).toBeFocused();
		await expect(field).toHaveCSS('outline-width', '3px');
		await page.keyboard.type('мой');
		await expect(field).not.toHaveCSS('outline-width', '3px'); // the singer has acted
		await field.fill('');
		await page.locator('.sigil').click();
		await sheet(page).getByRole('button', { name: /^(Voice|Voix)/ }).click();
		await expect(path(page)).toHaveAttribute('data-trial-path', 'start');
		await expect(go(page)).toBeFocused();
		await expect(go(page)).toHaveCSS('outline-width', '3px');
	});
}

test('after Score, a score dropped anywhere on the box opens in MELODY, and the ring goes', async ({ page }) => {
	await open(page, '/?capture=stub&trial=vowels');
	await sheet(page).getByRole('button', { name: /^Score/ }).click();
	const box = page.locator('.intake');
	await expect(box).toHaveCSS('outline-style', 'solid');
	const score = readFileSync(new URL('../src/lib/omr/fixtures/barline-clean-4-4.musicxml', import.meta.url), 'utf8');
	await box.evaluate((el, xml) => {
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(new File([xml], 'song.musicxml'));
		el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
	}, score);
	await expect(page.locator('.receipt-score')).toContainText('song.musicxml', { timeout: 30_000 });
	await expect(box).toHaveCSS('outline-style', 'none');
	await expect(page.locator('.header-bar.tab-markup')).toBeVisible();
});

test('the example plays to its end, and stops when the fry test starts', async ({ page }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { heard: HTMLAudioElement[] };
		w.heard = [];
		const play = HTMLMediaElement.prototype.play;
		HTMLMediaElement.prototype.play = function () {
			w.heard.push(this as HTMLAudioElement);
			return play.call(this);
		};
	});
	const heard = () => page.evaluate(() => (window as unknown as { heard: HTMLAudioElement[] }).heard.map((a) => [a.ended, a.paused, Math.round(a.duration)]));
	await open(page, '/?capture=stub&trial=vowels');
	await page.keyboard.press('Escape');
	await page.locator('.voice-pill').click();
	const button = path(page).locator('.play');
	await button.click();
	await expect(button).toContainText('Stop the example');
	await expect(button).toContainText('Hear an example', { timeout: 15_000 });
	expect(await heard()).toEqual([[true, true, 6]]);
	await button.click();
	await expect.poll(async () => (await heard())[1]?.[1]).toBe(false);
	await go(page).click();
	await expect(path(page)).not.toHaveAttribute('data-trial-path', 'start');
	expect((await heard())[1].slice(0, 2)).toEqual([false, true]);
});

test('no fry: the test says so, and offers no way past it', async ({ page }) => {
	await open(page, '/?capture=stub&trial=vowels', { room: 'no-fry' });
	await page.keyboard.press('Escape');
	await page.locator('.voice-pill').click();
	await go(page).click();
	await expect(path(page)).toHaveAttribute('data-trial-path', 'no-fry', { timeout: 20_000 });
	await expect(path(page).getByRole('button', { name: /continue/i })).toHaveCount(0);
	await expect(go(page)).toHaveText('Try again');
});

test('the seven, from nothing: the voice is named, a missed vowel can wait, and the seventh leads to the chart', async ({ page }) => {
	test.setTimeout(240_000);
	await open(page, '/?capture=stub&trial=vowels', { next: ['provisional-low', 'provisional-low', ...Array(7).fill('captured')] });
	await page.keyboard.press('Escape');
	await page.locator('.voice-pill').click();
	await go(page).click();
	await expect(path(page)).toHaveAttribute('data-trial-path', 'vowels', { timeout: 20_000 });
	const take = async () => {
		await go(page).click();
		await expect(page.locator('.steps li.lit')).toHaveCount(1);
		await expect(page.locator('.path .go').last()).toBeEnabled({ timeout: 40_000 });
	};
	await take();
	const wait = page.getByRole('button', { name: 'Come back to it later' });
	await expect(wait).toHaveCount(0);
	await take();
	await wait.click();
	await expect(page.locator('.vowel.selected')).toHaveText('e');
	for (let n = 1; n <= 7; n++) {
		await take();
		await expect(page.locator('.path .count')).toHaveText(n < 7 ? `${n} of 7` : '7 of 10');
	}
	const voice = await page.evaluate(() => JSON.parse(localStorage.getItem('shane.profiles.v2')!).voices[0]);
	expect(voice.name).toBe('Voice 1');
	expect(Object.keys(voice.formants)).toHaveLength(7);
	await expect(page.locator('.voice-pill')).toHaveClass(/quiet/);
	await go(page).click();
	await expect(path(page)).toHaveCount(0);
	await expect(page.getByRole('img', { name: /^Chart of your vowel space/ })).toBeVisible();
});
