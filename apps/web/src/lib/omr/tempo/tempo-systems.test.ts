/** Systems and bars from homr's answer, on a drawn page of two systems, a voice over a grand staff. */
import { describe, expect, it } from 'vitest';
import type { GreyPage } from '../grey-page';
import type { StaffBoxLike } from '../staff-geometry';
import type { Found } from './tempo-list';
import { marksOnPage, onePerMoment, tempoMarks, type MetronomeMark } from './tempo-marks';
import { placeMark, placesOnPage } from './tempo-systems';

const W = 1000;
const H = 1000;
const SP = 10;
/** The staves' top lines: a voice, then the piano's two, in each system. */
const TOPS = [100, 200, 270, 500, 600, 670];
const BAR = 500;

const page: GreyPage = { width: W, height: H, data: new Uint8Array(W * H).fill(255) };
const ink = (x: number, y: number, w: number, h: number) => {
	for (let yy = y; yy < y + h; yy++) page.data.fill(0, yy * W + x, yy * W + x + w);
};
for (const top of TOPS) {
	for (let k = 0; k < 5; k++) ink(100, top + k * SP, 800, 1);
	ink(BAR, top, 2, 4 * SP + 1);
}
const box = (top: number, height: number, index: number): StaffBoxLike => ({ cx: 0.5, cy: (top + height / 2) / H, w: 0.8, h: height / H, index });
const boxes = [box(100, 40, 0), box(200, 110, 1), box(500, 40, 2), box(600, 110, 3)];

/** homr's places are in a page twice the size. */
const note = (x: number, y: number, staff?: number) => `<note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration>${staff ? `<staff>${staff}</staff>` : ''}<!-- imgpos: ${2 * x}, ${2 * y} --></note>`;
const rest = `<note><rest/><duration>4</duration><!-- imgpos: 1200, 250 --></note>`;
const bars = (all: string[]) => all.map((b, i) => `<measure number="${i + 1}">${b}</measure>`).join('');
const xml = `<score-partwise><part-list/><part id="P1">${bars([rest, note(560, 120) + note(700, 120), note(200, 520) + note(400, 520), note(560, 520)])}</part><part id="P2">${bars([
	note(200, 220, 1) + note(420, 290, 2),
	note(540, 220, 1) + note(700, 290, 2),
	note(200, 620, 1) + note(400, 690, 2),
	note(540, 620, 1),
])}</part></score-partwise>`;

const found = (text: string, x: number, y: number, kind: Found['kind'] = 'steady'): Found => ({ kind, text, raw: text, words: text.toLowerCase().replace(/\./g, '').split(' '), off: 0, size: 1, cut: false, conf: 90, unsure: false, x0: x, x1: x + 60, y0: y, y1: y + 10 });
const places = placesOnPage(page, xml, boxes, 0.5)!;
const at = (m: Found) => {
	const p = placeMark(m, places);
	return p && [p.system, p.over, p.bar];
};

describe('the systems of a page', () => {
	it('are two, of three staves each, with a bar line in each', () => {
		expect(places.systems.map((s) => [s.staves.length, s.first])).toEqual([[3, 0], [3, 2]]);
		for (const s of places.systems) {
			expect(s.begins).toHaveLength(1);
			expect(Math.abs(s.begins[0] - BAR)).toBeLessThan(3);
		}
	});

	it('are null where homr gave no staff', () => {
		expect(placesOnPage(page, xml, [], 0.5)).toBeNull();
	});
});

describe('where a mark belongs', () => {
	it('is the system under it, and the bar it begins in', () => {
		expect(at(found('Andante', 110, 70))).toEqual([0, 0, 0]);
		expect(at(found('Andante', 600, 70))).toEqual([0, 0, 1]);
		expect(at(found('a tempo', 600, 470, 'back'))).toEqual([1, 0, 3]);
	});

	it('is the bar after a bar line it begins just short of', () => {
		expect(at(found('a tempo', 480, 470, 'back'))).toEqual([1, 0, 3]);
		expect(at(found('a tempo', 440, 470, 'back'))).toEqual([1, 0, 2]);
	});

	it('is between the staves too, for a word scores put there, and nowhere for one that is sung', () => {
		expect(at(found('rit.', 300, 250, 'turn'))).toEqual([0, 2, 0]);
		expect(at(found('lent', 300, 170))).toBeNull();
	});

	it('is nowhere for a bare « rit » among the sung words, or for a word under the last system', () => {
		expect(at(found('rit', 300, 145, 'turn'))).toBeNull();
		expect(at(found('rit.', 300, 145, 'turn'))).toEqual([0, 1, 0]);
		expect(at(found('Andante', 300, 800))).toBeNull();
	});
});

describe('one mark for each moment', () => {
	const word = (text: string, x: number, y: number, conf = 90) => ({ text, conf, x0: x, y0: y, x1: x + 10 * text.length, y1: y + 10 });

	it('keeps one reading of one place, the one with more words', () => {
		expect(marksOnPage([[word('Andante', 110, 70)], [word('Andante', 110, 70), word('mosso', 190, 70)]], places).map((m) => m.text)).toEqual(['Andante mosso']);
	});

	it('takes a word the reader was unsure of only where both looks give it', () => {
		const unsure = word('Lento', 110, 70, 5);
		expect(marksOnPage([[unsure]], places)).toEqual([]);
		expect(marksOnPage([[unsure], [{ ...unsure }]], places).map((m) => m.text)).toEqual(['Lento']);
		expect(marksOnPage([[unsure], [word('Lento', 600, 70, 5)]], places)).toEqual([]);
	});

	it('makes one of a tempo printed over the voice and again over the piano', () => {
		const both = marksOnPage([[word('rit.', 600, 70)], [word('poco', 580, 180), word('rit.', 625, 180)]], places);
		expect(both).toHaveLength(2);
		expect(onePerMoment(both, SP).map((m) => m.text)).toEqual(['poco rit.']);
	});

	it('takes a metronome mark from either staff, and none where the two differ', () => {
		const of = (over: MetronomeMark | undefined, under: MetronomeMark | undefined) => {
			const both = marksOnPage([[word('Andante', 110, 70)], [word('Andante', 110, 180)]], places);
			return onePerMoment(both.map((m) => ({ ...m, metronome: m.place.over === 0 ? over : under })), SP).map((m) => m.metronome);
		};
		const at = (perMinute: number): MetronomeMark => ({ note: { unit: 'quarter', dots: 0 }, perMinute });
		expect(of('unread', at(84))).toEqual([at(84)]);
		expect(of(at(84), undefined)).toEqual([at(84)]);
		expect(of(at(84), at(84))).toEqual([at(84)]);
		expect(of(at(84), at(34))).toEqual(['unread']);
		expect(of(undefined, undefined)).toEqual([undefined]);
	});

	it('goes before the note it stands over, and never after the bar', () => {
		const marks = tempoMarks(marksOnPage([[word('Andante', 110, 70)], [word('rit.', 690, 70)], [word('a', 850, 470), word('tempo', 865, 470)]], places), places, xml, 0.5);
		expect(marks.map((m) => [m.text, m.bar, m.note])).toEqual([['Andante', 0, 0], ['rit.', 1, 1], ['a tempo', 3, 0]]);
	});
});
