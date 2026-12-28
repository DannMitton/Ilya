/**
 * page-fit.test.ts: Text's pages are cut from measured heights (step 7, part 1), and never overrun their window.
 *
 * The measurements are synthetic here (the browser side is `e2e/pages-without-gaps.test.ts`), so every case is a pure
 * function of numbers: Letter and A4, a footer of one legend row and of two, many short lines, lines that wrap past
 * what the old seven-words-a-row estimate said, and a long poem that reaches Text as one line. It replaces
 * `text-pages.test.ts` (row 79), whose cases that still hold are kept below.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOOTER_FALLBACK, HEADER_HEIGHTS_AT_LETTER, PAGE_SIZES, pageFrame } from './page-config';
import {
	contentHeight,
	displayedWords,
	ESTIMATED_WORDS_PER_ROW,
	estimateMetrics,
	FALLBACK_FIT,
	fitRows,
	pieceKey,
	slicePages,
	type FitMetrics,
	type PieceMetrics,
} from './page-fit';
import { ROW_GAP } from './stack-layout';
import type { LineData, WordStackData } from './types';
import { withoutComments } from './source-files.support';

const word = (lineIndex: number, wordIndex: number, extra: Partial<WordStackData> = {}): WordStackData =>
	({ cyrillic: 'слово', cleanWord: 'слово', lineIndex, wordIndex, isProclitic: false, ...extra }) as unknown as WordStackData;
const line = (n: number, words: number): LineData => ({ lineNumber: n, words: Array.from({ length: words }, (_, i) => word(n, i)) });
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

/** A drawn row without a translation: three steps of 19 px, with nothing below it (measured in the browser, 2026-12-28). */
const FIT: FitMetrics = { rowBox: 57, overhang: 0, padTop: 4 };

/** The content window for a page: the sheet less its header and the footer's reserve, as `Paper.svelte` computes it with `pageFrame` (lane 80: no floor, `HEADER_GAP` on both sides). */
function windowFor(size: 'letter' | 'a4', header: number, footer: number): number {
	const frame = pageFrame(header, footer);
	return PAGE_SIZES[size].height - frame.top - frame.bottom;
}
/** The 127 px title header these cases were measured with (the desk, 2026-11-03); TEXT's own title header measures 105 (`HEADER_HEIGHTS_AT_LETTER`, 2026-11-21), and the cases do not depend on which. */
const TITLE = 127;
const SUB = HEADER_HEIGHTS_AT_LETTER.subsequent;
/** A footer with no legend, with one legend row (the desk's 90 px), and with two (about 110 px, inference). */
const FOOTERS = { none: FOOTER_FALLBACK, one: 90, two: 110 } as const;

/** Metrics a line of `perRow` words a row would have, with each row `FIT.rowBox` high; the first row is as wide as the rest. */
function uniform(perRow: number) {
	return (l: LineData): PieceMetrics => {
		const n = displayedWords(l).length;
		const rows = Math.max(1, Math.ceil(n / perRow));
		return { rows, rowStarts: Array.from({ length: rows }, (_, i) => i * perRow), height: rows * FIT.rowBox };
	};
}

/** Slice with a full set of measurements, so `unmeasured` is empty and the cut is exact. */
function sliceMeasured(lines: LineData[], metrics: (l: LineData) => PieceMetrics, win: (i: number) => number, fit = FIT) {
	// Measure every piece the slicer asks about, until it asks about none (a tail is a new piece).
	const known = new Map<string, PieceMetrics>();
	let out = slicePages({ lines, metricsOf: (k) => known.get(k), windowOf: win, fit });
	for (let n = 0; out.unmeasured.length > 0; n++) {
		expect(n, 'the measure and slice loop did not settle').toBeLessThan(8);
		for (const piece of out.unmeasured) known.set(pieceKey(piece), metrics(piece));
		out = slicePages({ lines, metricsOf: (k) => known.get(k), windowOf: win, fit });
	}
	return out.pages;
}

/** Every page fits its window by the numbers it was cut from, and no page but the last stands half empty. */
function expectFit(pages: ReturnType<typeof sliceMeasured>, win: (i: number) => number, metrics: (l: LineData) => PieceMetrics, fit = FIT) {
	pages.forEach((p, i) => {
		const sum = p.lines.reduce((t, l) => t + metrics(l).height, 0);
		const rows = p.lines.reduce((t, l) => t + metrics(l).rows, 0);
		expect(rows, `page ${i + 1} rows`).toBeLessThanOrEqual(p.capacity);
		// computed here by hand (rows, the gaps between them, the 4 px padding, the overhang), not by the function under test
		const needed = sum + (rows - 1) * p.gap + 4 + fit.overhang;
		expect(needed, `page ${i + 1} overruns its window`).toBeLessThanOrEqual(win(i));
	});
}

describe('fitRows: as many whole rows as the window holds, 17 px apart (Dann 2026-12-28)', () => {
	it('never needs more than the window, and never leaves room for another row', () => {
		for (let w = 300; w <= 1100; w += 0.5) {
			const { rows, gap } = fitRows(w, FIT);
			expect(gap).toBe(ROW_GAP);
			expect(rows * 57 + (rows - 1) * 17 + 4, `window ${w}`).toBeLessThanOrEqual(w);
			expect((rows + 1) * 57 + rows * 17 + 4, `window ${w}`).toBeGreaterThan(w);
		}
	});

	it('Letter: a poem with no translation keeps ten rows on page 1 and eleven on a later page, with a legend or without', () => {
		const page1 = HEADER_HEIGHTS_AT_LETTER.title;
		// 86 px: the plain footer and one row of legend, as the browser draws them (2026-12-28)
		expect(fitRows(windowFor('letter', page1, 86), FIT).rows).toBe(10);
		expect(fitRows(windowFor('letter', page1, FOOTERS.none), FIT).rows).toBe(10);
		expect(fitRows(windowFor('letter', SUB, 86), FIT).rows).toBe(11);
		expect(fitRows(windowFor('letter', SUB, FOOTERS.none), FIT).rows).toBe(11);
	});

	it('Letter: eight lines that each hold a translation fit page 1 under a legend, which is what sets the gap at 17', () => {
		const page1 = windowFor('letter', HEADER_HEIGHTS_AT_LETTER.title, 86);
		expect(contentHeight(8 * 76, 8, ROW_GAP, FIT)).toBeLessThanOrEqual(page1);
		expect(contentHeight(8 * 76, 8, ROW_GAP + 1, FIT)).toBeGreaterThan(page1);
	});

	it('uses the drawn row before the first measurement', () => {
		expect(FALLBACK_FIT).toEqual({ rowBox: 57, overhang: 0, padTop: 4 });
	});
});

describe('the translations on the page (Dann, 2026-12-28)', () => {
	const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
	const many = (extra: (i: number) => Partial<LineData>) => Array.from({ length: 24 }, (_, i) => ({ ...line(i, 4), ...extra(i) }));
	const onPages = (lines: LineData[]) => sliceMeasured(lines, uniform(7), win).map((p) => p.lines.map((l) => l.lineNumber));

	it('two lines that share a translation stay on one page', () => {
		const first = onPages(many(() => ({})))[0].length;
		const pages = onPages(many((i) => (i === first - 1 ? { joinsNext: true } : { translation: 'a line' })));
		expect(pages[0]).toHaveLength(first - 1);
		expect(pages[1].slice(0, 2)).toEqual([first - 1, first]);
	});

	it('three or more may part, so no page stands half empty for them', () => {
		const first = onPages(many(() => ({})))[0].length;
		const pages = onPages(many((i) => (i >= first - 2 && i <= first ? { joinsNext: true } : { translation: 'a line' })));
		expect(pages[0]).toHaveLength(first);
	});

	it('a cut line carries its translation at its end, once', () => {
		const pages = sliceMeasured([{ ...line(0, 95), translation: 'a long line' }], uniform(8), win);
		expect(pages.length).toBeGreaterThan(1);
		expect(pages.flatMap((p) => p.lines.map((l) => l.translation))).toEqual([...pages.slice(1).map(() => undefined), 'a long line']);
	});
});

describe('slicePages: many short lines, on every sheet and every footer', () => {
	for (const size of ['letter', 'a4'] as const) {
		for (const [name, footer] of Object.entries(FOOTERS)) {
			it(`${size}, footer ${name} (${footer} px): 40 one-row lines never overrun, and every page but the last is full`, () => {
				const win = (i: number) => windowFor(size, i === 0 ? TITLE : SUB, footer);
				const lines = Array.from({ length: 40 }, (_, i) => line(i, 4));
				const metrics = uniform(ESTIMATED_WORDS_PER_ROW);
				const pages = sliceMeasured(lines, metrics, win);
				expectFit(pages, win, metrics);
				expect(pages.flatMap((p) => p.lines.map((l) => l.lineNumber))).toEqual(lines.map((l) => l.lineNumber));
				pages.slice(0, -1).forEach((p, i) => expect(p.lines.length, `page ${i + 1} is full`).toBe(p.capacity));
				// no page but the last is more than 15 percent empty (`PRODUCT.md` rule 2)
				pages.slice(0, -1).forEach((p, i) => {
					const empty = win(i) - contentHeight(p.lines.length * FIT.rowBox, p.lines.length, p.gap, FIT);
					expect(empty / win(i), `page ${i + 1}`).toBeLessThanOrEqual(0.15);
				});
			});
		}
	}

	it('a legend that grows the footer shrinks every page’s window, and the rows with it, without moving a line off the slice', () => {
		const lines = Array.from({ length: 25 }, (_, i) => line(i, 3));
		const metrics = uniform(7);
		const rowsOn = (footer: number) => sliceMeasured(lines, metrics, (i) => windowFor('letter', i === 0 ? TITLE : SUB, footer), FIT).map((p) => p.lines.length);
		const plain = rowsOn(0);
		const legend = rowsOn(90);
		expect(plain.reduce((a, b) => a + b)).toBe(25);
		expect(legend.reduce((a, b) => a + b)).toBe(25);
		expect(legend[0]).toBeLessThanOrEqual(plain[0]);
		expect(Math.max(...legend)).toBeLessThanOrEqual(11);
	});

	it('is a function of its input: the same lines, measurements, and windows give the same pages, and the windows do not read the pages', () => {
		const lines = Array.from({ length: 30 }, (_, i) => line(i, 3 + (i % 9)));
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const a = sliceMeasured(lines, uniform(7), win);
		const b = sliceMeasured(lines, uniform(7), win);
		expect(a.map((p) => p.lines.map(pieceKey))).toEqual(b.map((p) => p.lines.map(pieceKey)));
	});
});

describe('slicePages: wrapping lines, which the seven-words-a-row estimate counted as one row', () => {
	it('counts the rows the browser wrapped, not the words: seven long words that wrap to three rows cost three', () => {
		const long = line(0, 7);
		const m = (l: LineData): PieceMetrics => (l === long ? { rows: 3, rowStarts: [0, 3, 5], height: 3 * FIT.rowBox } : uniform(7)(l));
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const lines = [long, ...Array.from({ length: 12 }, (_, i) => line(i + 1, 3))];
		const pages = sliceMeasured(lines, m, win);
		// nine rows on page 1: the wrapped line (3) and six one-row lines, not the seven the estimate would take
		expect(pages[0].lines.map((l) => l.lineNumber)).toEqual([0, 1, 2, 3, 4, 5, 6]);
		expectFit(pages, win, m);
		// the estimate alone would have counted it as one row (the blind spot this fix closes)
		expect(estimateMetrics(long, FIT).rows).toBe(1);
	});

	it('wrapped rows cost their own gaps: a page of wrapped lines fits as the sum of its rows says', () => {
		const lines = Array.from({ length: 10 }, (_, i) => line(i, 14)); // two rows each
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const pages = sliceMeasured(lines, uniform(7), win);
		expectFit(pages, win, uniform(7));
		expect(pages.length).toBeGreaterThan(2);
	});

	it('rows taller than the fit assumed (75 px drawn, 57 assumed) cost rows by their measured height: the height decides, not the row count', () => {
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const m = (l: LineData): PieceMetrics => ({ ...uniform(7)(l), height: uniform(7)(l).rows * 75 });
		const pages = sliceMeasured(Array.from({ length: 20 }, (_, i) => line(i, 3)), m, win, FIT);
		expectFit(pages, win, m, FIT);
		expect(pages[0].capacity).toBe(9);
		expect(pages[0].lines.length).toBeLessThan(9); // nine rows would fit by count, not by height
	});

	it('counts the content window’s own 4 px padding: eight rows of 74.75 px fit by 2 px without it and overrun by 2 px with it', () => {
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90); // 719 px on page 1, gap 17
		const m = (l: LineData): PieceMetrics => ({ ...uniform(7)(l), height: uniform(7)(l).rows * 74.75 });
		const pages = sliceMeasured(Array.from({ length: 20 }, (_, i) => line(i, 3)), m, win, FIT);
		expectFit(pages, win, m, FIT); // hand-computed, padding included
		expect(pages[0].lines.length).toBe(7);
	});

	it('a taller row (a measured 70 px) leaves fewer rows on the page, never an overrun', () => {
		const fit = { ...FIT, rowBox: 70 };
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const m = (l: LineData): PieceMetrics => ({ ...uniform(7)(l), height: uniform(7)(l).rows * 70 });
		const pages = sliceMeasured(Array.from({ length: 20 }, (_, i) => line(i, 3)), m, win, fit);
		expectFit(pages, win, m, fit);
		expect(pages[0].capacity).toBeLessThan(9);
	});
});

describe('slicePages: cutting a line at the browser’s own wrap points (row 79, kept)', () => {
	it('a poem that arrives as one line of 95 words breaks across pages at measured rows, every page within its window', () => {
		const metrics = uniform(8);
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const pages = sliceMeasured([line(0, 95)], metrics, win);
		expect(pages.length).toBeGreaterThan(1);
		expectFit(pages, win, metrics);
		// every word printed once, in order
		expect(pages.flatMap((p) => p.lines.flatMap((l) => l.words.map((w) => w.wordIndex)))).toEqual(Array.from({ length: 95 }, (_, i) => i));
		// each part at least two rows
		for (const p of pages) for (const l of p.lines) if (l.words.length > 8) expect(metrics(l).rows).toBeGreaterThanOrEqual(2);
	});

	it('cuts where the line wrapped: the head ends at a measured row start', () => {
		const starts = [0, 6, 13, 19, 27, 33, 40, 47, 52, 60, 66, 71];
		const l = line(0, 75);
		const m = (p: LineData): PieceMetrics => {
			if (p.words.length === 75) return { rows: starts.length, rowStarts: starts, height: starts.length * FIT.rowBox };
			return uniform(7)(p);
		};
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const pages = sliceMeasured([line(1, 3), line(2, 3), l], m, win);
		const head = pages[0].lines[pages[0].lines.length - 1];
		expect(head.lineNumber).toBe(0);
		expect(starts).toContain(head.words.length);
	});

	it('leaves at least two rows on each page, or moves the line whole', () => {
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const lines = [...Array.from({ length: 8 }, (_, i) => line(i, 3)), line(8, 12)]; // 8 rows, then 2 rows: one left on page 1
		const pages = sliceMeasured(lines, uniform(7), win);
		expect(pages[0].lines.map((l) => l.lineNumber)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
		expect(pages[1].lines[0].lineNumber).toBe(8);
		expect(pages[1].lines[0].words).toHaveLength(12);
	});

	it('never ends a part on a proclitic, which leans on the word after it', () => {
		const words = Array.from({ length: 40 }, (_, i) => word(0, i, i === 13 ? { isProclitic: true } : {}));
		const l: LineData = { lineNumber: 0, words };
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const m = (p: LineData): PieceMetrics => (p.words.length === 40 ? { rows: 3, rowStarts: [0, 14, 27], height: 3 * FIT.rowBox } : uniform(7)(p));
		const pages = sliceMeasured([...Array.from({ length: 8 }, (_, i) => line(i + 1, 3)), l], m, win);
		const head = pages[0].lines[pages[0].lines.length - 1];
		if (head.lineNumber === 0) expect(head.words[head.words.length - 1].isProclitic).toBe(false);
	});

	it('a tail is measured as its own piece: its first row is wider, so it can wrap to fewer rows than were left', () => {
		const l = line(0, 60);
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const known = new Map<string, PieceMetrics>();
		known.set(pieceKey(l), { rows: 8, rowStarts: [0, 8, 16, 24, 32, 40, 48, 56], height: 8 * FIT.rowBox });
		for (let i = 1; i <= 7; i++) known.set(pieceKey(line(i, 3)), { rows: 1, rowStarts: [0], height: FIT.rowBox });
		const first = slicePages({ lines: [line(1, 3), line(2, 3), line(3, 3), line(4, 3), line(5, 3), l], metricsOf: (k) => known.get(k), windowOf: win, fit: FIT });
		// the head is cut at a measured row start; the tail was never measured, so it is asked for
		const tails = first.unmeasured.filter((u) => u.lineNumber === 0);
		expect(tails.length).toBeGreaterThan(0);
		expect(first.unmeasured.every((u) => !known.has(pieceKey(u)))).toBe(true);
		// measuring the tail with fewer rows than the estimate gives a slice that asks for nothing more
		for (const t of tails) known.set(pieceKey(t), { rows: 3, rowStarts: [0, 9, 20], height: 3 * FIT.rowBox });
		const second = slicePages({ lines: [line(1, 3), line(2, 3), line(3, 3), line(4, 3), line(5, 3), l], metricsOf: (k) => known.get(k), windowOf: win, fit: FIT });
		expect(second.unmeasured.filter((u) => u.lineNumber === 0 && !known.has(pieceKey(u)))).toEqual([]);
	});
});

describe('slicePages: the measuring loop settles', () => {
	/** A browser stand-in: lays words out at `perRow` a row, with the first row of a line one word wider than a continuation row. */
	const oracle = (perRow: number) => (l: LineData): PieceMetrics => {
		const n = displayedWords(l).length;
		const starts = [0];
		let at = perRow + 1;
		while (at < n) {
			starts.push(at);
			at += perRow;
		}
		return { rows: starts.length, rowStarts: starts, height: starts.length * FIT.rowBox };
	};

	it('measure, slice, measure ends in a few cycles and the result obeys the measurements it was cut from', () => {
		const lines = Array.from({ length: 14 }, (_, i) => line(i, 9 + ((i * 7) % 60)));
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const known = new Map<string, PieceMetrics>();
		let cycles = 0;
		let out = slicePages({ lines, metricsOf: (k) => known.get(k), windowOf: win, fit: FIT });
		while (out.unmeasured.length > 0) {
			cycles++;
			for (const piece of out.unmeasured) known.set(pieceKey(piece), oracle(8)(piece));
			out = slicePages({ lines, metricsOf: (k) => known.get(k), windowOf: win, fit: FIT });
			expect(cycles).toBeLessThanOrEqual(6);
		}
		expect(cycles).toBeGreaterThan(0);
		expectFit(out.pages, win, (l) => known.get(pieceKey(l)) ?? oracle(8)(l));
	});

	it('once nothing is unmeasured the slice is a fixed point: slicing again changes nothing', () => {
		const lines = Array.from({ length: 12 }, (_, i) => line(i, 5 + i * 4));
		const win = (i: number) => windowFor('letter', i === 0 ? TITLE : SUB, 90);
		const a = sliceMeasured(lines, oracle(8), win);
		const b = sliceMeasured(lines, oracle(8), win);
		expect(JSON.stringify(a)).toBe(JSON.stringify(b));
	});

	it('before any measurement it still slices, by the estimate, and lists every line as unmeasured', () => {
		const lines = Array.from({ length: 12 }, (_, i) => line(i, 4));
		const out = slicePages({ lines, metricsOf: () => undefined, windowOf: (i) => windowFor('letter', i === 0 ? TITLE : SUB, 90), fit: FALLBACK_FIT });
		expect(out.pages.length).toBeGreaterThan(0);
		expect(out.unmeasured.map((u) => u.lineNumber)).toEqual(lines.map((l) => l.lineNumber));
	});

	it('no lines is one empty page', () => {
		const out = slicePages({ lines: [], metricsOf: () => undefined, windowOf: () => 700, fit: FIT });
		expect(out.pages).toHaveLength(1);
		expect(out.pages[0].lines).toEqual([]);
		expect(out.unmeasured).toEqual([]);
	});
});

describe('the pages take the fit from the measurement, not from constants (a guard against restoring them)', () => {
	const paper = read('./components/Paper/Paper.svelte');
	const title = read('./components/Paper/TitlePage.svelte');
	const next = read('./components/Paper/SubsequentPage.svelte');
	const sheet = read('./components/Paper/VerseSheet.svelte');
	const config = read('./page-config.ts');

	it('the page components hold no footer constant, row constant, or fixed gap', () => {
		for (const [name, src] of [['TitlePage', title], ['SubsequentPage', next], ['VerseSheet', sheet]] as const) {
			expect(src, name).not.toContain('FOOTER_MAX_HEIGHT');
			expect(src, name).not.toContain('subsequentRowGap');
			expect(src, name).not.toContain('rowConfig');
			expect(src, name).not.toContain('onbudgetchange');
		}
	});

	it('Paper reserves the footer from one measurement over the whole document, with no floor: the plain footer measured stands in until it reports (lane 80)', () => {
		expect(paper).toContain('footerMeasured || FOOTER_FALLBACK');
		expect(withoutComments(paper)).not.toContain('FOOTER_MAX_HEIGHT');
		expect(paper).toContain('buildProvenanceLegend(lines, language, spotReconstitution, false, glossOverrides)');
		expect(paper).toContain('richterCredit={wholeCredit}');
		expect(paper).toContain('MAX_MEASURE_CYCLES');
		// the real footers are not what is measured: no page passes onheightchange to its footer
		expect(sheet).toContain('<PageFooter');
		for (const src of [title, next, sheet]) expect(src).not.toMatch(/<PageFooter[^>]*onheightchange/);
	});

	it('the estimate and its budget are gone from page-config, and the probe is never display: none', () => {
		for (const gone of ['LINES_PER_PAGE', 'WORDS_PER_ROW', 'rowsOf', 'sliceLinesToPages']) expect(config).not.toMatch(new RegExp(`export (const|function) ${gone}`));
		const probe = read('./components/Paper/TextFitProbe.svelte');
		const css = probe.slice(probe.indexOf('<style>'));
		const screenRules = css.slice(0, css.indexOf('@media print'));
		expect(screenRules).not.toMatch(/display:\s*none/);
		expect(probe).toContain('visibility: hidden');
		expect(probe).toContain('document.fonts?.ready');
	});

	it('the probe’s copy of a word carries no `data-word-index`, so a lookup by it never finds two (singer-paths found it)', () => {
		const probe = read('./components/Paper/TextFitProbe.svelte');
		const stack = read('./components/Paper/WordStack.svelte');
		const verse = read('./components/Paper/VerseLine.svelte');
		expect(probe).toMatch(/<VerseLine[^>]*\bprobe\b[^>]*\/>/);
		expect(verse).toContain('{probe}');
		expect(stack).toContain('data-word-index={probe ? undefined : wordKey(word.lineIndex, word.wordIndex)}');
		expect(probe).toContain('aria-hidden="true" inert');
	});

	it('the sheet every page is drawn on takes its window from `contentTop` and `contentBottom`, and its gap from the fit', () => {
		expect(sheet).toContain('--row-gap: {rowGap}px');
		expect(sheet).toContain('top: {contentTop}px; bottom: {contentBottom}px');
		for (const src of [title, next]) expect(src).toContain('<VerseSheet {...sheet}');
	});
});
