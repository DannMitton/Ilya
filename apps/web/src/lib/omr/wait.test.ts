/**
 * The wait for the reader: the fill, the line, and the colours. Expected values are written out by hand from the brief.
 * Reads `app.css` as text, for the ratified colours.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { advanceWait, completeWait, megabytes, readingLine, stepLine, waitLine, waitParts, WAIT_START } from './wait';
import { waitColours } from '$lib/components/wait-colours';
import type { OmrProgress } from './homr-reader';

const p = (page: number, pages: number, stage: string, done: number, total: number) =>
	({ page, pages, stage, done, total }) as OmrProgress;

describe('the fill', () => {
	it('stays empty and preparing while cached models load', () => {
		// A cache hit sets a whole model at once (a step of 57 MB): no download is drawn and nothing fills.
		const s = advanceWait(WAIT_START, p(1, 3, 'models', 57_311_361, 157_482_318));
		expect(s).toMatchObject({ phase: 'preparing', page: 0, fill: 0, bytes: null, step: null });
	});

	it('counts every notes stage by its measured share of the page', () => {
		let s = advanceWait(WAIT_START, p(1, 4, 'segment', 24, 48));
		expect(s).toMatchObject({ phase: 'reading', page: 1, pages: 4, step: 'staves' });
		expect(s.fill).toBeCloseTo((0.43 * 0.5) / 4);
		s = advanceWait(s, p(1, 4, 'detect', 1, 1));
		expect(s.fill).toBeCloseTo((0.43 * 0.5 + 0.02) / 4);
		s = advanceWait(s, p(1, 4, 'staff', 2, 4));
		expect(s.fill).toBeCloseTo((0.43 * 0.5 + 0.02 + 0.55 * 0.5) / 4);
		s = advanceWait(s, p(3, 4, 'segment', 0, 48));
		expect(s).toMatchObject({ page: 3, fill: 0.5 });
	});

	it('names the staff whose model call is running, and pulses only then', () => {
		let s = advanceWait(WAIT_START, p(1, 2, 'dewarp', 3, 6));
		expect(s).toMatchObject({ step: 'staff', staff: 3, staves: 6, pulse: true });
		s = advanceWait(s, p(1, 2, 'staff', 3, 6));
		expect(s.pulse).toBe(false);
	});

	// Changed in lane 147: the second pass on WebAssembly now announces itself (`retry`) and fills what is left, where before the bar held
	// still for the whole second pass. The page number still holds, so the line and the bar's current part agree.
	it('keeps rising through the WebAssembly retry, from where the first pass held', () => {
		let s = advanceWait(WAIT_START, p(3, 3, 'staff', 4, 4));
		const held = s.fill;
		s = advanceWait(s, p(0, 3, 'retry', 0, 0));
		expect(s.fill).toBe(held);
		s = advanceWait(s, p(1, 3, 'models', 0, 157_482_318));
		s = advanceWait(s, p(1, 3, 'staff', 1, 4));
		expect(s.fill).toBeGreaterThan(held);
		expect(s.fill).toBeCloseTo(held + (1 - held) * ((0.55 * 0.25) / 3));
		expect(s).toMatchObject({ page: 3, pages: 3 });
		const later = advanceWait(s, p(2, 3, 'segment', 0, 48));
		expect(later.fill).toBeGreaterThan(s.fill);
	});

	it('holds when a stage restarts without a retry', () => {
		let t = advanceWait(WAIT_START, p(2, 3, 'staff', 2, 4));
		const before = t.fill;
		t = advanceWait(t, p(1, 3, 'segment', 0, 4));
		expect(t.fill).toBe(before);
		expect(t.page).toBe(2);
	});

	it('tolerates a total of zero and completes to one', () => {
		const s = advanceWait(WAIT_START, p(1, 2, 'staff', 0, 0));
		expect(s.fill).toBe(0);
		expect(completeWait(s).fill).toBe(1);
	});
});

describe('the download', () => {
	it('shows bytes only while they move, and folds them into page 1', () => {
		let s = advanceWait(WAIT_START, p(1, 2, 'models', 65_536, 157_482_318));
		expect(s).toMatchObject({ step: 'download', phase: 'preparing', bytes: { done: 65_536, total: 157_482_318 } });
		s = advanceWait(s, p(1, 2, 'models', 57_311_361, 157_482_318));
		// A 57 MB step is a cache hit, not bytes moving: the line keeps the last download figures.
		expect(s.bytes?.done).toBe(65_536);
		s = advanceWait(s, p(1, 2, 'models', 57_311_361 + 1_000_000, 157_482_318));
		expect(s.fill).toBeCloseTo((0.1 * (58_311_361 / 157_482_318)) / 2);
		expect(stepLine(s, 'en')).toBe('Downloading the score reader · 58 of 157\u00a0MB');
		expect(stepLine(s, 'fr')).toBe('Téléchargement du lecteur de partitions · 58\u00a0Mo sur 157\u00a0Mo');
		s = advanceWait(s, p(1, 2, 'segment', 8, 48));
		expect(s.bytes).toBeNull();
		expect(s.step).toBe('staves');
	});

	it('writes megabytes in the language: one decimal under ten', () => {
		expect(megabytes(4_250_000, 'en')).toBe('4.3');
		expect(megabytes(4_250_000, 'fr')).toBe('4,3');
		expect(megabytes(157_482_318, 'fr')).toBe('157');
	});
});

describe('the parts', () => {
	const reading = (pages: number) => advanceWait(WAIT_START, p(1, pages, 'segment', 0, 48));
	it('is one plain track before the first page', () => {
		expect(waitParts(WAIT_START, 'en')).toEqual({ parts: [{ id: 'all', label: '', weight: 1 }], ticks: [] });
	});
	it('names pages up to six, and ticks a single track from seven', () => {
		expect(waitParts(reading(1), 'en').parts.map((x) => x.label)).toEqual(['Page 1']);
		expect(waitParts(reading(6), 'fr').parts.map((x) => x.label)).toEqual(['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 6']);
		const seven = waitParts(reading(7), 'en');
		expect(seven.parts).toHaveLength(1);
		expect(seven.ticks).toHaveLength(6);
		const ten = waitParts(reading(10), 'en');
		expect(ten.parts).toHaveLength(1);
		expect(ten.ticks[0]).toBeCloseTo(0.1);
		expect(ten.ticks).toHaveLength(9);
	});
});

describe('the line follows the language (N.167)', () => {
	const s = advanceWait(WAIT_START, p(2, 3, 'staff', 0, 4));
	it('is the reading line once a page has started, in each language, from the same state', () => {
		expect(readingLine(s, 'en')).toBe('Reading your score · page 2 of 3');
		expect(readingLine(s, 'fr')).toBe('Lecture de votre partition · page 2 sur 3');
	});
	it('is the preparing text before the first page, in each language', () => {
		expect(readingLine(WAIT_START, 'en')).toBeNull();
		expect(waitLine(WAIT_START, 'en')).toMatch(/^Ilya is reading the notes from your page. The first time/);
		expect(waitLine(WAIT_START, 'fr')).toMatch(/^Ilya lit les notes/);
	});
});

describe('the colours', () => {
	it('are each document\'s own desk tint and label ink', () => {
		expect(waitColours('text')).toEqual({ fill: 'var(--sage-wash)', ink: 'var(--sage-ink)' });
		expect(waitColours('markup')).toEqual({ fill: 'var(--lavender-wash)', ink: 'var(--lavender-ink)' });
		expect(waitColours('insights')).toEqual({ fill: 'var(--rose-wash)', ink: 'var(--rose-ink)' });
	});
	it('draw nothing on Learn or Guide', () => {
		expect(waitColours('learn')).toBeNull();
		expect(waitColours('guide')).toBeNull();
	});
});

describe('the wait squircle\'s wash (QUEUE row 46)', () => {
	const css = readFileSync(new URL('../../app.css', import.meta.url), 'utf8');
	const token = (name: string) => css.match(new RegExp(`--${name}:\\s*#([0-9A-Fa-f]{6})`))![1].toUpperCase();

	// Re-pinned 2026-11-01 (row 165): the ratified palette (Dann 2026-10-30 16:22) is not on the
	// old "20 percent over white" arithmetic, so the washes and desks are pinned as the literals he approved.
	it('is each family\'s ratified wash, and the desk is the ratified desk', () => {
		expect(['sage', 'lavender', 'rose'].map((f) => token(`${f}-wash`))).toEqual(['ECF0EA', 'F1EDF5', 'F3EDEE']);
		expect(['sage', 'lavender', 'rose'].map((f) => token(`${f}-desk`))).toEqual(['D8E2D6', 'E2DAEB', 'E7DADD']);
	});
});
