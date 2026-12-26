/** Bars put right by their beams (`beam-count.ts`, `beamed-bar.ts`), each after the real bar its test names: Mussorgsky, «Где ты, звёздочка?», bars 5 and 6. */
import { describe, expect, it } from 'vitest';
import { countBeams, type BeamCount } from './beam-count';
import { nestedTriplet, valuesByBeams } from './beamed-bar';
import { lengthOf } from './misread-bar';
import type { PageReading } from './triplets';

/** Forty-eight divisions to the quarter. */
const LEN: Record<string, number> = { quarter: 48, eighth: 24, '16th': 12, '32nd': 6, '64th': 3 };
const FULL = 192;
const note = (type: string, rest = false) => `<note>${rest ? '<rest/>' : '<pitch><step>C</step><octave>5</octave></pitch>'}<duration>${LEN[type]}</duration><type>${type}</type></note>`;
const beams = (...pairs: [number | null, number | null][]): BeamCount[] => pairs.map(([left, right]) => ({ left, right }));
const page = (over: Partial<PageReading>): PageReading => ({ numbers: [], centres: [], ...over }) as PageReading;
const typesOf = (bar: readonly string[]) => bar.map((t) => /<type>([^<]*)/.exec(t)?.[1]);

describe('countBeams', () => {
	/** A page 200 by 200, staff space 10: stems down from heads at y 60 to y 120, and beams 6 thick, 8 apart, hung from the foot. */
	const drawn = (stems: number[], between: number[]) => {
		const [width, height] = [200, 200];
		const data = new Uint8Array(width * height).fill(255);
		const fill = (x0: number, x1: number, y0: number, y1: number) => {
			for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data[y * width + x] = 0;
		};
		for (const x of stems) {
			fill(x, x + 2, 60, 120);
			fill(x, x + 12, 55, 65);
		}
		between.forEach((n, i) => {
			for (let k = 0; k < n; k++) fill(stems[i], stems[i + 1], 114 - 9 * k, 120 - 9 * k);
		});
		return countBeams({ data, width, height }, stems.map((x) => ({ x: x + 6, y: 60 })), 10);
	};

	it('counts four, three, and two beams between four notes', () => {
		expect(drawn([20, 60, 100, 140], [4, 3, 2])).toEqual(beams([null, 4], [4, 3], [3, 2], [2, null]));
	});

	it('counts none between notes that share no beam, and gives no answer beside a rest', () => {
		expect(drawn([20, 60], [0])).toEqual(beams([null, 0], [0, null]));
		const white = { data: new Uint8Array(100 * 100).fill(255), width: 100, height: 100 };
		expect(countBeams(white, [{ x: 30, y: 50 }, null], 10)).toEqual(beams([null, null], [null, null]));
	});
});

describe('values the beams state (bar 6)', () => {
	const read = ['quarter', 'eighth', '64th', '64th', '64th', '64th', 'eighth', 'eighth'].map((t) => note(t));
	const bar = [...read, note('eighth', true), note('eighth')];
	const counted = beams([null, 0], [0, 0], [0, 4], [4, 3], [3, 2], [2, 0], [0, 0], [0, null], [null, null], [null, null]);

	it('writes a thirty-second and a sixteenth for two of the four sixty-fourths', () => {
		expect(lengthOf(bar)).toBe(FULL - 12);
		const out = valuesByBeams(bar, page({ beams: counted }), FULL);
		expect(typesOf(out!)).toEqual(['quarter', 'eighth', '64th', '64th', '32nd', '16th', 'eighth', 'eighth', 'eighth', 'eighth']);
		expect(lengthOf(out!)).toBe(FULL);
	});

	it('changes nothing where the bar would not then be full, or no beams were counted', () => {
		expect(valuesByBeams(bar, page({ beams: counted }), FULL + 12)).toBeNull();
		expect(valuesByBeams(bar, page({}), FULL)).toBeNull();
		expect(valuesByBeams(bar, null, FULL)).toBeNull();
	});
});

describe('a triplet inside a triplet (bar 5)', () => {
	const bar = [note('quarter'), ...Array.from({ length: 7 }, () => note('16th')), note('eighth'), note('eighth'), ...Array.from({ length: 4 }, () => note('16th'))];
	const counted = beams([null, 0], [0, 2], [2, 1], [1, 2], [2, 2], [2, 1], [1, 2], [2, 0], [0, null], [null, null], [null, 2], [2, 0], [0, 2], [2, null]);

	it('writes seven sixteenths as a triplet of eighths with a triplet in its middle, and the bar is full', () => {
		const out = nestedTriplet(bar, page({ nestedAt: [4], beams: counted }), FULL, 48)!;
		expect(lengthOf(out.children)).toBe((FULL * out.divisions!) / 48);
		const notes = out.children.filter((t) => t.startsWith('<note'));
		const under = notes.map((t) => /<actual-notes>(\d+)<\/actual-notes><normal-notes>(\d+)/.exec(t)?.slice(1).join(':') ?? '');
		expect(under).toEqual(['', '3:2', '3:2', '9:4', '9:4', '9:4', '3:2', '3:2', '', '', '', '', '', '']);
		expect(notes[1]).toContain('<normal-type>eighth</normal-type>');
		expect(notes[4]).toContain('<tuplet-number>3</tuplet-number>');
	});

	it('is refused where no second mark was seen, where the inner beam runs on, and where the bar would not be full', () => {
		expect(nestedTriplet(bar, page({ nestedAt: [], beams: counted }), FULL, 48)).toBeNull();
		const unbroken = counted.map((b, i) => (i > 1 && i < 7 ? { left: 2, right: 2 } : b));
		expect(nestedTriplet(bar, page({ nestedAt: [4], beams: unbroken }), FULL, 48)).toBeNull();
		expect(nestedTriplet(bar.slice(1), page({ nestedAt: [3], beams: counted.slice(1) }), FULL, 48)).toBeNull();
	});
});
