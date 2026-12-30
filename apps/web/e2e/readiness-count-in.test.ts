/**
 * THE TEST FRY, on `StubCaptureSession` (`?capture=stub`): the recording circle, with the three stages the test has, one word for each (the coordinator's ask of 2026-12-29, after Dann
 * ratified the circle). The three clicks of lane 170 still count the breath; the earlier screen's line and dots are behind `&recording=earlier`.
 */
import { test, expect, type Page } from '@playwright/test';

async function toReadiness(page: Page, lang: 'en' | 'fr', room = '', extra = '') {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants: {}, voiceType: 'bass' }] };
	await page.addInitScript(([s, l, r]) => {
		localStorage.setItem('ilya:language', l);
		localStorage.setItem('shane.profiles.v2', s);
		if (r) (window as unknown as { __ilyaStubReadiness?: string }).__ilyaStubReadiness = r;
	}, [JSON.stringify(store), lang, room] as const);
	await page.goto(`/?capture=stub${extra}`);
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	if ((page.viewportSize()?.width ?? 1440) < 1024) await page.getByRole('button', { name: /^(controls|les commandes)$/i }).first().click();
	await page.getByRole('button', { name: /^(voice|voix)$/i }).click();
	await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles)$/i }).click();
	await page.getByRole('button', { name: /^(begin|commencer)$/i }).click();
	await page.getByRole('button', { name: /^(start|commencer)$/i }).click();
}
const stage = (page: Page) => page.locator('[data-test-fry]');
const word = (page: Page) => stage(page).locator('h2');
const round = (page: Page) => stage(page).locator('[data-line]').evaluate((el) => Number((el as SVGElement).dataset.line));

for (const [lang, words] of [['en', ['Silence', 'Breathe', 'Fry']], ['fr', ['Silence', 'Respirez', 'Friture']]] as const) {
	test(`the test fry is the recording circle: ${words.join(', ')} (${lang})`, async ({ page }) => {
		test.setTimeout(90_000);
		await toReadiness(page, lang);
		let before = -1;
		for (const [i, step] of ['quiet', 'breathe', 'fry'].entries()) {
			await expect(stage(page)).toHaveAttribute('data-test-fry', step, { timeout: 10_000 });
			await expect(word(page)).toHaveText(words[i]);
			await page.waitForTimeout(500);
			const now = await round(page);
			expect(now).toBeGreaterThan(before); // one line, which never goes back
			before = now;
		}
		await expect(page.locator('.take-line')).toHaveCount(0);
		await expect(page.getByRole('button', { name: /^(continue|continuer)$/i })).toBeVisible({ timeout: 10_000 });
	});
}

for (const [lang, line, next] of [['en', 'Success', 'Seven vowels'], ['fr', 'Réussi', 'Sept voyelles']] as const) {
	test(`an accepted fry is confirmed in the circle, with a tick and one word, before the vowels (${lang})`, async ({ page }) => {
		test.setTimeout(90_000);
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/?capture=stub');
		await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await page.locator('.voice-pill').click();
		await page.locator('.opening .one').click();
		await expect(page.locator('.opening .words > .on h2')).toHaveText(lang === 'en' ? 'Your turn' : 'À vous', { timeout: 25_000 });
		await page.locator('.opening .one').click();
		await expect(word(page)).toHaveText(line, { timeout: 20_000 });
		await expect(stage(page).locator('.circle .tick').first()).toBeVisible();
		await expect(page.locator('.vt-first')).toHaveCount(0); // nothing else asks for the singer's eye
		await expect(word(page)).toHaveText(next, { timeout: 6_000 });
		await expect(page.locator('.vt-first')).toBeVisible();
	});
}

test('no fry heard: one word, and a press on the circle tries again', async ({ page }) => {
	test.setTimeout(90_000);
	await toReadiness(page, 'en', 'no-fry');
	await expect(stage(page)).toHaveAttribute('data-test-fry', 'refused', { timeout: 20_000 });
	await expect(stage(page)).toContainText('Not yet');
	await expect(stage(page)).toContainText('Make your voice creak, like an old door opening slowly.');
	await expect(page.getByRole('button', { name: /^continue$/i })).toBeVisible();
	await stage(page).locator('.circle').click();
	await expect(word(page)).toHaveText('Silence');
	await expect(stage(page)).toHaveAttribute('data-test-fry', 'refused', { timeout: 20_000 });
	await expect(stage(page)).toContainText('Relax your voice until it sounds in separate pops.');
});

test('no fry heard: the way to find one, and the example, which stops before the test listens again', async ({ page }) => {
	test.setTimeout(90_000);
	await page.addInitScript(() => {
		const heard: string[] = ((window as unknown as { __heard: string[] }).__heard = []);
		HTMLMediaElement.prototype.play = function () {
			heard.push('play');
			return Promise.resolve();
		};
		HTMLMediaElement.prototype.pause = function () {
			heard.push('pause');
		};
	});
	const heard = () => page.evaluate(() => (window as unknown as { __heard: string[] }).__heard);
	await page.setViewportSize({ width: 844, height: 390 });
	await toReadiness(page, 'fr', 'no-fry');
	await expect(stage(page)).toHaveAttribute('data-test-fry', 'refused', { timeout: 20_000 });
	await expect(stage(page)).toContainText('Pas encore');
	const example = page.getByRole('button', { name: 'Écouter un exemple' });
	await expect(example).toBeInViewport({ ratio: 1 });
	await example.click();
	expect((await heard()).at(-1)).toBe('play');
	await page.getByRole('button', { name: /^réessayer$/i }).last().click();
	expect((await heard()).at(-1)).toBe('pause');
	await expect(word(page)).toHaveText('Silence');
	await expect(example).toHaveCount(0);
});

test('on a phone turned sideways, every word stands beside its circle, in view', async ({ page }) => {
	test.setTimeout(120_000);
	await page.setViewportSize({ width: 844, height: 390 });
	await toReadiness(page, 'en');
	const inView = async (what: string) => {
		const box = await page.locator(what).evaluate((el) => {
			const r = el.getBoundingClientRect();
			const mid = document.elementFromPoint(r.x + r.width / 2, r.bottom - 6);
			return { seen: !!mid && (el === mid || el.contains(mid) || mid.contains(el)), bottom: r.bottom };
		});
		expect(box, what).toMatchObject({ seen: true });
	};
	for (const step of ['quiet', 'breathe', 'fry']) {
		await expect(stage(page)).toHaveAttribute('data-test-fry', step, { timeout: 10_000 });
		await inView('[data-test-fry] h2');
	}
	await page.getByRole('button', { name: /^continue$/i }).click({ timeout: 10_000 });
	await page.locator('.stage .circle').click();
	for (const step of ['breathe', 'sing', 'shape', 'sweep']) {
		await expect(page.locator('[data-circle]')).toHaveAttribute('data-circle', step, { timeout: 10_000 });
		await inView('.stage .words .word');
	}
});

test('on a phone turned sideways, a singer with no voice type sees the whole circle beside "Not yet"', async ({ page }) => {
	test.setTimeout(90_000);
	await page.setViewportSize({ width: 844, height: 390 });
	await page.addInitScript(() => {
		localStorage.setItem('ilya:language', 'en');
		(window as unknown as { __ilyaStubReadiness?: string }).__ilyaStubReadiness = 'no-fry';
	});
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.locator('.voice-pill').click();
	await page.locator('.opening .one').click();
	await expect(page.locator('.opening .words > .on h2')).toHaveText('Your turn', { timeout: 25_000 });
	await page.locator('.opening .one').click();
	await expect(word(page)).toHaveText('Not yet', { timeout: 20_000 });
	await expect(page.locator('.vt-first')).toHaveCount(1); // the block that pushed the circle down
	await expect(stage(page).locator('.circle')).toBeInViewport({ ratio: 1 });
});

test('the earlier screen still counts the singer in, with its line and dots', async ({ page }) => {
	test.setTimeout(90_000);
	await toReadiness(page, 'en', '', '&recording=earlier');
	const lede = page.locator('.wizard-phase .wizard-lede');
	await expect(lede).toHaveText('Stay silent.');
	await expect(lede).toHaveText('Breathe in on the third click, then begin.', { timeout: 5_000 });
	await expect(page.locator('.take-line .beat')).toHaveCount(3);
	await expect(lede).toHaveText('Fry now, until the line fills.', { timeout: 5_000 });
	await expect(page.locator('.take-line .beat')).toHaveCount(0);
});

/** The desk, 30 December 2026: on a phone on its side, the advice after a fry at the edge pushed Continue out of the panel. */
const endsInPanel = (page: Page) => page.evaluate(() => {
	const button = document.querySelector('[data-test-fry] .wizard-primary')!;
	let panel = button.parentElement;
	while (panel && !/auto|scroll/.test(getComputedStyle(panel).overflowY)) panel = panel.parentElement;
	return button.getBoundingClientRect().bottom <= (panel ?? document.documentElement).getBoundingClientRect().bottom;
});
for (const lang of ['en', 'fr'] as const) for (const [width, height] of [[844, 390], [667, 375]]) {
	test(`a phone on its side keeps Continue in the panel under the advice for a fry at the edge (${lang}, ${width})`, async ({ page }) => {
		test.setTimeout(90_000);
		await page.setViewportSize({ width, height });
		const go = page.getByRole('button', { name: /^(continue|continuer)$/i });
		await toReadiness(page, lang, 'marginal-fry');
		await expect(go).toBeVisible({ timeout: 30_000 });
		await expect(stage(page)).toContainText(lang === 'en' ? 'at the edge' : 'à la limite');
		expect(await endsInPanel(page), 'under "Success"').toBe(true);
		// The opening's way in, which ends on "Seven vowels".
		await page.reload();
		await page.locator('.voice-pill').click();
		await page.locator('.opening .one').click();
		await expect(page.locator('.opening .words > .on h2')).toHaveText(lang === 'en' ? 'Your turn' : 'À vous', { timeout: 25_000 });
		await page.locator('.opening .one').click();
		await expect(word(page)).toHaveText(lang === 'en' ? 'Seven vowels' : 'Sept voyelles', { timeout: 30_000 });
		await expect(go).toBeVisible();
		expect(await endsInPanel(page), 'under "Seven vowels"').toBe(true);
	});
}
