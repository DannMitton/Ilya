<!--
	What Ilya does with a dropped file, and what it says about it. It has no field of its own: the drawer's one intake takes the drop, `+page.svelte`
	hands it to `take()`, and this draws its answers under that field: the wait, the format, the fidelity banner, and the refusals.

	A picture or a PDF goes to `page-upload.ts`; any other file to `ingestScoreFile`.

	It owns both converters, for `.musx` and `.mscz`, and makes each only when a file of its own kind arrives, because each downloads megabytes to start.
-->
<script lang="ts">
	import { onDestroy, onMount, untrack } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { whileReading } from '$lib/keep-offline';
	import { partMissing } from '$lib/offline';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import type { LoaderState } from '$lib/loader';
	import { WorkerScoreReader } from '$lib/reader/score-reader';
	import { WebmscoreMsczConverter } from '$lib/reader/mscz-converter';
	import { readScan, readingFile, readingWait } from '$lib/omr/scan';
	import { restoreStoredScan } from '$lib/omr/restore';
	import type { KeptReading } from '$lib/library/kept-reading';
	import WaitBar from '$lib/components/WaitBar.svelte';
	import { formatLabelKey } from './format-label';
	import { ingestErrorMessage, pageKind, scoreFormatOf } from './ingest-error-copy';
	import { takePage } from './page-upload';
	import { arriveLate, hasLanded, nextDrop, showRunningRead, songOpen, takeLate, type LateArrival } from './late-arrival';
	import {
		ingestReadingAsBefore,
		ingestScoreFile,
		fidelityBanner,
		type IngestedScore,
		type IngestOutcome,
	} from './ingestion/ingest';
	import { readPoemFile } from './ingestion/poem-file';
	import { dictionaryGuardMode, isKnownWordForGuard } from './ingestion/ocr-guard';
	import { joinIsWord } from '$lib/text/poem-join-wire';

	interface Props {
		language: Language;
		/** A score has arrived, with the file it came from: the library keeps the singer's own bytes, and only this component holds them. */
		oningested: (
			ingested: IngestedScore,
			file: File,
			origin: 'upload' | 'restore',
			/** A scan that was read: the scan and its stamped reading, both kept. */
			scan?: { file: File; reading: KeptReading; poem?: string },
		) => void;
		/** A stored scan was read again on restore: keep the new reading. */
		onreading?: (reading: KeptReading) => void;
		/** The song's stored file, read again when the song opens so that a reload brings the score back. */
		restore?: {
			fileName: string;
			bytes: ArrayBuffer;
			/** homr's stamped reading of a stored scan. */
			reading?: KeptReading | null;
		} | null;
		/** The words of a file that held a poem. The page writes them into the song. */
		onpoem: (text: string) => void;
		/** The page's own dictionary state. A reading waits for the dictionary that judges its words. */
		loaderState: LoaderState;
		/** The Loupe is open on the page: a scan read again behind it waits to replace the score. */
		loupeOpen?: boolean;
		/** The song this component belongs to: what is dropped here lands there, whichever song is open by then (`late-arrival.ts`). */
		songId: string;
	}

	let { language, oningested, onreading, restore = null, onpoem, loaderState, loupeOpen = false, songId }: Props = $props();

	const T = (key: string) => t(key, language);

	type UiState =
		| { kind: 'idle' }
		| { kind: 'busy'; label: string; key?: string }
		/** The score is on the page already. This is what stays in the drawer about it: its format and its banner. */
		| { kind: 'arrived'; ingested: IngestedScore; file: File; scanKind?: 'image' | 'pdf' }
		| { kind: 'error'; message: string };

	let ui = $state<UiState>({ kind: 'idle' });
	let bannerDismissed = $state(false);

	/* ── The two converters ─────────────────────────────────────────── */
	let reader: WorkerScoreReader | null = null;
	const getReader = (): WorkerScoreReader => (reader ??= new WorkerScoreReader());
	let converter: WebmscoreMsczConverter | null = null;
	const getConverter = (): WebmscoreMsczConverter => (converter ??= new WebmscoreMsczConverter());
	/** This component belongs to one song (`{#key doc.id}`): what it is still reading when the singer opens another is handed on to its own. */
	let gone = false;
	const home = untrack(() => songId);
	const closeSong = songOpen(home, (arrival) => void receive(arrival), (key) => (ui = { kind: 'busy', label: '', key }));
	/** Files dropped so far: a stored scan being read again gives way to the first. */
	let drops = 0;
	let whenLoupeCloses: (() => void) | null = null;
	$effect(() => {
		if (!loupeOpen) whenLoupeCloses?.();
	});
	/** The reading behind the page is over, unless a dropped file has taken the drawer. */
	const leave = () => {
		if (gone || drops > 0) return;
		readingWait.cancel();
		reset();
	};
	$effect(() => {
		if (restore === null) untrack(leave); // the score was cleared while its scan was being read again
	});
	onDestroy(() => {
		gone = true;
		closeSong();
		for (const go of dictionaryWaiters) go();
		if (ui.kind === 'busy') readingWait.cancel();
		reader?.dispose();
		converter?.dispose();
	});

	/* ── Intake ─────────────────────────────────────────────────────── */

	/** The one way in: `+page.svelte` calls this with every file the singer drops or picks. */
	export async function take(file: File): Promise<void> {
		drops++;
		const drop = nextDrop();
		const kind = await pageKind(file);
		// No file may end in silence: a part that did not arrive would leave the wait on the screen for good.
		const found = await whileReading(() => (kind === null ? takeScore(file) : takePage(file, kind, pageHooks))).catch(refuse);
		if (!gone) return void (found && deliver(found, drop));
		if (kind === null && (found?.kind ?? 'score') === 'score') return arriveLate(home, { kind: 'score', file }, drop); // its converter went with the component: the file is converted when the song opens
		if (found) return arriveLate(home, found, drop);
		if (ui.kind === 'error') await arriveLate(home, { kind: 'refused', message: ui.message }, drop);
	}

	/** Say what went wrong: a part of Ilya that is not on this device (`offline.ts`), or else that the file could not be read. */
	function refuse(err: unknown): null {
		console.error('[ScoreUploader] the file could not be taken:', err);
		readingWait.cancel();
		ui = { kind: 'error', message: T(partMissing(err) ? 'offline.part' : 'upload.err.parseFailed') };
		return null;
	}

	/** What was found goes on the page. */
	function deliver(found: LateArrival, drop: number): void {
		if (found.kind === 'refused') return void (ui = { kind: 'error', message: found.message });
		hasLanded(home, found.kind, drop);
		if (found.kind === 'score') return announceArrival(found.reading && { file: found.file, reading: found.reading, poem: found.poem });
		onpoem(found.text);
		reset();
	}

	/** What was dropped into this song while another was open, or what ends now that the song is open again. It arrives as a drop does. */
	async function receive(found: LateArrival): Promise<void> {
		drops++;
		const drop = nextDrop();
		await waitForDictionaryGuard(); // a score is seated under the transcribed words
		if (found.kind === 'score' && !gone) {
			await handleFile(found.reading ? readingFile(found.file, found.reading.musicXml) : found.file);
			if (ui.kind === 'arrived' && found.scanKind) ui = { ...ui, scanKind: found.scanKind };
		}
		if (gone) return arriveLate(home, found, drop);
		deliver(found, drop);
	}

	/** Once the song's own score is back: what waited for it, and the read that is still running for it. */
	async function receiveWaiting(): Promise<void> {
		if (gone) return;
		if (showRunningRead(home, restore !== null)) drops++;
		for (const found of await takeLate(home)) await receive(found);
	}

	/** A poem saved as text, or else a score file, converted and parsed. */
	async function takeScore(file: File): Promise<LateArrival | null> {
		const poem = await readPoemFile(file, T);
		if (poem) return poem;
		await handleFile(file);
		return ui.kind === 'arrived' ? { kind: 'score', file } : null;
	}

	/** What `takePage` needs of this component. */
	const pageHooks = {
		T,
		songId: home,
		busy: (label: string) => {
			bannerDismissed = false;
			ui = { kind: 'busy', label };
		},
		refuse: (message: string) => void (ui = { kind: 'error', message }),
		seat: async (musicXml: File, scanKind: 'image' | 'pdf') => {
			if (!gone) await handleFile(musicXml);
			if (ui.kind === 'arrived') ui = { ...ui, scanKind };
			return gone || ui.kind === 'arrived';
		},
		knownWord,
	};

	/** Who is waiting for the dictionary. They are let go once it has loaded or failed to: either way there is an answer. */
	let dictionaryWaiters: Array<() => void> = [];

	$effect(() => {
		if (dictionaryGuardMode(loaderState) === 'wait') return;
		untrack(() => {
			if (dictionaryWaiters.length === 0) return;
			const waiters = dictionaryWaiters;
			dictionaryWaiters = [];
			waiters.forEach((resolve) => resolve());
		});
	});

	/** Resolves once the dictionary has loaded or failed to. It starts no load of its own. */
	async function waitForDictionaryGuard(): Promise<void> {
		// Once the component is gone its effects no longer run, so it looks for itself.
		while (dictionaryGuardMode(loaderState) === 'wait')
			await new Promise<void>((resolve) => (gone ? void setTimeout(resolve, 250) : void dictionaryWaiters.push(resolve)));
	}

	/** The judge of a word, once there is a dictionary to judge by. `joinIsWord` knows an old spelling by its modern one. */
	async function knownWord(): Promise<(token: string) => boolean> {
		await waitForDictionaryGuard();
		return isKnownWordForGuard(dictionaryGuardMode(loaderState), joinIsWord);
	}

	/** A score file: MusicXML, MNX, `.mxl`, `.musx`, `.mscz`, or the MusicXML that a scan was read into. */
	async function handleFile(file: File): Promise<void> {
		bannerDismissed = false;
		// A converter is started while the file's bytes are still being read, and the wait says that it is converting.
		const format = await scoreFormatOf(file);
		const isMscz = format === 'mscz';
		if (format === 'musx') getReader();
		if (isMscz) getConverter();
		ui = { kind: 'busy', label: T(format === 'musx' ? 'upload.status.converting' : isMscz ? 'upload.status.convertingMscz' : 'upload.status.reading') };

		let outcome: IngestOutcome;
		try {
			outcome = await ingestScoreFile(file, {
				scoreReader: { convert: (f: File) => getReader().convert(f), dispose: () => reader?.dispose() },
				msczConvert: (bytes, name) => getConverter().convert(bytes, name),
			});
		} catch (err) {
			return void refuse(err);
		}

		ui = outcome.ok ? { kind: 'arrived', ingested: outcome.ingested, file } : { kind: 'error', message: ingestErrorMessage(outcome.error, isMscz, T) };
	}

	/** Give an uploaded score to the page, with no press in between (Dann 2026-09-16). A restored one goes up from `onMount`, with its own origin. */
	function announceArrival(scan?: { file: File; reading: KeptReading; poem?: string }): void {
		if (gone || ui.kind !== 'arrived') return;
		oningested(ui.ingested, ui.file, 'upload', scan);
	}

	/** A song with a stored file reads it again when it opens. The wait shows, because a `.musx` takes a conversion. */
	onMount(async () => {
		if (!restore) return receiveWaiting();
		const mine = restore;
		const stale = () => gone || drops > 0 || restore !== mine;
		const arrive = () => {
			if (ui.kind !== 'arrived' || stale()) return;
			// 'restore', not 'upload': these bytes CAME from the vault, and are not written back.
			oningested(ui.ingested, ui.file, 'restore');
			reset();
		};
		const file = new File([restore.bytes], restore.fileName);
		const kind = await pageKind(file);
		if (kind !== null) {
			await restoreStoredScan(file, kind, restore.reading, {
				busy: (key) => (ui = { kind: 'busy', label: '', key }),
				show: async (xml) => {
					await handleFile(xml);
					const arrived = ui.kind === 'arrived';
					arrive();
					if (arrived) await receiveWaiting();
					return arrived;
				},
				settled: () => (loupeOpen ? new Promise((resolve) => (whenLoupeCloses = resolve)) : Promise.resolve()),
				stale,
				leave,
				ingest: async (xml, kept) => {
					await handleFile(xml);
					// The page compares the song's words with the reading they came from (`saved-scan-seat.ts`), and needs them transcribed.
					if (ui.kind === 'arrived' && kept) [ui.ingested.before] = await Promise.all([ingestReadingAsBefore(kept), waitForDictionaryGuard()]);
					return ui.kind === 'arrived';
				},
				fail: (key) => (ui = { kind: 'error', message: T(key) }),
				keep: (reading) => onreading?.(reading),
			}, (...scan) => whileReading(() => readScan(...scan)));
		} else {
			await handleFile(file);
		}
		arrive();
		await receiveWaiting();
		// A stored file that no longer parses leaves its own error on screen: the song is still there, the score is not.
	});

	function reset(): void {
		ui = { kind: 'idle' };
		bannerDismissed = false;
	}

	/* ── Presentation mappings ──────────────────────────────────────── */

	const showBanner = $derived(ui.kind === 'arrived' && !bannerDismissed && fidelityBanner(ui.ingested.provenance) !== null);
</script>

<div class="uploader">
	{#if ui.kind === 'busy' && ui.key && readingWait.visible}
		<div class="status"><WaitBar {language} withLine /></div>
	{:else if ui.kind === 'busy'}
		<div class="status">
			<span class="spinner"></span>
			<span class="status-label">{ui.key ? (readingWait.line(language) ?? T(ui.key)) : ui.label}</span>
		</div>
	{:else if ui.kind === 'arrived'}
		<div class="result">
			<p class="format-label">{T(formatLabelKey(ui.ingested.provenance, ui.ingested.result.score.source.origin, ui.scanKind))}</p>
			{#if showBanner}
				<div class="banner">
					<p class="banner-text">
						{T('upload.banner.denigma')}
					</p>
					<button type="button" class="banner-dismiss" onclick={() => (bannerDismissed = true)}>
						{T('upload.banner.dismiss')}
					</button>
				</div>
			{/if}
		</div>
	{:else if ui.kind === 'error'}
		<div class="error">
			<p class="error-text"><IlyaName text={ui.message} /></p>
			<button type="button" class="btn-secondary" onclick={reset}>{T('upload.tryAnother')}</button>
		</div>
	{/if}
</div>

<style>
	.uploader {
		display: flex;
		flex-direction: column;
		gap: var(--space-12);
		margin-top: var(--space-8);
		font-family: var(--font-sans);
	}

	/* ── Busy status ──────────────────────────────────────── */

	.status {
		display: flex;
		align-items: center;
		gap: var(--space-8);
		min-height: 132px;
		justify-content: center;
	}

	.status-label {
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}

	.spinner {
		width: 18px;
		height: 18px;
		border: 2px solid var(--stone-300);
		border-top-color: var(--sage);
		border-radius: 50%;
		animation: uploader-spin 0.8s linear infinite;
	}

	@keyframes uploader-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ── Result ───────────────────────────────────────────── */

	.result {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
	}

	.format-label {
		font-size: var(--text-2);
		color: var(--ink-tertiary);
	}

	.banner {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		padding: var(--space-8) var(--space-12);
		border-left: 3px solid var(--lavender); /* lavender, denigma tier (Round 9 Item 1) */
		background: color-mix(in srgb, var(--lavender) 8%, transparent);
		border-radius: 12px;
	}

	.banner-text {
		font-size: var(--text-2);
		line-height: 1.45;
		color: var(--ink-secondary);
	}

	.banner-dismiss {
		align-self: flex-end;
		font-size: var(--text-1);
		color: var(--ink-tertiary);
		background: transparent;
		border: none;
		cursor: pointer;
		padding: 0;
	}

	.banner-dismiss:hover {
		color: var(--ink-secondary);
	}

	/* ── Error ────────────────────────────────────────────── */

	.error {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		align-items: flex-start;
		padding: var(--space-12);
		border-radius: 12px;
		background: rgba(var(--alert-rgb), 0.06);
	}

	.error-text {
		font-size: var(--text-2);
		color: #b45309;
		line-height: 1.4;
	}

	/* ── Buttons ──────────────────────────────────────────── */

	/* The one button here, in the refusals. Pill ends, as on the app's other buttons (Dann 2026-09-03). */
	.btn-secondary {
		padding: var(--space-8) var(--space-12);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		border: 1px solid var(--stone-300);
		border-radius: 999px;
		color: var(--ink-secondary);
		background: var(--control-surface);
		cursor: pointer;
		transition: opacity 0.12s;
	}

	.btn-secondary:hover {
		opacity: 0.85;
	}
</style>
