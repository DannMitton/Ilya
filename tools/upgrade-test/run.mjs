/**
 * THE UPGRADE TEST: does a singer's work on production (main) survive the move
 * to the new Ilya (Shane), and the move back if production is rolled back?
 *
 * It plays one singer's browser through a real deploy:
 *
 *   1. PRODUCTION. Open the production build, let its service worker install,
 *      and make work the way a singer does: a typed song, a song from a
 *      MusicXML score, a voice profile, and settings. Export a binder.
 *   2. DEPLOY. The stand-in server (serve.mjs) starts serving the new build,
 *      and the old build's files are gone, as on Vercel.
 *   3. FIRST OPEN AFTER THE DEPLOY, the tab still open: what does the singer
 *      see while the old service worker is still in charge?
 *   4. NEXT OPEN, after every tab was closed: the new Ilya. Every stored song,
 *      voice, and setting is compared with what production stored.
 *   5. IMPORT. The production binder is imported into a fresh new-Ilya browser.
 *   6. ROLLBACK. New work is made on the new Ilya, production is served again,
 *      and the test records what the September build keeps, shows, and drops.
 *   7. RE-UPGRADE. The new Ilya is served again, and the test records what
 *      came back.
 *
 * The browser is real Chromium with one persistent profile, so the service
 * worker, IndexedDB, localStorage, and the Cache Storage all behave as they do
 * for a singer. The host is `ilya.localhost`: a secure context, so the
 * service worker registers, but not `localhost`, which the app treats as a
 * developer's machine and unregisters every worker on.
 *
 * Usage (from this folder, after both builds exist):
 *   node run.mjs --main /abs/main/apps/web/build --new /abs/shane/apps/web/build [--out ./out]
 *
 * Writes `out/report.json`, `out/report.md`, one storage snapshot per phase,
 * and screenshots. Exits 1 if any check FAILS (a loss), 0 otherwise; changes
 * that are expected (additive fields, the cache) are reported, not failed.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
// The repository's own Playwright, the one apps/web's suite runs on.
const { chromium } = createRequire(join(HERE, '../../apps/web/package.json'))('@playwright/test');
const args = Object.fromEntries(
	process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const MAIN_BUILD = resolve(args.main ?? '');
const NEW_BUILD = resolve(args.new ?? '');
const OUT = resolve(args.out ?? join(HERE, 'out'));
const PORT = Number(args.port ?? 4173);
const BASE = `http://ilya.localhost:${PORT}/`;
const CONTROL = `http://127.0.0.1:${PORT}`;
const DUMP = readFileSync(join(HERE, 'dump-storage.js'), 'utf8');
const SCORE = join(HERE, 'fixtures', 'sunless-01-engraved.musicxml');
const VIEWPORT = { width: 1440, height: 900 };

for (const [name, dir] of [['--main', MAIN_BUILD], ['--new', NEW_BUILD]]) {
	if (!existsSync(join(dir, 'index.html')) || !existsSync(join(dir, 'sw.js'))) {
		console.error(`run.mjs: ${name} must name a built apps/web/build folder (index.html and sw.js), got ${dir}`);
		process.exit(2);
	}
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/* ── The record of the run ─────────────────────────────────────── */

const report = { startedAt: new Date().toISOString(), base: BASE, builds: {}, phases: [], checks: [] };
let phase = null;
function startPhase(name, what) {
	phase = { name, what, notes: [], consoleErrors: [], screenshots: [] };
	report.phases.push(phase);
	console.log(`\n== ${name}: ${what}`);
}
function note(text) {
	phase.notes.push(text);
	console.log(`   ${text}`);
}
/** `status`: pass, fail (a loss or a break), or info (a change worth knowing). */
function check(status, name, detail = '') {
	report.checks.push({ phase: phase.name, status, name, detail });
	console.log(`   [${status.toUpperCase()}] ${name}${detail ? `: ${detail}` : ''}`);
}

/* ── The server and the browser ────────────────────────────────── */

const server = spawn(
	process.execPath,
	[join(HERE, 'serve.mjs'), '--port', String(PORT), '--build', `main=${MAIN_BUILD}`, '--build', `new=${NEW_BUILD}`, '--start', 'main'],
	{ stdio: ['ignore', 'pipe', 'inherit'] },
);
await new Promise((ok) => server.stdout.once('data', ok));
const serve = async (to) => {
	const r = await fetch(`${CONTROL}/__switch?to=${to}`, { method: 'POST' });
	if (!r.ok) throw new Error(`switch to ${to} failed`);
};
for (const [name, dir] of [['main', MAIN_BUILD], ['new', NEW_BUILD]]) {
	const sw = readFileSync(join(dir, 'sw.js'), 'utf8');
	const version = JSON.parse(readFileSync(join(dir, '_app', 'version.json'), 'utf8')).version;
	const entry = readFileSync(join(dir, 'index.html'), 'utf8').match(/_app\/immutable\/entry\/start\.[^"']+\.js/)?.[0];
	report.builds[name] = { dir, entry, cacheVersion: sw.match(/const CACHE_VERSION = '([^']+)'/)?.[1], appVersion: version };
}

const PROFILE = join(OUT, 'profile-singer');
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;
async function openBrowser(profile = PROFILE) {
	const ctx = await chromium.launchPersistentContext(profile, { viewport: VIEWPORT, executablePath, acceptDownloads: true });
	const page = ctx.pages()[0] ?? (await ctx.newPage());
	page.on('console', (m) => {
		if (m.type() === 'error') phase.consoleErrors.push(m.text().slice(0, 300));
	});
	page.on('pageerror', (e) => phase.consoleErrors.push(`pageerror: ${String(e.message).slice(0, 300)}`));
	return { ctx, page };
}
async function shot(page, name) {
	const path = join(OUT, `${report.phases.length}-${name}.png`);
	await page.screenshot({ path }).catch(() => {});
	phase.screenshots.push(path);
}
async function snapshot(page, name) {
	const data = await page.evaluate(`(${DUMP})()`);
	// The dictionary cache is re-downloadable and very large; only its shape is kept.
	if (data.idb['ilya-data']) {
		const stores = data.idb['ilya-data'].stores;
		data.idb['ilya-data'] = { version: data.idb['ilya-data'].version, storeSizes: Object.fromEntries(Object.entries(stores).map(([k, v]) => [k, v.length])) };
	}
	data.caches = await page.evaluate(async () => ('caches' in self ? await caches.keys() : []));
	data.serviceWorker = await page.evaluate(async () => {
		const r = await navigator.serviceWorker?.getRegistration();
		return r ? { active: r.active?.state ?? null, waiting: r.waiting?.state ?? null, installing: r.installing?.state ?? null } : null;
	});
	writeFileSync(join(OUT, `snapshot-${name}.json`), JSON.stringify(data, null, 1));
	return data;
}
/** Which build is the page running? The answer is the app's own version file, read from the cache name the worker keeps. */
async function runningBuild(page) {
	const keys = await page.evaluate(async () => await caches.keys());
	const scripts = await page.evaluate(() => [...document.querySelectorAll('script[src], link[rel="modulepreload"]')].map((e) => e.src || e.href));
	const html = await page.content();
	const build = Object.entries(report.builds).find(([, b]) => b.entry && html.includes(b.entry))?.[0] ?? 'unknown';
	return { cacheKeys: keys, entryScripts: scripts.slice(0, 3), build };
}
/** Watch the registration for a while and say what changed and when: a new worker found, installed, waiting. */
async function watchWorker(page, ms) {
	const t0 = Date.now();
	const seen = [];
	let last = '';
	while (Date.now() - t0 < ms) {
		const s = await page.evaluate(async () => {
			const r = await navigator.serviceWorker?.getRegistration();
			return r ? `active ${r.active?.state ?? '-'}, waiting ${r.waiting?.state ?? '-'}, installing ${r.installing?.state ?? '-'}` : 'no registration';
		}).catch(() => 'page gone');
		if (s !== last) seen.push(`${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);
		last = s;
		await page.waitForTimeout(500);
	}
	return seen.join(' | ');
}
async function waitForWorker(page, state = 'activated', timeout = 30_000) {
	const t0 = Date.now();
	while (Date.now() - t0 < timeout) {
		const s = await page.evaluate(async () => (await navigator.serviceWorker?.getRegistration())?.active?.state ?? null).catch(() => null);
		if (s === state) return true;
		await page.waitForTimeout(250);
	}
	return false;
}
async function waitForApp(page) {
	await page.locator('textarea.text-input').first().waitFor({ state: 'attached', timeout: 60_000 });
	await page.waitForFunction(() => !document.querySelector('textarea.text-input')?.hasAttribute('disabled'), null, { timeout: 120_000 }).catch(() => {});
}
async function dismissWelcome(page) {
	const begin = page.getByRole('button', { name: /^(Begin|Commencer)$/ });
	if (await begin.isVisible().catch(() => false)) {
		await begin.click();
		return true;
	}
	return false;
}
const band = (page, re) => page.getByRole('button', { name: re }).and(page.locator(':not([data-link])')).first();
async function openBand(page, re) {
	const b = band(page, re);
	if ((await b.getAttribute('aria-expanded').catch(() => null)) !== 'true') await b.click();
	await page.waitForTimeout(400);
}
/** Production's drawer is one panel behind a DRAWER button; the new Ilya's is always there. */
async function openMainDrawer(page) {
	const drawer = page.getByRole('button', { name: /^\s*(drawer|tiroir)\s*$/i }).first();
	if (await drawer.isVisible().catch(() => false)) await drawer.click();
	await page.waitForTimeout(500);
}
/** Open a song from REPERTOIRE by its row, and confirm the app made it the open song. */
async function pickSong(page, id, name) {
	for (let attempt = 0; attempt < 3; attempt++) {
		if ((await page.evaluate(() => localStorage.getItem('ilya:activeSongId'))) === id) return true;
		await openBand(page, /^(repertoire|répertoire)$/i).catch(() => {});
		await page.waitForTimeout(600);
		const row = page.locator('.song-open').filter({ hasText: name.trim().slice(0, 20) }).first();
		await row.click().catch(() => {});
		await page.waitForTimeout(2500);
	}
	return (await page.evaluate(() => localStorage.getItem('ilya:activeSongId'))) === id;
}
const songOf = (snap) => Object.fromEntries((snap.idb['ilya-library']?.stores.songs ?? []).map((r) => [r.key, r.value]));
const sourceOf = (snap) => Object.fromEntries((snap.idb['ilya-library']?.stores.sources ?? []).map((r) => [r.key, r.value]));
const profilesOf = (snap) => JSON.parse(snap.localStorage['shane.profiles.v2'] ?? 'null');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ── The singer's production work ──────────────────────────────── */

const POEM_ONE = 'Я помню чудное мгновенье:\nПередо мной явилась ты,\nКак мимолётное виденье,\nКак гений чистой красоты.';
const TITLE_ONE = 'Upgrade test, typed song';
const VOICE = {
	version: 2,
	activeId: 'voice-upgrade-test',
	voices: [
		{
			id: 'voice-upgrade-test',
			name: 'Upgrade test voice',
			createdAt: '2026-09-15T14:00:00.000Z',
			updatedAt: '2026-09-15T14:20:00.000Z',
			voiceType: 'mezzo-soprano',
			characteristics: {
				rangeLow: { step: 'G', octave: 3, alter: 0 },
				rangeHigh: { step: 'A', octave: 5, alter: 0 },
				passaggioPrimary: { step: 'E', octave: 4, alter: 0 },
				passaggioSecondary: { step: 'E', octave: 5, alter: 0 },
				source: 'manual',
			},
			formants: Object.fromEntries(
				[['i', 290, 2400], ['e', 420, 2100], ['ɛ', 560, 1850], ['ɑ', 720, 1150], ['o', 470, 880], ['u', 320, 780]].map(([v, f1, f2]) => [
					v,
					{ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', plausibility: 'plausible', noiseFloor: 'measured', source: 'measured-user' },
				]),
			),
		},
	],
};
const SETTINGS = {
	'ilya:notationPrefs': JSON.stringify({ reducedVowel: true, shcha: true, palatalNasal: false, geminate: true, reconstitution: false }),
	'ilya:showStressDiacritics': 'true',
	'ilya:installDeclinedAt': String(Date.parse('2026-10-01T12:00:00Z')),
};

let failures = 0;
try {
	/* 1. PRODUCTION ─────────────────────────────────────────────── */
	startPhase('1-production', 'a singer uses the production build and makes work');
	let { ctx, page } = await openBrowser();
	await page.goto(BASE);
	note(`service worker activated: ${await waitForWorker(page)}`);
	await page.reload(); // the second load is the first one the worker controls
	await waitForApp(page);
	note(`page controlled by the worker: ${await page.evaluate(() => !!navigator.serviceWorker.controller)}`);

	// The voice profile and settings are what production's own code reads at boot,
	// written before the songs so the reload below has production read them.
	await page.evaluate(([voice, settings]) => {
		localStorage.setItem('shane.profiles.v2', JSON.stringify(voice));
		for (const [k, v] of Object.entries(settings)) localStorage.setItem(k, v);
	}, [VOICE, SETTINGS]);
	await page.reload();
	await waitForApp(page);
	await openMainDrawer(page);

	// Song one: typed.
	await page.locator('textarea.text-input').fill(POEM_ONE);
	await page.waitForTimeout(1500);
	await openBand(page, /^(piece|pièce)$/i);
	await page.getByPlaceholder(/Aria or song title/i).fill(TITLE_ONE);
	await page.getByPlaceholder(/opus/i).first().fill('Op. 1');
	await page.waitForTimeout(2500);

	// Song two: a MusicXML score, in a new song.
	await openBand(page, /^(repertoire|répertoire)$/i);
	await page.getByRole('button', { name: /^(New song|Nouvelle mélodie|Nouveau chant|Nouvelle chanson)$/i }).first().click();
	await page.waitForTimeout(800);
	await page.locator('input[type=file][accept*="musicxml"]').setInputFiles(SCORE);
	await page.waitForTimeout(8000);
	await shot(page, 'production-score');

	// What production cannot be driven to by a script (a hand correction needs the
	// Loupe and a pointer) is written onto the score song directly, in production's
	// own shapes, using an event id production itself rendered.
	const eventIds = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-event-id]')].map((e) => e.getAttribute('data-event-id')))]);
	note(`event ids rendered by production: ${eventIds.length} (first ${eventIds.slice(0, 3).join(', ')})`);
	let snap = await snapshot(page, '1a-production-before-enrich');
	const scoreSongId = snap.localStorage['ilya:activeSongId'];
	const scoreSong = songOf(snap)[scoreSongId];
	note(`score song: ${scoreSongId}, poem ${scoreSong?.poem?.length ?? 0} characters, source ${scoreSong?.source ? 'kept' : 'none'}`);
	// Production renders no event ids until the score's own tab is open, so the id is
	// taken from production's own pairings, which are keyed by event id.
	const correctedId = eventIds.find((id) => /^m\d+-/.test(id)) ?? Object.keys(scoreSong?.pairings ?? {}).sort()[0];
	await page.evaluate(
		async ([id, eventId]) => {
			const db = await new Promise((ok, no) => { const r = indexedDB.open('ilya-library'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
			const tx = db.transaction('songs', 'readwrite');
			const store = tx.objectStore('songs');
			const rec = await new Promise((ok) => { const r = store.get(id); r.onsuccess = () => ok(r.result); });
			// The second correction names a bar the score does not have: a positive control, so the
			// new Ilya's notice must count exactly one correction that finds no note.
			if (eventId) rec.corrections = { [eventId]: { dots: 1 }, 'm999-0-1': { deleted: true } };
			const firstWord = (rec.poem.split(/\s+/)[0] ?? '').replace(/[^\p{L}-]/gu, '');
			if (firstWord) rec.glosses = [['0-0', 'upgrade-test gloss', firstWord.toLowerCase()]];
			rec.openSyllabification = true;
			store.put(rec);
			await new Promise((ok) => (tx.oncomplete = ok));
			db.close();
		},
		[scoreSongId, correctedId],
	);
	note(`wrote a correction on ${correctedId} and one gloss onto the score song`);

	// French, from production's own button, last, because it renames everything.
	await page.reload();
	await waitForApp(page);
	await page.getByRole('button', { name: /^Français$/ }).first().click();
	await page.waitForTimeout(1500);
	await page.reload();
	await waitForApp(page);
	await page.waitForTimeout(2000);
	await shot(page, 'production-final');
	const production = await snapshot(page, '1b-production');
	note(`songs stored: ${Object.keys(songOf(production)).length}; sources: ${Object.keys(sourceOf(production)).length}; localStorage keys: ${Object.keys(production.localStorage).sort().join(', ')}`);
	const scoreRec = songOf(production)[scoreSongId];
	check(scoreRec?.corrections?.[correctedId] ? 'pass' : 'fail', 'production keeps the seeded correction after its own reload');
	check(profilesOf(production)?.voices?.length === 1 ? 'pass' : 'fail', 'production keeps the voice profile');

	// Export the score song's binder from production.
	let binderPath = null;
	try {
		await openMainDrawer(page);
		await openBand(page, /^(piece|pièce)$/i);
		const exportImport = page.getByRole('button', { name: /^(Export and import|Exporter et importer|Exportation et importation)$/i }).first();
		if (await exportImport.isVisible().catch(() => false)) await exportImport.click();
		const [download] = await Promise.all([
			page.waitForEvent('download', { timeout: 15_000 }),
			page.getByRole('button', { name: /^(Export this song|Exporter cette mélodie|Exporter ce chant|Exporter cette chanson)$/i }).first().click(),
		]);
		binderPath = join(OUT, 'production-export.ilya');
		await download.saveAs(binderPath);
		check('pass', 'production exports a binder', download.suggestedFilename());
	} catch (e) {
		check('fail', 'production exports a binder', String(e.message).split('\n')[0]);
		await shot(page, 'production-export-failed');
	}
	await ctx.close();

	/* 2 and 3. DEPLOY, AND THE FIRST OPEN WITH THE TAB STILL OPEN ─── */
	({ ctx, page } = await openBrowser());
	startPhase('2-first-open-after-deploy', 'the new build is deployed while the tab is open; the singer reloads');
	await page.goto(BASE);
	await waitForApp(page);
	await serve('new');
	note('the server now serves the new build only');
	await page.reload();
	note(`worker after the reload: ${await watchWorker(page, 20_000)}`);
	const first = await runningBuild(page);
	const firstSnap = await snapshot(page, '2-first-open');
	note(`caches: ${first.cacheKeys.join(', ')}; worker: ${JSON.stringify(firstSnap.serviceWorker)}`);
	check('info', 'first open after the deploy runs', first.build === 'main' ? `production, served by the old worker; the new worker: ${firstSnap.serviceWorker?.waiting ? 'installed and waiting' : 'not yet found'}` : first.build);
	const blank = (await page.locator('textarea.text-input').count()) === 0;
	check(blank ? 'fail' : 'pass', 'first open after the deploy shows a working page', blank ? 'no intake field rendered' : '');
	note(`console errors on first open: ${phase.consoleErrors.length}`);
	await shot(page, 'first-open');
	// Production touched by a probe of its own: open each band once, which loads lazy chunks the old worker may not hold.
	for (const tab of [/^(score markup|annotation de la partition|partition)$/i, /^(insights|aperçus)$/i]) {
		await page.getByRole('button', { name: tab }).first().click().catch(() => {});
		await page.waitForTimeout(1500);
	}
	note(`console errors after visiting the other tabs: ${phase.consoleErrors.length}`);
	await ctx.close();

	/* 4. THE NEXT OPEN: THE NEW ILYA ─────────────────────────────── */
	startPhase('3-upgraded', 'every tab was closed; the singer opens Ilya again');
	({ ctx, page } = await openBrowser());
	await page.goto(BASE);
	await page.waitForTimeout(3000);
	let upgradedBuild = await runningBuild(page);
	if (!upgradedBuild.cacheKeys.includes(`${report.builds.new.cacheVersion}-static`)) {
		note('the new worker had not taken over on this open; opening once more');
		await page.reload();
		await page.waitForTimeout(3000);
		upgradedBuild = await runningBuild(page);
	}
	note(`caches: ${upgradedBuild.cacheKeys.join(', ')}`);
	check(upgradedBuild.build === 'new' && upgradedBuild.cacheKeys.includes(`${report.builds.new.cacheVersion}-static`) ? 'pass' : 'fail', 'the new Ilya is in charge on the second open', upgradedBuild.build);
	check(upgradedBuild.cacheKeys.includes(`${report.builds.main.cacheVersion}-static`) ? 'fail' : 'pass', "production's cache is cleared");
	await waitForApp(page);
	const welcomed = await dismissWelcome(page);
	check('info', 'the welcome sheet shows to a returning singer', welcomed ? 'yes, once' : 'no');
	await page.waitForTimeout(4000);
	await shot(page, 'upgraded');
	const upgraded = await snapshot(page, '3-upgraded');
	compareSongs(production, upgraded, 'after the upgrade');
	compareVoices(production, upgraded, 'after the upgrade');
	compareSettings(production, upgraded, 'after the upgrade');

	// What the singer sees: every song by name, each opening on its own words.
	const names = Object.values(songOf(production)).map((r) => r.name || r.metadata?.title).filter(Boolean);
	await openBand(page, /^(repertoire|répertoire)$/i).catch(() => {});
	const listed = await page.locator('.song-open').allInnerTexts();
	note(`songs listed: ${listed.map((s) => s.trim()).join(' | ')}`);
	check(listed.length >= Object.keys(songOf(production)).length ? 'pass' : 'fail', 'the repertoire lists every production song', `${listed.length} listed, ${Object.keys(songOf(production)).length} stored`);
	for (const [id, rec] of Object.entries(songOf(production))) {
		if (!rec.poem) continue;
		await pickSong(page, id, rec.name || rec.metadata.title || '');
		const value = await page.locator('textarea.text-input').first().inputValue().catch(() => '');
		check(value === rec.poem ? 'pass' : 'fail', `song "${rec.name || id}" opens on its own words`, value === rec.poem ? '' : `shows ${JSON.stringify(value.slice(0, 60))}`);
	}
	// The score song is open last. Its notice (`notation.orphans`) counts corrections that find no note; the
	// seeded control (bar 999) is one, so exactly 1 means the real correction landed.
	await pickSong(page, scoreSongId, songOf(production)[scoreSongId]?.name ?? '');
	for (const b of [/^(input|entrée)$/i, /^(lyrics|paroles)$/i]) await openBand(page, b).catch(() => {});
	const orphanNotice = (await page.getByText(/corrections (no longer find their note|ne retrouvent plus leur note)/).allInnerTexts()).join(' ');
	const orphanCount = orphanNotice.match(/(\d+)\s+corrections/)?.[1];
	check(orphanCount === '1' ? 'pass' : orphanCount ? 'fail' : 'info', "production's hand correction lands on its note in the new Ilya", orphanCount ? `notice reads: ${orphanNotice.trim()} (1 expected: the control)` : 'the notice was not found on screen, so this is checked in storage only');
	const lang = await page.evaluate(() => document.documentElement.lang || localStorage.getItem('ilya:language'));
	check(lang === 'fr' ? 'pass' : 'fail', 'the singer still reads Ilya in French', lang);
	await openBand(page, /^voice$|^voix$/i).catch(() => {});
	await page.waitForTimeout(800);
	const voiceShown = await page.getByText('Upgrade test voice').count();
	check(voiceShown ? 'pass' : 'fail', 'the voice profile shows by name in VOICE');
	await shot(page, 'upgraded-voice');
	note(`console errors: ${phase.consoleErrors.length}`);

	/* 6a. NEW WORK ON THE NEW ILYA, BEFORE A ROLLBACK ─────────────── */
	startPhase('4-new-work', 'the singer works on the new Ilya; fields only it knows are written');
	const typedId = Object.entries(songOf(upgraded)).find(([, r]) => r.metadata?.title === TITLE_ONE)?.[0];
	await page.evaluate(
		async ([id, otherId]) => {
			const db = await new Promise((ok, no) => { const r = indexedDB.open('ilya-library'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
			const tx = db.transaction('songs', 'readwrite');
			const store = tx.objectStore('songs');
			const rec = await new Promise((ok) => { const r = store.get(id); r.onsuccess = () => ok(r.result); });
			Object.assign(rec, {
				transposition: { semitones: -2, fifths: -2 },
				octaveReading: 'as-written',
				tempo: { bpm: 66, beatUnit: 'quarter', beatUnitDots: 0 },
				publishedPoem: 'Я помню чудное мгновенье:\nПередо мной явилась ты,',
				publishedGlosses: [['0-1', 'remember', 'помню', 'en']],
				wordMarks: { lyrics: [['0-2', 'stress', 1, 'чудное']] },
			});
			rec.glosses = [['0-1', 'je me souviens', 'помню', 'fr']];
			store.put(rec);
			// The other song gets one new-only field too, to learn whether the September build drops it from a song it does not open.
			const other = await new Promise((ok) => { const r = store.get(otherId); r.onsuccess = () => ok(r.result); });
			if (other) { other.transposition = { semitones: 2, fifths: 2 }; store.put(other); }
			await new Promise((ok) => (tx.oncomplete = ok));
			const s = JSON.parse(localStorage.getItem('shane.profiles.v2'));
			Object.assign(s.voices[0], { calibratedAt: s.voices[0].updatedAt, voiceTypeSpecific: 'lyric-mezzo', intake: {} });
			localStorage.setItem('shane.profiles.v2', JSON.stringify(s));
			db.close();
		},
		[typedId, scoreSongId],
	);
	note(`the open song now: ${await page.evaluate(() => localStorage.getItem('ilya:activeSongId')) === typedId ? 'the typed song' : 'the score song'}`);
	await page.reload();
	await waitForApp(page);
	await page.waitForTimeout(3000);
	const newWork = await snapshot(page, '4-new-work');
	const typedNew = songOf(newWork)[typedId] ?? {};
	check(typedNew.transposition && typedNew.tempo && typedNew.publishedPoem ? 'pass' : 'fail', 'the new Ilya keeps the fields only it knows, after its own reload', Object.keys(typedNew).join(', '));
	await ctx.close();

	/* 6b. ROLLBACK ─────────────────────────────────────────────── */
	startPhase('5-rollback', 'production is rolled back to the September build');
	await serve('main');
	({ ctx, page } = await openBrowser());
	await page.goto(BASE);
	await page.waitForTimeout(6000);
	const rbFirst = await runningBuild(page);
	note(`first open after the rollback runs ${rbFirst.build}, caches: ${rbFirst.cacheKeys.join(', ')}`);
	check('info', 'first open after the rollback runs', rbFirst.build === 'main' ? 'the September build at once (the new worker fetches the page from the network first)' : rbFirst.build);
	await shot(page, 'rollback-first-open');
	await ctx.close();
	let rb = null;
	for (let open = 2; open <= 5; open++) {
		({ ctx, page } = await openBrowser());
		await page.goto(BASE);
		const sw = await watchWorker(page, 20_000);
		rb = await runningBuild(page);
		note(`open ${open} after the rollback runs ${rb.build}: caches ${rb.cacheKeys.join(', ')}; worker ${sw}`);
		if (rb.cacheKeys.includes(`${report.builds.main.cacheVersion}-static`)) break;
		await ctx.close();
	}
	await waitForApp(page);
	await page.waitForTimeout(3000);
	check(rb.cacheKeys.includes(`${report.builds.main.cacheVersion}-static`) ? 'pass' : 'fail', 'the September build is in charge after the rollback', rb.cacheKeys.join(', '));
	const rolledOpen = await snapshot(page, '5a-rollback-opened');
	compareSongs(newWork, rolledOpen, 'after the rollback, opened only');
	compareVoices(newWork, rolledOpen, 'after the rollback, opened only');
	await openMainDrawer(page);
	// The singer edits the typed song on the September build.
	await openBand(page, /^(repertoire|répertoire)$/i).catch(() => {});
	await pickSong(page, typedId, songOf(newWork)[typedId]?.name ?? '');
	const field = page.locator('textarea.text-input').first();
	const before = await field.inputValue().catch(() => '');
	check(before === (songOf(newWork)[typedId]?.poem ?? '') ? 'pass' : 'fail', 'the September build opens the typed song on its words');
	await field.fill(`${before}\nВ томленьях грусти безнадежной`);
	await page.waitForTimeout(3000);
	const rolledEdit = await snapshot(page, '5b-rollback-edited');
	const afterEdit = songOf(rolledEdit)[typedId] ?? {};
	const dropped = ['transposition', 'octaveReading', 'tempo', 'publishedPoem', 'publishedGlosses', 'wordMarks'].filter((k) => typedNew[k] !== undefined && afterEdit[k] === undefined);
	check(dropped.length ? 'fail' : 'pass', 'an edit on the September build keeps the new fields', dropped.length ? `dropped: ${dropped.join(', ')}` : '');
	const glossLang = afterEdit.glosses?.[0]?.[3];
	check(glossLang === 'fr' ? 'pass' : 'fail', 'a French gloss keeps its language through the September build', `stored row: ${JSON.stringify(afterEdit.glosses?.[0])}`);
	compareVoices(newWork, rolledEdit, 'after an edit on the September build');
	await ctx.close();

	/* 7. RE-UPGRADE ────────────────────────────────────────────── */
	startPhase('6-re-upgrade', 'the new Ilya is deployed again');
	await serve('new');
	for (let open = 1; open <= 5; open++) {
		({ ctx, page } = await openBrowser());
		await page.goto(BASE);
		const sw = await watchWorker(page, 20_000);
		const keys = (await runningBuild(page)).cacheKeys;
		note(`open ${open} after the re-upgrade: caches ${keys.join(', ')}; worker ${sw}`);
		if (keys.includes(`${report.builds.new.cacheVersion}-static`)) break;
		await ctx.close();
	}
	await waitForApp(page);
	await dismissWelcome(page);
	await page.waitForTimeout(3000);
	const reup = await snapshot(page, '6-re-upgraded');
	const back = songOf(reup)[typedId] ?? {};
	check(back.poem?.includes('В томленьях') ? 'pass' : 'fail', 'the edit made on the September build arrives on the new Ilya');
	const stillGone = ['transposition', 'tempo', 'publishedPoem', 'wordMarks'].filter((k) => typedNew[k] !== undefined && back[k] === undefined);
	check(stillGone.length ? 'fail' : 'pass', 'the new-only fields survive the round trip', stillGone.length ? `lost: ${stillGone.join(', ')}` : '');
	await ctx.close();

	/* 5. IMPORT THE PRODUCTION BINDER INTO A FRESH NEW ILYA ──────── */
	startPhase('7-import', "production's binder is imported into a fresh new-Ilya browser");
	if (binderPath) {
		({ ctx, page } = await openBrowser(join(OUT, 'profile-fresh')));
		await page.goto(BASE);
		await waitForApp(page);
		await dismissWelcome(page);
		await page.waitForTimeout(1500);
		await page.locator('input[type=file][accept=".ilya"], input[type=file][accept*=".ilya"]').first().setInputFiles(binderPath);
		await page.waitForTimeout(5000);
		// A recognition or confirmation prompt may stand between the file and the song.
		for (const name of [/^(Import|Importer)$/i, /^(Open|Ouvrir)$/i, /^(Add|Ajouter)$/i]) {
			const b = page.getByRole('button', { name }).first();
			if (await b.isVisible().catch(() => false)) {
				await b.click();
				await page.waitForTimeout(3000);
			}
		}
		await shot(page, 'imported');
		const imported = await snapshot(page, '7-imported');
		const src = songOf(production)[scoreSongId];
		const got = Object.values(songOf(imported)).find((r) => r.source?.contentHash === src.source?.contentHash || r.poem === src.poem);
		check(got ? 'pass' : 'fail', 'the production binder imports into the new Ilya');
		if (got) {
			for (const k of ['poem', 'metadata', 'fromScore', 'glosses', 'openSyllabification', 'pairings', 'corrections']) {
				check(same(got[k], src[k]) ? 'pass' : 'fail', `imported song keeps ${k}`, same(got[k], src[k]) ? '' : `${JSON.stringify(src[k]).slice(0, 80)} became ${JSON.stringify(got[k]).slice(0, 80)}`);
			}
			check(got.source && src.source && got.source.contentHash === src.source.contentHash ? 'pass' : 'fail', 'imported song keeps its score bytes (same hash)');
		}
		await ctx.close();
	} else {
		check('fail', 'the production binder imports into the new Ilya', 'no binder was exported');
	}
} catch (e) {
	check('fail', 'the run finished', String(e.stack ?? e).split('\n').slice(0, 3).join(' '));
} finally {
	server.kill();
	failures = report.checks.filter((c) => c.status === 'fail').length;
	report.finishedAt = new Date().toISOString();
	writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1));
	writeFileSync(join(OUT, 'report.md'), markdown(report));
	console.log(`\n${report.checks.filter((c) => c.status === 'pass').length} passed, ${failures} failed, ${report.checks.filter((c) => c.status === 'info').length} to know. Report: ${join(OUT, 'report.md')}`);
	process.exit(failures ? 1 : 0);
}

/* ── Comparisons ───────────────────────────────────────────────── */

function compareSongs(before, after, when) {
	const a = songOf(before);
	const b = songOf(after);
	for (const [id, rec] of Object.entries(a)) {
		const got = b[id];
		if (!got) {
			check('fail', `song "${rec.name || id}" is still stored ${when}`, 'missing');
			continue;
		}
		const lost = [];
		const changed = [];
		for (const k of Object.keys(rec)) {
			if (k === 'updatedAt') continue;
			if (!(k in got)) lost.push(k);
			else if (k === 'glosses' && same(normGlosses(rec[k]), normGlosses(got[k]))) continue;
			else if (k === 'pairings' && same(seats(rec[k]), seats(got[k]))) {
				const refreshed = Object.keys(rec[k]).filter((e) => !same(rec[k][e], got[k][e]));
				if (refreshed.length) check('info', `song "${rec.name || id}" keeps every seat, and the IPA stored on ${refreshed.length} of ${Object.keys(rec[k]).length} is refreshed ${when}`, refreshed.map((e) => `${rec[k][e].cyrillic} ${rec[k][e].ipa} became ${got[k][e].ipa}`).join('; '));
				continue;
			}
			else if (!same(rec[k], got[k])) changed.push(`${k}: ${JSON.stringify(rec[k]).slice(0, 60)} became ${JSON.stringify(got[k]).slice(0, 60)}`);
		}
		const added = Object.keys(got).filter((k) => !(k in rec));
		check(lost.length || changed.length ? 'fail' : 'pass', `song "${rec.name || id}" keeps every field ${when}`, [lost.length ? `lost ${lost.join(', ')}` : '', changed.join('; ')].filter(Boolean).join('; '));
		if (added.length) check('info', `song "${rec.name || id}" gained fields ${when}`, added.join(', '));
		const sa = sourceOf(before)[id];
		const sb = sourceOf(after)[id];
		if (sa) check(sb && same(sa, sb) ? 'pass' : (sb ? 'info' : 'fail'), `song "${rec.name || id}" keeps its stored score ${when}`, sb && !same(sa, sb) ? `source record changed: ${Object.keys(sb).filter((k) => !same(sa[k], sb[k])).join(', ')}` : '');
	}
	const extra = Object.keys(b).filter((id) => !a[id]);
	if (extra.length) check('info', `songs that appeared ${when}`, extra.map((id) => b[id].name || id).join(', '));
}

/** A gloss row with no language reads as English on the new Ilya (row 179), so `en` and absent are one value. */
function normGlosses(rows = []) {
	return rows.map(([key, gloss, anchor, lang]) => [key, gloss, anchor, lang ?? 'en']);
}
/** What a pairing says about the seat, without the IPA, which the app recomputes from the engine. */
function seats(map = {}) {
	return Object.fromEntries(Object.entries(map).map(([e, p]) => [e, p.kind === 'syllable' ? { kind: p.kind, cyrillic: p.cyrillic, origin: p.origin } : p]));
}

function compareVoices(before, after, when) {
	const a = profilesOf(before);
	const b = profilesOf(after);
	if (!a) return;
	if (!b) {
		check('fail', `the voice profile store is still there ${when}`);
		return;
	}
	check(a.activeId === b.activeId ? 'pass' : 'fail', `the active voice is kept ${when}`);
	for (const v of a.voices) {
		const w = b.voices.find((x) => x.id === v.id);
		if (!w) {
			check('fail', `voice "${v.name}" is kept ${when}`, 'missing');
			continue;
		}
		const lost = Object.keys(v).filter((k) => !(k in w));
		const changed = Object.keys(v).filter((k) => k in w && k !== 'updatedAt' && !same(v[k], w[k]));
		check(lost.length || changed.length ? 'fail' : 'pass', `voice "${v.name}" keeps every field ${when}`, [lost.length ? `lost ${lost.join(', ')}` : '', changed.length ? `changed ${changed.join(', ')}` : ''].filter(Boolean).join('; '));
	}
}

function compareSettings(before, after, when) {
	const SKIP = new Set(['shane.profiles.v2', 'ilya:activeSongId']);
	for (const [k, v] of Object.entries(before.localStorage)) {
		if (SKIP.has(k)) continue;
		if (!(k in after.localStorage)) check('fail', `setting ${k} is kept ${when}`, 'missing');
		else if (after.localStorage[k] !== v) check('info', `setting ${k} changed ${when}`, `${v.slice(0, 80)} became ${after.localStorage[k].slice(0, 80)}`);
		else check('pass', `setting ${k} is kept ${when}`);
	}
	const added = Object.keys(after.localStorage).filter((k) => !(k in before.localStorage));
	if (added.length) check('info', `keys the new Ilya added ${when}`, added.join(', '));
	check(before.localStorage['ilya:activeSongId'] === after.localStorage['ilya:activeSongId'] ? 'pass' : 'info', `the open song is the same ${when}`);
}

function markdown(r) {
	const lines = [`# Upgrade test report`, '', `Run ${r.startedAt} to ${r.finishedAt}.`, ''];
	lines.push(`Production build: cache \`${r.builds.main?.cacheVersion}\`. New build: cache \`${r.builds.new?.cacheVersion}\`.`, '');
	const counts = ['fail', 'pass', 'info'].map((s) => `${r.checks.filter((c) => c.status === s).length} ${s}`);
	lines.push(`**${counts.join(', ')}.**`, '');
	for (const p of r.phases) {
		lines.push(`## ${p.name}`, '', p.what + '.', '');
		for (const c of r.checks.filter((x) => x.phase === p.name)) lines.push(`- **${c.status.toUpperCase()}** ${c.name}${c.detail ? `: ${c.detail}` : ''}`);
		if (p.notes.length) lines.push('', 'Notes:', '', ...p.notes.map((n) => `- ${n}`));
		if (p.consoleErrors.length) lines.push('', `Console errors (${p.consoleErrors.length}, first 5):`, '', ...p.consoleErrors.slice(0, 5).map((e) => `- \`${e.replace(/`/g, "'")}\``));
		lines.push('');
	}
	return lines.join('\n');
}
