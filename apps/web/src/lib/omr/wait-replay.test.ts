/**
 * Lane 147: the recorded read replayed through `advanceWait` (`fixtures/recorded-read-2026-12-14.json`: a 2-page scanned PDF, fresh browser
 * profile, local build of Shane f0301215, headless Chromium, desktop CPU, WebAssembly; copied from the project's
 * progress-bar/recorded-events_2026-12-14.json).
 *
 * THE FIXTURE'S DERIVATION. The recording carries no `page`/`pages`, its `models` events are thinned to one per 5 MB, and words and metre are
 * log lines with no start. So: page = 1 up to and including the first `xml` (78.67 s), then 2; pages = 2. `models` totals are the bytes a
 * WebAssembly read fetches (`model-bytes.ts`), as `homr-reader.ts` reports them, not homr-web's 189,231,827. Each page's words and metre start
 * (0 of 1) at that page's `xml` 1/1, where `homr-reader.ts` starts them, and settle (1 of 1) at the time of their log line ("[omr] underlay:"
 * for words, "[omr] metre:" for metre). The read completes at the "[omr] homr read" line (160.25 s).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { advanceWait, completeWait, WAIT_START, type WaitState } from './wait';
import { WASM_READ_BYTES } from './model-bytes';
import type { OmrProgress } from './homr-reader';

interface Recorded {
	t: number;
	stage?: string;
	done?: number | boolean;
	total?: number;
	log?: string;
}

export interface Frame {
	t: number;
	state: WaitState;
}

/** The recording as `OmrProgress` calls, with their times; null marks completion. */
export function derive(events: readonly Recorded[]): { t: number; p: OmrProgress | null }[] {
	const out: { t: number; p: OmrProgress | null }[] = [];
	let page = 1;
	let xmlsSeen = 0;
	let wordsPage = 1;
	let metrePage = 1;
	for (const e of events) {
		if (e.stage) {
			const total = e.stage === 'models' ? WASM_READ_BYTES : (e.total as number);
			const done = e.stage === 'models' ? Math.min(e.done as number, WASM_READ_BYTES) : (e.done as number);
			out.push({ t: e.t, p: { page, pages: 2, stage: e.stage as OmrProgress['stage'], done, total } });
			if (e.stage === 'xml' && done === 1) {
				out.push({ t: e.t, p: { page, pages: 2, stage: 'metre', done: 0, total: 1 } });
				out.push({ t: e.t, p: { page, pages: 2, stage: 'words', done: 0, total: 1 } });
				xmlsSeen++;
				if (xmlsSeen === 1) page = 2;
			}
		} else if (e.log?.startsWith('[omr] underlay:')) {
			out.push({ t: e.t, p: { page: wordsPage++, pages: 2, stage: 'words', done: 1, total: 1 } });
		} else if (e.log?.startsWith('[omr] metre:')) {
			out.push({ t: e.t, p: { page: metrePage++, pages: 2, stage: 'metre', done: 1, total: 1 } });
		} else if (e.log?.startsWith('[omr] homr read')) {
			out.push({ t: e.t, p: null });
		}
	}
	return out;
}

export function replay(events: readonly Recorded[]): Frame[] {
	let s = WAIT_START;
	const frames: Frame[] = [{ t: 0, state: s }];
	for (const { t, p } of derive(events)) {
		s = p ? advanceWait(s, p) : completeWait(s);
		frames.push({ t, state: s });
	}
	return frames;
}

const recorded: Recorded[] = JSON.parse(readFileSync(new URL('./fixtures/recorded-read-2026-12-14.json', import.meta.url), 'utf8')).events;

describe('the recorded read, replayed', () => {
	const frames = replay(recorded);
	const end = frames[frames.length - 1];

	it('never falls', () => {
		for (let i = 1; i < frames.length; i++) expect(frames[i].state.fill).toBeGreaterThanOrEqual(frames[i - 1].state.fill);
	});

	it('reaches one only at completion', () => {
		expect(end.t).toBeCloseTo(160.25);
		expect(end.state.fill).toBe(1);
		expect(frames.slice(0, -1).every((f) => f.state.fill < 1)).toBe(true);
	});

	it('never stands still longer than 12 s once the first event arrives', () => {
		let last = frames[1].t;
		let longest = 0;
		for (let i = 2; i < frames.length; i++) {
			if (frames[i].state.fill > frames[i - 1].state.fill) {
				longest = Math.max(longest, frames[i].t - last);
				last = frames[i].t;
			}
		}
		expect(longest).toBeLessThanOrEqual(12);
	});

	it('names words or metre only after the last page\'s notes are written', () => {
		const lastXml = 151.21;
		for (const f of frames) if (f.state.step === 'words' || f.state.step === 'metre') expect(f.t).toBeGreaterThanOrEqual(lastXml);
		expect(frames.some((f) => f.state.step === 'words')).toBe(true);
		expect(frames.some((f) => f.state.step === 'metre')).toBe(true);
	});

	it('tracks elapsed time within about 15 percent', () => {
		const total = end.t;
		const worst = Math.max(...frames.slice(1).map((f) => Math.abs(f.state.fill - f.t / total)));
		expect(worst).toBeLessThanOrEqual(0.15);
	});
});
