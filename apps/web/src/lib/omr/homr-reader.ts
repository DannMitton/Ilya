/**
 * The score reader for a scan: homr, run in the browser by homr-web.
 *
 * homr-web (https://github.com/jymen/homr-web, AGPL-3.0) is a dependency of
 * this app in a changed copy, installed from the packed file `package.json`
 * names. The copy's source is in
 * `third_party/homr-web/`, because the licence asks that a changed copy carry
 * its source; `CHANGES-ilya.md` there lists every change. The reader asks it
 * for homr's model 465 (`model: '465'`), which reads with that model and with
 * the code of homr's main branch at commit 560ca5c (with three departures:
 * the copy never regroups a page's staffs across a printed system, gives the
 * voice rests where a system leaves out its staff, and writes a clef read
 * inside a chord as a clef). This module is the only
 * place that imports it, and it imports it with a dynamic `import()`, so the
 * library, OpenCV, and onnxruntime are fetched only after a singer drops a
 * scan.
 *
 * One recognizer is made the first time it is needed and kept for the rest of
 * the session, because making it starts a Worker and loads OpenCV, and the
 * models it downloads on the first page are cached by the browser.
 *
 * THE FAST PATH ONLY WHERE IT WORKS. The recognizer is made with
 * `prefer: 'webgpu'` only where the browser grants a WebGPU adapter that has
 * `shader-f16` (`path-choice.ts`); everywhere else it is made for WebAssembly.
 * A read that ran on WebGPU and found no music on any page (every page
 * `not_music`, or an engine error) is made once more on WebAssembly before
 * the singer is answered, and the recognizer kept for the session is then the
 * WebAssembly one. A read that ran on WebAssembly is never made twice.
 *
 * WHERE THE FILES COME FROM. The models are served by this app under
 * `OMR_MODELS_BASE`, in homr-web's layout `<sha256>/<file name>`;
 * `scripts/fetch-omr-models.mjs` puts them there at `dev` and `build`.
 * onnxruntime's `.wasm` and `.mjs` files are served under `ORT_WASM_BASE`;
 * `scripts/copy-ort-wasm.mjs` copies them from the installed onnxruntime-web.
 */
import type { Progress, Recognizer } from 'homr-web';
import { assembleSong, wideStaves, type AssembledSong, type PageRead, type PagesRead, type SongDeps } from './assemble-song';
import { decodeRegionInBrowser } from './look-over-pages';
import { OMR_MODEL } from './stamp';
import type { ReadMetres } from './metre/metre-client';
import type { StaffBoxLike } from './staff-geometry';
import type { ReadTempo } from './tempo/tempo-client';
import type { ReadUnderlay, UnderlayPage } from './words/underlay-page';
import { readerDown } from './reader-down';
import type { KeptSystem } from '$lib/library/kept-reading';
import { readMarginsInBrowser } from './words/verse-labels';
import { choosePathFor, type GpuLike, type PathChoice, type PreferredBackend } from './path-choice';
import { describeError } from './words/underlay-reader';
import { readBytesFor } from './model-bytes';

/**
 * Where the models are served. Same origin by default. A deployment that
 * serves them elsewhere sets `PUBLIC_OMR_MODELS_BASE`; that host must answer
 * with CORS headers, because homr's own GitHub release does not.
 */
export const OMR_MODELS_BASE: string =
	(import.meta.env.PUBLIC_OMR_MODELS_BASE as string | undefined) || '/omr/models/';

/** Where onnxruntime-web's `.wasm` and `.mjs` files are served. */
export const ORT_WASM_BASE = '/omr/ort/';

/**
 * Progress of a read of several pages: which page, and homr-web's own stage, or one of Ilya's own: `words` and `metre` start
 * (0 of 1) when a page's notes are written and settle (1 of 1) when that page's print (its words and its tempo marks) or time-signature read ends; `retry` marks the
 * second pass on WebAssembly. A `models` event's total is the bytes this read fetches (`model-bytes.ts`), not homr-web's every model.
 */
export interface OmrProgress {
	/** 1-based. */
	page: number;
	pages: number;
	stage: Progress['stage'] | 'words' | 'metre' | 'retry';
	done: number;
	total: number;
}

export type OmrReadResult =
	| {
			ok: true;
			/** One MusicXML string: the voice part of every page that held music, joined. */
			musicXml: string;
			/** Pages homr read as music, of `pages`. */
			pagesRead: number;
			pages: number;
			backend: string;
			durationMs: number;
			/** Why the read was not on WebGPU (no adapter, no `shader-f16`, or a retry). Absent when it was. For the console only. */
			pathNote?: string;
			/** Where each voice system's lyric band stood on the scan, as fractions of its page (`kept-bands.ts`). Present only when the underlay reader ran and answered. Kept with the reading. */
			bands?: KeptSystem[];
			/** For each page given, the staves homr found on it; null where the page is no page of the song's music (no music, or a cover); absent where its answer did not say, or it was not read. The poem finder looks around them (`poem-finder.ts`). */
			pageStaves?: (StaffBoxLike[] | null | undefined)[];
	  }
	| {
			ok: false;
			/** homr-web's error code (`not_music`, `engine_missing`, ...), or `start_failed`. */
			error: string;
			log: string;
	  };

/** What the reader needs from the outside. Real in the app; fakes in `homr-reader.test.ts`. */
export interface ReaderDeps extends SongDeps {
	/** The feature test: which path to ask for, and why it is not WebGPU when it is not. */
	choose(): Promise<PathChoice>;
	/** Makes a recognizer that prefers `prefer`. */
	create(prefer: PreferredBackend): Promise<Recognizer>;
	/** Reads the time signatures printed on a page's voice staves (`metre-client.ts`). Absent: the join states homr's metre, as before row 57. */
	metres?: ReadMetres;
	/** Reads the words printed under a page's voice staff (`underlay-page.ts`). Absent: the song is joined without words, as before N.135. Wired only with the hidden switch on. */
	underlay?: ReadUnderlay;
	/** Reads the tempo words printed on a page (`tempo-client.ts`). Absent: the song states no tempo but the singer's own. */
	tempo?: ReadTempo;
}

/** A recognizer, with why it is not on WebGPU if it was not asked to be. */
interface Held {
	recognizer: Promise<Recognizer>;
	/** What was asked for. */
	prefer: PreferredBackend;
	reason: string | null;
}

/** What one pass over the pages found. */
interface Pass extends PagesRead {
	/** The recognizer the pass ended with: the one it was given, or the last one a failed page was read again on. */
	mine: Held;
	rec: Recognizer;
}

/** A recognizer that started, with why it is not on WebGPU where that is known; or why none did, with (`failed`) and without (`why`) that reason. */
type Started = { mine: Held; rec: Recognizer; note?: string } | { failed: string; why: string };

export interface Reader {
	read(images: readonly Blob[], onProgress?: (p: OmrProgress) => void): Promise<OmrReadResult>;
	/** True once a recognizer has been made in this session. */
	started(): boolean;
}

const WASM: PreferredBackend = 'wasm-threads';

/** How long a page may go with no word from the reader. The longest silence of a page read whole is far shorter, on a slow phone too: every staff reports. */
const QUIET_MS = 300_000;
const BUSY_WAIT_MS = 250;
/** A recognizer that ended a page with one of these may never answer again, its own ending included. */
const UNANSWERING: ReadonlySet<string> = new Set(['worker_lost', 'timeout']);

/**
 * One page's underlay read, which never rejects: a reader that throws answers
 * null with one console line, and the song is joined as it was. Null too where
 * there is no reader (the switch is off) or homr gave no staff boxes.
 */
function readWords(read: ReadUnderlay | undefined, image: Blob, musicXml: string, staves: unknown): Promise<UnderlayPage | null> {
	if (!read || !Array.isArray(staves)) return Promise.resolve(null);
	return Promise.resolve()
		.then(() => read(image, musicXml, staves))
		.catch((err) => {
			console.info(`[omr] underlay: the page was not read (${describeError(err)})`);
			return null;
		});
}

/**
 * A page's words or metre read, reported as it starts (0 of 1) and as it settles (1 of 1), for the wait's closing span. No read: the
 * page answers null at once and reports nothing.
 */
function settles<T>(read: Promise<T | null> | null, report: (done: number, total: number) => void): Promise<T | null> {
	if (!read) return Promise.resolve(null);
	report(0, 1);
	return read.finally(() => report(1, 1));
}

/** Makes the reader. One per app; tests make their own with fakes. */
export function makeReader(deps: ReaderDeps, quietMs = QUIET_MS): Reader {
	let held: Held | null = null;
	/** Every recognizer made and not yet disposed: a failed page leaves one behind where another read still uses it. */
	const live = new Set<Held>();
	/** The path the last recognizer was made for, so a later scan asks the browser nothing and skips a WebGPU path that already failed. */
	let path: PathChoice | null = null;
	/** Reads between their start and the end of their pages pass. */
	let reading = 0;
	let made = false;

	function acquire(prefer: PreferredBackend, reason: string | null): Held {
		const recognizer = deps.create(prefer);
		const mine: Held = { recognizer, prefer, reason };
		held = mine;
		live.add(mine);
		path = { prefer, reason };
		// A recognizer that failed to start is not kept, so the next scan tries again.
		recognizer.then(
			() => {
				made = true;
			},
			() => {
				live.delete(mine);
				if (held === mine) held = null;
				if (path?.prefer === prefer) path = null;
			},
		);
		return mine;
	}

	async function acquireFirst(): Promise<Held> {
		if (held) return held;
		const choice = path ?? (await deps.choose());
		// Another read may have made one while the browser was being asked.
		return held ?? acquire(choice.prefer, choice.reason);
	}

	/**
	 * Once the last read in flight has its pages, the recognizer is disposed, so its Worker ends and the browser takes back its memory:
	 * onnxruntime's WebAssembly memory never shrinks while the Worker lives (desk, 2026-12-21: about 850 MB held after a 12 MP photo). The
	 * words and metre reads that follow then run without it, and the next scan makes a fresh one from the cached models.
	 */
	async function releaseAfterPages(): Promise<void> {
		reading -= 1;
		if (reading > 0) return;
		held = null;
		const all = [...live];
		live.clear();
		for (const last of all) {
			try {
				await (await last.recognizer).dispose();
			} catch {
				// A recognizer that did not start, or will not dispose, holds nothing worth waiting for.
			}
		}
	}

	async function dispose(mine: Held, rec: Recognizer): Promise<void> {
		live.delete(mine);
		if (held === mine) held = null;
		try {
			await rec.dispose();
		} catch {
			// A recognizer that will not dispose is already unusable; the next one is made fresh.
		}
	}

	/** One page, read whole: it waits while another scan has the recognizer, and gives up a Worker that says nothing for `quietMs`. */
	async function readOnePage(rec: Recognizer, image: Blob, at: (stage: OmrProgress['stage'], done: number, total: number) => void) {
		const fetched = readBytesFor(rec.backend);
		for (;;) {
			// A Worker that is alive and says nothing for `quietMs` is given up, as a crashed one is: without this, no page after it is read.
			const quiet = new AbortController();
			const giveUp = () => quiet.abort(new DOMException('no word from the reader', 'TimeoutError'));
			let timer = setTimeout(giveUp, quietMs);
			const result = await rec.recognizePage(image, {
				ocr: false,
				signal: quiet.signal,
				onProgress: (p) => {
					clearTimeout(timer);
					timer = setTimeout(giveUp, quietMs);
					if (p.stage === 'models') at('models', Math.min(p.done, fetched), fetched);
					else at(p.stage, p.done, p.total);
				},
			});
			clearTimeout(timer);
			// Another scan has the recognizer: its page is waited for, and this one asked for again.
			if (result.ok || result.error !== 'busy') return result;
			await new Promise((r) => setTimeout(r, BUSY_WAIT_MS));
		}
	}

	/**
	 * Reads the pages in order, one at a time (homr-web reads one page at a
	 * time per recognizer). A page homr finds no music on (`not_music`) is
	 * left out.
	 *
	 * A PAGE THAT FAILS COSTS THAT PAGE AND NO OTHER (N.204, rows k-D3 and k-O2: one failure on page 3 threw away pages 1 and 2).
	 * It is read once more on a fresh WebAssembly recognizer; if it fails again it is `lost`, and the pass goes on to the next.
	 * Two failures end the pass, since no page after them can do better: a WebGPU pass with nothing read yet (the whole read is
	 * made again on WebAssembly, below), and a reader that is itself missing (`readerDown`). What was read before is kept.
	 */
	async function pass(
		mine: Held,
		rec: Recognizer,
		images: readonly Blob[],
		onProgress?: (p: OmrProgress) => void,
	): Promise<Pass> {
		const pages: PageRead[] = [];
		const lost: number[] = [];
		let failure: PagesRead['failure'] = null;
		/** The pass as it stands, with every page from `from` on given up. */
		const ended = (from = images.length): Pass => {
			for (let k = from; k < images.length; k++) lost.push(k);
			return { pages, failure, lost, mine, rec };
		};
		for (let i = 0; i < images.length; i++) {
			const at = (stage: OmrProgress['stage'], done: number, total: number) => onProgress?.({ page: i + 1, pages: images.length, stage, done, total });
			let result = await readOnePage(rec, images[i], at);
			const before: PagesRead['failure'] = failure;
			if (!result.ok && result.error !== 'not_music') {
				const why = { error: result.error, log: result.log };
				failure ??= why;
				const wholeAgain = pages.length === 0 && rec.backend === 'webgpu';
				if (!wholeAgain && !readerDown(result)) {
					console.info(`[omr] page ${i + 1} was not read (${result.error}), so it is read once more`);
					// A crashed Worker may never answer its own ending, so it is not waited for; a live one gives its memory back first.
					// Where another scan is reading on it, it is left to that scan, and ended with the last (`releaseAfterPages`).
					if (UNANSWERING.has(result.error)) void dispose(mine, rec);
					else if (reading <= 1) await dispose(mine, rec);
					mine = acquire(WASM, mine.reason ?? `page ${i + 1} ended with ${result.error}, so WebAssembly was asked for`);
					try {
						rec = await mine.recognizer;
						result = await readOnePage(rec, images[i], at);
					} catch (err) {
						why.log += `\nand no fresh recognizer started: ${describeError(err)}`;
						return ended(i);
					}
				}
			}
			if (result.ok || result.error === 'not_music') failure = before; // the second try answered, so nothing failed
			if (result.ok) {
				const boxes = Array.isArray(result.staves) ? result.staves : undefined;
				const words = deps.underlay && boxes ? readWords(deps.underlay, images[i], result.musicXml, boxes) : null;
				const tempo = deps.tempo && boxes ? deps.tempo(images[i], result.musicXml, boxes).catch(() => null) : null;
				// Both read print, so the wait counts them as one step.
				const print = settles(words || tempo ? Promise.all([words, tempo]) : null, (d, n) => at('words', d, n));
				pages.push({
					xml: result.musicXml,
					image: images[i],
					scanPage: i,
					wide: wideStaves(result.staves),
					boxes,
					metres: settles(deps.metres && boxes ? deps.metres(images[i], result.musicXml, boxes) : null, (d, n) => at('metre', d, n)),
					underlay: print.then((r) => r?.[0] ?? null),
					tempo: print.then((r) => r?.[1] ?? null),
				});
				continue;
			}
			if (result.error === 'not_music') continue;
			const stops = (pages.length === 0 && rec.backend === 'webgpu') || readerDown(result);
			// homr-web's README: a recognizer whose Worker crashed answers only `worker_lost` from then on, so it is disposed
			// and the next page, or the next scan, makes another.
			if (UNANSWERING.has(result.error)) {
				void dispose(mine, rec);
				if (!stops && i + 1 < images.length) {
					mine = acquire(WASM, mine.reason);
					try {
						rec = await mine.recognizer;
					} catch {
						return ended(i);
					}
				}
			}
			if (stops) return ended(i);
			lost.push(i);
		}
		return ended();
	}

	/** The recognizer for a read. One that asked for WebGPU and did not start is made again on WebAssembly. */
	async function start(): Promise<Started> {
		const mine = await acquireFirst();
		const first = await startOn(mine);
		if (!('failed' in first) || mine.prefer !== 'webgpu') return first;
		return startOn(acquire(WASM, `the WebGPU recognizer did not start (${first.why}), so WebAssembly was asked for`));
	}

	async function startOn(mine: Held): Promise<Started> {
		const note = mine.reason ?? undefined;
		try {
			return { mine, rec: await mine.recognizer, note };
		} catch (err) {
			const why = describeError(err);
			return { failed: `${note ? `${note}; ` : ''}${why}`, why };
		}
	}

	/** One pass over the pages, and one more on WebAssembly where the first ran on WebGPU and found no music on any page. */
	async function readPages(images: readonly Blob[], onProgress?: (p: OmrProgress) => void): Promise<(Pass & { note?: string }) | { failed: string }> {
		const first = await start();
		if ('failed' in first) return first;
		const found = await pass(first.mine, first.rec, images, onProgress);
		if (found.pages.length > 0 || found.rec.backend !== 'webgpu') return { ...found, note: first.note ?? found.mine.reason ?? undefined };

		const ended = found.failure ? `error ${found.failure.error}` : 'every page answered not_music';
		const note = `the WebGPU read ended with ${ended}, so the pages were read again on WebAssembly`;
		await dispose(found.mine, found.rec);
		onProgress?.({ page: 0, pages: images.length, stage: 'retry', done: 0, total: 0 });
		const again = await startOn(acquire(WASM, note));
		if ('failed' in again) return { failed: `${note}; the WebAssembly recognizer did not start: ${again.why}` };
		return { ...(await pass(again.mine, again.rec, images, onProgress)), note };
	}

	async function read(images: readonly Blob[], onProgress?: (p: OmrProgress) => void): Promise<OmrReadResult> {
		const t0 = performance.now();
		reading += 1;
		const found = await readPages(images, onProgress).finally(releaseAfterPages);
		if ('failed' in found) return { ok: false, error: 'start_failed', log: found.failed };
		const { note, rec, failure, lost } = found;
		if (found.pages.length === 0) {
			// Nothing was read. Where a page failed, that failure is the answer; where some pages were read, they are kept, and the song says which were not.
			if (failure) return { ok: false, error: failure.error, log: note ? `${failure.log} (${note})` : failure.log };
			return { ok: false, error: 'not_music', log: `homr found no music on any page${note ? ` (${note})` : ''}` };
		}
		let song: AssembledSong;
		try {
			song = await assembleSong(found, images.length, deps);
		} catch (err) {
			return { ok: false, error: 'join_failed', log: describeError(err) };
		}
		// Where the path is not WebGPU and no reason of ours says why, homr-web's own reason does.
		const pathNote = note || (rec.backend !== 'webgpu' ? rec.backendReason : undefined);
		return {
			ok: true,
			musicXml: song.musicXml,
			pagesRead: song.pages.length,
			pages: images.length,
			backend: rec.backend,
			durationMs: Math.round(performance.now() - t0),
			...(pathNote ? { pathNote } : {}),
			...(song.bands && song.bands.length > 0 ? { bands: song.bands } : {}),
			pageStaves: images.map((_, i) => {
				if (lost.includes(i)) return undefined; // a page not read may be music, so no poem is looked for on it
				const page = song.pages.find((p) => p.scanPage === i);
				return page ? page.boxes : null;
			}),
		};
	}

	return { read, started: () => made };
}

const reader = makeReader({
	choose: () =>
		choosePathFor(
			typeof navigator === 'undefined' ? undefined : (navigator as { gpu?: GpuLike }).gpu,
			typeof navigator === 'undefined' ? undefined : navigator.userAgent,
		),
	create: (prefer) =>
		import('homr-web').then(({ createRecognizer }) =>
			createRecognizer({ baseUrl: OMR_MODELS_BASE, model: OMR_MODEL, prefer, wasmPaths: ORT_WASM_BASE }),
		),
	decode: typeof OffscreenCanvas === 'undefined' ? undefined : decodeRegionInBrowser,
	metres:
		typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined'
			? undefined
			: (image, xml, staves) => import('./metre/metre-client').then(({ readMetresInWorker }) => readMetresInWorker(image, xml, staves)),
	// The words printed under the voice staff are read on every scan. Without a Worker or an OffscreenCanvas
	// (a test, an old browser) no underlay reader is made and the scan is read for its notes alone.
	underlay:
		typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined'
			? (image, xml, staves) => import('./words/underlay-client').then(({ readUnderlayInWorker }) => readUnderlayInWorker(image, xml, staves))
			: undefined,
	tempo:
		typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined'
			? (image, xml, staves) => import('./tempo/tempo-client').then(({ readTempoInWorker }) => readTempoInWorker(image, xml, staves))
			: undefined,
	isWord: () => import('../underlay-seams').then(({ loadSeams }) => loadSeams()).then((seams) => seams.isWord),
	margins: typeof OffscreenCanvas === 'undefined' ? undefined : readMarginsInBrowser,
});

/**
 * Reads the pages in order, one at a time, with OCR off, because the notes
 * need none. A page homr finds no music on (`not_music`) is left out, so a
 * title page or a page of text inside a song's PDF does not stop the read.
 * Any other failure stops it, except that a read that ran on WebGPU and
 * found no music on any page is made once more on WebAssembly first. Never
 * rejects.
 */
export function readScanPages(
	images: readonly Blob[],
	onProgress?: (p: OmrProgress) => void,
): Promise<OmrReadResult> {
	return reader.read(images, onProgress);
}
