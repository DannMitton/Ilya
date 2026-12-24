/**
 * completeTriplets, the check for triplets homr read without their bracket
 * (`triplets.ts`), on hand-built bars, and on homr's own reading of the
 * second page of *Sunless* 3 (Mussorgsky, IMSLP 113877, PDF page 6), as
 * homr-web 0.2.0-ilya.3 (model 465, OCR off) wrote it in headless Chromium
 * on 2026-10-06 from a 400 dpi greyscale PNG of the page.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { completeTriplets, conventionalSpace, readMetre } from './triplets';
import { joinPages } from './join-pages';

const C44 = { beats: 4, beatType: 4 };
const n = (type: string, duration: number, extra = '') =>
	`<note><pitch><step>C</step><octave>5</octave></pitch><duration>${duration}</duration><type>${type}</type>${extra}<voice>1</voice><staff>1</staff></note>`;
const r = (type: string, duration: number) => `<note><rest /><duration>${duration}</duration><type>${type}</type><voice>1</voice><staff>1</staff></note>`;
const T = '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>';
const durations = (bar: readonly string[]) => bar.map((t) => /<duration>(\d+)/.exec(t)?.[1]).filter(Boolean).map(Number);

describe('completeTriplets', () => {
	it('rule 1: a bar of half, quarter, half, quarter in 4/4 is read as triplets throughout', () => {
		// divisions 6: a quarter is 6, a half 12; as triplets 4 and 8.
		const bar = [n('half', 12), n('quarter', 6), r('half', 12), n('quarter', 6)];
		const out = completeTriplets(bar, C44, 6, false);
		expect(out.rule).toBe(1);
		expect(out.divisions).toBeNull();
		expect(out.children.every((t) => t.includes(T))).toBe(true);
		expect(durations(out.children)).toEqual([8, 4, 8, 4]);
		// The time-modification follows the type, as homr writes it.
		expect(out.children[0]).toContain(`<type>half</type>${T}<voice>`);
	});

	it('rule 2: a run of triplets homr marked runs on to the end of the bar when only that fills it', () => {
		// Nine triplet eighths (3/4), then a quarter and an eighth: 9/8 in 4/4.
		const marked = Array.from({ length: 9 }, () => n('eighth', 2, T));
		const bar = [...marked, n('quarter', 6), n('eighth', 3)];
		const out = completeTriplets(bar, C44, 6, false);
		expect(out.rule).toBe(2);
		expect(out.children.every((t) => t.includes(T))).toBe(true);
		expect(durations(out.children)).toEqual([...Array(9).fill(2), 4, 2]);
	});

	it('multiplies the divisions by 3 for the bar where two thirds of a duration is not whole', () => {
		// divisions 2: a quarter is 2, an eighth 1.
		const bar = [n('quarter', 2), n('eighth', 1), n('eighth', 1), n('quarter', 2), n('quarter', 2), n('quarter', 2), n('quarter', 2)];
		const out = completeTriplets(bar, C44, 2, false);
		expect(out.rule).toBe(1);
		expect(out.divisions).toBe(6);
		expect(out.children[0]).toBe('<attributes><divisions>6</divisions></attributes>');
		expect(durations(out.children)).toEqual([4, 2, 2, 4, 4, 4, 4]);
	});

	it('leaves alone a bar that adds up, a bar that states its own metre, and a bar too long by anything but a half', () => {
		const full = [n('half', 12), n('half', 12)];
		expect(completeTriplets(full, C44, 6, false).rule).toBeNull();
		const long = [n('half', 12), n('quarter', 6), n('half', 12), n('quarter', 6)];
		expect(completeTriplets(long, C44, 6, true).rule).toBeNull();
		const odd = [n('half', 12), n('half', 12), n('eighth', 3)];
		expect(completeTriplets(odd, C44, 6, false).rule).toBeNull();
		expect(completeTriplets(long, null, 6, false).rule).toBeNull();
	});

	it('leaves alone a dotted note, a chord, a second voice, and a tuplet other than 3 in 2', () => {
		const dotted = [n('half', 18, '<dot />'), n('half', 12), n('quarter', 6)];
		expect(completeTriplets(dotted, C44, 6, false).rule).toBeNull();
		const chord = [n('half', 12), `<note><chord />${n('half', 12).slice(6)}`, n('quarter', 6), n('half', 12), n('quarter', 6)];
		expect(completeTriplets(chord, C44, 6, false).rule).toBeNull();
		const backup = [n('half', 12), n('quarter', 6), '<backup><duration>18</duration></backup>', n('half', 12), n('quarter', 6)];
		expect(completeTriplets(backup, C44, 6, false).rule).toBeNull();
		const five = '<time-modification><actual-notes>5</actual-notes><normal-notes>4</normal-notes></time-modification>';
		const quintuplet = [...Array.from({ length: 5 }, () => n('eighth', 2, five)), n('half', 12), n('quarter', 6)];
		expect(completeTriplets(quintuplet, C44, 6, false).rule).toBeNull();
	});

	it('rule 3: the one choice of runs of three that fills a bar too long, beside triplets homr marked in part (Sunless 2, bar 9)', () => {
		// divisions 6. Printed: a quarter, three eighths under a 3, three quarters under a 3.
		// homr marked the last two quarters only: 6 + 3 + 3 + 3 + 6 + 4 + 4 = 29 sixths of a quarter, for 24.
		const bar = [n('quarter', 6), n('eighth', 3), n('eighth', 3), n('eighth', 3), n('quarter', 6), n('quarter', 4, T), n('quarter', 4, T)];
		const out = completeTriplets(bar, C44, 6, false);
		expect(out.rule).toBe(3);
		expect(out.divisions).toBeNull();
		expect(out.children.map((t) => t.includes(T))).toEqual([false, true, true, true, true, true, true]);
		expect(durations(out.children)).toEqual([6, 2, 2, 2, 4, 4, 4]);
	});

	it('rule 3 leaves a bar alone when two choices of runs fill it (Sunless 2, bar 7), or none can start where two of its notes would', () => {
		// divisions 4. Eight eighths, a dotted eighth rest, a sixteenth: 5/4. Runs at notes 1 to 3 and 4 to 6,
		// or 3 to 5 and 6 to 8, or 1 to 3 and 6 to 8, all fill the bar: only the brackets could choose.
		const six = [...Array.from({ length: 8 }, () => n('eighth', 2)), `<note><rest /><duration>3</duration><type>eighth</type><dot /><voice>1</voice><staff>1</staff></note>`, n('16th', 1)];
		expect(completeTriplets(six, C44, 4, false).rule).toBeNull();
		// An eighth, then quarters: no run of three quarters starts on a half of the bar.
		const late = [n('eighth', 3), n('quarter', 6), n('quarter', 6), n('quarter', 6), n('quarter', 6), n('eighth', 3)];
		expect(completeTriplets(late, C44, 6, false).rule).toBeNull();
	});

	it('makes the notes the page prints a 3 over a triplet, in a bar with grace notes (Gurilyov, «Раскаяние», bar 25)', () => {
		// divisions 4. A quarter, then sixteen sixteenths, two grace notes before the last three: 5/4 as homr wrote it.
		// The page prints a 3 over the last twelve, in four groups.
		const g = `<note><grace /><pitch><step>F</step><octave>4</octave></pitch><type>16th</type><voice>1</voice><staff>1</staff></note>`;
		const s16 = (i: number) => n('16th', 1, `<!-- imgpos: ${100 + 10 * i}, 50 -->`);
		const bar = [n('quarter', 4), ...[0, 1, 2, 3].map(s16), ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map(s16), g, g, ...[13, 14, 15].map(s16)];
		// The page prints a 3 over the middle of each of the last four groups: sounding notes 6, 9, 12, and 15.
		const look = () => ({ numbers: [6, 9, 12, 15].map((at) => ({ n: 3, m: null, at })), marksAt: [6, 9, 12, 15] });
		const out = completeTriplets(bar, C44, 4, false, look);
		expect(out.rule).toBe('page');
		const marked = out.children.filter((t) => /<note>/.test(t) && !/<grace/.test(t)).map((t) => t.includes(T));
		expect(marked).toEqual([false, false, false, false, false, ...Array(12).fill(true)]);
		// Without the page, the bar is left as homr wrote it, as before.
		expect(completeTriplets(bar, C44, 4, false).rule).toBeNull();
	});

	it('completes a bar where the page reads three of four printed 3s, with rule 3 choosing the one run a mark stands over (Gurilyov, «Раскаяние», bar 25)', () => {
		const g = `<note><grace /><pitch><step>F</step><octave>4</octave></pitch><type>16th</type><voice>1</voice><staff>1</staff></note>`;
		const bar = [n('quarter', 4), ...Array.from({ length: 13 }, () => n('16th', 1)), g, g, ...Array.from({ length: 3 }, () => n('16th', 1))];
		// The 3 over the second group (sounding notes 8 to 10, middle 9) is a mark the reader does not read; marks also stand near the bar's first notes.
		const look = () => ({ numbers: [6, 12, 15].map((at) => ({ n: 3, m: null, at })), marksAt: [0.45, 0.7, 6, 9, 12, 15] });
		const out = completeTriplets(bar, C44, 4, false, look);
		expect(out.rule).toBe(3);
		const marked = out.children.filter((t) => /<note>/.test(t) && !/<grace/.test(t)).map((t) => t.includes(T));
		expect(marked).toEqual([false, false, false, false, false, ...Array(12).fill(true)]);
		// With a mark over both runs that could complete the bar (notes 1 to 3, and 8 to 10), it is left as homr wrote it.
		expect(completeTriplets(bar, C44, 4, false, () => ({ ...look(), marksAt: [2, 6, 9, 12, 15] })).rule).toBeNull();
	});

	it('rule 3 stands down where the page shows no mark the size of a numeral (Gurilyov, «Раскаяние», bar 7)', () => {
		// divisions 2. A half, an eighth rest, two eighths, and a quarter where the page prints an eighth.
		const bar = [n('half', 4), r('eighth', 1), n('eighth', 1), n('eighth', 1), n('quarter', 2)];
		expect(completeTriplets(bar, C44, 2, false).rule).toBe(3);
		expect(completeTriplets(bar, C44, 2, false, () => ({ numbers: [], marksAt: [] })).rule).toBeNull();
		// Where a mark stands over the run that is not read as a 3 (Sunless 5, bar 9), or the page cannot be looked at, rule 3 acts as before.
		expect(completeTriplets(bar, C44, 2, false, () => ({ numbers: [], marksAt: [2] })).rule).toBe(3);
		expect(completeTriplets(bar, C44, 2, false, () => null).rule).toBe(3);
	});

	it('gives a tuplet its space by the convention (a desk default, to be checked against Gould): 3:2, 5:4, 6:4, 7:4, and 2:3 and 4:3 in compound metre', () => {
		const simple = { beats: 4, beatType: 4 };
		const six8 = { beats: 6, beatType: 8 };
		expect([3, 5, 6, 7, 9, 12].map((n) => conventionalSpace(n, simple))).toEqual([2, 4, 4, 4, 8, 8]);
		expect([2, 4, 8].map((n) => conventionalSpace(n, simple))).toEqual([null, null, null]);
		expect([2, 3, 4].map((n) => conventionalSpace(n, six8))).toEqual([3, 2, 3]);
	});

	it('makes five sixteenths the page prints a 5 over a quintuplet, 5 in the space of 4', () => {
		// divisions 4, 2/4: a quarter, then five sixteenths: 9/16 where the bar holds 8.
		const bar = [n('quarter', 4), ...[0, 1, 2, 3, 4].map(() => n('16th', 1))];
		const out = completeTriplets(bar, { beats: 2, beatType: 4 }, 4, false, () => ({ numbers: [{ n: 5, m: null, at: 3 }], marksAt: [3] }));
		expect(out.rule).toBe('page');
		expect(out.children.filter((t) => t.includes('<actual-notes>5</actual-notes><normal-notes>4</normal-notes>'))).toHaveLength(5);
		// Each sixteenth is four fifths of 1 division: the bar runs in five times the divisions.
		expect(out.divisions).toBe(20);
		expect(durations(out.children)).toEqual([20, 4, 4, 4, 4, 4]);
	});

	it('makes two eighths the page prints a 2 over a duplet in 6/8, 2 in the space of 3', () => {
		// divisions 2, 6/8: a dotted quarter, then two eighths where the page prints a duplet: 5/8, a bar too short.
		const bar = [n('quarter', 3, '<dot />'), n('eighth', 1), n('eighth', 1)];
		const look = () => ({ numbers: [{ n: 2, m: null, at: 1.5 }], marksAt: [1.5] });
		const out = completeTriplets(bar, { beats: 6, beatType: 8 }, 2, false, look);
		expect(out.rule).toBe('page');
		expect(out.children.filter((t) => t.includes('<actual-notes>2</actual-notes><normal-notes>3</normal-notes>'))).toHaveLength(2);
		expect(out.divisions).toBe(4);
		expect(durations(out.children)).toEqual([6, 3, 3]);
		// The same bar with no page is left alone: the rules act only on a bar too long.
		expect(completeTriplets(bar, { beats: 6, beatType: 8 }, 2, false).rule).toBeNull();
	});

	it('takes the space the page prints in a ratio, 7:6', () => {
		// divisions 4, 3/4: seven sixteenths and a dotted quarter, 13/16 where the bar holds 12; 7 in the space of 6 makes it fit.
		const bar = [...[0, 1, 2, 3, 4, 5, 6].map(() => n('16th', 1)), n('quarter', 6, '<dot />')];
		const out = completeTriplets(bar, { beats: 3, beatType: 4 }, 4, false, () => ({ numbers: [{ n: 7, m: 6, at: 3 }], marksAt: [3] }));
		expect(out.rule).toBe('page');
		expect(out.children.filter((t) => t.includes('<actual-notes>7</actual-notes><normal-notes>6</normal-notes>'))).toHaveLength(7);
	});

	it('makes four quarters the page prints a 4 over in 3/4 a quadruplet, 4 in the space of 3, where rule 3 made three of them a triplet (4F, bar 24)', () => {
		// divisions 2, 3/4: four plain quarters, 4/4 where the bar holds 3/4; the 4 stands over the run's middle.
		const bar = [n('quarter', 2), n('quarter', 2), n('quarter', 2), n('quarter', 2)];
		const look = () => ({ numbers: [{ n: 4, m: null, at: 1.476 }], marksAt: [1.476, 2.05, 3.05] });
		const out = completeTriplets(bar, { beats: 3, beatType: 4 }, 2, false, look);
		expect(out.rule).toBe('page');
		expect(out.children.filter((t) => t.includes('<actual-notes>4</actual-notes><normal-notes>3</normal-notes>'))).toHaveLength(4);
		// Each quarter is three quarters of 2 divisions: the bar runs in twice the divisions.
		expect(out.divisions).toBe(4);
		expect(durations(out.children)).toEqual([3, 3, 3, 3]);
		// With no page, rule 3 still reads the first three as a triplet, as before.
		expect(completeTriplets(bar, { beats: 3, beatType: 4 }, 2, false).rule).toBe(3);
	});

	it('makes two eighths the page prints a 2 over in 3/8 a duplet, 2 in the space of 3, beside notes that stand', () => {
		// divisions 2, 3/8: two plain eighths, 2/8 where the bar holds 3/8, a bar too short.
		const bar = [n('eighth', 1), n('eighth', 1)];
		const look = () => ({ numbers: [{ n: 2, m: null, at: 0.5 }], marksAt: [0.5] });
		const out = completeTriplets(bar, { beats: 3, beatType: 8 }, 2, false, look);
		expect(out.rule).toBe('page');
		expect(out.children.filter((t) => t.includes('<actual-notes>2</actual-notes><normal-notes>3</normal-notes>'))).toHaveLength(2);
		expect(durations(out.children)).toEqual([3, 3]);
	});

	it('gives a number with no space by convention none where the bar would need a space of n/2 or less, or where two such numbers stand', () => {
		const C34 = { beats: 3, beatType: 4 };
		// Four eighths and two quarters in 3/4: a 4 over the eighths would need the space of 2, half of 4.
		const full = [n('eighth', 1), n('eighth', 1), n('eighth', 1), n('eighth', 1), n('quarter', 2), n('quarter', 2)];
		expect(completeTriplets(full, C34, 2, false, () => ({ numbers: [{ n: 4, m: null, at: 1.5 }], marksAt: [1.5] })).rule).toBeNull();
		// Four sixteenths and a dotted half in 3/4: the 4 would need no space at all.
		const over = [n('16th', 1), n('16th', 1), n('16th', 1), n('16th', 1), n('half', 12, '<dot />')];
		expect(completeTriplets(over, C34, 4, false, () => ({ numbers: [{ n: 4, m: null, at: 1.5 }], marksAt: [1.5] })).rule).toBeNull();
		// Two 4s over eight quarters in 3/4: which space each takes is not named by the bar, so neither is read.
		const two = Array.from({ length: 8 }, () => n('quarter', 2));
		const both = () => ({ numbers: [{ n: 4, m: null, at: 1.5 }, { n: 4, m: null, at: 5.5 }], marksAt: [1.5, 5.5] });
		expect(completeTriplets(two, C34, 2, false, both).rule).toBeNull();
	});

	it('changes nothing where a number read does not make the bar fit its metre', () => {
		const bar = [n('quarter', 4), ...[0, 1, 2, 3, 4].map(() => n('16th', 1))];
		const out = completeTriplets(bar, { beats: 2, beatType: 4 }, 4, false, () => ({ numbers: [{ n: 6, m: null, at: 3 }], marksAt: [3] }));
		expect(out.rule).toBeNull();
		expect(out.children).toEqual(bar);
	});

	it('reads a metre in the form the join keeps it', () => {
		expect(readMetre('<beats>3</beats><beat-type>8</beat-type>')).toEqual({ beats: 3, beatType: 8 });
		expect(readMetre(null)).toBeNull();
	});
});

describe('the triplet check inside joinPages', () => {
	const page = (body: string) =>
		`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${body}</part></score-partwise>`;
	const head = '<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>';

	it('changes a long bar, restores the divisions at the next bar, and leaves a full bar alone', () => {
		const out = joinPages([
			page(
				`<measure number="1">${head}${n('whole', 8)}</measure>` +
					`<measure number="2">${n('half', 4)}${n('quarter', 2)}${n('half', 4)}${n('quarter', 2)}</measure>` +
					`<measure number="3">${n('whole', 8)}</measure>`,
			),
		]);
		const bars = out.split('<measure ').slice(1);
		expect(bars[0]).not.toContain('time-modification');
		expect(bars[1].match(/<time-modification>/g)).toHaveLength(4);
		expect(bars[1]).toContain('<attributes><divisions>6</divisions></attributes>');
		expect(durations([bars[1]])).toEqual([8]);
		expect(bars[2]).toContain('<attributes><divisions>2</divisions></attributes>');
		expect(bars[2]).not.toContain('time-modification');
	});

	it('gives Ilya\'s score parser triplets that fill the bar, and the next bar its own divisions', async () => {
		const out = joinPages([
			page(
				`<measure number="1">${head}${n('half', 4)}${n('quarter', 2)}${n('half', 4)}${n('quarter', 2)}</measure>` +
					`<measure number="2">${n('half', 4)}${n('half', 4)}</measure>`,
			),
		]);
		// The first bar states the metre, so it is left alone: the second page's bars are the ones changed.
		expect(out).not.toContain('time-modification');
		const two = joinPages([page(`<measure number="1">${head}${n('whole', 8)}</measure>`), page(`<measure number="1">${n('half', 4)}${n('quarter', 2)}${n('half', 4)}${n('quarter', 2)}</measure><measure number="2">${n('half', 4)}${n('half', 4)}</measure>`)]);
		const result = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(two) as unknown as Document, sourcePath: 'triplets.musicxml' });
		const score = result.score!;
		const inBar = (i: number) => score.vocalLine.filter((ev) => ev.measureIndex === score.measures[i].index).map((ev) => ev.duration.fraction);
		expect(inBar(1)).toEqual([
			{ numerator: 1, denominator: 3 },
			{ numerator: 1, denominator: 6 },
			{ numerator: 1, denominator: 3 },
			{ numerator: 1, denominator: 6 },
		]);
		expect(inBar(1).every((f, i) => score.vocalLine.filter((ev) => ev.measureIndex === score.measures[1].index)[i].duration.tuplet?.actualNotes === 3)).toBe(true);
		expect(inBar(2)).toEqual([
			{ numerator: 1, denominator: 2 },
			{ numerator: 1, denominator: 2 },
		]);
	});

	it('leaves alone a bar where homr read a time signature equal to the metre in force (Kabalevsky op. 52 no. 9, bar 29)', () => {
		// Page 2 opens with the writer's own metre beside <divisions>, then the time signature homr read:
		// a printed 3/2 that homr can only state as the 4/4 already in force. The bar holds 3/2 of plain notes.
		const writers = '<attributes><divisions>2</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>';
		const printed = '<attributes><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>';
		const long = `${n('half', 4)}${n('quarter', 2)}${n('half', 4)}${n('quarter', 2)}`;
		const out = joinPages([
			page(`<measure number="1">${head}${n('whole', 8)}</measure>`),
			page(`<measure number="1">${writers}${printed}${long}</measure><measure number="2">${long}</measure>`),
		]);
		const bars = out.split('<measure ').slice(1);
		// The restated metre is dropped, and the bar it stood in is left as homr read it.
		expect(bars[1]).not.toContain('<time>');
		expect(bars[1]).not.toContain('time-modification');
		// The next bar, with no time signature read, is still checked.
		expect(bars[2].match(/<time-modification>/g)).toHaveLength(4);
	});

	it('on homr\'s second page of Sunless 3, adds triplets to the seven bars that are half again too long, and to no other bar', () => {
		const first = page(`<measure number="1">${head}${n('whole', 8)}</measure>`);
		const real = readFileSync(new URL('./fixtures/sun3-2.musicxml', import.meta.url), 'utf8');
		const count = (bar: string) => (bar.match(/<time-modification>/g) ?? []).length;
		const raw = real.split('<measure ').slice(1);
		const joined = joinPages([first, real]).split('<measure ').slice(2);
		expect(joined).toHaveLength(12);
		// Bars 5, 6, 7, 10, and 11 of the page. Bars 8 and 9 hold the printed 3 read as a whole note, which is taken out (`misread-bar.ts`, lane 195), and bar 12 does not add up to half again.
		expect(joined.map((bar, i) => count(bar) - count(raw[i]))).toEqual([0, 0, 0, 0, 4, 5, 4, 2, 4, 4, 7, 0]);
	});
});
