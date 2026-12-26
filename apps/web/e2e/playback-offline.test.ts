/**
 * Offline, a singer who has never pressed Play hears the recorded piano: the service worker fetched it in the background
 * (`static/sw.js`, PIANO_FILES). The worker registers only on a production build and not on `localhost`, so this serves
 * `build/` itself, as `heic-offline.test.ts` does. Build first:
 *
 *     pnpm --filter @ilya/web build
 *     pnpm --filter @ilya/web exec playwright test --project=chromium playback-offline
 */
import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const BUILD = join(process.cwd(), 'build');
const HOST = '127.0.0.2';
const PORT = 4175;
const TYPES: Record<string, string> = {
	'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm',
	'.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};
let server: Server;

test.beforeAll(async () => {
	test.skip(!existsSync(join(BUILD, 'sw.js')), 'run `pnpm --filter @ilya/web build` first');
	server = createServer((req, res) => {
		const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname));
		let file = join(BUILD, path);
		if (!file.startsWith(BUILD) || !existsSync(file) || !statSync(file).isFile()) file = join(BUILD, 'index.html');
		res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
		res.end(readFileSync(file));
	});
	await new Promise<void>((ok) => server.listen(PORT, HOST, ok));
});
test.afterAll(() => server?.close());

test('the recorded piano plays offline, though Play was never pressed online', async ({ browser }) => {
	test.setTimeout(180_000);
	const context = await browser.newContext({ baseURL: `http://${HOST}:${PORT}`, viewport: { width: 1440, height: 900 } });
	const page = await context.newPage();
	// Count the recordings opened and the notes struck on them; a computed note would make oscillators instead.
	await page.addInitScript(() => {
		localStorage.setItem('ilya:welcomeSeen', '1');
		const seen = { opened: 0, recorded: 0, computed: 0 };
		Object.assign(window, { seen });
		const { decodeAudioData, createBufferSource, createOscillator } = BaseAudioContext.prototype;
		BaseAudioContext.prototype.decodeAudioData = function (...a: Parameters<typeof decodeAudioData>) { seen.opened++; return decodeAudioData.apply(this, a); };
		BaseAudioContext.prototype.createBufferSource = function () { seen.recorded++; return createBufferSource.call(this); };
		BaseAudioContext.prototype.createOscillator = function () { seen.computed++; return createOscillator.call(this); };
	});
	await page.goto('/');
	await page.evaluate(() => navigator.serviceWorker.ready);
	const files = Array.from({ length: 13 }, (_, i) => `/sounds/piano/${38 + 4 * i}.mp3`);
	await expect.poll(() => page.evaluate(async (urls) => (await Promise.all(urls.map((u) => caches.match(u)))).every(Boolean), files), { timeout: 60_000 }).toBe(true);
	// One more visit online, as any returning singer has made, keeps the app's own files.
	await page.reload();
	const input = page.locator('input.hidden-input');
	await input.waitFor({ state: 'attached', timeout: 60_000 });
	await page.waitForLoadState('networkidle');
	await input.setInputFiles('src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.playback .pill').waitFor({ timeout: 30_000 });
	await context.setOffline(true);
	await page.locator('.playback .pill').click();
	await page.waitForTimeout(3_000);
	const seen = await page.evaluate(() => (window as unknown as { seen: { opened: number; recorded: number; computed: number } }).seen);
	expect(seen.opened).toBe(13);
	expect(seen.recorded).toBeGreaterThan(1);
	// The click track is computed, one oscillator to a click; a computed piano would make eight to a note, and noise besides.
	expect(seen.computed).toBeLessThan(12);
	await context.close();
});
