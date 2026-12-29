/**
 * N.199 Step 6: the new capture screen, in a browser, on `StubCaptureSession` (`?capture=stub`, development server only). Since N.199 Step 8 the screen is the capture phase for every singer: no switch is in the address.
 * A full tour (ten captures), a manual pick, a cancel in each phase, a rolled-back re-take and an error, the finish-early control after one
 * vowel, Start over's two taps, hidden mode, and a soprano's view. Real time: the count-in is 8 s (Breathe, Sing, Shape), then two frys of 3.5 to 4 s with 5 s between, about 21 s a take,
 * so these tests are long by design. The stub gives clean readings, so what is asserted is the screen's behaviour and what it keeps,
 * not the extractor's.
 */
import { test, expect, type Page } from '@playwright/test';

const STORE_KEY = 'shane.profiles.v2';
const READING = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });
/** Lane 162 (Dann 2026-12-16 05:13 to 05:18 UTC): a stored profile holds all seven core vowels or nothing. Below seven nothing is saved, so a test that starts
 * from a saved voice starts from these seven. */
const SEVEN = { i: READING(296, 1705), e: READING(381, 1532), 'ɛ': READING(577, 1311), a: READING(600, 1250), 'ɑ': READING(617, 1013), o: READING(489, 826), u: READING(346, 804) };
/** The count line: before the seventh core vowel it counts the seven (`capture.count.core`), from then on all ten (`capture.count`). */
const counted = (n: number, personal = false) => (personal ? `${n} of 10` : `${n} of 7 core vowels`);

async function open(page: Page, opts: { formants?: Record<string, unknown>; voiceType?: string; next?: string[]; url?: string; room?: string; lang?: 'en' | 'fr' } = {}) {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants: opts.formants ?? {}, voiceType: opts.voiceType ?? 'bass' }] };
	await page.addInitScript(([s, next, room, lang]) => {
		localStorage.setItem('ilya:language', lang);
		localStorage.setItem('shane.profiles.v2', s);
		(window as unknown as { __ilyaStubNext?: string[] }).__ilyaStubNext = next;
		if (room) (window as unknown as { __ilyaStubReadiness?: string }).__ilyaStubReadiness = room;
	}, [JSON.stringify(store), opts.next ?? [], opts.room ?? '', opts.lang ?? 'en'] as const);
	await page.goto(opts.url ?? '/?capture=stub&recording=earlier');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	// Below the desk layout (1024) the Drawer is a bottom sheet, closed until its pull is pressed. The pull's name is anchored:
	// unanchored, it would also match the aria-label "Collapse controls" (`drawer.collapse`).
	if ((page.viewportSize()?.width ?? 1440) < 1024) await page.getByRole('button', { name: /^(controls|les commandes)$/i }).first().click();
	await page.getByRole('button', { name: /^(voice|voix)$/i }).click();
}
/** From nothing recorded: the pane's door (N.203 lane 60), Begin, the readiness wait, Continue. Lands on the capture screen. */
async function toCapture(page: Page) {
	await page.getByRole('button', { name: /^record your vowels$/i }).click();
	await page.getByRole('button', { name: /^begin$/i }).click();
	await page.getByRole('button', { name: /^start$/i }).click(); // N.203 lane 60 Step 4: the test fry waits for Start
	await page.getByRole('button', { name: /^continue$/i }).click({ timeout: 30_000 });
	await expect(page.locator('.capture')).toBeVisible();
}
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).voices[0], STORE_KEY);
const selected = (page: Page) => page.locator('.vowel-btn.selected .btn-glyph').innerText();
const cue = (page: Page) => page.locator('.cue');
const count = (page: Page) => page.locator('.count');
const btn = (page: Page, name: RegExp) => page.getByRole('button', { name });
/** Waits for the take in progress to end and the landing to finish: the main button is enabled again. */
const settled = async (page: Page) => expect(page.locator('.main')).toBeEnabled({ timeout: 40_000 });
/** A tap on a vowel focuses it and never records (N.203 lane 59 Step 2); Start records the focused one. */
const startTake = async (page: Page, name: RegExp) => {
	await btn(page, name).click();
	await page.locator('.main').click();
};

test.describe('the new capture screen on the stub', () => {
	test('a full tour: ten captures in Ilya’s order, the hull whole, Re-take and See your vowel space, and every take kept', async ({ page }) => {
		test.setTimeout(480_000);
		// Ten clean takes of two frys each: the stub's default makes [ɨ] and [ʌ] Provisional, whose notices stay on screen by design.
		await open(page, { next: Array(20).fill('captured') });
		await toCapture(page);
		await expect(cue(page)).toHaveText('Ready for [i].');
		expect(await page.locator('.vowel-btn').count()).toBe(10);
		const order: string[] = [];
		for (let k = 0; k < 10; k++) {
			order.push(await selected(page));
			await page.locator('.main').click();
			await expect(page.locator('.main')).toBeDisabled();
			await expect(count(page)).toHaveText(counted(k + 1, k + 1 >= 7), { timeout: 40_000 });
			await settled(page);
		}
		expect(order).toEqual(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ']);
		await expect(cue(page)).toHaveText('All ten captured. This is your vowel space.');
		await expect(page.locator('.main')).toHaveText('Re-take [ʌ]');
		await expect(page.getByRole('button', { name: 'See your vowel space' })).toBeVisible();
		await expect(page.locator('polygon.hull')).toBeVisible();
		expect(await page.locator('polygon.hull.dashed').count()).toBe(0);
		expect(await page.locator('[data-placeholder]').count()).toBe(0);
		const v = await stored(page);
		expect(Object.keys(v.formants)).toHaveLength(10);
		for (const f of Object.values(v.formants) as Array<{ visibility?: string }>) expect(f.visibility).toBe('zone');
		expect(v.takes).toHaveLength(20); // one record a fry
		for (const f of Object.values(v.formants) as Array<{ samples?: number }>) expect(f.samples).toBe(2);
		expect(v.takes.every((t: { outcome: string; raw?: unknown; voiceType: string; visible: string }) => ['captured', 'provisional'].includes(t.outcome) && !!t.raw && t.voiceType === 'bass' && t.visible === 'zone')).toBe(true);
		await page.getByRole('button', { name: 'See your vowel space' }).click();
		await expect(page.getByRole('heading', { name: 'Your vowel space' })).toBeVisible();
	});

	test('the explanation of a take leaves while the take runs, returns after a take with no reading, and goes once a vowel is recorded', async ({ page }) => {
		test.setTimeout(90_000);
		await open(page, { next: ['error-no-audio', 'captured'] });
		await toCapture(page);
		const explain = page.locator('.explain-first');
		await expect(explain).toBeVisible();
		await page.locator('.main').click();
		await expect(explain).toHaveCount(0);
		await settled(page);
		await expect(count(page)).toHaveText(counted(0));
		await expect(explain).toBeVisible();
		await page.locator('.main').click();
		await expect(count(page)).toHaveText(counted(1), { timeout: 40_000 });
		await settled(page);
		await expect(explain).toHaveCount(0);
	});

	test('the chart glides to the focused vowel on every change of focus, it does not snap, and the hide box is not live during a take', async ({ page }) => {
		test.setTimeout(60_000);
		await open(page);
		await toCapture(page);
		const rx = async (v: string) => +(await page.locator(`[data-zone="${v}"]`).getAttribute('rx'));
		const before = await rx('u');
		await btn(page, /^cardinal-u/).click(); // focus [u]: a tap never records
		await page.waitForTimeout(120);
		const mid = await rx('u');
		expect(mid, 'a snap would read the settled radius at once').not.toBe(before);
		await page.waitForTimeout(1000);
		const settledRx = await rx('u');
		expect(settledRx).not.toBe(before); // the view moved to [u]: its zone now fills about half the view
		expect(mid).not.toBe(settledRx);
		await expect(count(page)).toHaveText(counted(0)); // nothing recorded
		await expect(page.getByLabel('Hide the chart and the readout during a take')).toBeEnabled();
		await page.locator('.main').click();
		await expect(page.getByLabel('Hide the chart and the readout during a take')).toBeDisabled();
	});

	/** Where a zone's centre is on the screen, from the drawn ellipse (the chart may be mid-glide: read it at the instant). */
	const zoneCentre = (page: Page, v: string) =>
		page.locator(`[data-zone="${v}"]`).evaluate((e) => {
			const b = e.getBoundingClientRect();
			return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
		});

	/** Where a vowel's dot is on the screen (a placeholder on the stub, a sung dot once recorded), read at the instant: the chart may be mid-glide. */
	const dotCentre = (page: Page, v: string) =>
		page.locator(`[data-placeholder="${v}"], [data-sung="${v}"]`).first().evaluate((e) => {
			const b = e.getBoundingClientRect();
			return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
		});
	/** Every dot's centre and the chart's box, for the view as it stands. */
	const dotsAndBox = (page: Page) =>
		page.evaluate(() => {
			const box = document.querySelector('.vowel-chart')!.getBoundingClientRect();
			const dots = [...document.querySelectorAll('[data-placeholder], [data-sung]')].map((e) => {
				const b = e.getBoundingClientRect();
				return { v: e.getAttribute('data-placeholder') ?? e.getAttribute('data-sung')!, x: b.left + b.width / 2, y: b.top + b.height / 2 };
			});
			return { box: { x: box.x, y: box.y, w: box.width, h: box.height }, dots };
		});
	/** The point in the chart farthest from every dot: a tap there is clear of all of them, and the test asserts it is further than the 30 px radius. */
	const clearPoint = async (page: Page) => {
		const { box, dots } = await dotsAndBox(page);
		let best = { x: box.x + 20, y: box.y + 20, d: 0 };
		for (let x = box.x + 10; x < box.x + box.w - 10; x += 8) {
			for (let y = box.y + 10; y < box.y + box.h - 10; y += 8) {
				const d = Math.min(...dots.map((q) => Math.hypot(q.x - x, q.y - y)));
				if (d > best.d) best = { x, y, d };
			}
		}
		expect(best.d, 'the view has a point clear of every dot').toBeGreaterThan(35);
		return best;
	};
	/** Whether all ten dots are inside the chart's frame (the wide view) and the axis numbers it shows, read from the drawing. */
	const view = async (page: Page) => {
		const { box, dots } = await dotsAndBox(page);
		const inside = dots.filter((q) => q.x >= box.x && q.x <= box.x + box.w && q.y >= box.y && q.y <= box.y + box.h).length;
		const nums = await page.locator('.vowel-chart .numbers text').evaluateAll((els) => els.map((e) => ({ t: Number(e.textContent), a: e.getAttribute('text-anchor') })));
		const range = (a: string) => { const v = nums.filter((n) => n.a === a).map((n) => n.t); return [Math.max(...v), Math.min(...v)]; };
		return { inside, total: dots.length, f2: range('middle'), f1: [Math.min(...nums.filter((n) => n.a === 'start').map((n) => n.t)), Math.max(...nums.filter((n) => n.a === 'start').map((n) => n.t))] };
	};

	test('the microphone is held open for the visit: open when the capture screen mounts, closed after Back, open on return, closed after See your vowel space (N.203 follow-up, fix 3)', async ({ page }) => {
		test.setTimeout(90_000);
		const ALL = Object.fromEntries(['i', 'e', 'ɪ', 'ɨ', 'ɛ', 'a', 'ɑ', 'ʌ', 'o', 'u'].map((v, k) => [v, READING(300 + 40 * k, 2200 - 130 * k)]));
		await open(page, { formants: ALL });
		const visitOpen = () => page.evaluate(() => (window as unknown as { __ilyaStubSession: { visitOpen: boolean } }).__ilyaStubSession.visitOpen);
		await page.getByRole('button', { name: /^your vowel space$/i }).click();
		expect(await visitOpen(), 'the summary is not the capture screen').toBe(false);
		await page.getByRole('button', { name: /^back to the ten vowels$/i }).click();
		await expect(page.locator('.capture')).toBeVisible();
		await expect.poll(visitOpen).toBe(true);
		await page.getByRole('button', { name: /back/i }).first().click();
		await expect.poll(visitOpen).toBe(false);
		await page.getByRole('button', { name: /^record your vowel again$/i }).click();
		await expect(page.locator('.capture')).toBeVisible();
		await expect.poll(visitOpen).toBe(true);
		await page.getByRole('button', { name: 'See your vowel space' }).click();
		await expect.poll(visitOpen).toBe(false);
	});

	test('a tap on a dot of the chart focuses that vowel and records nothing (N.203 Step 5; N.204 item 6: the dots are the targets)', async ({ page }) => {
		test.setTimeout(60_000);
		await open(page);
		await toCapture(page);
		await page.locator('.chart-box').scrollIntoViewIfNeeded();
		await page.waitForTimeout(1000); // the glide to [i] is over
		expect(await selected(page)).toBe('i');
		const ic = await dotCentre(page, 'i');
		await page.mouse.click(ic.x, ic.y); // on [i]'s dot
		expect(await selected(page)).toBe('i');
		await btn(page, /^open-e/).click(); // focus [e] by its button; the chart glides there
		await page.waitForTimeout(1000);
		const c = await dotCentre(page, 'e');
		await page.mouse.click(c.x, c.y);
		expect(await selected(page)).toBe('e');
		await expect(count(page)).toHaveText(counted(0));
		await expect(page.locator('.main')).toHaveText('Start [e]');
	});

	test('a tap clear of every dot widens the view to all ten; a tap on a dot brings it back in, and so does one on the vowel already selected (N.204 item 6)', async ({ page }) => {
		test.setTimeout(60_000);
		await open(page);
		await toCapture(page);
		await page.locator('.chart-box').scrollIntoViewIfNeeded();
		await page.waitForTimeout(1000);
		const before = await view(page);
		expect(before.inside, 'the capture screen opens zoomed on [i], not on all ten').toBeLessThan(10);
		const clear = await clearPoint(page);
		await page.mouse.click(clear.x, clear.y);
		await page.waitForTimeout(1200);
		const wide = await view(page);
		console.log('AXIS before', JSON.stringify(before), 'after the clear tap', JSON.stringify(wide));
		expect(wide.inside).toBe(10);
		expect(await selected(page), 'the focus does not change on a clear tap').toBe('i');
		await expect(page.locator('.main')).toHaveText('Start [i]');
		// The dead tap: [i] is still selected, so its dot (and its chip) must bring the view back in.
		const ic = await dotCentre(page, 'i');
		await page.mouse.click(ic.x, ic.y);
		await page.waitForTimeout(1200);
		expect((await view(page)).inside, 'a tap on the selected vowel’s dot brings the view back in').toBeLessThan(10);
		// A tap clear again, then a different dot.
		const clear2 = await clearPoint(page);
		await page.mouse.click(clear2.x, clear2.y);
		await page.waitForTimeout(1200);
		expect((await view(page)).inside).toBe(10);
		const ec = await dotCentre(page, 'e');
		await page.mouse.click(ec.x, ec.y);
		await page.waitForTimeout(1200);
		expect(await selected(page)).toBe('e');
		expect((await view(page)).inside).toBeLessThan(10);
		// And the chip of the vowel already selected does the same.
		const clear3 = await clearPoint(page);
		await page.mouse.click(clear3.x, clear3.y);
		await page.waitForTimeout(1200);
		expect((await view(page)).inside).toBe(10);
		await btn(page, /^close-e/).click(); // [e] is the selected vowel: its chip brings the view back in too
		await page.waitForTimeout(1200);
		expect((await view(page)).inside).toBeLessThan(10);
	});

	test('a clear tap does not change what Start records, and during a take it changes nothing, the view included (N.204 item 6)', async ({ page }) => {
		test.setTimeout(60_000);
		await open(page);
		await toCapture(page);
		await page.locator('.chart-box').scrollIntoViewIfNeeded();
		await page.waitForTimeout(1000);
		await btn(page, /^close-e/).click(); // [e], the close vowel
		await page.waitForTimeout(1200);
		const clear = await clearPoint(page);
		await page.mouse.click(clear.x, clear.y);
		await page.waitForTimeout(1200);
		await expect(page.locator('.main')).toHaveText('Start [e]'); // Start still reads the vowel it pointed at
		await page.locator('.main').click();
		await expect(cue(page)).toHaveText('Breathe.');
		await page.waitForTimeout(1200); // the glide in to [e] for the take is over
		const snap = async () => (await dotsAndBox(page)).dots.map((q) => `${q.v}:${Math.round(q.x)},${Math.round(q.y)}`).join(' ');
		const during = await snap();
		const clear2 = await clearPoint(page);
		await page.mouse.click(clear2.x, clear2.y);
		await page.waitForTimeout(1200);
		expect(await snap(), 'the view does not move on a clear tap during a take').toBe(during);
		expect(await selected(page)).toBe('e');
		await expect(page.getByRole('button', { name: /^Stop$/ })).toBeVisible(); // the take is still running
		await page.getByRole('button', { name: /^Stop$/ }).click();
	});

	test('a tap on the chart during a take changes nothing, and a vertical drag that starts on the chart leaves the focus alone (N.203 Step 5)', async ({ page }) => {
		test.setTimeout(60_000);
		await open(page);
		await toCapture(page);
		await page.locator('.chart-box').scrollIntoViewIfNeeded();
		await page.waitForTimeout(1000);
		const box = (await page.locator('.vowel-chart').boundingBox())!;
		// A drag: press on the chart, move 80 px up, release. No click, so no focus.
		await btn(page, /^cardinal-u/).click();
		await page.waitForTimeout(1000);
		const at = await zoneCentre(page, 'u');
		await page.mouse.move(at.x, at.y);
		await page.mouse.down();
		await page.mouse.move(at.x, at.y - 80, { steps: 5 });
		await page.mouse.up();
		expect(await selected(page)).toBe('u');
		// During a take a tap on another zone does nothing.
		await page.locator('.main').click();
		await page.mouse.click(box.x + 20, box.y + 20);
		await page.mouse.click(at.x, at.y);
		expect(await selected(page)).toBe('u');
		await expect(cue(page)).toHaveText('Breathe.');
		await page.getByRole('button', { name: /^Stop$/ }).click();
	});

	test('a tap focuses and never records; Start records; a tap during a take does nothing; Ilya carries on from the singer’s lead; nothing to stop and use below seven core vowels', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page);
		await toCapture(page);
		await expect(page.getByRole('button', { name: /^Use what I.ve recorded$/ })).toHaveCount(0);
		await btn(page, /^cardinal-u/).click(); // a tap focuses
		expect(await selected(page)).toBe('u');
		await expect(cue(page)).toHaveText('Ready for [u].');
		await expect(page.locator('.main')).toBeEnabled(); // nothing started
		await expect(page.locator('.main')).toHaveText('Start [u]');
		await page.locator('.main').click();
		await expect(cue(page)).toHaveText('Breathe.');
		await btn(page, /^open-e/).click(); // another vowel mid-take: nothing
		await btn(page, /^cardinal-u/).click(); // the same vowel: nothing (it no longer cancels)
		expect(await selected(page)).toBe('u');
		await expect(cue(page)).toHaveText('Breathe.');
		await expect(count(page)).toHaveText(counted(1), { timeout: 40_000 });
		await settled(page);
		expect(await selected(page)).toBe('i'); // round the seven from [u]: wraps to the first unsung
		await expect(cue(page)).toHaveText('Ready for [i].');
		// Lane 162: below seven core vowels nothing is saved and nothing personal opens, so there is nothing to stop and use.
		await expect(page.getByRole('button', { name: /^Use what I.ve recorded$/ })).toHaveCount(0);
	});

	test('with the seven core vowels saved, Carry on recording opens the capture screen, and Let Ilya synthesize the other three opens the summary with the seven rows (lane 162)', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page, { formants: SEVEN });
		await page.getByRole('button', { name: /^carry on recording$/i }).click();
		await expect(page.locator('.capture')).toBeVisible();
		await expect(count(page)).toHaveText(counted(7, true));
		await page.getByRole('button', { name: /^Let Ilya synthesize the other three$/ }).click();
		await expect(page.locator('.vowel-sheet tr[data-row]:not(.placed)')).toHaveCount(7);
	});

	test('a cancel in each phase ends the take, saves no reading, and records a cancel', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page);
		await toCapture(page);
		// Breathe is 2 s, Sing 4 s, Shape 2 s; the stub's stable fry comes 0.5 to 1 s after that, its sweep 3 s after that.
		for (const ms of [500, 4500, 7000, 8200, 10500]) {
			await page.locator('.main').click();
			await expect(page.locator('.main')).toBeDisabled();
			await page.waitForTimeout(ms);
			await page.getByRole('button', { name: /^Stop$/ }).click();
			await expect(cue(page)).toHaveText('Capture cancelled.');
			await expect(page.locator('.main')).toBeEnabled();
			await expect(count(page)).toHaveText(counted(0));
		}
		const v = await stored(page);
		expect(Object.keys(v.formants)).toHaveLength(0);
		expect(v.takes.map((t: { outcome: string }) => t.outcome)).toEqual(['cancelled', 'cancelled', 'cancelled', 'cancelled', 'cancelled']);
		expect(v.takes.every((t: { raw?: unknown }) => t.raw === undefined)).toBe(true);
		// Stop and Escape cancel too.
		await page.locator('.main').click();
		await page.waitForTimeout(800);
		await page.getByRole('button', { name: /^Stop$/ }).click();
		await expect(cue(page)).toHaveText('Capture cancelled.');
		await page.locator('.main').click();
		await page.waitForTimeout(800);
		await page.keyboard.press('Escape');
		await expect(cue(page)).toHaveText('Capture cancelled.');
	});

	test('an unclear re-take is not stored: the reading stays and the cue says Try once more; an error says what happened; both leave a record', async ({ page }) => {
		test.setTimeout(120_000);
		// Lane 162 (A2, Dann 2026-12-16 05:05 UTC): an unclear take is not stored, so the saved [i] stays; its record says rolled-back. From a saved seven.
		await open(page, { formants: SEVEN, next: ['provisional-low', 'error-no-audio'] });
		await page.getByRole('button', { name: /^carry on recording$/i }).click();
		await btn(page, /^cardinal-i/).click(); // focus [i]: Start re-takes it
		await expect(page.locator('.capture')).toBeVisible();
		await page.locator('.main').click();
		await expect(cue(page)).toHaveText('Ilya didn’t get a clear reading that time. Try once more.', { timeout: 40_000 });
		await expect(page.locator('.capture')).toBeVisible(); // a notice to read: no automatic return
		let v = await stored(page);
		expect(v.formants.i.f1).toBe(296);
		expect(v.takes.map((t: { outcome: string }) => t.outcome)).toEqual(['rolled-back']); // an unclear first fry ends the take
		await settled(page);
		await page.locator('.main').click(); // the second take: an error at its first fry
		await expect(cue(page)).toHaveText('No sound came through. Can you check the microphone and try again?', { timeout: 40_000 });
		v = await stored(page);
		expect(v.takes.map((t: { outcome: string; errorCode?: string }) => [t.outcome, t.errorCode])).toEqual([['rolled-back', undefined], ['failed', 'NO_AUDIO_INPUT']]);
		await expect(page.locator('.main')).toBeEnabled(); // a way back in
		await page.getByRole('button', { name: /^Let Ilya synthesize the other three$/ }).click(); // the seven core vowels saved: [ɨ], [ɪ], and [ʌ] are synthesized (`finish-early.ts`)
		await expect(page.locator('.vowel-sheet tr[data-row]:not(.placed)')).toHaveCount(7);
	});

	// Lane 162 retired two tests here: "a re-take from the summary walks its pass" and "a tap during the dwell at the end of a re-take pass". Both began from a
	// Re-take in the summary's notes, and those notes are retired (Dann 2026-12-16 18:43 UTC, skim-log section 2): the summary no longer opens a re-take pass.

	test('the summary offers Back to the ten vowels, and it opens the capture screen on the next vowel in Ilya’s order (B3)', async ({ page }) => {
		await open(page, { formants: { i: READING(296, 1705), e: READING(381, 1532), u: READING(346, 804) } });
		await page.getByRole('button', { name: /^your vowel space$/i }).click();
		await expect(page.locator('.vowel-sheet tr[data-row]:not(.placed)')).toHaveCount(3); // the lede is gone
		await page.getByRole('button', { name: /^back to the ten vowels$/i }).click();
		await expect(page.locator('.capture')).toBeVisible();
		expect(await selected(page)).toBe('ɛ');
		await expect(cue(page)).toHaveText('Ready for [ɛ].');
	});

	test('Start over takes two taps, then clears the readings and the take record', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page, { formants: { i: READING(296, 1705), e: READING(381, 1532), u: READING(346, 804) } });
		await page.getByRole('button', { name: /^your vowel space$/i }).click();
		await page.getByRole('button', { name: /^back to the ten vowels$/i }).click();
		await page.getByRole('button', { name: /^Start over$/ }).click();
		await expect(page.getByRole('button', { name: /^Clear all$/ })).toBeVisible();
		await expect(page.locator('.hint')).toHaveText('Tap Clear all to clear every reading for this voice.');
		expect((await stored(page)).formants.i).toBeTruthy(); // one tap clears nothing
		await page.getByRole('button', { name: /^Clear all$/ }).click();
		await expect(page.getByRole('button', { name: /^begin$/i })).toBeVisible();
		const v = await stored(page);
		expect(Object.keys(v.formants)).toHaveLength(0);
		expect(v.takes).toBeUndefined();
	});

	test('hidden mode replaces the chart from the tap to the reading, returns it at the capture, and marks the take', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page);
		await toCapture(page);
		await page.getByLabel('Hide the chart and the readout during a take').check();
		await page.locator('.main').click();
		await expect(page.locator('.chart-box')).toContainText('The chart and the readout are hidden during the take.');
		expect(await page.locator('.vowel-chart').count()).toBe(0);
		await expect(count(page)).toHaveText(counted(1), { timeout: 40_000 });
		await expect(page.locator('.vowel-chart')).toBeVisible();
		const v = await stored(page);
		expect(Object.keys(v.formants)).toHaveLength(0); // lane 162: below seven core vowels no reading is saved
		expect(v.takes[0].visible).toBe('hidden'); // the take's record carries the mark
	});

	test('there is no wheel, and an address still carrying the retired ?calibrate=new loads the same screen and breaks nothing', async ({ page }) => {
		await open(page, { url: '/?calibrate=new&capture=stub&recording=earlier' });
		await toCapture(page);
		expect(await page.locator('.vowel-btn').count()).toBe(10);
		expect(await page.locator('.pacifier, [class*="pacifier"]').count()).toBe(0);
		await expect(page.locator('.hint')).toHaveText('Tap a vowel to focus on it. Tap Start to record it.');
	});

	test('a lively room raises the room notice on the capture screen, and it stays until the singer closes it (B2)', async ({ page }) => {
		await open(page, { room: 'marginal-snr' });
		await toCapture(page);
		const toast = page.locator('.wizard-toast');
		await expect(toast).toContainText('Ilya hears background noise in your room.');
		await page.waitForTimeout(5_500); // it left by itself after five seconds, until 2026-12-26
		await expect(toast).toBeVisible();
		await page.getByRole('button', { name: /^dismiss$/i }).click();
		await expect(toast).toHaveCount(0);
		await expect(page.locator('.capture')).toBeVisible();
	});

	test('a soprano sees ten zones and ten placeholders, and the first-move hint', async ({ page }) => {
		await open(page, { voiceType: 'soprano' });
		await toCapture(page);
		expect(await page.locator('[data-zone]').count()).toBe(10);
		expect(await page.locator('[data-placeholder]').count()).toBe(10);
		await expect(page.locator('.hint')).toHaveText('Tap a vowel to focus on it. Tap Start to record it.');
	});
});

/** N.199 readings brief, Step 3, kept by N.203 Step 4: the capture screen has a largest width (the chart's 484 px), and everything down to the Start row is in view without scrolling. */
test.describe('the capture screen in the Drawer as a sheet', () => {
	for (const width of [768, 1000]) {
		test(`at ${width} px wide and 800 high: 484 px wide, centred, and the ten buttons and both actions are in view with nothing scrolled`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await open(page);
			await toCapture(page);
			const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
			const capture = await box('.capture');
			expect(Math.round(capture.width)).toBe(484);
			expect(Math.abs(capture.x + capture.width / 2 - width / 2)).toBeLessThan(2);
			expect(await page.locator('.takeover-body').evaluate((e) => e.scrollTop)).toBe(0);
			const drawer = await box('.drawer');
			for (const sel of ['.buttons', '.main', '.stop']) {
				const b = await box(sel);
				expect(b.y, `${sel} above the Drawer`).toBeGreaterThanOrEqual(drawer.y);
				expect(b.y + b.height, `${sel} below the Drawer's end`).toBeLessThanOrEqual(drawer.y + drawer.height);
			}
			expect(await page.locator('.vowel-btn').count()).toBe(10);
		});
	}
});

/** 2026-12-22: from 1024 px CONTROLS stands beside the page and slims to 400 px. The same screen keeps the same promise there. */
test.describe('the capture screen in a narrow CONTROLS beside the page', () => {
	for (const width of [1024, 1244]) {
		test(`at ${width} px wide and 800 high: it fills CONTROLS, and the ten buttons and both actions are in view with nothing scrolled`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await open(page);
			await toCapture(page);
			const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
			const drawer = await box('.drawer');
			expect(drawer.width).toBe(400);
			expect(await page.locator('.takeover-body').evaluate((e) => [e.scrollTop, e.scrollWidth - e.clientWidth])).toEqual([0, 0]);
			for (const sel of ['.capture', '.buttons', '.main', '.stop']) {
				const b = await box(sel);
				expect(b.x, `${sel} left of CONTROLS`).toBeGreaterThanOrEqual(drawer.x);
				expect(b.x + b.width, `${sel} right of CONTROLS`).toBeLessThanOrEqual(drawer.x + drawer.width);
				if (sel === '.capture') continue;
				expect(b.y, `${sel} above CONTROLS`).toBeGreaterThanOrEqual(drawer.y);
				expect(b.y + b.height, `${sel} below CONTROLS' end`).toBeLessThanOrEqual(drawer.y + drawer.height);
			}
			expect(await page.locator('.vowel-btn').count()).toBe(10);
		});
	}
});

/** N.199 readings brief, Step 1: the readings list on the capture screen. */
test.describe('the readings list', () => {
	test('is closed by default with a summary at least 44 px tall, opens to ten rows, and never opens by itself', async ({ page }) => {
		await open(page, { next: ['captured'] });
		await toCapture(page);
		const list = page.locator('details.readings');
		await expect(list).toBeVisible();
		expect(await list.evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
		const summary = list.locator('summary');
		await expect(summary).toHaveText('Your readings');
		expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		await expect(list.locator('tbody tr')).toHaveCount(10); // in the DOM, folded
		await expect(list.locator('table')).not.toBeVisible();
		await summary.click();
		await expect(list.locator('table')).toBeVisible();
		await expect(list.locator('tbody tr')).toHaveCount(10);
		// A take that ends does not fold it or open anything else; a closed list stays closed through a take.
		await summary.click();
		await page.locator('.main').click();
		await expect(count(page)).toHaveText(counted(1), { timeout: 40_000 });
		expect(await list.evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
	});

	test('with the chart hidden, a take closes it and keeps its closed line in place, invisible and inert, so the toggle does not move; it returns at the landing, still closed', async ({ page }) => {
		test.setTimeout(120_000);
		await open(page, { next: ['captured'] });
		await toCapture(page);
		const list = page.locator('details.readings');
		const toggle = page.locator('.hide-toggle');
		await page.getByLabel('Hide the chart and the readout during a take').check();
		// The list's closed line and the toggle below it: its height and the gap between them. (Text above the list changes during a take, so the toggle's
		// distance from the top of the screen is not the measure.)
		const closedLine = async () => {
			const l = (await list.boundingBox())!;
			const t = (await toggle.boundingBox())!;
			return { height: Math.round(l.height), gap: Math.round(t.y - (l.y + l.height)) };
		};
		const closedAtRest = await closedLine();
		expect(closedAtRest.height).toBeGreaterThanOrEqual(44);
		await list.locator('summary').click();
		expect(await list.evaluate((e) => (e as HTMLDetailsElement).open)).toBe(true);
		expect((await closedLine()).height).toBeGreaterThan(closedAtRest.height + 100); // open, the table fills it
		await page.locator('.main').click();
		await expect(page.locator('.chart-box')).toContainText('The chart and the readout are hidden during the take.');
		expect(await list.evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
		expect(await list.evaluate((e) => getComputedStyle(e).visibility)).toBe('hidden');
		expect(await list.evaluate((e) => (e as HTMLElement).inert)).toBe(true);
		expect(await closedLine()).toEqual(closedAtRest); // the closed line kept its place and size, and the toggle sits as close below it
		await expect(count(page)).toHaveText(counted(1), { timeout: 40_000 });
		await expect(page.locator('.vowel-chart')).toBeVisible();
		expect(await list.evaluate((e) => getComputedStyle(e).visibility)).toBe('visible');
		expect(await list.evaluate((e) => (e as HTMLElement).inert)).toBe(false);
		expect(await list.evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
	});
});

/**
 * N.203 lane 59 Step 4 (Dann 2026-11-16 00:32): the order is the vowel's row, the take line, the cue, the buttons, Start, then the chart, and everything from the
 * VOICE header to the Start row is in view without scrolling, on a 390 by 844 phone and in a desk Drawer 900 high, in both languages, first visit and after,
 * and nothing scrolls by itself during a take. The heights are measured, not inferred (the report prints them).
 */
test.describe('the screen in order, in view (Step 4)', () => {
	for (const [name, w, h] of [['phone', 390, 844], ['desk', 1440, 900]] as const) {
		for (const lang of ['en', 'fr'] as const) {
			for (const mode of ['first visit', 'after'] as const) {
				test(`${name} ${lang}, ${mode}: the Start row is in view, the order holds, and a take scrolls nothing`, async ({ page }) => {
					test.setTimeout(90_000);
					await page.setViewportSize({ width: w, height: h });
					if (mode === 'first visit') {
						await open(page, { lang });
						await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles)$/i }).click();
						await page.getByRole('button', { name: /^(begin|commencer)$/i }).click();
						await page.getByRole('button', { name: /^(start|commencer)$/i }).click(); // the test fry waits for Start
						await page.getByRole('button', { name: /^(continue|continuer)$/i }).click({ timeout: 30_000 });
					} else {
						await open(page, { lang, formants: SEVEN });
						await page.getByRole('button', { name: /^(carry on recording|continuer la captation)$/i }).click();
					}
					await expect(page.locator('.capture')).toBeVisible();
					const top = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
					const order = [await top('.glyph-row'), await top('.take-line'), await top('.cue'), await top('.buttons'), await top('.main'), await top('.chart-box'), await top('.hint')];
					expect(order).toEqual([...order].sort((a, b) => a - b));
					const body = (await page.locator('.takeover-body').boundingBox())!;
					const main = (await page.locator('.main').boundingBox())!;
					expect(main.y + main.height, 'the Start row ends inside the takeover').toBeLessThanOrEqual(body.y + body.height);
					expect(await page.locator('.takeover-body').evaluate((e) => e.scrollTop)).toBe(0);
					await page.locator('.main').evaluate((e) => (e as HTMLElement).click());
					await page.waitForTimeout(1500);
					expect(await page.locator('.takeover-body').evaluate((e) => e.scrollTop), 'nothing scrolls by itself during a take').toBe(0);
					await page.locator('.stop').evaluate((e) => (e as HTMLElement).click());
				});
			}
		}
	}
});

/** N.199 Step 8c.2: the main button's label holds one line in both languages from 320 px up, and the row wraps as a whole where the two buttons do not fit. */
test.describe('the main and stop buttons hold one line (Step 8c.2)', () => {
	for (const lang of ['en', 'fr'] as const) {
		for (const w of [320, 375, 390]) {
			test(`${lang} at ${w} px: the main and stop buttons each on one line, at rest and during a take`, async ({ page }) => {
				test.setTimeout(90_000);
				await page.setViewportSize({ width: w, height: 800 });
				await open(page, { lang });
				await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles)$/i }).click();
				await page.getByRole('button', { name: /^(begin|commencer)$/i }).click();
				await page.getByRole('button', { name: /^(start|commencer)$/i }).click(); // the test fry waits for Start
				await page.getByRole('button', { name: /^(continue|continuer)$/i }).click({ timeout: 30_000 });
				await expect(page.locator('.capture')).toBeVisible();
				const oneLine = async () => {
					for (const sel of ['.main', '.stop']) expect((await page.locator(sel).boundingBox())!.height, `${sel} on one line`).toBeLessThan(46);
				};
				await oneLine(); // Start [i], Start over
				await page.locator('.main').evaluate((e) => (e as HTMLElement).click());
				await page.waitForTimeout(600);
				await oneLine(); // [i] in progress, Stop
			});
		}
		test(`${lang} at 375 px: Re-take [i] on one line`, async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 800 });
			await open(page, { lang, formants: SEVEN });
			await page.getByRole('button', { name: /^(carry on recording|continuer la captation)$/i }).click();
			await expect(page.locator('.capture')).toBeVisible();
			await page.locator('.vowel-btn').first().click(); // focus [i], a recorded vowel: the main button reads Re-take [i]
			expect((await page.locator('.main').boundingBox())!.height).toBeLessThan(46);
		});
	}
});
