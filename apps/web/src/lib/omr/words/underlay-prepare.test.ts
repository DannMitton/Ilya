/**
 * The worker's half of a page's underlay, on a page drawn by hand: three
 * staves (the voice's, the piano's two), a row of text under the voice staff,
 * and a MusicXML whose notes carry `imgpos` over the voice staff.
 */
import type { Look } from './underlay-looks';
import type { GreyPage } from '../grey-page';
import { describe, expect, it } from 'vitest';
import { prepareLooks, prepareUnderlay, slurSpans, voiceNotes } from './underlay-prepare';
import { inkExtent } from './underlay-frame';
import { seatPage, type Seams, type WordBox } from './underlay-page';
import type { StaffBoxLike } from '../staff-geometry';

const W = 1200;
const H = 1100;
const SPACE = 30;

function page(): GreyPage & { data: Uint8Array } {
	const data = new Uint8Array(W * H).fill(255);
	const fill = (x0: number, x1: number, y0: number, y1: number) => {
		for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data[y * W + x] = 20;
	};
	for (const top of [100, 500, 800]) for (let k = 0; k < 5; k++) fill(100, 1100, top + k * SPACE - 1, top + k * SPACE + 2);
	for (let i = 0; i < 13; i++) fill(160 + i * 70, 200 + i * 70, 270, 298); // the row of words under the voice staff: 13 blocks, sparse as a row of words is
	return { width: W, height: H, data };
}

const box = (top: number, index: number): StaffBoxLike => ({ cx: 0.5, cy: (top + 60) / H, w: 1000 / W, h: 124 / H, index });
const boxes = [box(100, 0), box(500, 1), box(800, 2)];

const note = (x: number, y: number, extra = '') => `      <note>\n        <pitch><step>C</step><octave>5</octave></pitch>\n        <duration>4</duration>\n        <type>quarter</type>\n${extra}        <!-- imgpos: ${x}, ${y} -->\n      </note>\n`;
const rest = `      <note>\n        <rest />\n        <duration>4</duration>\n        <!-- imgpos: 400, 160 -->\n      </note>\n`;
const xml = (...measures: string[]) =>
	`<score-partwise>\n  <part-list><score-part id="P1"/></part-list>\n  <part id="P1">\n${measures.map((m, i) => `    <measure number="${i + 1}">\n${m}    </measure>\n`).join('')}  </part>\n  <part id="P2">\n    <measure number="1">\n${note(1, 1)}    </measure>\n  </part>\n</score-partwise>\n`;

const music = xml(note(300, 160) + rest, note(500, 150, '        <tie type="stop" />\n') + note(700, 170));

describe('voiceNotes', () => {
	it('lists the notes of the first part only, rests counted, with imgpos, bar, and a tie\'s stop', () => {
		expect(voiceNotes(music)).toEqual([
			{ ordinal: 0, rest: false, bar: 1, at: { x: 300, y: 160 }, tiedInto: false, inSlur: false },
			{ ordinal: 1, rest: true, bar: 1, at: { x: 400, y: 160 }, tiedInto: false, inSlur: false },
			{ ordinal: 2, rest: false, bar: 2, at: { x: 500, y: 150 }, tiedInto: true, inSlur: false },
			{ ordinal: 3, rest: false, bar: 2, at: { x: 700, y: 170 }, tiedInto: false, inSlur: false },
		]);
	});

	it('does not take a tie\'s start, or a note without imgpos, as anything else', () => {
		const out = voiceNotes(xml(`      <note>\n        <pitch><step>C</step><octave>5</octave></pitch>\n        <tie type="start" />\n      </note>\n`));
		expect(out).toEqual([{ ordinal: 0, rest: false, bar: 1, at: null, tiedInto: false, inSlur: false }]);
	});

	it('has no notes where there is no part', () => {
		expect(voiceNotes('<score-partwise></score-partwise>')).toEqual([]);
	});
});

describe('voiceNotes: a printed slur (row 177, step 1)', () => {
	const slur = (...ends: [string, number?][]) => `        <notations>\n${ends.map(([type, number]) => (number === undefined ? `          <slur type="${type}" />\n` : `          <slur number="${number}" type="${type}" />\n`)).join('')}        </notations>\n`;
	const slurred = (m: string) => voiceNotes(xml(m)).map((n) => n.inSlur);

	it('marks every note after the start note up to and including the stop note, and not the start note', () => {
		const m = note(100, 160, slur(['start'])) + note(200, 160) + note(300, 160, slur(['stop'])) + note(400, 160);
		expect(slurred(m)).toEqual([false, true, true, false]);
	});

	it('reads number before type, as homr writes it, and number 1 where none is given', () => {
		const m = note(100, 160, slur(['start', 1])) + note(200, 160, slur(['stop']));
		expect(slurred(m)).toEqual([false, true]);
	});

	it('does not mark a tie, and reads a tie and a slur on the same notes: the note is tied into and in the slur', () => {
		const m = note(100, 160, slur(['start'])) + note(200, 160, '        <tie type="stop" />\n' + slur(['stop']));
		expect(voiceNotes(xml(m)).map((n) => [n.tiedInto, n.inSlur])).toEqual([[false, false], [true, true]]);
	});

	it('runs a span past a rest, never marks the rest, and does not end there', () => {
		const m = note(100, 160, slur(['start'])) + rest + note(300, 160) + note(400, 160, slur(['stop']));
		expect(voiceNotes(xml(m)).map((n) => [n.rest, n.inSlur])).toEqual([[false, false], [true, false], [false, true], [false, true]]);
	});

	it('takes the union of overlapping and nested spans with different numbers', () => {
		// 1 runs notes 0 to 3; 2 runs notes 1 to 2 inside it; note 4 starts another span with no stop.
		const m = note(100, 160, slur(['start', 1])) + note(200, 160, slur(['start', 2])) + note(300, 160, slur(['stop', 2])) + note(400, 160, slur(['stop', 1])) + note(500, 160, slur(['start', 1]));
		expect(slurred(m)).toEqual([false, true, true, true, false]);
		// Overlapping, not nested: 1 runs 0 to 2, 2 runs 1 to 3.
		const o = note(100, 160, slur(['start', 1])) + note(200, 160, slur(['start', 2])) + note(300, 160, slur(['stop', 1])) + note(400, 160, slur(['stop', 2]));
		expect(slurred(o)).toEqual([false, true, true, true]);
	});

	it('chains slurs: a note that stops one and starts the next ends the first and opens the second', () => {
		const m = note(100, 160, slur(['start'])) + note(200, 160, slur(['stop'], ['start'])) + note(300, 160, slur(['stop'])) + note(400, 160);
		expect(slurred(m)).toEqual([false, true, true, false]);
		// Start written before stop in the file: the same reading.
		const w = note(100, 160, slur(['start'])) + note(200, 160, slur(['start'], ['stop'])) + note(300, 160, slur(['stop']));
		expect(slurred(w)).toEqual([false, true, true]);
	});

	it('marks nothing for a start with no stop, or a stop with no start (a slur across a page break)', () => {
		expect(slurred(note(100, 160, slur(['start'])) + note(200, 160) + note(300, 160))).toEqual([false, false, false]);
		expect(slurred(note(100, 160) + note(200, 160, slur(['stop'])) + note(300, 160))).toEqual([false, false, false]);
	});

	it('closes overlapping slurs as a stack: start 21, start 22, stop 24, stop 25 keeps notes 22 to 25 in the melisma and note 26 free (song 1 of row 114)', () => {
		const m = Array.from({ length: 27 }, (_, i) => note(100 + i * 30, 160, i === 21 || i === 22 ? slur(['start']) : i === 24 || i === 25 ? slur(['stop']) : ''));
		const out = voiceNotes(xml(m.join(''))).map((n) => n.inSlur);
		expect(out.flatMap((v, i) => (v ? [i] : []))).toEqual([22, 23, 24, 25]);
	});

	it('gives a stop with no number to the most recent open start of any number, and a numbered stop only to its own number', () => {
		expect(slurred(note(100, 160, slur(['start', 2])) + note(200, 160, '        <notations>\n          <slur type="stop" />\n        </notations>\n'))).toEqual([false, true]);
		expect(slurred(note(100, 160, slur(['start', 1])) + note(200, 160, slur(['stop', 2])) + note(300, 160, slur(['stop', 1])))).toEqual([false, true, true]); // the stop 2 closes nothing; the stop 1 closes the start
	});

	it('does not pair a start with a stop of another number', () => {
		expect(slurred(note(100, 160, slur(['start', 1])) + note(200, 160, slur(['stop', 2])))).toEqual([false, false]);
	});

	it('counts the starts and stops that found no partner', () => {
		const e = (...t: ('start' | 'stop')[]) => t.map((type) => ({ type, number: 1 }));
		// start, stop | stop | start, start, stop: the second stop closes nothing; the final stop closes the later start, the earlier stays open (was: both starts took the final stop, 0 unmatched).
		expect(slurSpans([e('start'), e('stop'), e('stop'), e('start'), e('start'), e('stop')], new Array(6).fill(false))).toMatchObject({ unmatchedStarts: 1, unmatchedStops: 1 });
		expect(slurSpans([e('start'), e(), e('start')], new Array(3).fill(false))).toMatchObject({ unmatchedStarts: 2, unmatchedStops: 0 });
	});
});

describe('prepareUnderlay', () => {
	const prepared = prepareUnderlay(page(), music, boxes);

	it('makes one system of the voice staff, with its sung notes by their ordinals and the tie flagged', () => {
		expect(prepared.layout.systems).toHaveLength(1);
		const system = prepared.layout.systems[0];
		expect(system.staffSpace).toBeGreaterThan(28);
		expect(system.staffSpace).toBeLessThan(32);
		expect(system.notes).toEqual([
			{ id: 0, x: 300, bar: 1, tiedInto: false, inSlur: false, unseen: true },
			{ id: 2, x: 500, bar: 2, tiedInto: true, inSlur: false, unseen: true },
			{ id: 3, x: 700, bar: 2, tiedInto: false, inSlur: false, unseen: true },
		]);
		expect(system.hasBand).toBe(true);
		expect(prepared.layout.unfound).toBe(0);
	});

	it('carries a slur\'s notes to the system\'s notes as inSlur', () => {
		const slurMusic = xml(note(300, 160, '        <notations>\n          <slur number="1" type="start" />\n        </notations>\n') + note(500, 150) + note(700, 170, '        <notations>\n          <slur number="1" type="stop" />\n        </notations>\n'));
		const out = prepareUnderlay(page(), slurMusic, boxes).layout.systems[0].notes;
		expect(out.map((n) => [n.id, n.inSlur])).toEqual([[0, false], [1, true], [2, true]]);
	});

	it('marks a note that a beam joins to the one before in its bar, and not where two heads stand in one place', () => {
		// The step C5 stands at y 145 on this staff. A beam under the staff runs over all the notes from 300 to 700.
		const beamed = (musicXml: string) => {
			const g = page();
			for (let y = 240; y < 254; y++) for (let x = 292; x < 692; x++) g.data[y * W + x] = 20;
			return prepareUnderlay(g, musicXml, boxes).layout.systems[0].notes.map((n) => n.beamed === true);
		};
		expect(beamed(xml(note(300, 145) + note(500, 145) + note(700, 145)))).toEqual([false, true, true]);
		expect(beamed(xml(note(300, 145) + note(500, 145), note(700, 145)))).toEqual([false, true, false]);
		expect(beamed(xml(note(300, 145) + note(500, 145) + note(505, 145)))).toEqual([false, false, false]);
	});

	it('keeps the long lines printed in a row, on the page, and says nothing where there are none', () => {
		const g = page();
		for (let y = 292; y < 295; y++) for (let x = 280; x < 360; x++) g.data[y * W + x] = 20;
		for (let y = 262; y < 292; y++) for (let x = 268; x < 372; x++) g.data[y * W + x] = 255;
		for (let y = 295; y < 310; y++) for (let x = 268; x < 372; x++) g.data[y * W + x] = 255;
		expect(prepareUnderlay(g, music, boxes).layout.systems[0].rows[0].lines).toEqual([[280, 360]]);
		expect(prepareUnderlay(page(), music, boxes).layout.systems[0].rows[0].lines).toBeUndefined();
	});

	it('finds the row between the voice staff and the piano\'s, and frames it with its ink 32 px high and 16 px of padding', () => {
		expect(prepared.rows).toHaveLength(1);
		const row = prepared.rows[0];
		const [first, last] = inkExtent(row.data, row.width, row.height)!;
		expect(Math.abs(last - first + 1 - 32)).toBeLessThanOrEqual(1);
		expect(first).toBeGreaterThanOrEqual(16);
		const layout = prepared.layout.systems[0].rows[0];
		expect(layout).toMatchObject({ id: 0, offsetX: 0 });
		expect(layout.transform.pad).toBe(16);
		expect(layout.transform.scale).toBeCloseTo(32 / 28, 1);
		// The band starts 1.5 spaces under the staff's bottom line, which is the row's page offset or under.
		expect(layout.offsetY).toBeGreaterThanOrEqual(220 + 45);
		expect(layout.offsetY).toBeLessThanOrEqual(270);
	});

	it('maps the framed ink back to where it stands on the page', async () => {
		const { unframeBox } = await import('./underlay-frame');
		const { transform, offsetY } = prepared.layout.systems[0].rows[0];
		const row = prepared.rows[0];
		let x0 = row.width;
		let x1 = 0;
		for (let y = 0; y < row.height; y++) {
			for (let x = 0; x < row.width; x++) {
				if (row.data[y * row.width + x] < 128) {
					x0 = Math.min(x0, x);
					x1 = Math.max(x1, x + 1);
				}
			}
		}
		const back = unframeBox(transform, { x0, y0: 0, x1, y1: 1 });
		expect(Math.abs(back.x0 - 160)).toBeLessThanOrEqual(1);
		expect(Math.abs(back.x1 - 1040)).toBeLessThanOrEqual(1);
		expect(offsetY).toBeGreaterThan(0);
	});

	it('makes no system where the page holds no voice note, and counts a box with no staff in it', () => {
		const none = prepareUnderlay(page(), xml(rest), boxes);
		expect(none.layout.systems).toEqual([]);
		const blank = { width: W, height: H, data: new Uint8Array(W * H).fill(255) };
		const lost = prepareUnderlay(blank, music, boxes);
		expect(lost.layout.systems).toEqual([]);
		expect(lost.layout.unfound).toBe(3);
	});

	it('keeps a system whose band is too thin, with no rows', () => {
		const close = prepareUnderlay(page(), music, [boxes[0], { ...boxes[1], cy: (260 + 60) / H }]);
		// The second staff box now sits where the first row of text is; no staff is found there, so only the voice staff remains and its band runs 20 spaces.
		expect(close.layout.systems).toHaveLength(1);
	});
});

describe('overlapping slurs, from the MusicXML to the words (row 177 step 5)', () => {
	const mk = (x: number, type?: 'start' | 'stop') => note(x, 160, type ? `        <notations>\n          <slur number="1" type="${type}" />\n        </notations>\n` : '');
	// Notes 0 and 1 start slurs, notes 3 and 4 stop them, note 5 is free: «на» on 0, «я» on 5, notes 1 to 4 the melisma.
	const music = xml(mk(200, 'start') + mk(350, 'start') + mk(500) + mk(650, 'stop') + mk(800, 'stop') + mk(950));
	const seams: Seams = { isWord: (w) => w === 'на', cut: (w) => [w] };

	it('seats «на» on the first note and «я» on the note after the last stop, with no breach', () => {
		const { layout } = prepareUnderlay(page(), music, boxes);
		const { scale, pad } = layout.systems[0].rows[0].transform;
		const at = (text: string, x0: number, x1: number): WordBox => ({ text, x0: x0 * scale + pad, x1: x1 * scale + pad, y0: 16, y1: 48 });
		const out = seatPage(layout, [[at('на', 190, 210), at('я', 940, 960)]], seams);
		expect(out.stats.counted.perSystem).toEqual([{ system: 1, free: 6, slurFree: 2, units: 2, slurReading: true }]);
		expect(out.words.map((w) => w.syllables.map((y) => [y.text, y.note]))).toEqual([[['на', 0]], [['я', 5]]]);
		expect(out.stats.counted.breaches).toEqual([]);
	});
});

describe('a printed slur, from the MusicXML to the words under the notes (row 177 step 4)', () => {
	const slurNote = (x: number, type?: 'start' | 'stop') => note(x, 160, type ? `        <notations>\n          <slur number="1" type="${type}" />\n        </notations>\n` : '');
	// Four notes; a slur from the first to the third. Two syllables for four notes: the counts come out even only if the slur's later notes are melisma.
	const slurMusic = xml(slurNote(300, 'start') + slurNote(500) + slurNote(700, 'stop') + slurNote(900));
	const noSlurMusic = xml(slurNote(300) + slurNote(500) + slurNote(700) + slurNote(900));
	const seams: Seams = { isWord: (w) => w === 'мир', cut: (w) => [w] };
	const wordAt = (text: string, x0: number, x1: number, scale: number, pad: number): WordBox => ({ text, x0: x0 * scale + pad, x1: x1 * scale + pad, y0: 16, y1: 48 });
	const seatOn = (musicXml: string) => {
		const { layout } = prepareUnderlay(page(), musicXml, boxes);
		const { scale, pad } = layout.systems[0].rows[0].transform;
		return seatPage(layout, [[wordAt('ка', 290, 310, scale, pad), wordAt('мир', 890, 910, scale, pad)]], seams);
	};

	it('seats «ка» on the first note and «мир» on the note after the slur\'s stop, with no breach, where the slur makes the counts even', () => {
		const out = seatOn(slurMusic);
		expect(out.stats.counted.perSystem).toEqual([{ system: 1, free: 4, slurFree: 2, units: 2, slurReading: true }]);
		expect(out.words.map((w) => w.syllables.map((y) => [y.text, y.note]))).toEqual([[['ка', 0]], [['мир', 3]]]);
		expect(out.stats.counted.breaches).toEqual([]);
	});

	it('reads the same page with the slur unprinted by ties alone: two syllables on four notes, two empty notes counted', () => {
		const out = seatOn(noSlurMusic);
		expect(out.stats.counted.perSystem).toEqual([{ system: 1, free: 4, slurFree: 4, units: 2, slurReading: false }]);
		expect(out.words.map((w) => w.syllables.map((y) => [y.text, y.note]))).toEqual([[['ка', 0]], [['мир', 3]]]);
		expect(out.stats.counted.breaches.map((b) => [b.id, b.kind])).toEqual([[1, 'no-syllable'], [2, 'no-syllable']]);
	});
});

describe('prepareLooks, the second look (row 181 step 2)', () => {
	const first = prepareUnderlay(page(), music, boxes);
	const oneLook = (given: ReturnType<typeof page>, system: number, look: Look) => prepareLooks(given, music, boxes, [{ system, looks: [look] }])[0].prepared;

	it('cuts the same text row from a widened band as the first look does, and lets its padding reach above the first band (ink starts at 270, pad 0.3 of a space is 9 rows)', () => {
		const wide = oneLook(page(), 0, 'wide');
		expect(wide?.rows).toHaveLength(1);
		// The first look's band starts at 265 and clips the row's padding there; the widened band does not.
		expect(first.layout.systems[0].rows[0].offsetY).toBe(265);
		expect(wide?.layoutRows[0]).toMatchObject({ id: 0, offsetX: 0, offsetY: 261 });
		expect(wide!.rows[0].height).toBeGreaterThan(first.rows[0].height - 1);
	});

	it('shifts the cut by half a staff space: the band for \'down\' starts 15 rows lower, so a row begins no higher than that', () => {
		const down = oneLook(page(), 0, 'down');
		expect(down?.layoutRows[0].offsetY).toBeGreaterThanOrEqual(265 + SPACE / 2);
	});

	it('finds, after the stretch, a row whose ink is too pale for the first look', () => {
		const pale = page();
		for (let y = 270; y < 298; y++) for (let x = 160; x < 160 + 13 * 70; x++) if (pale.data[y * W + x] === 20) pale.data[y * W + x] = 215;
		expect(prepareUnderlay(pale, music, boxes).layout.systems[0].rows).toHaveLength(0);
		expect(oneLook(pale, 0, 'stretch')?.rows).toHaveLength(1);
	});

	it('gives null for a system the page does not have, and one look for each wanted look of each wanted system', () => {
		expect(oneLook(page(), 5, 'wide')).toBeNull();
		const got = prepareLooks(page(), music, boxes, [{ system: 0, looks: ['down', 'up', 'wide', 'stretch'] }]);
		expect(got.map((g) => g.look)).toEqual(['down', 'up', 'wide', 'stretch']);
		expect(got.every((g) => g.system === 0)).toBe(true);
	});
});

/* Row 181 B0g step 6 (Fable 5.2's as-built review, amendment 40-1): a skipped note has no slur of its own. A slur that starts on a grace note is a
   slur on the principal note's phrase (the typed path's rule, `musicxml-parser.ts`), not a melisma beginning on the grace note. Read as
   the grace note's own, it marked the principal note `inSlur`, the slur gate took it where the count was one short, and the syllable went one
   note late with the breach silenced. */
describe('a slur on a grace note (row 181 B0g step 6)', () => {
	const sl = (type: 'start' | 'stop') => `        <notations>\n          <slur number="1" type="${type}" />\n        </notations>\n`;
	const grace = (x: number, extra = '') => note(x, 160, `        <grace/>\n${extra}`);

	it('marks the principal note after a grace note that holds the slur start inSlur false, and no skipped note inSlur', () => {
		const out = voiceNotes(xml(note(300, 160) + grace(400, sl('start')) + note(500, 160, sl('stop')) + note(700, 160)));
		expect(out.map((n) => [n.ordinal, n.skip ?? null, n.inSlur])).toEqual([[0, null, false], [1, 'grace', false], [2, null, false], [3, null, false]]);
	});

	it('gives a start to the next unskipped note and a stop to the last unskipped note before it, so a real slur still spans its principals', () => {
		const spans = voiceNotes(xml(note(300, 160, sl('start')) + note(500, 160) + grace(600, sl('stop')) + note(700, 160)));
		expect(spans.map((n) => n.inSlur)).toEqual([false, true, false, false]);
		const into = voiceNotes(xml(note(300, 160) + grace(400, sl('start')) + note(500, 160) + note(700, 160, sl('stop')) + note(900, 160)));
		expect(into.map((n) => n.inSlur)).toEqual([false, false, false, true, false]); // the start (carried to note 2) is not in its own span
	});

	it('seats three syllables on notes 0, 2, and 3 of four principal notes and counts the fourth as the one no-syllable breach, not as a melisma', () => {
		const music = xml(note(300, 160) + grace(400, sl('start')) + note(500, 160, sl('stop')) + note(700, 160) + note(900, 160));
		const { layout } = prepareUnderlay(page(), music, boxes);
		const { scale, pad } = layout.systems[0].rows[0].transform;
		const at = (text: string, x: number): WordBox => ({ text, x0: (x - 10) * scale + pad, x1: (x + 10) * scale + pad, y0: 16, y1: 48 });
		const seams: Seams = { isWord: (w) => ['мир', 'свет', 'ты'].includes(w), cut: (w) => [w] };
		const out = seatPage(layout, [[at('мир', 300), at('свет', 500), at('ты', 700)]], seams);
		expect(out.words.map((w) => w.syllables.map((y) => [y.text, y.note]))).toEqual([[['мир', 0]], [['свет', 2]], [['ты', 3]]]);
		expect(out.stats.counted.perSystem[0].slurReading).toBe(false);
		expect(out.stats.counted.breaches.map((b) => [b.id, b.kind])).toEqual([[4, 'no-syllable']]);
	});
});
