/**
 * The time-signature reader's network, loaded on first use (QUEUE row 57),
 * and a page's windows read with it.
 *
 * Nothing here runs until a window of the voice staff is read: onnxruntime-web
 * is imported then, the network (689,387 bytes) and the unfamiliar-shape
 * reference (185,280 bytes) are fetched then, and both are kept for the rest
 * of the session. They are served from `/omr/models/metre/`, this app's own
 * origin, beside homr's models (`scripts/copy-metre-model.mjs`), and
 * onnxruntime's WebAssembly from `/omr/ort/`, the files homr-web's own
 * onnxruntime-web already uses (the app pins the same version, 1.30.0).
 *
 * It runs on WebAssembly in a Worker (`metre.worker.ts`): WebGPU is homr's while
 * a scan is read, and in the page's thread it stopped the page.
 */
import type { GreyPage } from '../grey-page';
import { firstPartText } from '../first-part';
import { candidates, decide, READINGS, readWindow, state, type Reading, type Classify, type MetreSettings, type ShapeReference, type Verdict, CLASSES, CROP, FEAT } from './metre-reader';
import { bandOf, isCourtesyPlace, placesOf, windowsOf, type MetreWindow } from './metre-windows';
import { inkLevels, linesAt, linesBeyond, staffIn, type Staff, type StaffBoxLike } from '../staff-geometry';
import { placeOf } from '../join-pages';
import { MEASURES, NOTES } from '../score-xml';

export const METRE_BASE = '/omr/models/metre/';
const ORT_WASM = '/omr/ort/';
const MODEL = 'metre-a-r6.onnx';
const REF = 'metre-a-r6-ref.f16';
const REF_CLASSES = 'metre-a-r6-ref.cls';

/**
 * Set on the four tuning songs and the tuning renders in run 1 of round 6
 * (`docs/sessions/report-code-the-metre-seen-and-summed_r6-run1_2026-10-11.md`,
 * sections 3 and 4). Never set from the songs the reader is measured on.
 */
export const METRE_SETTINGS: MetreSettings = {
	cut: 0.5,
	centre: 0.4,
	dist: 7.537383346557615,
	tau: 0.6,
	cLow: 0.1,
	cutHigh: 0,
	margin: 0.8,
};

export interface MetreNet {
	classify: Classify;
	ref: ShapeReference;
}

let loading: Promise<MetreNet> | null = null;

/** float16 bytes, little-endian, as numbers. */
export function halves(bytes: ArrayBuffer): Float32Array {
	const u = new Uint16Array(bytes);
	const out = new Float32Array(u.length);
	for (let i = 0; i < u.length; i++) {
		const h = u[i];
		const s = h & 0x8000 ? -1 : 1;
		const e = (h >> 10) & 0x1f;
		const f = h & 0x3ff;
		out[i] = e === 0 ? s * 2 ** -14 * (f / 1024) : e === 31 ? (f ? NaN : s * Infinity) : s * 2 ** (e - 15) * (1 + f / 1024);
	}
	return out;
}

/** The network and its reference, fetched and opened once. A failure is not kept, so the next read tries again. */
export function loadMetreNet(fetcher: typeof fetch = fetch): Promise<MetreNet> {
	loading ??= (async () => {
		const ort = await import('onnxruntime-web');
		// The plain WebAssembly build, not the WebGPU-capable jsep one the default entry loads (onnxruntime issue 26827).
		ort.env.wasm.wasmPaths = { mjs: `${ORT_WASM}ort-wasm-simd-threaded.mjs`, wasm: `${ORT_WASM}ort-wasm-simd-threaded.wasm` };
		const get = async (name: string) => {
			const r = await fetcher(METRE_BASE + name);
			if (!r.ok) throw new Error(`${name}: ${r.status}`);
			return r.arrayBuffer();
		};
		const [model, feats, classes] = await Promise.all([get(MODEL), get(REF), get(REF_CLASSES)]);
		const session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] });
		const classify: Classify = async (ink, n) => {
			const out = await session.run({ ink: new ort.Tensor('float32', ink, [n, 1, CROP, CROP]) });
			const probs = out.probs.data as Float32Array;
			const f = out.feats.data as Float32Array;
			if (probs.length !== n * CLASSES || f.length !== n * FEAT) throw new Error('the network answered the wrong shape');
			return { probs, feats: f };
		};
		return { classify, ref: { feats: halves(feats), classes: new Uint8Array(classes) } };
	})();
	loading.catch(() => {
		loading = null;
	});
	return loading;
}

/** A staff box this many times as tall as the page's shortest is a grand staff: measured, a voice staff's box is 0.024 to 0.026 of the page and the piano's 0.086 to 0.088. */
const GRAND_STAFF = 2;

/**
 * The voice's staves on a page: the boxes nearest the notes and rests of the
 * first part, the part Ilya sings from (`first-part.ts`), and
 * never a box of the piano (QUEUE row 226). Where the voice rests, homr may
 * read a page as one part, and its first part is then the piano: a box much
 * taller than the page's shortest is a grand staff and is left out, and
 * where every box is alike and the first part is on two staves, the page is the
 * piano alone and has no voice staff.
 */
export function voiceBoxes(musicXml: string, staves: readonly StaffBoxLike[], height: number): number[] {
	const part = firstPartText(musicXml);
	const held = new Set<number>();
	for (const note of part.match(NOTES) ?? []) {
		const at = placeOf(note);
		if (!at) continue;
		let best = -1;
		let bestD = Infinity;
		staves.forEach((b, i) => {
			const d = Math.abs(b.cy * height - at.y);
			if (d < bestD) {
				bestD = d;
				best = i;
			}
		});
		if (best >= 0) held.add(best);
	}
	const shortest = Math.min(...staves.map((b) => b.h));
	const voice = [...held].filter((i) => staves[i].h < GRAND_STAFF * shortest);
	const pianoAlone = /<staves>\s*[2-9]\s*<\/staves>/.test(part) && staves.every((b) => b.h < GRAND_STAFF * shortest);
	return pianoAlone ? [] : voice.sort((a, b) => staves[a].cy - staves[b].cy);
}

/**
 * Where homr ends one bar and begins the next on a staff: from the last note or rest of the one to the first of the other, in page
 * pixels, for each two bars in a row that both stand on it. Notes are the staff's within four spaces of it, as in `barOfWindow`.
 */
export function barGaps(musicXml: string, st: Staff): [number, number][] {
	const part = firstPartText(musicXml);
	const L = linesAt(st, (st.x0 + st.x1) / 2);
	const out: [number, number][] = [];
	let last: number | null = null;
	for (const bar of part.match(MEASURES) ?? []) {
		const xs = (bar.match(NOTES) ?? []).flatMap((n) => {
			const at = placeOf(n);
			return at && at.y >= L[0] - 4 * st.space && at.y <= L[4] + 4 * st.space ? [at.x] : [];
		});
		if (xs.length > 0 && last !== null && Math.min(...xs) > last) out.push([last, Math.min(...xs)]);
		last = xs.length > 0 ? Math.max(...xs) : null;
	}
	return out;
}

/** One window read: where, and what it states or why not. A courtesy place states nothing new, by rule, and is not read. */
export interface WindowRead {
	window: MetreWindow;
	verdict: Verdict;
	courtesy: boolean;
	/** How many staves under the voice's print the same signature at the same place, where any was asked (`stavesUnder`). */
	prints?: number;
}

/**
 * The staves under a voice staff in its own system, at most `n`: homr's boxes down to the next voice staff, a grand staff's box as its two staves.
 * A time signature is printed on every staff of a system at one place, so these say again what the voice's staff says (2026-12-25).
 */
export function stavesUnder(i: number, voice: readonly number[], staves: readonly StaffBoxLike[], n = 2): StaffBoxLike[] {
	const shortest = Math.min(...staves.map((b) => b.h));
	const next = Math.min(Infinity, ...voice.filter((v) => staves[v].cy > staves[i].cy).map((v) => staves[v].cy));
	return staves
		.filter((b) => b.cy > staves[i].cy && b.cy < next)
		.sort((a, b) => a.cy - b.cy)
		.flatMap((b) => {
			if (b.h < GRAND_STAFF * shortest) return [b];
			const h = staves[i].h;
			return [{ ...b, cy: b.cy - (b.h - h) / 2, h }, { ...b, cy: b.cy + (b.h - h) / 2, h }];
		})
		.slice(0, n);
}

/** What the nine readings of one window state, each signature with how many of them state it. */
export function votes(readings: readonly Reading[], settings: MetreSettings): Map<string, number> {
	const out = new Map<string, number>();
	for (const r of readings) {
		const lab = state(candidates(r), settings.cut, settings.centre)?.lab;
		if (lab) out.set(lab, (out.get(lab) ?? 0) + 1);
	}
	return out;
}

/** The fewest of its nine readings by which a staff under the voice's bears out a signature that the voice's own staff states. JUDGEMENT. */
const BEARS_OUT = 5;
/** Where the voice's staff alone states nothing: the fewest on each of the three staves, and on the three together (of 27). JUDGEMENT. */
const EACH_STAFF = 4;
const ALL_STAVES = 14;

/** A window that only the nine together can state (`decide`): settled by the first reading that states nothing. */
export const allOrNothing = (settings: MetreSettings) => (r: Reading) => state(candidates(r), settings.cut, settings.centre) === null;

/**
 * A window that three staves may state together (`sharedSign`): settled once fewer than `EACH_STAFF` of its readings can still state a signature.
 * It is settled too where the plain reading shows no mark at all, sure or unsure: of 1,222 windows on 76 pages, 1,116 showed none, and no other
 * reading of any of those stated a signature (2026-12-26). This takes a page's looks from nine a window to about two.
 */
export const mayBeShared = (settings: MetreSettings) => {
	let stated = 0;
	return (r: Reading, left: number) => {
		const seen = candidates(r);
		if (state(seen, settings.cut, settings.centre)) stated++;
		return (left === READINGS.length - 1 && seen.length === 0) || stated + left < EACH_STAFF;
	};
};

/** How many of these staves bear `lab` out. None does where any reading of any of them states another signature. */
export function printsOf(under: readonly ReadonlyMap<string, number>[], lab: string): number {
	if (under.some((v) => [...v.keys()].some((k) => k !== lab))) return 0;
	return under.filter((v) => (v.get(lab) ?? 0) >= BEARS_OUT).length;
}

/** The one signature that the voice's staff and the two under it all show, though none may be sure of it alone; null where there is none. */
export function sharedSign(staves: readonly ReadonlyMap<string, number>[]): string | null {
	if (staves.length !== 3) return null;
	const labs = new Set(staves.flatMap((v) => [...v.keys()]));
	if (labs.size !== 1) return null;
	const [lab] = labs;
	const counts = staves.map((v) => v.get(lab) ?? 0);
	return counts.every((n) => n >= EACH_STAFF) && counts.reduce((a, b) => a + b, 0) >= ALL_STAVES ? lab : null;
}

/** The window of another staff that stands under this one: the same stretch of the page, carried along its tilt. */
function windowUnder(w: MetreWindow, staff: Staff): MetreWindow {
	const x = (w.x0 + w.x1) / 2;
	const [a, b] = [linesBeyond(w.staff, x), linesBeyond(staff, x)];
	const slope = (linesBeyond(w.staff, x + 4 * w.staff.space)[2] - linesBeyond(w.staff, x - 4 * w.staff.space)[2]) / (8 * w.staff.space);
	const shift = Math.round((b[2] - a[2]) * slope);
	return { ...w, staff, x0: w.x0 - shift, x1: w.x1 - shift };
}

/** A window after a bar line ends this many spaces after it (`windowsOf`), and a key signature can push the time signature beyond that. */
const KEY_ROOM = 6;
/** The widest a window past a key change goes: seven naturals or flats and the signature after them. JUDGEMENT. */
const KEY_REACH = 14;

/**
 * The same window carried on to the bar's first note, where homr set that note far enough from the bar line for a key signature to stand
 * between them; null where there is no such room. The time signature stands after a new key signature, out of the plain window's reach
 * (2026-12-25: a 4/4 after three flats). What it shows counts only where both staves under the voice print it too.
 */
export function pastKeyChange(w: MetreWindow, gaps: readonly (readonly [number, number])[]): MetreWindow | null {
	if (w.kind !== 'bar') return null;
	const sp = w.staff.space;
	const gap = gaps.find(([a, b]) => a < w.x0 && w.x0 < b);
	if (!gap || gap[1] - w.x0 < KEY_ROOM * sp) return null;
	return { ...w, x1: Math.trunc(Math.min(gap[1], w.x0 + KEY_REACH * sp, w.staff.x1)) };
}

/**
 * Every window of the voice staves on one page, read. A voice box whose staff
 * lines are not found (`unfound`), and a staff much smaller than the page's
 * others (`small`), are counted apart and not read. `atWork` is called before each window: a full page can take minutes on a slow phone.
 */
export async function readPageMetres(
	page: GreyPage,
	musicXml: string,
	staves: readonly StaffBoxLike[],
	net: MetreNet,
	settings: MetreSettings = METRE_SETTINGS,
	atWork: () => void = () => {},
): Promise<{ reads: WindowRead[]; unfound: number; small: number }> {
	const reads: WindowRead[] = [];
	let unfound = 0;
	let small = 0;
	const found: [number, Staff][] = [];
	const ink = inkLevels(page, staves);
	const voice = voiceBoxes(musicXml, staves, page.height);
	for (const i of voice) {
		const st = staffIn(page, staves[i], ink);
		if (st) found.push([i, st]);
		else unfound++;
	}
	// A staff much smaller than the page's others is an excerpt or an ossia (a
	// footnote's variant in Sunless 5), not the song's voice: left out, as
	// round 4's clean_staves left it out.
	const usual = found.map(([, st]) => st.space).sort((a, b) => a - b)[Math.floor(found.length / 2)] ?? 0;
	for (const [i, st] of found) {
		if (st.space < 0.8 * usual) {
			small++;
			continue;
		}
		const { band, y0, k } = bandOf(page, st, ink.pale);
		let under: { staff: Staff; band: GreyPage; y0: number; k: number }[] | null = null;
		const gaps = barGaps(musicXml, st);
		const underneath = () =>
			(under ??= stavesUnder(i, voice, staves).flatMap((b) => {
				const staff = staffIn(page, b, ink);
				return staff ? [{ staff, ...bandOf(page, staff, ink.pale) }] : [];
			}));
		const votesUnder = async (w: MetreWindow, settled?: () => ReturnType<typeof mayBeShared>) => {
			const out: Map<string, number>[] = [];
			for (const u of underneath()) {
				const place = placesOf(windowUnder(w, u.staff), u.y0, u.k);
				if (place.xs.length > 0) out.push(votes(await readWindow(u.band, place.xs, place.seats, net.classify, settled?.()), settings));
			}
			return out;
		};
		for (const w of windowsOf(page, st, i, ink, gaps)) {
			atWork();
			const { xs, seats, lines } = placesOf(w, y0, k);
			if (xs.length === 0) continue;
			// What stands there is said again at the next staff's start, and the join takes nothing from it (`proposalsOf`), so it is not read.
			if (isCourtesyPlace(w)) {
				reads.push({ window: w, verdict: { lab: null, why: "a courtesy signature's place" }, courtesy: true });
				continue;
			}
			const readings = await readWindow(band, xs, seats, net.classify, mayBeShared(settings));
			const verdict = decide(readings, band, lines, settings, net.ref);
			const past = verdict.lab !== null ? null : pastKeyChange(w, gaps);
			if (past) {
				const place = placesOf(past, y0, k);
				const seen = decide(await readWindow(band, place.xs, place.seats, net.classify, allOrNothing(settings)), band, place.lines, settings, net.ref);
				if (seen.lab !== null && printsOf(await votesUnder(past), seen.lab) === 2) {
					reads.push({ window: w, verdict: seen, courtesy: false, prints: 2 });
					continue;
				}
			}
			// Asked only where the voice's staff states a signature, or states it often enough for `sharedSign`, and nowhere else.
			const own = votes(readings, settings);
			if (verdict.lab === null && Math.max(0, ...own.values()) < EACH_STAFF) {
				reads.push({ window: w, verdict, courtesy: false });
				continue;
			}
			const said = [own, ...(await votesUnder(w, verdict.lab === null ? () => mayBeShared(settings) : undefined))];
			const lab = verdict.lab ?? sharedSign(said);
			reads.push({ window: w, verdict: lab === null ? verdict : { lab }, courtesy: false, prints: lab === null ? 0 : verdict.lab === null ? said.length - 1 : printsOf(said.slice(1), lab) });
		}
	}
	return { reads, unfound, small };
}
