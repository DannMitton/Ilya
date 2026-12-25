/**
 * The staves under the voice's, asked for the same time signature (2026-12-25, `metre-model.ts`): which staves they are, what they
 * bear out, and where the join lets them speak over the sums (`printedOnEveryStaff`, `metre-witness.ts`).
 */
import { describe, expect, it } from 'vitest';
import { joinPages } from '../join-pages';
import { pastKeyChange, printsOf, sharedSign, stavesUnder } from './metre-model';
import { barFacts, labelOf, printedOnEveryStaff, type MetreSeen } from './metre-witness';
import type { MetreWindow } from './metre-windows';

const box = (cy: number, h = 0.025) => ({ index: 0, cx: 0.5, cy, w: 0.9, h });
const said = (v: Record<string, number>) => new Map(Object.entries(v));

describe('stavesUnder', () => {
	it('takes a grand staff under the voice as its two staves, and stops at the next voice staff', () => {
		const staves = [box(0.1), box(0.18, 0.085), box(0.35), box(0.43, 0.085)];
		const under = stavesUnder(0, [0, 2], staves);
		expect(under.map((b) => Number(b.cy.toFixed(3)))).toEqual([0.15, 0.21]);
		expect(under.every((b) => b.h === 0.025)).toBe(true);
	});

	it('takes at most two staves, the nearest first, whatever order the boxes come in', () => {
		expect(stavesUnder(1, [1], [box(0.3), box(0.1), box(0.2), box(0.4)]).map((b) => b.cy)).toEqual([0.2, 0.3]);
	});

	it('finds none under a voice staff that stands alone', () => {
		expect(stavesUnder(0, [0, 1], [box(0.1), box(0.2)])).toEqual([]);
	});
});

describe('what the staves under say', () => {
	it('counts a staff that reads the same signature in most of its nine readings', () => {
		expect(printsOf([said({ '5/4': 9 }), said({ '5/4': 5 })], '5/4')).toBe(2);
		expect(printsOf([said({ '5/4': 9 }), said({ '5/4': 4 })], '5/4')).toBe(1);
	});

	it('counts none where any reading of either staff states another signature', () => {
		expect(printsOf([said({ '5/4': 9 }), said({ '5/4': 8, '3/4': 1 })], '5/4')).toBe(0);
	});

	it('finds the one signature that three staves show together, each unsure of it alone', () => {
		expect(sharedSign([said({ '10/4': 4 }), said({ '10/4': 5 }), said({ '10/4': 5 })])).toBe('10/4');
	});

	it('finds none with a staff too few, a weak staff, a weak sum, or two signatures', () => {
		expect(sharedSign([said({ '10/4': 9 }), said({ '10/4': 9 })])).toBeNull();
		expect(sharedSign([said({ '10/4': 3 }), said({ '10/4': 9 }), said({ '10/4': 9 })])).toBeNull();
		expect(sharedSign([said({ '10/4': 4 }), said({ '10/4': 4 }), said({ '10/4': 5 })])).toBeNull();
		expect(sharedSign([said({ '10/4': 8 }), said({ '10/4': 9 }), said({ '10/4': 8, '1/4': 1 })])).toBeNull();
		expect(sharedSign([said({}), said({}), said({})])).toBeNull();
	});
});

const note = (x: number) => `<note><!-- imgpos: ${x}, 100 --><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><voice>1</voice><type>quarter</type></note>`;
const bar = (k: number, beats: number, attrs = '') =>
	`<measure number="${k + 1}">${attrs ? `<attributes>${attrs}</attributes>` : ''}${Array.from({ length: beats }, (_, i) => note(100 * k + 20 + 12 * i)).join('')}</measure>`;
const div = '<divisions>1</divisions>';
const homr44 = `${div}<time><beats>4</beats><beat-type>4</beat-type></time>`;
const page = (bars: string[]) =>
	`<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${bars.join('')}</part></score-partwise>`;
const seen = (k: number, lab: string, prints?: number): MetreSeen => ({ x0: 100 * k, top: 80, bottom: 120, space: 10, lab, why: null, courtesy: false, start: false, ...(prints === undefined ? {} : { prints }) });
const times = (xml: string) => [...xml.matchAll(/<measure number="(\d+)">(?:(?!<\/measure>)[\s\S])*?(<time[^>]*>[\s\S]*?<\/time>)/g)].map((m) => [Number(m[1]), labelOf(m[2])]);

describe('printedOnEveryStaff', () => {
	it('speaks over one misread bar, and only with both staves under the voice', () => {
		const bars = barFacts([bar(0, 4, div), bar(1, 5)]);
		expect(printedOnEveryStaff(bars, [0, 1], '5/4', 2)?.stated).toBe(true);
		expect(printedOnEveryStaff(bars, [0, 1], '5/4', 1)).toBeNull();
		expect(printedOnEveryStaff(bars, [0, 1], '5/4', 0)).toBeNull();
	});

	it('gives way where three bars or more all agree on another length', () => {
		const bars = barFacts([bar(0, 4, div), bar(1, 3), bar(2, 3), bar(3, 3), bar(4, 4)]);
		expect(printedOnEveryStaff(bars, [1, 2, 3], '5/4', 2)).toBeNull();
		expect(printedOnEveryStaff(bars, [1, 2], '5/4', 2)?.stated).toBe(true);
	});

	it('states in the joined song a one-bar 5/4 whose notes were misread, where all three staves print it', () => {
		const pages = [page([bar(0, 4, homr44), bar(1, 4), bar(2, 4), bar(3, 4), bar(4, 4)])];
		const back = seen(3, '4/4', 2);
		expect(times(joinPages(pages, undefined, { pages: [[seen(2, '5/4'), back]] }))).toEqual([[1, '4/4'], [4, '4/4']]);
		expect(times(joinPages(pages, undefined, { pages: [[seen(2, '5/4', 2), back]] }))).toEqual([[1, '4/4'], [3, '5/4'], [4, '4/4']]);
	});
});

describe('pastKeyChange', () => {
	const staff = { space: 10, x0: 0, x1: 1000 } as MetreWindow['staff'];
	const w: MetreWindow = { staff, box: 0, kind: 'bar', x0: 300, x1: 345 };

	it('carries the window on to the first note, where a key signature has room before it', () => {
		expect(pastKeyChange(w, [[100, 150], [280, 390]])).toEqual({ ...w, x1: 390 });
	});

	it('goes no further than fourteen spaces, nor past the staff', () => {
		expect(pastKeyChange(w, [[280, 600]])?.x1).toBe(440);
		expect(pastKeyChange({ ...w, x0: 900, x1: 945 }, [[880, 1200]])?.x1).toBe(1000);
	});

	it('looks no further where the first note stands close, where no note is known, or at a system start', () => {
		expect(pastKeyChange(w, [[280, 355]])).toBeNull();
		expect(pastKeyChange(w, [])).toBeNull();
		expect(pastKeyChange({ ...w, kind: 'start' }, [[280, 390]])).toBeNull();
	});
});
