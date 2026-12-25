/**
 * The score reader for a scan: homr, run in the browser by homr-web.
 *
 * homr-web (https://github.com/jymen/homr-web, AGPL-3.0) is a dependency of
 * this app in a changed copy, 0.2.0-ilya.10, installed from the packed file
 * `third_party/homr-web/homr-web-0.2.0-ilya.10.tgz`. The copy's source is in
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
import { firstChannel } from './grey-page';
import type { Progress, Recognizer } from 'homr-web';
import { joinPages, type LookAtPage } from './join-pages';
import { lookOverNotes, type GreyPage } from './notes/tuplet-number';
import { loadTemplates, type TemplateMark } from './notes/tuplet-digits';
import { OMR_MODEL } from './stamp';
import type { ReadMetres } from './metre/metre-client';
import type { MetreSeen } from './metre/metre-witness';
import type { StaffBoxLike } from './staff-geometry';
import type { ReadUnderlay, UnderlayPage } from './words/underlay-page';
import { applyUnderlay } from './words/underlay-song';
import { markUnreadBars, markUnreadPages } from './unread-bars';
import type { BarRange } from '$lib/score/bar-ranges';
import { markOtherLines } from './words/other-lines';
import { readerDown } from './reader-down';
import { markExtenders } from './words/extend-convention';
import { markCarriedWords, markNoteless, type SongCarried } from './words/carried-words';
import type { KeptSystem } from '$lib/library/kept-reading';
import { marginOf, readMarginsInBrowser, verseLabel, type ReadMargins } from './words/verse-labels';
import { foldVerses, recurringStarts, verseBlocks } from './words/written-verses';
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
 * Progress of a read of several pages: which page, and homr-web's own stage, or one of Ilya's own (lane 147): `words` and `metre` start
 * (0 of 1) when a page's notes are written and settle (1 of 1) when that page's underlay or time-signature read ends; `retry` marks the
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
export interface ReaderDeps {
	/** The feature test: which path to ask for, and why it is not WebGPU when it is not. */
	choose(): Promise<PathChoice>;
	/** Makes a recognizer that prefers `prefer`. */
	create(prefer: PreferredBackend): Promise<Recognizer>;
	/** Reads a region of a page image, to look for a printed 3 (`tuplet-number.ts`). Absent: the join reads homr's output alone. */
	decode?: DecodeRegion;
	/** Reads the time signatures printed on a page's voice staves (`metre-client.ts`). Absent: the join states homr's metre, as before row 57. */
	metres?: ReadMetres;
	/** Reads the words printed under a page's voice staff (`underlay-page.ts`). Absent: the song is joined without words, as before N.135. Wired only with the hidden switch on. */
	underlay?: ReadUnderlay;
	/** The dictionary, to tell a word that goes on over a page turn from two (`page-turn-words.ts`). Absent: the print's hyphen alone decides. */
	isWord?: () => Promise<(word: string) => boolean>;
	/** Reads the margins left of a page's staves, for the labels of written-out verses (`verse-labels.ts`). Absent: such a song is left as printed. */
	margins?: ReadMargins;
}

/** A recognizer, with why it is not on WebGPU if it was not asked to be. */
interface Held {
	recognizer: Promise<Recognizer>;
	/** What was asked for. */
	prefer: PreferredBackend;
	reason: string | null;
}

/** A staff counts as one of music when its box is at least this share of the page's width (every staff of music on the opened songs is 0.69 to 0.90; the borders and lettering of a cover are 0.02 to 0.60). */
export const MUSIC_STAFF_WIDTH = 0.5;

/** How many of a page's staff boxes are at least `MUSIC_STAFF_WIDTH` of the page wide; null where the answer gave no boxes. */
export function wideStaves(boxes: unknown): number | null {
	if (!Array.isArray(boxes)) return null;
	return boxes.filter((b) => typeof b?.w === 'number' && b.w >= MUSIC_STAFF_WIDTH).length;
}

/**
 * The pages of the song, without the cover in front of it.
 *
 * homr can find staves in the ruled border or the lettering of a title page
 * and read bars of music from them (Gurilyov, «Раскаяние», Jurgenson 1895,
 * page 1: one staff 30 pixels tall, a C clef and a whole-note chord; Lyadov,
 * «Колыбельная», Belaieff 1898, pages 1 and 2: four and three "staves" in
 * a decorative cover). A page of a song prints a system of two staves or
 * more, the voice over the piano, each most of the page wide, and the title
 * page comes before it. So a page before the first page with two wide staves
 * or more, on which fewer than two wide staves were found, is a cover and is
 * left out. A page whose answer does not say how many staves it found is
 * kept, and so is every page of a song in which no page has two wide staves
 * or more.
 */
export function withoutCovers<T>(pages: readonly T[], staves: readonly (number | null)[]): T[] {
	const first = staves.findIndex((n) => n !== null && n >= 2);
	if (first <= 0) return [...pages];
	return pages.filter((_, i) => i >= first || staves[i] === null);
}

/** A rectangle of a page image, in its pixels. */
export interface Region {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Reads a rectangle of a page image as greyscale (0 black, 255 white), or null where it cannot. */
export type DecodeRegion = (image: Blob, region: Region) => Promise<GreyPage | null>;

/** In the browser: the region drawn on a canvas, its red channel (the pages are greyscale). */
export const decodeRegionInBrowser: DecodeRegion = async (image, region) => {
	try {
		const bitmap = await createImageBitmap(image);
		const x = Math.max(0, Math.floor(region.x));
		const y = Math.max(0, Math.floor(region.y));
		const width = Math.min(bitmap.width - x, Math.ceil(region.width));
		const height = Math.min(bitmap.height - y, Math.ceil(region.height));
		if (width <= 0 || height <= 0) return null;
		const canvas = new OffscreenCanvas(width, height);
		const ctx = canvas.getContext('2d');
		if (!ctx) return null;
		ctx.drawImage(bitmap, x, y, width, height, 0, 0, width, height);
		bitmap.close();
		const data = firstChannel(ctx.getImageData(0, 0, width, height).data);
		return { width, height, data, x, y } as GreyPage & { x: number; y: number };
	} catch {
		return null;
	}
};

/** How far around a group of notes the page is read: room for seven staff spaces and the staff-space columns. */
const LOOK_MARGIN = 640;

/** What the page shows over one bar, in page pixels: as `joinPages`'s `look` answers. */
type Seen = NonNullable<ReturnType<LookAtPage>>;

/**
 * Joins the pages, looking at the page images for printed tuplet numbers
 * wherever the join asks (`joinPages`'s `look`, from `triplets.ts`, once for
 * each bar that reads longer than its metre): a first join collects the
 * questions, the regions they need are read, and the join runs again with the
 * answers (at most three times, for questions a changed bar raises). The
 * digit templates are loaded only when a bar asks.
 */
export async function joinLookingAtPages(
	xmls: readonly string[],
	images: readonly Blob[],
	decode: DecodeRegion,
	templates: () => Promise<readonly TemplateMark[]> = loadTemplates,
	seen?: readonly (readonly MetreSeen[] | null)[],
): Promise<{ musicXml: string; looked: number; numbers: number[]; metreLog: string[] }> {
	const key = (page: number, notes: readonly { x: number; y: number }[]) => `${page}:${notes.map((n) => `${n.x},${n.y}`).join(';')}`;
	const answers = new Map<string, Seen | null>();
	let known: readonly TemplateMark[] | null = null;
	let musicXml = '';
	let metreLog: string[] = [];
	for (let round = 0; round < 3; round++) {
		const asked = new Map<string, { page: number; notes: { x: number; y: number }[] }>();
		metreLog = [];
		musicXml = joinPages(
			xmls,
			(page, notes) => {
				const k = key(page, notes);
				if (answers.has(k)) return answers.get(k) ?? null;
				asked.set(k, { page, notes: [...notes] });
				return null;
			},
			seen ? { pages: seen, log: metreLog } : undefined,
		);
		if (asked.size === 0) break;
		// With no templates no number is read and the join does without them: a numeral is not worth the song (N.204 k-D4).
		known ??= await templates().catch((err: unknown) => {
			console.warn(`[omr] the tuplet digit templates did not load (${describeError(err)})`);
			return [];
		});
		for (const [k, q] of asked) {
			const xs = q.notes.map((n) => n.x);
			const ys = q.notes.map((n) => n.y);
			const region = {
				x: Math.min(...xs) - LOOK_MARGIN,
				y: Math.min(...ys) - LOOK_MARGIN,
				width: Math.max(...xs) - Math.min(...xs) + 2 * LOOK_MARGIN,
				height: Math.max(...ys) - Math.min(...ys) + 2 * LOOK_MARGIN,
			};
			const image = images[q.page];
			const part = image ? ((await decode(image, region)) as (GreyPage & { x?: number; y?: number }) | null) : null;
			const dx = part?.x ?? Math.max(0, Math.floor(region.x));
			const dy = part?.y ?? Math.max(0, Math.floor(region.y));
			if (!part) {
				answers.set(k, null);
				continue;
			}
			const over = lookOverNotes(part, q.notes.map((n) => ({ x: n.x - dx, y: n.y - dy })), known);
			const across = (xs: readonly number[]) => xs.map((c) => c + dx);
			answers.set(k, over.space === null ? null : { numbers: over.numbers.map((n) => ({ ...n, x: n.x + dx })), centres: across(over.centres), wide: across(over.wide), nested: across(over.nested), beams: over.beams });
		}
	}
	const all = [...answers.values()].filter((a): a is Seen => a !== null);
	return { musicXml, looked: all.length, numbers: all.flatMap((a) => a.numbers.map((n) => n.n)), metreLog };
}

/** What one pass over the pages found. */
interface Pass {
	xmls: string[];
	/** For each page in `xmls`, the staves homr found on it that are wide enough to be music (`wideStaves`), or null where its answer did not say. */
	staves: (number | null)[];
	/** For each page in `xmls`, those staves' boxes, where its answer gave them. */
	boxes: (StaffBoxLike[] | undefined)[];
	/** For each page in `xmls`, the index of its image. */
	image: number[];
	/** For each page in `xmls`, what the time-signature reader saw on it, read while homr reads the next page. */
	metres: Promise<MetreSeen[] | null>[];
	/** For each page in `xmls`, the words read under its voice staff, or null where they could not be (or the switch is off). */
	underlay: Promise<UnderlayPage | null>[];
	/** The first error a page ended in, if one did. `not_music` is not one. */
	failure: { error: string; log: string } | null;
	/** The index of each image that could not be read, after a second try where one was made. */
	lost: number[];
	/** The recognizer the pass ended with: the one it was given, or the last one a failed page was read again on. */
	mine: Held;
	rec: Recognizer;
}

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
 * Verses written out as their own systems, made one music with numbered verses (`written-verses.ts`). The margins of the systems whose
 * music comes again are read, page by page. Never rejects: where the margins cannot be read, the song stays as printed.
 */
async function foldWrittenVerses(
	xml: string,
	systems: KeptSystem[],
	marks: ReadonlySet<number>,
	song: readonly { image: Blob; scanPage: number; boxes?: readonly StaffBoxLike[] }[],
	read: ReadMargins,
): Promise<{ xml: string; systems: KeptSystem[] }> {
	try {
		const labels = new Map<number, { verse: number | null }>();
		const starts = recurringStarts(xml, systems);
		for (const page of song) {
			const at = starts.flatMap((i) => {
				const margin = systems[i].page === page.scanPage + 1 && marginOf(systems[i], page.boxes ?? []);
				return margin ? [{ i, margin }] : [];
			});
			if (at.length === 0) continue;
			(await read(page.image, at.map((a) => a.margin))).forEach((text, k) => {
				const label = verseLabel(text);
				if (label) labels.set(at[k].i, label);
			});
		}
		const folded = foldVerses(xml, systems, verseBlocks(systems, labels, marks));
		if (folded.line) console.info(`[omr] verses: ${folded.line}`);
		return folded;
	} catch (err) {
		console.info(`[omr] verses: the margins were not read (${describeError(err)})`);
		return { xml, systems };
	}
}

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
 * A page's words or metre read, reported as it starts (0 of 1) and as it settles (1 of 1), for the wait's closing span (lane 147). No read: the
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
		const xmls: string[] = [];
		const staves: (number | null)[] = [];
		const boxes: (StaffBoxLike[] | undefined)[] = [];
		const image: number[] = [];
		const metres: Promise<MetreSeen[] | null>[] = [];
		const underlay: Promise<UnderlayPage | null>[] = [];
		const lost: number[] = [];
		let failure: Pass['failure'] = null;
		/** The pass as it stands, with every page from `from` on given up. */
		const ended = (from = images.length): Pass => {
			for (let k = from; k < images.length; k++) lost.push(k);
			return { xmls, staves, boxes, image, metres, underlay, failure, lost, mine, rec };
		};
		for (let i = 0; i < images.length; i++) {
			const at = (stage: OmrProgress['stage'], done: number, total: number) => onProgress?.({ page: i + 1, pages: images.length, stage, done, total });
			const readPage = async () => {
				const fetched = readBytesFor(rec.backend);
				for (;;) {
					// A Worker that is alive and says nothing for `quietMs` is given up, as a crashed one is: without this, no page after it is read.
					const quiet = new AbortController();
					const giveUp = () => quiet.abort(new DOMException('no word from the reader', 'TimeoutError'));
					let timer = setTimeout(giveUp, quietMs);
					const result = await rec.recognizePage(images[i], {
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
			};
			let result = await readPage();
			const before: Pass['failure'] = failure;
			if (!result.ok && result.error !== 'not_music') {
				const why = { error: result.error, log: result.log };
				failure ??= why;
				const wholeAgain = xmls.length === 0 && rec.backend === 'webgpu';
				if (!wholeAgain && !readerDown(result)) {
					console.info(`[omr] page ${i + 1} was not read (${result.error}), so it is read once more`);
					// A crashed Worker may never answer its own ending, so it is not waited for; a live one gives its memory back first.
					// Where another scan is reading on it, it is left to that scan, and ended with the last (`releaseAfterPages`).
					if (UNANSWERING.has(result.error)) void dispose(mine, rec);
					else if (reading <= 1) await dispose(mine, rec);
					mine = acquire(WASM, mine.reason ?? `page ${i + 1} ended with ${result.error}, so WebAssembly was asked for`);
					try {
						rec = await mine.recognizer;
						result = await readPage();
					} catch (err) {
						why.log += `\nand no fresh recognizer started: ${describeError(err)}`;
						return ended(i);
					}
				}
			}
			if (result.ok || result.error === 'not_music') failure = before; // the second try answered, so nothing failed
			if (result.ok) {
				xmls.push(result.musicXml);
				staves.push(wideStaves(result.staves));
				boxes.push(Array.isArray(result.staves) ? result.staves : undefined);
				image.push(i);
				metres.push(settles(deps.metres && Array.isArray(result.staves) ? deps.metres(images[i], result.musicXml, result.staves) : null, (d, n) => at('metre', d, n)));
				underlay.push(settles(deps.underlay && Array.isArray(result.staves) ? readWords(deps.underlay, images[i], result.musicXml, result.staves) : null, (d, n) => at('words', d, n)));
				continue;
			}
			if (result.error === 'not_music') continue;
			const stops = (xmls.length === 0 && rec.backend === 'webgpu') || readerDown(result);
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

	async function read(images: readonly Blob[], onProgress?: (p: OmrProgress) => void): Promise<OmrReadResult> {
		const t0 = performance.now();
		const message = (err: unknown) => describeError(err);
		reading += 1;
		let note: string | undefined;
		let rec: Recognizer | null = null;
		let found: Pass;
		try {
			let mine = await acquireFirst();
			note = mine.reason ?? undefined;
			let startError: unknown = null;
			try {
				rec = await mine.recognizer;
			} catch (err) {
				startError = err;
			}
			// A recognizer that asked for WebGPU and did not start is made again on WebAssembly.
			if (!rec && mine.prefer === 'webgpu') {
				note = `the WebGPU recognizer did not start (${message(startError)}), so WebAssembly was asked for`;
				mine = acquire(WASM, note);
				try {
					rec = await mine.recognizer;
				} catch (err) {
					startError = err;
				}
			}
			if (!rec) {
				return { ok: false, error: 'start_failed', log: `${note ? `${note}; ` : ''}${message(startError)}` };
			}
			found = await pass(mine, rec, images, onProgress);
			({ mine, rec } = found);
			// One retry: a read that ran on WebGPU and found no music on any page is read again on WebAssembly.
			if (found.xmls.length === 0 && rec.backend === 'webgpu') {
				const ended = found.failure ? `error ${found.failure.error}` : 'every page answered not_music';
				note = `the WebGPU read ended with ${ended}, so the pages were read again on WebAssembly`;
				await dispose(mine, rec);
				onProgress?.({ page: 0, pages: images.length, stage: 'retry', done: 0, total: 0 });
				mine = acquire(WASM, note);
				try {
					rec = await mine.recognizer;
				} catch (err) {
					return { ok: false, error: 'start_failed', log: `${note}; the WebAssembly recognizer did not start: ${message(err)}` };
				}
				found = await pass(mine, rec, images, onProgress);
				({ mine, rec } = found);
			}
			note ??= mine.reason ?? undefined;
		} finally {
			await releaseAfterPages();
		}
		// Nothing was read, and a page failed: the failure is the answer. Where some pages were read, they are kept, and the song says which were not.
		if (found.failure && found.xmls.length === 0) {
			return { ok: false, error: found.failure.error, log: note ? `${found.failure.log} (${note})` : found.failure.log };
		}
		if (found.xmls.length === 0) {
			return { ok: false, error: 'not_music', log: `homr found no music on any page${note ? ` (${note})` : ''}` };
		}
		const song = withoutCovers(
			found.xmls.map((xml, i) => ({ xml, image: images[found.image[i]], scanPage: found.image[i], boxes: found.boxes[i], metres: found.metres[i], underlay: found.underlay[i] })),
			found.staves,
		);
		// The words under the voice staff, written into each page's MusicXML (the notes' text rides through the join) on every system that has a Russian row; the bars of the others ride in the joined file (`unread-bars.ts`).
		let pages = song.map((p) => p.xml);
		let unreadBars: BarRange[] = [];
		let otherLines = false;
		let carried: SongCarried | undefined;
		let bands: KeptSystem[] | undefined;
		let marks: number[] = [];
		if (deps.underlay) {
			const applied = applyUnderlay(pages, await Promise.all(song.map((p) => p.underlay)), song.map((p) => p.scanPage), await deps.isWord?.().catch(() => undefined));
			bands = applied.systems;
			console.info(`[omr] underlay: ${applied.line}`);
			pages = applied.xmls;
			unreadBars = applied.unreadBars;
			otherLines = applied.otherLines;
			marks = applied.marks;
			carried = applied.carried;
		}
		let musicXml: string;
		try {
			if (deps.decode) {
				const seen = deps.metres ? await Promise.all(song.map((p) => p.metres)) : undefined;
				const joined = await joinLookingAtPages(pages, song.map((p) => p.image), deps.decode, loadTemplates, seen);
				musicXml = joined.musicXml;
				if (joined.looked > 0) console.info(`[omr] printed tuplet numbers: looked over ${joined.looked} bars, read ${joined.numbers.length}${joined.numbers.length ? ` (${joined.numbers.join(', ')})` : ''}`);
				for (const line of joined.metreLog) console.info(`[omr] metre: ${line}`);
			} else musicXml = joinPages(pages);
			musicXml = markOtherLines(markExtenders(markUnreadBars(musicXml, unreadBars)), otherLines); // the extender line rides with the reading (`extend-convention.ts`)
			const marked = markCarriedWords(musicXml, carried); // and so do the words no note took (`carried-words.ts`)
			musicXml = markUnreadPages(marked.xml, found.lost.map((i) => i + 1));
			if (found.lost.length > 0) console.warn(`[omr] ${found.lost.length} of ${images.length} pages not read: ${found.lost.map((i) => i + 1).join(', ')} (${found.failure?.error}: ${found.failure?.log.split('\n').at(-1) ?? ''})`);
			if (marked.line) console.info(`[omr] underlay: ${marked.line}`);
			const noteless = markNoteless(musicXml, carried);
			musicXml = noteless.xml;
			if (noteless.line) console.info(`[omr] underlay: ${noteless.line}`);
			// Last, because the folding moves what the file says about its bars and its words.
			if (deps.margins && bands) ({ xml: musicXml, systems: bands } = await foldWrittenVerses(musicXml, bands, new Set(marks), song, deps.margins));
		} catch (err) {
			return { ok: false, error: 'join_failed', log: message(err) };
		}
		// Where the path is not WebGPU and no reason of ours says why, homr-web's own reason does.
		if (!note && rec.backend !== 'webgpu') note = rec.backendReason;
		return {
			ok: true,
			musicXml,
			pagesRead: song.length,
			pages: images.length,
			backend: rec.backend,
			durationMs: Math.round(performance.now() - t0),
			...(note ? { pathNote: note } : {}),
			...(bands && bands.length > 0 ? { bands } : {}),
			pageStaves: images.map((_, i) => {
				if (found.lost.includes(i)) return undefined; // a page not read may be music, so no poem is looked for on it
				const page = song.find((p) => p.scanPage === i);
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
	// The words printed under the voice staff are read on every scan (integration step 8a). Without a Worker or an OffscreenCanvas
	// (a test, an old browser) no underlay reader is made and the scan is read for its notes alone.
	underlay:
		typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined'
			? (image, xml, staves) => import('./words/underlay-client').then(({ readUnderlayInWorker }) => readUnderlayInWorker(image, xml, staves))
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
