/**
 * The wait for the reader, as numbers and words (`brief-code-wait-on-the-paper_r1_2026-10-07.md`; lane 147,
 * `brief-code-shared-progress-line_r2_2026-12-14.md`).
 *
 * Pure: no DOM, no timers, no store. `reading-wait.svelte.ts` holds the state
 * and the timers; `ReadingWait.svelte` and `WaitBar.svelte` draw it. Everything
 * a test needs to decide is here. The state holds stage ids and numbers, never
 * words, so a language switch mid-wait changes every line (N.167).
 *
 * WHERE THE FILL COMES FROM (lane 147). Every page is an equal span. Inside a
 * page, homr-web's stages count by their measured share of a page's time on
 * the recorded read (`recorded-events_2026-12-14.json`, 2-page scan, desktop
 * CPU): segment 0.43, detect 0.02, staff 0.55; dewarp, xml, and ocr take no
 * share (dewarp and xml last 0.03 s, ocr is off). On page 1, a first-time
 * download takes `DOWNLOAD_SHARE` of the page, by bytes. On the last page,
 * a closing span of about `CLOSING` of the whole is filled as that page's
 * words and metre settle, then the join; earlier pages' words and metre run
 * while the next page reads, so they are no wait. The fill only rises.
 */
import type { OmrProgress } from './homr-reader';
import { fill } from '$lib/phrasing';
import { t, tv, type Language } from '$lib/i18n';
import type { TabId } from '$lib/destinations';
import type { LinePart } from '$lib/components/progress-line';
import { DOWNLOAD_STEP_MAX } from './model-bytes';

/** The step under way, named on the line under the bar. */
export type WaitStep = 'download' | 'staves' | 'staff' | 'words' | 'metre';
type Tail = 'words' | 'metre';

/** The measured share of a page's time per homr-web stage (see the head of this file). */
export const STAGE_SHARE = { segment: 0.43, detect: 0.02, staff: 0.55 } as const;
/** Page 1's share for a first-time download, by bytes. The network sets the real time; this keeps the bar moving while bytes do. */
export const DOWNLOAD_SHARE = 0.1;
/** The closing span after the last page's notes, as a share of the whole (the recording's tail was 6 percent of the read). */
export const CLOSING = 0.06;
/** Up to this many pages each page is a named part; past it, one track with ticks (Dann 2026-12-14 05:46 UTC). */
export const MAX_NAMED_PAGES = 6;

/** One pass over the pages: what has been counted on the page being read. */
interface PassState {
	/** The page this pass is on, 1-based, 0 before its first event. */
	at: number;
	segment: number;
	detect: number;
	staff: number;
	/** The last page's xml has been written: only the closing span is left. */
	notesDone: boolean;
	/** Bytes over the read's total, once a download has been seen on page 1. */
	bytes: number;
	downloaded: boolean;
	/** The last page's words and metre: started and settled. */
	tails: Partial<Record<Tail, 'pending' | 'settled'>>;
	/** The highest fill this pass has reached, 0 to 1. */
	fill: number;
}

/** What the singer is told. `preparing`: no page has started; the models may be downloading. */
export interface WaitState {
	phase: 'preparing' | 'reading';
	/** 1-based, 0 before the first page starts. Never falls. */
	page: number;
	pages: number;
	/** 0 to 1: the filled part of the line. Never falls. */
	fill: number;
	step: WaitStep | null;
	/** "Reading staff {k} of {n}". */
	staff: number;
	staves: number;
	/** Bytes of the score reader, while they move; null otherwise. */
	bytes: { done: number; total: number } | null;
	/** A step that cannot be counted is running: one staff's model call, or the closing words and metre. */
	pulse: boolean;
	/** The fill when a WebAssembly retry began; the second pass fills the rest. */
	held: number;
	pass: PassState;
	/** The last `models` count on `modelsPage`, to tell a download chunk from a cache hit. */
	modelsDone: number;
	modelsPage: number;
}

const PASS_START: PassState = { at: 0, segment: 0, detect: 0, staff: 0, notesDone: false, bytes: 0, downloaded: false, tails: {}, fill: 0 };

export const WAIT_START: WaitState = {
	phase: 'preparing',
	page: 0,
	pages: 0,
	fill: 0,
	step: null,
	staff: 0,
	staves: 0,
	bytes: null,
	pulse: false,
	held: 0,
	pass: PASS_START,
	modelsDone: 0,
	modelsPage: 0,
};

/** The read must still be going this long after it began before anything is drawn. */
export const SHOW_AFTER_MS = 1000;
/** On success the complete line is held this long, then faded over `FADE_MS`. */
export const HOLD_MS = 600;
export const FADE_MS = 300;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ratio = (p: OmrProgress) => (p.total > 0 ? clamp01(p.done / p.total) : 0);

/** How far this pass is through the whole read, 0 to 1. */
function passFill(s: PassState, pages: number): number {
	if (s.at < 1 || pages < 1) return 0;
	let within = s.notesDone ? 1 : STAGE_SHARE.segment * s.segment + STAGE_SHARE.detect * s.detect + STAGE_SHARE.staff * s.staff;
	if (s.at === 1 && s.downloaded) within = DOWNLOAD_SHARE * s.bytes + (1 - DOWNLOAD_SHARE) * within;
	if (s.at === pages) {
		const share = Math.min(0.3, CLOSING * pages);
		const tails = Object.values(s.tails);
		// The join after the words and metre is the closing span's last piece; `completeWait` fills it.
		const closing = tails.filter((v) => v === 'settled').length / (tails.length + 1);
		within = (1 - share) * within + share * (s.notesDone ? closing : 0);
	}
	return clamp01((s.at - 1 + within) / pages);
}

/** The step line's step while the last page's words and metre settle. */
function tailStep(tails: PassState['tails']): WaitStep | null {
	if (tails.words === 'pending') return 'words';
	if (tails.metre === 'pending') return 'metre';
	return null;
}

/**
 * The next state for one `onProgress` call. The fill only rises: a stage
 * that restarts holds the line where it was. The second pass on WebAssembly
 * (`homr-reader.ts`) announces itself with a `retry` stage, and it fills what
 * is left from where the first pass held. The page number holds too, so the
 * line and the bar's current part agree.
 */
export function advanceWait(prev: WaitState, p: OmrProgress): WaitState {
	if (p.stage === 'retry') {
		return { ...prev, held: prev.fill, pass: PASS_START, step: null, pulse: false, bytes: null, modelsDone: 0, modelsPage: 0 };
	}
	if (p.pages < 1 || p.page < 1) return prev;
	const pages = Math.max(prev.pages, p.pages);
	let pass = prev.pass;
	// A new page starts its stages from nothing; a page the pass has left is never counted again.
	if (p.page > pass.at) pass = { ...PASS_START, at: p.page, fill: pass.fill, downloaded: pass.downloaded, bytes: pass.bytes };
	const here = p.page === pass.at;
	let { step, staff, staves, bytes, pulse, modelsDone, modelsPage } = prev;
	let phase = prev.phase;
	let page = prev.page;

	if (p.stage === 'models') {
		const last = modelsPage === p.page ? modelsDone : 0;
		const stepUp = p.done - last;
		modelsDone = p.done;
		modelsPage = p.page;
		if (stepUp > 0 && stepUp < DOWNLOAD_STEP_MAX) {
			// Bytes are moving: name the download and show them. A cache hit sets a whole model at once and draws nothing.
			bytes = { done: p.done, total: p.total };
			step = 'download';
			pulse = false;
			if (here && pass.at === 1) pass = { ...pass, downloaded: true, bytes: Math.max(pass.bytes, ratio(p)) };
		}
	} else if (p.stage === 'words' || p.stage === 'metre') {
		// Only the last page's words and metre are a wait: earlier pages' settle while the next page reads.
		if (p.page === pages && here) {
			const tails = { ...pass.tails, [p.stage]: p.done >= p.total ? 'settled' : 'pending' } as PassState['tails'];
			pass = { ...pass, tails };
			step = tailStep(tails) ?? step;
			pulse = tailStep(tails) !== null;
		}
	} else {
		phase = 'reading';
		page = Math.max(page, p.page);
		bytes = null;
		if (here) {
			const r = ratio(p);
			if (p.stage === 'segment') pass = { ...pass, segment: Math.max(pass.segment, r) };
			if (p.stage === 'detect') pass = { ...pass, detect: Math.max(pass.detect, r) };
			if (p.stage === 'staff') pass = { ...pass, staff: Math.max(pass.staff, r) };
			if (p.stage === 'xml' && p.done >= p.total && p.page === pages) pass = { ...pass, notesDone: true };
		}
		if (p.stage === 'segment' || p.stage === 'detect') {
			step = 'staves';
			pulse = false;
		} else if (p.stage === 'dewarp') {
			// homr-web reports a staff's dewarp just before its model call, which reports nothing until it ends.
			step = 'staff';
			staff = p.done;
			staves = p.total;
			pulse = true;
		} else if (p.stage === 'staff') {
			step = 'staff';
			staff = p.done;
			staves = p.total;
			pulse = false;
		} else if (p.stage === 'xml') {
			pulse = false;
		}
	}
	const pf = Math.max(pass.fill, passFill(pass, pages));
	pass = { ...pass, fill: pf };
	const fill = Math.max(prev.fill, prev.held + (1 - prev.held) * pf);
	return { ...prev, phase, page, pages, fill, step, staff, staves, bytes, pulse, pass, modelsDone, modelsPage };
}

/** The state when every page is read: the line is complete. */
export function completeWait(prev: WaitState): WaitState {
	return { ...prev, fill: 1, pulse: false };
}

/** "Reading your score · page 2 of 3", in the language now, or null before the first page. */
export function readingLine(s: WaitState, language: Language): string | null {
	if (s.phase !== 'reading') return null;
	return fill(t('wait.reading', language), { page: s.page, pages: s.pages });
}

/** The line for the Paper's squircle and the drawer's echo: the preparing text until a page starts. */
export function waitLine(s: WaitState, language: Language): string {
	return readingLine(s, language) ?? t('upload.status.preparingReader', language);
}

/** Megabytes in the language's own figures: one decimal under 10, whole above (FR: a comma for the decimal). */
export function megabytes(bytes: number, language: Language): string {
	const mb = bytes / 1_000_000;
	return new Intl.NumberFormat(language === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: mb < 10 ? 1 : 0 }).format(mb);
}

/** The step under way, in words, or null where there is none to name. */
export function stepLine(s: WaitState, language: Language): string | null {
	switch (s.step) {
		case 'download':
			return s.bytes ? tv('wait.step.download', language, { done: megabytes(s.bytes.done, language), total: megabytes(s.bytes.total, language) }) : null;
		case 'staves':
			return t('wait.step.staves', language);
		case 'staff':
			return s.staff > 0 ? tv('wait.step.staff', language, { k: s.staff, n: s.staves }) : null;
		case 'words':
			return t('wait.step.words', language);
		case 'metre':
			return t('wait.step.metre', language);
		default:
			return null;
	}
}

/**
 * The line's parts and placement for a score read. Before the first page: one plain track with no labels. Up to six pages: one part per page,
 * "Page 1". From seven: one track with a tick at each page's edge, and the reading line above names the page.
 */
export function waitParts(s: WaitState, language: Language): { parts: LinePart[]; ticks: number[] } {
	if (s.phase !== 'reading' || s.pages < 1) return { parts: [{ id: 'all', label: '', weight: 1 }], ticks: [] };
	if (s.pages <= MAX_NAMED_PAGES) {
		return { parts: Array.from({ length: s.pages }, (_, i) => ({ id: `page-${i + 1}`, label: tv('wait.part.page', language, { n: i + 1 }), weight: 1 })), ticks: [] };
	}
	return { parts: [{ id: 'all', label: '', weight: 1 }], ticks: Array.from({ length: s.pages - 1 }, (_, i) => (i + 1) / s.pages) };
}

/** The tab's own wash (its band at 20 percent over white) and label ink (`app.css`), for the three documents; null elsewhere. */
export function waitColours(tab: TabId): { fill: string; ink: string } | null {
	switch (tab) {
		case 'text':
			return { fill: 'var(--sage-wash)', ink: 'var(--sage-ink)' };
		case 'markup':
			return { fill: 'var(--lavender-wash)', ink: 'var(--lavender-ink)' };
		case 'insights':
			return { fill: 'var(--rose-wash)', ink: 'var(--rose-ink)' };
		default:
			return null;
	}
}

/** The line's hue on each document, matching its squircle; sage on the drawer. */
export function waitTone(tab: TabId | null): 'sage' | 'lavender' | 'rose' {
	return tab === 'markup' ? 'lavender' : tab === 'insights' ? 'rose' : 'sage';
}
