import { expect, type Page } from '@playwright/test';

/**
 * Wait for the dictionary to finish loading.
 *
 * `.status-ok` was removed at commit 5f6a2f3 (N.108-5); see the comment at
 * apps/web/src/lib/components/Drawer/IntakePanel.svelte. The intake
 * textarea's `disabled` attribute is bound to `loaderState.isLoading`, so an
 * enabled field is the app's own signal that loading has ended. A FAILED load
 * re-enables it too (`loader.ts`, the catch block), so the enabled field alone
 * would let every test run against no dictionary; the one line the loader
 * logs on failure catches that. (From the JVoice thread's repair, 95f41c2.)
 */
export async function waitForDictionary(page: Page): Promise<void> {
	const failures: string[] = [];
	page.on('console', (m) => {
		if (m.text().includes('[Ilya] Dictionary loading failed')) failures.push(m.text());
	});
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	expect(failures, 'the dictionary failed to load').toEqual([]);
}

/**
 * Type text into the intake and wait for the transcription to appear.
 *
 * THERE IS NO TRANSCRIBE BUTTON ANY MORE. `handleTranscribe` was removed
 * 2026-09-16 (N.145); see the comment at apps/web/src/routes/+page.svelte
 * ("yes, remove the button"). Typing now transcribes itself: `joinText`
 * (+page.svelte) transcribes at once on paste and after a short quiet
 * pause (`QUIET_MS`) while typing. `.fill()` fires an `input` event, which
 * the field's `oninput` reads with `arrivalOf(e)`, so we simply wait out the
 * debounce by waiting for the first word to render.
 */
export async function transcribe(page: Page, text: string): Promise<void> {
	const textarea = page.locator('textarea.text-input');
	await textarea.fill(text);
	await page.waitForSelector('[data-word-index="0-0"]', { timeout: 10_000 });
}

/**
 * Expand a band or station in CONTROLS by its label ("Repertoire", "Analysis",
 * "IPA", ...), if it is not already expanded. N.201: REPERTOIRE and
 * ANALYSIS are bands now, and a word tap opens ANALYSIS by itself, so this
 * leaves it alone when it is open. IPA (the row that was NOTATION until lane 112) renders
 * their content only `{#if expanded}` (NotationFields.svelte, and
 * AnalysisStation.svelte), and both start collapsed in a fresh browser
 * context, so a test that needs the toggle switches (IPA) or the
 * Inspector (Analysis, which mounts InspectorPanel only inside its own
 * `{#if expanded}`, AnalysisStation.svelte) must open the station
 * first.
 */
export async function expandStation(page: Page, label: string): Promise<void> {
	// N.201: IPA is ANALYSIS's first row, so its band opens first.
	if (/^ipa$/i.test(label)) await expandStation(page, 'Analysis');
	// The station names are capitals by value since consistency batch 1 ("Voice"
	// reads VOICE), and `exact: true` is case-sensitive, so match the whole name
	// without regard to case.
	// Lane 78: the blank pages carry INPUT and VOICE links (`[data-link]`), which share these names; the band's toggle is the other.
	// IPA's toggle also says how many of its switches the song has changed.
	const button = page.getByRole('button', { name: new RegExp(`^${label}(?: \\d+ of \\d+ changed)?$`, 'i') }).and(page.locator(':not([data-link])'));
	const expanded = await button.getAttribute('aria-expanded');
	if (expanded !== 'true') {
		await button.click();
	}
}

/**
 * Click a word, then open the Analysis station so the Inspector it
 * conditionally mounts becomes visible. Selecting a word alone no longer
 * shows the Inspector: `InspectorPanel` renders inside AnalysisStation's
 * `consoleContent` snippet, which that component only renders
 * `{#if expanded}` (AnalysisStation.svelte). A fresh page loads
 * with Analysis collapsed.
 */
export async function openInspectorFor(page: Page, wordLocatorSelector: string): Promise<void> {
	await page.locator(wordLocatorSelector).click();
	await expandStation(page, 'Analysis');
}

/** The voices store as the app keeps it, with one voice, named Dann, holding what a test gives. */
export function voiceStore(voice: Record<string, unknown> = {}): string {
	const now = new Date().toISOString();
	return JSON.stringify({ version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants: {}, ...voice }] });
}

/**
 * Open Ilya with the dictionary loaded. The language and the voice (`voiceStore`) are put in the browser's store on the first load only,
 * so a reload keeps what the test did since.
 */
export async function openIlya(page: Page, { language = 'en', store = null, url = '/' }: { language?: string; store?: string | null; url?: string } = {}): Promise<void> {
	await page.addInitScript(
		([lang, voices]) => {
			if (sessionStorage.getItem('test-seeded')) return;
			sessionStorage.setItem('test-seeded', '1');
			localStorage.setItem('ilya:language', lang!);
			if (voices) localStorage.setItem('shane.profiles.v2', voices);
		},
		[language, store],
	);
	await page.goto(url);
	await waitForDictionary(page);
}

type ScoreFile = Parameters<ReturnType<Page['locator']>['setInputFiles']>[0];

/** Give INPUT a score, and wait for its receipt. */
export async function addScore(page: Page, file: ScoreFile): Promise<void> {
	await page.locator('input.hidden-input').setInputFiles(file);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
}

/** Open MELODY on a score. The page redraws the score once its poem is seated, so this lets that settle. */
export async function openMelody(page: Page, file: ScoreFile, { settle = 3_000, french = false } = {}): Promise<void> {
	await page.goto('/');
	if (french) await page.locator('.lang-pill').click();
	await page.locator('input.hidden-input').setInputFiles(file);
	await page.getByRole('tab', { name: french ? 'CHANT' : 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 30_000 });
	await page.waitForTimeout(settle);
}

/** Tap a note or rest, by its event's id, and open the Loupe's corrections on it. */
export async function raiseCorrections(page: Page, id: string, { tap = false, force = false } = {}): Promise<void> {
	const hit = page.locator(`.score-page [data-hit="${id}"]`).first();
	await hit.scrollIntoViewIfNeeded();
	await (tap ? hit.tap() : hit.click({ force }));
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-corrections').click();
}

/** In MELODY, show the notes as written if the song opened in another key. */
export async function showAsWritten(page: Page): Promise<void> {
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().click();
}

/** What the Loupe says is open: its bar, and the note or rest. */
export const loupeTag = async (page: Page): Promise<string> => ((await page.locator('.loupe .loupe-tag').textContent()) ?? '').replace(/\s+/g, ' ').trim();

/** Waits until the open song is stored with syllables under its notes: the words were transcribed, seated, and drawn before that. */
export async function waitForSeats(page: Page): Promise<void> {
	const seats = () =>
		page.evaluate(async () => {
			if (!(await indexedDB.databases()).some((d) => d.name === 'ilya-library')) return 0;
			const db = await new Promise<IDBDatabase>((res) => {
				const q = indexedDB.open('ilya-library');
				q.onsuccess = () => res(q.result);
			});
			const songs = await new Promise<{ pairings?: Record<string, { kind: string }> }[]>((res) => {
				const q = db.transaction('songs').objectStore('songs').getAll();
				q.onsuccess = () => res(q.result);
			});
			db.close();
			return songs.flatMap((s) => Object.values(s.pairings ?? {})).filter((p) => p.kind === 'syllable').length;
		});
	await expect.poll(seats, { timeout: 90_000 }).toBeGreaterThan(0);
}
