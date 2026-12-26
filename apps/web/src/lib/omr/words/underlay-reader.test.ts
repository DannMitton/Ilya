/**
 * makeUnderlayReader with fakes: the Worker's half, the reader, and the
 * dictionary. Every failure answers null with one console line; nothing
 * rejects.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeError, makeUnderlayReader, type UnderlayParts } from './underlay-reader';
import type { PageLayout, Seams, WordBox } from './underlay-page';

const layout: PageLayout = {
	width: 1200,
	height: 1100,
	unfound: 0,
	systems: [{ staffSpace: 30, hasBand: true, notes: [{ id: 0, x: 100, bar: 1 }, { id: 1, x: 300, bar: 1 }], rows: [{ id: 0, transform: { scale: 1, pad: 16, angle: 0, width: 1200, height: 42 }, offsetX: 0, offsetY: 265 }] }],
};
const seams: Seams = { isWord: (w) => ['мир', 'ты'].includes(w), cut: (w) => [w] };
const word = (text: string, x0: number, x1: number): WordBox => ({ text, x0: x0 + 16, x1: x1 + 16, y0: 16, y1: 48 });

function parts(over: Partial<UnderlayParts<string>> = {}): UnderlayParts<string> & { asked: string[] } {
	const asked: string[] = [];
	return {
		asked,
		prepare: async () => ({ layout, rows: ['row 0'], ms: 1500 }),
		recognize: async (row) => (asked.push(row), [word('мир', 90, 110), word('ты', 290, 310)]),
		seams: async () => seams,
		now: (() => {
			let t = 0;
			return () => (t += 100);
		})(),
		...over,
	};
}

const image = new Blob(['png']);
afterEach(() => vi.restoreAllMocks());

describe('makeUnderlayReader', () => {
	it('prints, per system, the ties-only free notes, the slur-aware free notes, the units, and the reading taken', async () => {
		const slurLayout: PageLayout = { ...layout, systems: [{ ...layout.systems[0], notes: [{ id: 0, x: 100, bar: 1 }, { id: 1, x: 200, bar: 1, inSlur: true }, { id: 2, x: 300, bar: 1 }] }] };
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		await makeUnderlayReader(parts({ prepare: async () => ({ layout: slurLayout, rows: ['row 0'], ms: 1 }) }))(image, '<xml/>', []);
		expect(String(log.mock.calls[0][0])).toContain('by system (ties-only free, slur-aware free, units, the reading taken): 1: ties 3, slur-aware 2, units 2, SLUR');
		log.mockClear();
		await makeUnderlayReader(parts())(image, '<xml/>', []);
		expect(String(log.mock.calls[0][0])).toContain('1: ties 2, slur-aware 2, units 2, ties');
	});

	it('prepares the page, reads each row, and seats the words', async () => {
		const p = parts();
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const page = await makeUnderlayReader(p)(image, '<xml/>', []);
		expect(p.asked).toEqual(['row 0']);
		expect(page).toMatchObject({ systems: [{ written: true, why: null }], ms: { prepare: 1500, read: 100, seat: 100 } });
		expect(page!.words.map((w) => w.syllables.map((s) => [s.text, s.note]))).toEqual([[['мир', 0]], [['ты', 1]]]);
		expect(log).toHaveBeenCalledTimes(1);
		expect(String(log.mock.calls[0][0])).toContain('page read in 1.7 s (worker 1500 ms, reader 100 ms, seating 100 ms): 1 rows in 1 systems, 2 syllables seated, 0 unseated');
	});

	it('reads a pale row at both its levels, and keeps the reading with more letters in known words, or the first where they are equal', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const words = async (first: string, second: string) => {
			const p = parts({
				prepare: async () => ({ layout, rows: ['first'], pale: [{ id: 0, row: 'second', transform: { ...layout.systems[0].rows[0].transform, pad: 0 } }], ms: 1 }),
				recognize: async (row) => (p.asked.push(row), row === 'first' ? [word(first, 90, 110), word('ты', 290, 310)] : [word(second, 74, 94), word('ты', 274, 294)]),
			});
			const page = await makeUnderlayReader(p)(image, '<xml/>', []);
			expect(p.asked).toEqual(['first', 'second']);
			return page!.words.map((w) => w.syllables.map((s) => [s.text, s.note]));
		};
		expect(await words('мнр', 'мир')).toEqual([[['мир', 0]], [['ты', 1]]]);
		expect(await words('мир', 'мнр')).toEqual([[['мир', 0]], [['ты', 1]]]);
		expect(await words('мар', 'мор')).toEqual([[['мар', 0]], [['ты', 1]]]);
		// Of two that know as many letters, the one with fewer letters in no word: «Яя!» is worse than «я» (Grechaninov op. 20 no. 4).
		expect(await words('Яя', 'я')).toEqual([[['я', 0]], [['ты', 1]]]);
	});

	it('says in the line which systems of the page took no words, and why', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		await makeUnderlayReader(parts({ recognize: async () => [word('qq', 90, 110)] }))(image, '<xml/>', []);
		expect(String(log.mock.calls[0][0])).toContain('; no words in system 1 (no Russian row)');
	});

	it.each([
		['the Worker throws', { prepare: async () => { throw new Error('no 2d context'); } }, 'the Worker failed: no 2d context'],
		['the model does not load', { recognize: async () => { throw new Error('Failed to fetch /omr/models/underlay/rus_prereform_r2_29000.traineddata'); } }, 'the reader failed: Failed to fetch /omr/models/underlay/rus_prereform_r2_29000.traineddata; the Worker had framed 1 rows in 1500 ms'],
		['the dictionary does not load', { seams: async () => { throw new Error('the dictionary did not load'); } }, 'the dictionary failed: the dictionary did not load; the Worker had framed 1 rows in 1500 ms'],
		['the seating throws', { seams: async () => ({ isWord: () => { throw new Error('boom'); }, cut: (w: string) => [w] }) }, 'the seating failed: boom; the Worker had framed 1 rows in 1500 ms'],
	] as const)('answers null with one console line where %s', async (_name, over, why) => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const page = await makeUnderlayReader(parts(over as Partial<UnderlayParts<string>>))(image, '<xml/>', []);
		expect(page).toBeNull();
		expect(log).toHaveBeenCalledTimes(1);
		expect(String(log.mock.calls[0][0])).toBe(`[omr] underlay: the page was not read (${why})`);
	});

	it('stops reading rows at the first that fails', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const p = parts({ prepare: async () => ({ layout, rows: ['a', 'b', 'c'], ms: 0 }) });
		let n = 0;
		p.recognize = async (row) => {
			p.asked.push(row);
			if (++n === 2) throw new Error('worker_lost');
			return [];
		};
		expect(await makeUnderlayReader(p)(image, '<xml/>', [])).toBeNull();
		expect(p.asked).toEqual(['a', 'b']);
	});

	it('does not ask for the dictionary until the rows are read', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const order: string[] = [];
		await makeUnderlayReader(parts({ recognize: async () => (order.push('read'), []), seams: async () => (order.push('seams'), seams) }))(image, '<xml/>', []);
		expect(order).toEqual(['read', 'seams']);
	});

	it('hands the staff boxes and the MusicXML to the Worker\'s half as they came', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const seen: unknown[] = [];
		await makeUnderlayReader(parts({ prepare: async (i, x, s) => (seen.push(i, x, s), { layout, rows: [], ms: 0 }) }))(image, '<music/>', [{ cx: 0.5, cy: 0.1, w: 0.8, h: 0.05, index: 3 }]);
		expect(seen).toEqual([image, '<music/>', [{ cx: 0.5, cy: 0.1, w: 0.8, h: 0.05, index: 3 }]]);
	});
});

describe('describeError', () => {
	it('gives the message of an Error, a string as it is, and the message of an object that has one', () => {
		expect(describeError(new Error('Failed to fetch'))).toBe('Failed to fetch');
		expect(describeError('network error')).toBe('network error');
		expect(describeError({ message: 'bad core' })).toBe('bad core');
	});

	it('names an event, with where it came from, where tesseract.js rejects with one', () => {
		expect(describeError({ type: 'error', target: { src: 'http://x/omr/models/underlay/worker.min.js' } })).toBe('error event from http://x/omr/models/underlay/worker.min.js');
		expect(describeError({ type: 'error' })).toBe('error event');
	});

	it('never says undefined: an object is shown, and nothing at all is said so', () => {
		expect(describeError({ status: 404 })).toBe('{"status":404}');
		expect(describeError(undefined)).toBe('no reason was given');
		expect(describeError({})).toBe('no reason was given');
		expect(describeError(new Error(''))).toBe('no reason was given');
	});
});

describe('makeUnderlayReader, the second look (row 181 step 2)', () => {
	const row0 = { id: 0, transform: { scale: 1, pad: 16, angle: 0, width: 1200, height: 42 }, offsetX: 0, offsetY: 265 };
	const failing: PageLayout = { ...layout, systems: [{ ...layout.systems[0], inkShare: 0.02, textLines: 1 }] };
	const bad = () => [word('qq', 90, 110), word('zz', 290, 310)];
	const good = () => [word('мир', 90, 110), word('ты', 290, 310)];

	function withLooks(by: Record<string, WordBox[]>, got: { system: number; look: 'down' | 'up' | 'wide' | 'stretch'; rows: string[]; layoutRows: typeof row0[] }[], asked: unknown[] = []) {
		return parts({
			prepare: async () => ({ layout: failing, rows: ['first'], ms: 1 }),
			recognize: async (r) => by[r] ?? [],
			looks: async (_i, _x, _s, wants) => (asked.push(wants), got),
		});
	}

	it('asks the Worker once for the four looks of a system with a band and no Russian row, and seats the page again from the look kept', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const asked: unknown[] = [];
		const p = withLooks(
			{ first: bad(), 'down-row': bad(), 'wide-row': good() },
			[
				{ system: 0, look: 'down', rows: ['down-row'], layoutRows: [row0] },
				{ system: 0, look: 'wide', rows: ['wide-row'], layoutRows: [row0] },
			],
			asked,
		);
		const page = await makeUnderlayReader(p)(image, '<xml/>', []);
		expect(asked).toEqual([[{ system: 0, looks: ['down', 'up', 'wide', 'stretch'] }]]);
		expect(page?.systems).toMatchObject([{ written: true, why: null }]);
		expect(page!.words.map((w) => w.syllables.map((s) => [s.text, s.note]))).toEqual([[['мир', 0]], [['ты', 1]]]);
		expect(page?.looks?.map((l) => [l.look, l.russian, l.kept])).toEqual([['down', false, false], ['wide', true, true]]);
		const line = String(log.mock.calls[0][0]);
		expect(line).toContain('second look: system 1 down');
		expect(line).toContain('wide');
		expect(line).toContain('kept');
	});

	it('leaves the system unread, as before, where no look passes', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const p = withLooks({ first: bad(), 'up-row': bad() }, [{ system: 0, look: 'up', rows: ['up-row'], layoutRows: [row0] }]);
		const page = await makeUnderlayReader(p)(image, '<xml/>', []);
		expect(page?.systems).toMatchObject([{ written: false, why: 'no Russian row' }]);
		expect(page?.looks?.every((l) => !l.kept)).toBe(true);
	});

	it('looks at nothing where every system was written, or the system has no ink to look at, and the parts have no looks', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const asked: unknown[] = [];
		const written = parts({ looks: async (_i, _x, _s, wants) => (asked.push(wants), []) });
		await makeUnderlayReader(written)(image, '<xml/>', []);
		expect(asked).toEqual([]);
		const without = parts({ prepare: async () => ({ layout: failing, rows: ['first'], ms: 1 }), recognize: async () => bad() });
		const page = await makeUnderlayReader(without)(image, '<xml/>', []);
		expect(page?.looks).toBeUndefined();
		expect(page?.systems).toMatchObject([{ written: false, why: 'no Russian row' }]);
	});

	it('makes no second look where the measure switch turns it off (?looks=off), and the first look stands', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const asked: unknown[] = [];
		const p = { ...withLooks({ first: bad(), 'wide-row': good() }, [{ system: 0, look: 'wide', rows: ['wide-row'], layoutRows: [row0] }], asked), looksOn: () => false };
		const page = await makeUnderlayReader(p)(image, '<xml/>', []);
		expect(asked).toEqual([]);
		expect(page?.looks).toBeUndefined();
		expect(page?.systems).toMatchObject([{ written: false, why: 'no Russian row' }]);
	});

	it('answers null with one console line where the second look throws, as every stage does', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const p = parts({ prepare: async () => ({ layout: failing, rows: ['first'], ms: 1 }), recognize: async () => bad(), looks: async () => { throw new Error('the Worker is gone'); } });
		expect(await makeUnderlayReader(p)(image, '<xml/>', [])).toBeNull();
		expect(String(log.mock.calls[0][0])).toContain('the second look failed: the Worker is gone');
	});
});
