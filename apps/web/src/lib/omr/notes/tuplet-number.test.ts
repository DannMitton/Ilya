/**
 * The printed tuplet number, looked for on the page (`tuplet-number.ts`,
 * QUEUE row 54). The marks are real: each was cut by `numeralMarks` from Ilya's
 * own 400 dpi render of a page of an opened song, and is written here as
 * text, `#` for ink.
 */
import { describe, expect, it } from 'vitest';
import { isThree, lookOverNotes, readWord, shapeOf, type GreyPage, type Mark, type Word } from './tuplet-number';
import { unpack, type PackedTemplate } from './tuplet-digits';
import packed from './tuplet-digit-templates.json';
import { BRAVURA_1, BRAVURA_2, BRAVURA_5, BRAVURA_7 } from './tuplet-digits.test';

const TEMPLATES = unpack(packed as PackedTemplate[]);

/** a printed 3 under a sixteenth triplet, Gurilyov, «Раскаяние», bar 25 (Jurgenson, 1895): 32 by 40 pixels, staff space 28. */
const JURGENSON_3 = [
	'.......................##.......',
	'.................##########.....',
	'..............##############....',
	'............###########.#####...',
	'...........########.....######..',
	'..........########......#######.',
	'..........#######.......########',
	'.........########.......########',
	'.........#######........########',
	'.........#######........########',
	'.........######........#########',
	'.........######........#########',
	'...........###.........########.',
	'......................########..',
	'......................#######...',
	'.....................#######....',
	'....................######......',
	'..................#######.......',
	'..............###########.......',
	'.................##########.....',
	'.................##########.....',
	'.................##########.....',
	'.................##########.....',
	'.......#####################....',
	'.................##########.....',
	'..................#########.....',
	'....##...........##########.....',
	'...####.........###########.....',
	'.#######........##########......',
	'########........##########......',
	'########.......###########......',
	'########.......##########.......',
	'########.......#########........',
	'########......#########.........',
	'#######......##########.........',
	'######......##########..........',
	'.######....###########..........',
	'.####################...........',
	'..###############...............',
	'....###########.................',
];
/** a printed 3 over a half-note triplet, Mussorgsky, Sunless 3, bar 17 (IMSLP 113877): 41 by 47 pixels, staff space 30. */
const MUSSORGSKY_3 = [
	'..................###########............',
	'............###################..........',
	'...........#####################.........',
	'..........#######################........',
	'.........#########################.......',
	'........##########################.......',
	'........###########################......',
	'.......############################......',
	'.......############################......',
	'.......############################......',
	'.......############################......',
	'.......############################......',
	'........###########################......',
	'........###########################......',
	'.........##########################......',
	'..................################.......',
	'..................###############........',
	'.................################........',
	'...............#################.........',
	'............###################..........',
	'..........####################...........',
	'.........####################............',
	'.........####################............',
	'..........###################............',
	'...........##################............',
	'..............###############............',
	'..............###############............',
	'..............###############............',
	'..............################...........',
	'.######....###################...........',
	'###############################..........',
	'...........###################...........',
	'...........###################...........',
	'...........###################...........',
	'...........###################...........',
	'.........################################',
	'..........######################.........',
	'............#################............',
	'............#################............',
	'............################.............',
	'...........################..............',
	'...........###############...............',
	'..........###############................',
	'..........##############.................',
	'..........#############..................',
	'..........###########....................',
	'............########.....................',
];
/** a lyric letter, Varlamov, «Скажи, зачем?», bar 4: 34 by 31 pixels, staff space 29. */
const LETTER_K = [
	'...............#..................',
	'............#####..#############..',
	'..........######.....############.',
	'........######........############',
	'.......#######........#######..##.',
	'.......#######........#######.....',
	'......########........#######.....',
	'......########........#######.....',
	'......########........#######.....',
	'.......#######........#######.....',
	'........######........#######.....',
	'........#######.......#######.....',
	'.........#######......######......',
	'..........#######.....######......',
	'..........##########.#######......',
	'.......#####################......',
	'......######......##########......',
	'.....#######........########......',
	'....########........#########.....',
	'....########........#########.....',
	'....########........#########.....',
	'....########.........#######......',
	'...#########........########......',
	'...#########........########......',
	'...#########........########......',
	'....#######.........########......',
	'...#######..........########......',
	'#########...........#########.....',
	'#########...........###########...',
	'....................###########...',
	'.......................##.........',
];
/** a tuplet bracket's end with a stem, Mussorgsky, Sunless 2, bar 3: 25 by 50 pixels, staff space 29. */
const BRACKET_HOOK = [
	'....................##...',
	'...................####..',
	'..................#####..',
	'................#######..',
	'...###........#########..',
	'..#####......##########..',
	'.######################..',
	'#######################..',
	'########################.',
	'########################.',
	'########################.',
	'########################.',
	'########################.',
	'#########################',
	'.#######################.',
	'.######################..',
	'.######################..',
	'.######################..',
	'.######################..',
	'.######################..',
	'.######################..',
	'.##############...#####..',
	'.###########......#####..',
	'.#########.......######..',
	'.#######.........######..',
	'..#####..........######..',
	'.................######..',
	'.................######..',
	'.................######..',
	'.................######..',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................#####...',
	'.................####....',
	'.................####....',
	'.................####....',
	'.................####....',
	'.................####....',
	'.................####....',
	'.................####....',
	'.................#####...',
	'.................#####...',
	'..................###....',
];
/** the lyric letter у, Mussorgsky, Sunless 2, bar 6: 35 by 48 pixels, staff space 30. */
const LETTER_U = [
	'..###########.........############.',
	'.#############........#############',
	'###############......##############',
	'.##############......#############.',
	'..############........###########..',
	'....##########.........#########...',
	'.....#########..........#######....',
	'.....#########..........######.....',
	'......#########.........######.....',
	'......#########.........#####......',
	'......##########.......######......',
	'......###########.....#######......',
	'......############....#######......',
	'.......###########...########......',
	'.......###########...#########.....',
	'.......###########..##########.....',
	'........##########..#########......',
	'.........###################.......',
	'..........##################.......',
	'..........##################.......',
	'..........#################........',
	'...........###############.........',
	'............#############..........',
	'.............######..####..........',
	'..............###########..........',
	'..............###########..........',
	'..............###########..........',
	'...............#########...........',
	'...............#########...........',
	'...............########............',
	'...............########............',
	'..............########.............',
	'..............#######..............',
	'..............#######..............',
	'..............#######..............',
	'.............########..............',
	'.............#######...............',
	'.............#######...............',
	'............#######................',
	'...........########................',
	'.....##############................',
	'...################................',
	'...################................',
	'..################.................',
	'...##############..................',
	'...#############...................',
	'.....##########....................',
	'.......#######.....................',
];

const mark = (art: readonly string[]): Mark => {
	const h = art.length;
	const w = art[0].length;
	const mask = new Uint8Array(w * h);
	art.forEach((row, y) => [...row].forEach((c, x) => (mask[y * w + x] = c === '#' ? 1 : 0)));
	return { x0: 0, y0: 0, x1: w - 1, y1: h - 1, mask };
};
const reads = (art: readonly string[], space: number) => isThree(shapeOf(mark(art)), art.length / space);

describe('the shape of a printed 3', () => {
	it('reads the 3 of two engravings', () => {
		expect(reads(JURGENSON_3, 28)).toBe(true);
		expect(reads(MUSSORGSKY_3, 30)).toBe(true);
	});

	it('does not read a letter of a sung word or a bracket end as a 3', () => {
		expect(reads(LETTER_K, 29)).toBe(false);
		expect(reads(LETTER_U, 30)).toBe(false);
		expect(reads(BRACKET_HOOK, 29)).toBe(false);
	});

	it('does not read a 3 shorter than a staff space', () => {
		expect(reads(JURGENSON_3, 41)).toBe(false);
	});

	it('does not read the 3 mirrored, which closes on the left', () => {
		expect(reads(JURGENSON_3.map((r) => [...r].reverse().join('')), 28)).toBe(false);
	});
});

/** A white page with a staff (five lines, `space` apart, from `top`) and a mark pasted at (x, y). */
function page(space: number, top: number, marks: { art: readonly string[]; x: number; y: number }[]): GreyPage {
	const width = 900;
	const height = 900;
	const data = new Uint8Array(width * height).fill(255);
	for (let l = 0; l < 5; l++) for (let x = 40; x < width - 40; x++) for (let t = 0; t < 3; t++) data[(top + l * space + t) * width + x] = 0;
	for (const m of marks) m.art.forEach((row, y) => [...row].forEach((c, x) => c === '#' && (data[(m.y + y) * width + m.x + x] = 0)));
	return { width, height, data };
}
const NOTES = [{ x: 380, y: 340 }, { x: 450, y: 352 }, { x: 520, y: 340 }];

/** The one 3 that `lookOverNotes` finds between the halfway points to these notes' neighbours, or null, and how many marks stand there. */
function threeOver(p: GreyPage): { number: number | null; candidates: number } {
	const over = lookOverNotes(p, NOTES, TEMPLATES);
	const pad = 0.3 * (over.space ?? 0);
	const within = (x: number) => x >= (NOTES[0].x + NOTES[1].x) / 2 - pad && x <= (NOTES[1].x + NOTES[2].x) / 2 + pad;
	const threes = over.numbers.filter((n) => n.n === 3 && within(n.x));
	return { number: threes.length === 1 ? 3 : null, candidates: over.centres.filter(within).length };
}

describe('lookOverNotes, a 3 over one group', () => {
	it('finds the 3 printed under the middle note of the group', () => {
		const p = page(28, 300, [{ art: JURGENSON_3, x: 434, y: 440 }]);
		expect(threeOver(p).number).toBe(3);
	});

	it('finds the 3 on a pale scan, whose ink is lighter than the fixed level (N.204 k-D6)', () => {
		const p = page(28, 300, [{ art: JURGENSON_3, x: 434, y: 440 }]);
		const pale = { ...p, data: (p.data as Uint8Array).map((g) => (g === 0 ? 160 : g)) };
		expect(lookOverNotes(pale, NOTES, TEMPLATES).numbers.map((n) => n.n)).toEqual([3]);
	});

	it('finds nothing where nothing is printed, and says no mark stood there', () => {
		const looked = threeOver(page(28, 300, []));
		expect(looked.number).toBeNull();
		expect(looked.candidates).toBe(0);
	});

	it('does not take a 3 printed over a neighbouring group', () => {
		const p = page(28, 300, [{ art: JURGENSON_3, x: 600, y: 440 }]);
		expect(threeOver(p).number).toBeNull();
	});

	it('does not take a 3-shaped mark that stands in a word (a letter з beside a)', () => {
		const p = page(28, 300, [
			{ art: JURGENSON_3, x: 434, y: 440 },
			{ art: JURGENSON_3.map((r) => [...r].reverse().join('')), x: 470, y: 440 },
		]);
		expect(threeOver(p).number).toBeNull();
	});
});

/** A word of marks side by side, as `markWords` returns one, each mark at x on a line at y 100. */
function word(arts: readonly (readonly string[])[], colonBefore = -1): Word {
	let x = 0;
	const marks = arts.map((art) => {
		const m = mark(art);
		const placed = { ...m, x0: x, y0: 100, x1: x + m.x1, y1: 100 + m.y1 };
		x += m.x1 + 8;
		return placed;
	});
	return { marks, colonBefore, x0: 0, x1: x };
}

describe('reading a word of digits', () => {
	it('reads one digit from 2 to 9 as a tuplet number, and never a 1 alone', () => {
		expect(readWord(word([BRAVURA_5]), 28, TEMPLATES)).toEqual({ n: 5, m: null });
		expect(readWord(word([BRAVURA_7]), 28, TEMPLATES)).toEqual({ n: 7, m: null });
		expect(readWord(word([BRAVURA_1]), 28, TEMPLATES)).toBeNull();
	});

	it('reads two digits side by side as one number, and two numbers either side of a colon as n:m', () => {
		expect(readWord(word([BRAVURA_1, BRAVURA_2]), 28, TEMPLATES)).toEqual({ n: 12, m: null });
		expect(readWord(word([BRAVURA_7, BRAVURA_2], 1), 28, TEMPLATES)).toEqual({ n: 7, m: 2 });
	});

	it('refuses a word with a mark that is not a digit, as a sung word is', () => {
		expect(readWord(word([BRAVURA_5, LETTER_U]), 28, TEMPLATES)).toBeNull();
	});
});

describe('lookOverNotes', () => {
	it('reads a 5 printed over a bar\'s notes, and says where it stands', () => {
		const p = page(28, 300, [{ art: BRAVURA_5, x: 434, y: 440 }]);
		const over = lookOverNotes(p, NOTES, TEMPLATES);
		expect(over.numbers.map((n) => n.n)).toEqual([5]);
		expect(Math.abs((over.numbers[0]?.x ?? 0) - 452)).toBeLessThan(2);
		expect(over.centres).toHaveLength(1);
	});

	it('says where a sloping 2 joined to the top line stands, without reading it (Blumenfeld op. 42 no. 2, bar 16)', () => {
		// 46 wide and 36 tall: a slanting stroke with its foot along the staff's top line.
		const two = Array.from({ length: 36 }, (_, y) => (y < 28 ? ' '.repeat(38 - y) + '#######' : '#'.repeat(46)).padEnd(46));
		const over = lookOverNotes(page(28, 300, [{ art: two, x: 434, y: 270 }]), NOTES, TEMPLATES);
		expect(over.wide).toHaveLength(1);
		expect(Math.abs(over.wide[0] - 457)).toBeLessThan(3);
		expect(over.numbers).toEqual([]);
		// Below the staff, where the lyric stands, it is nothing.
		expect(lookOverNotes(page(28, 300, [{ art: two, x: 434, y: 440 }]), NOTES, TEMPLATES).wide).toEqual([]);
	});

	it('says where a 3 stands over a mark of its own size, a triplet inside a triplet (Mussorgsky, «Где ты, звёздочка?», bar 5)', () => {
		const at = (marks: { art: readonly string[]; x: number; y: number }[]) => lookOverNotes(page(28, 300, marks), NOTES, TEMPLATES).nested;
		const [upper, lower] = [{ art: JURGENSON_3, x: 434, y: 170 }, { art: JURGENSON_3, x: 434, y: 240 }];
		expect(at([upper, lower])).toHaveLength(1);
		expect(Math.abs(at([upper, lower])[0] - 450)).toBeLessThan(2);
		expect(at([lower])).toEqual([]);
		expect(at([upper, { ...lower, x: 480 }])).toEqual([]);
	});

	it('reads nothing where nothing is printed', () => {
		expect(lookOverNotes(page(28, 300, []), NOTES, TEMPLATES)).toEqual({ numbers: [], centres: [], wide: [], nested: [], beams: NOTES.map(() => ({ left: null, right: null })), space: 28 });
	});
});
