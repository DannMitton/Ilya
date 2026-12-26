/**
 * Audit i-F10: with Chromium's own false microphone, a singer's console says nothing about the microphone or the readings. Only `?voicelog=1`
 * in the address turns the log on (`voice/engine/voice-log.ts`), and then it does speak, so the silent case is not silent for want of a microphone.
 */
import { test, expect, type Page } from '@playwright/test';

const chromiumPath = process.env.PW_CHROMIUM_PATH;
test.use({
	permissions: ['microphone'],
	launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'], ...(chromiumPath ? { executablePath: chromiumPath } : {}) }
});

/** Opens VOICE, takes the microphone, and listens for some seconds. Returns every console line that VOICE wrote. */
async function voiceLines(page: Page, url: string): Promise<string[]> {
	const lines: string[] = [];
	page.on('console', (m) => {
		if (/\[voice/.test(m.text())) lines.push(m.text());
	});
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Test voice', createdAt: now, updatedAt: now, calibratedAt: now, formants: {}, voiceType: 'bass' }] };
	await page.addInitScript((s) => {
		localStorage.setItem('ilya:language', 'en');
		localStorage.setItem('shane.profiles.v2', s);
		const w = window as unknown as { __micAsked: boolean };
		const ask = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
		navigator.mediaDevices.getUserMedia = async (c) => {
			const stream = await ask(c);
			w.__micAsked = true;
			return stream;
		};
	}, JSON.stringify(store));
	await page.goto(url);
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.getByRole('button', { name: /^voice$/i }).click();
	await page.getByRole('button', { name: /^record your vowels$/i }).click();
	await page.getByRole('button', { name: /^begin$/i }).click();
	await page.getByRole('button', { name: /^start$/i }).click();
	await page.waitForFunction(() => (window as unknown as { __micAsked?: boolean }).__micAsked === true, undefined, { timeout: 30_000 });
	await page.waitForTimeout(4_000);
	return lines;
}

test('a singer’s console holds nothing from VOICE', async ({ page }) => {
	expect(await voiceLines(page, '/')).toEqual([]);
});

test('the log speaks where the address asks for it', async ({ page }) => {
	const lines = await voiceLines(page, '/?voicelog=1');
	expect(lines.some((l) => l.includes('mic acquired:'))).toBe(true);
});
