/**
 * Lane 195: homr-web 0.2.0-ilya.14 keeps a piano with the piano. In the vocal
 * score of Rimsky-Korsakov's *Sadko*, the Song of the Indian Guest opens under
 * four chorus staffs and a piano, then goes on as two systems of the tenor and
 * the piano. homr found the first system as two, the chorus and a grand staff
 * alone, and the piano's notes were read as the voice's bars 8 to 14
 * (CHANGES-ilya.md, 0.2.0-ilya.14).
 *
 * 0.2.0-ilya.15 joins the pieces of a system by the line printed at their left
 * edge: the last two pages of the Song of the Varangian Guest print a chorus of
 * four, a solo viola, and the piano, and homr found each of the three apart.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMultiStaff, createStaff, createStaffPoint, ensureSameNumberOfStaffs, joinPianosBelowVoices, joinSystemsByPrintedLine, joinUnbracedPianos, setActiveModel, voicesFromMissedPianos, voiceSlots, type MultiStaff, type TransformerModel } from 'homr-web/internal';

const lines = (top: number, count = 5) => Array.from({ length: count }, (_, i) => top + i * 10);
const grid = (ys: number[]) => [createStaffPoint(100, ys, 0), createStaffPoint(1100, ys, 0)];
/** A voice's staff, its top line at `top`; 40 px tall. */
const voice = (top: number) => createStaff(grid(lines(top)));
/** A piano's grand staff, its top line at `top`; 140 px tall. */
const piano = (top: number) => createStaff(grid([...lines(top), ...lines(top + 100)]), { isGrandstaff: true });
const system = (...staffs: Parameters<typeof createMultiStaff>[0]) => createMultiStaff(staffs);
const shape = (systems: readonly MultiStaff[]) => systems.map((s) => s.staffs.map((staff) => (staff.isGrandstaff ? 'piano' : 'voice')).join(' '));

const chorus = () => system(voice(100), voice(200), voice(300), voice(400));
const songSystems = () => [system(voice(900), piano(1000)), system(voice(1400), piano(1500))];

let before: TransformerModel;
beforeEach(() => void (before = setActiveModel('465')));
afterEach(() => void setActiveModel(before));

describe('joinPianosBelowVoices', () => {
	it('joins the piano found apart to the voices above it', () => {
		expect(shape(joinPianosBelowVoices([chorus(), system(piano(500)), ...songSystems()]))).toEqual(['voice voice voice voice piano', 'voice piano', 'voice piano']);
	});
	it('allows for a chorus staff homr missed, whose place is empty above the piano', () => {
		// The Indian Guest's page 1 as poppler draws it: the fourth chorus staff is not detected.
		const systems = [system(voice(100), voice(200), voice(300)), system(piano(500)), system(voice(780), piano(880))];
		expect(shape(joinPianosBelowVoices(systems))).toEqual(['voice voice voice piano', 'voice piano']);
	});
	it('leaves a piano that stands nearer the next system: the voice rests there', () => {
		const systems = [chorus(), system(piano(740)), ...songSystems()];
		expect(joinPianosBelowVoices(systems)).toEqual(systems);
	});
	it('leaves a page of piano alone, and a page of staffs with no voice over a piano', () => {
		const pianoPage = [system(piano(100)), system(piano(400))];
		expect(joinPianosBelowVoices(pianoPage)).toEqual(pianoPage);
		const apart = [system(voice(100)), system(piano(200))];
		expect(joinPianosBelowVoices(apart)).toEqual(apart);
	});
	it('leaves a piano interlude below a whole system', () => {
		const systems = [system(voice(100), piano(200)), system(piano(500)), system(voice(900), piano(1000))];
		expect(joinPianosBelowVoices(systems)).toEqual(systems);
	});
	it('changes nothing for model 396', () => {
		setActiveModel('396');
		const systems = [chorus(), system(piano(500)), ...songSystems()];
		expect(joinPianosBelowVoices(systems)).toBe(systems);
	});
});

describe('voiceSlots', () => {
	it('keeps the tenor at the top and his piano with the piano', () => {
		const systems = joinPianosBelowVoices([chorus(), system(piano(500)), ...songSystems()]);
		expect(voiceSlots(systems)).toEqual([[0, 1, 2, 3, 4], [0, 4], [0, 4]]);
	});
	it('never makes a piano alone the voice, whatever the page’s largest system', () => {
		expect(voiceSlots([system(voice(100), voice(200), voice(300)), system(piano(740)), system(voice(900), piano(1000))])).toEqual([[0, 1, 2], [3], [0, 3]]);
	});
	it('keeps homr’s order where a staff stands below a piano', () => {
		expect(voiceSlots([system(voice(100), piano(200), voice(400)), system(voice(900), piano(1000), voice(1200))])).toEqual([[0, 1, 2], [0, 1, 2]]);
	});
	it('is homr’s own order on a page of one layout, and for model 396', () => {
		expect(voiceSlots(songSystems())).toEqual([[0, 1], [0, 1]]);
		setActiveModel('396');
		expect(voiceSlots([system(voice(100), voice(200), piano(300)), system(voice(900), piano(1000))])).toEqual([[0, 1, 2], [0, 1]]);
	});
	it('a system of the piano alone still leaves the voice at rest', () => {
		expect(voiceSlots([system(voice(100), piano(200)), system(piano(500))])).toEqual([[0, 1], [1]]);
	});
});

describe('joinSystemsByPrintedLine', () => {
	/** White paper, 1200 by 1800, with a line two pixels wide for each [from y, to y, slant in px]. */
	const paper = (...printed: [number, number, number?][]) => {
		const page = { channels: 1, data: new Uint8Array(1200 * 1800).fill(250), height: 1800, kind: 'gray', width: 1200 } as unknown as Parameters<typeof joinSystemsByPrintedLine>[1];
		for (const [from, to, slant = 0] of printed)
			for (let y = from; y < to; y++) for (const dx of [0, 1]) page.data[y * 1200 + Math.round(98 + (slant * (y - from)) / (to - from)) + dx] = 20;
		return page;
	};
	const viola = () => system(voice(550));
	const varangian = () => [chorus(), viola(), system(piano(700)), system(voice(1000), voice(1100), voice(1200), voice(1300), voice(1450), piano(1600))];
	it('joins a chorus, a viola, and a piano that one line joins, and no two systems', () => {
		const page = paper([100, 840], [1000, 1740]);
		const joined = joinSystemsByPrintedLine(varangian(), page);
		expect(shape(joined)).toEqual(['voice voice voice voice voice piano', 'voice voice voice voice voice piano']);
		// Without the line, two chorus staffs were taken for a piano, and the viola for the voice of a system of its own.
		expect(joinUnbracedPianos(joined)).toEqual(joined);
	});
	it('follows a line that leans, as on a page scanned askew', () => {
		expect(joinSystemsByPrintedLine([chorus(), viola()], paper([440, 550, 8]))).toHaveLength(1);
	});
	it('leaves systems apart where the line is not printed, or stops short', () => {
		expect(joinSystemsByPrintedLine(varangian(), paper())).toEqual(varangian());
		expect(joinSystemsByPrintedLine([chorus(), viola()], paper([440, 500]))).toHaveLength(2);
	});
	describe('on a photograph, with something dark beside the paper (Cui, op. 62 no. 12)', () => {
		// The three systems where homr found them on that photograph, whose lines stand 17 to 20 px apart.
		const at = (x: number, top: number, unit: number, ...staffs: number[]) => {
			const ys = staffs.flatMap((start) => [0, 1, 2, 3, 4].map((i) => top + start + i * unit));
			return createStaff([createStaffPoint(x, ys, 0), createStaffPoint(1100, ys, 0)], { isGrandstaff: staffs.length > 1 });
		};
		const cui = () => [system(at(310, 540, 17, 0), at(310, 745, 17, 0, 200)), system(at(140, 1171, 17, 0), at(140, 1390, 17, 0, 190))];
		/** Dark from `from` to `to`, all the way down the picture, beside the systems' own lines. */
		const beside = (from: number, to: number) => {
			const page = paper();
			for (let y = 0; y < 1800; y++) page.data.fill(70, y * 1200 + from, y * 1200 + to);
			for (const [x, top, bottom] of [[310, 540, 1013], [140, 1171, 1648]]) for (let y = top; y < bottom; y++) page.data.fill(20, y * 1200 + x, y * 1200 + x + 4);
			return page;
		};
		it.each([['the table it lies on', 0, 101], ['a strip of the table', 85, 101], ['the shadow of its edge', 97, 101]])('does not take %s for a printed line', (_, from, to) => {
			expect(shape(joinSystemsByPrintedLine(cui(), beside(from, to)))).toEqual(['voice piano', 'voice piano']);
		});
		it('still joins the pieces of one system there', () => {
			const [first, second] = cui();
			const apart = [first, system(second.staffs[0]), system(second.staffs[1])];
			expect(shape(joinSystemsByPrintedLine(apart, beside(0, 101)))).toEqual(['voice piano', 'voice piano']);
		});
	});
	it('changes nothing for model 396', () => {
		setActiveModel('396');
		const systems = varangian();
		expect(joinSystemsByPrintedLine(systems, paper([100, 840]))).toBe(systems);
	});
});

describe('ensureSameNumberOfStaffs', () => {
	it('does not cut a chorus in two to make the page repeat', () => {
		const systems = [system(voice(100), voice(200), voice(300), piano(500)), ...songSystems()];
		expect(ensureSameNumberOfStaffs(systems, 1800)).toEqual(systems);
	});
});

describe('voicesFromMissedPianos', () => {
	/** White paper with the five lines of each staff at `tops`, and a line at the left edge over each [from y, to y]. */
	const paper = (tops: number[], edges: [number, number][]) => {
		const page = { channels: 1, data: new Uint8Array(1200 * 1800).fill(250), height: 1800, kind: 'gray', width: 1200 } as unknown as Parameters<typeof voicesFromMissedPianos>[1];
		for (const top of tops) for (const y of lines(top)) page.data.fill(20, y * 1200 + 100, y * 1200 + 1101);
		for (const [from, to] of edges) for (let y = from; y < to; y++) page.data[y * 1200 + 95] = 20;
		return page;
	};
	/** The voice at 500 and the piano's treble at 600, taken for a piano; its bass, at 700, was missed. */
	const systems = () => [system(voice(100), piano(200)), system(piano(500))];
	it('gives the voice its staff back where the piano’s lower staff was missed', () => {
		const mended = voicesFromMissedPianos(systems(), paper([100, 200, 300, 500, 600, 700], [[100, 340], [500, 740]]));
		expect(shape(mended)).toEqual(['voice piano', 'voice piano']);
		expect(mended[1].staffs.map((s) => [s.minY, s.maxY])).toEqual([[500, 540], [600, 740]]);
	});
	it('finds a lower staff that bends otherwise than the upper one, as on a scanned page', () => {
		const bend = (x: number) => Math.round((3 * (x - 100)) / 1000);
		const page = paper([100, 200, 300, 500, 600], [[100, 340], [500, 742]]);
		for (const y of lines(699)) for (let x = 100; x <= 1100; x++) page.data[(y + bend(x)) * 1200 + x] = 20;
		const across = (ys: number[]) => Array.from({ length: 101 }, (_, i) => createStaffPoint(100 + i * 10, ys, 0));
		const joined = system(createStaff(across([...lines(500), ...lines(600)]), { isGrandstaff: true }));
		const mended = voicesFromMissedPianos([systems()[0], joined], page);
		expect(shape(mended)).toEqual(['voice piano', 'voice piano']);
		const bass = mended[1].staffs[1].grid.map((point) => Math.abs((point.y[5] ?? 0) - 699 - bend(point.x)));
		expect(Math.max(...bass)).toBeLessThanOrEqual(1);
	});
	it('leaves a piano alone where no staff is printed below, or where it belongs to the next system', () => {
		expect(voicesFromMissedPianos(systems(), paper([100, 200, 300, 500, 600], [[100, 340], [500, 640]]))).toEqual(systems());
		expect(voicesFromMissedPianos(systems(), paper([100, 200, 300, 500, 600, 700], [[100, 340], [500, 640]]))).toEqual(systems());
	});
	it('changes nothing for model 396', () => {
		setActiveModel('396');
		const given = systems();
		expect(voicesFromMissedPianos(given, paper([], []))).toBe(given);
	});
});
