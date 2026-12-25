/**
 * Row 129: a beamed triplet is drawn as the publisher draws it (Dann 2026-10-19 23:21):
 * no bracket, the numeral centred on the middle note, and the slur given the room
 * the missing bracket leaves.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont } from './smufl-metadata';
import { renderAnalyzedStaff } from './staff-renderer';
import { numeralBox, tupletGroups } from './tuplet-bracket';
import { slurPaths, slurYAt } from './slur-path.test-support';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), prepareSmuflFont(readJson('bravura/bravura_metadata.json')));

async function render(xml: string): Promise<string> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	const analyzed = analyzeScore(res.score, { fR1: {} }, () => undefined, { generatedAt: '2026-10-20T00:00:00.000Z' });
	return renderAnalyzedStaff(res.score, analyzed, { font: maestro, fontFamily: 'Finale Maestro', lineGap: 5.5, staffMidY: 60 });
}

const trip = (actual: number, normal: number) => `<time-modification><actual-notes>${actual}</actual-notes><normal-notes>${normal}</normal-notes></time-modification>`;
const note = (step: string, oct: number, type: string, dur: number, extra = '', notations = '') =>
	`<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>${dur}</duration><type>${type}</type>${extra}${notations ? `<notations>${notations}</notations>` : ''}</note>`;
const doc = (body: string) =>
	`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>24</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${body}</measure></part></score-partwise>`;
const halfRest = '<note><rest/><duration>72</duration><type>half</type><dot/></note>';
const T3 = trip(3, 2);

/** The numeral groups: x and y of the 3, and whether any line is drawn with it. */
const groups = (svg: string) =>
	[...svg.matchAll(/<g data-tuplet="(\d+)">(.*?)<\/g>/g)].map((g) => {
		const num = g[2].match(/<text x="([\d.-]+)" y="([\d.-]+)"/)!;
		return { n: +g[1], x: +num[1], y: +num[2], lines: (g[2].match(/<line /g) ?? []).length };
	});
/** Each note's own group: the head glyph's x and y, and the stem line's x. */
const notesOf = (svg: string) =>
	svg.split('<g data-event-id=').slice(1).map((chunk) => {
		const head = chunk.match(/<text x="([\d.-]+)" y="([\d.-]+)"/)!;
		const stem = chunk.match(/<line x1="([\d.-]+)"/);
		return { headX: +head[1], headY: +head[2], stemX: stem ? +stem[1] : NaN };
	});
const headW = maestro.glyph('noteheadBlack').widthSp * 5.5;

describe('row 129: a beamed triplet has no bracket', () => {
	it('stems up: no line, and the 3 stands over the middle stem', async () => {
		const svg = await render(doc(note('G', 4, 'eighth', 8, T3) + note('A', 4, 'eighth', 8, T3) + note('G', 4, 'eighth', 8, T3) + halfRest));
		const g = groups(svg);
		expect(g).toHaveLength(1);
		expect(g[0].lines).toBe(0);
		expect(svg).toContain('data-beam-level="1"');
		expect(Math.abs(g[0].x - notesOf(svg)[1].stemX)).toBeLessThanOrEqual(0.5);
	});

	it('stems down: no line, and the 3 stands over the middle notehead', async () => {
		const svg = await render(doc(note('D', 5, 'eighth', 8, T3) + note('E', 5, 'eighth', 8, T3) + note('D', 5, 'eighth', 8, T3) + halfRest));
		const g = groups(svg);
		expect(g).toHaveLength(1);
		expect(g[0].lines).toBe(0);
		expect(Math.abs(g[0].x - (notesOf(svg)[1].headX + headW / 2))).toBeLessThanOrEqual(0.5);
		// the numeral stands above the middle notehead
		const midHeadY = notesOf(svg)[1].headY;
		expect(g[0].y).toBeLessThan(midHeadY);
	});

	it('two beamed notes and one unbeamed keep the bracket', async () => {
		const svg = await render(doc(note('G', 4, 'eighth', 8, T3) + note('A', 4, 'eighth', 8, T3) + note('G', 4, 'quarter', 16, T3) + halfRest));
		const g = groups(svg);
		expect(g).toHaveLength(1);
		expect(g[0].lines).toBe(4);
	});

	it('an even-count run keeps the bracket', async () => {
		const svg = await render(doc(note('G', 4, 'eighth', 12, trip(2, 3)) + note('A', 4, 'eighth', 12, trip(2, 3)) + halfRest));
		expect(svg).toContain('data-beam-level="1"');
		const g = groups(svg);
		expect(g).toHaveLength(1);
		expect(g[0].n).toBe(2);
		expect(g[0].lines).toBe(4);
	});

	it('an unbeamed triplet of quarters keeps the bracket', async () => {
		const svg = await render(doc(note('G', 4, 'quarter', 16, T3) + note('A', 4, 'quarter', 16, T3) + note('G', 4, 'quarter', 16, T3)));
		expect(groups(svg)[0].lines).toBe(4);
	});
});

describe('row 129: the slur has only the numeral to clear', () => {
	// A8: the slur is a cubic; its height at x comes from `slurCurve`, through the shared reader.
	const arcs = (svg: string) => slurPaths(svg);
	const yAt = slurYAt;
	const slurOver = (slur: string | undefined, end: string | undefined) =>
		doc(
			note('G', 4, 'eighth', 8, T3, slur ? `<slur type="start" number="1"/>` : '') +
				note('A', 4, 'eighth', 8, T3) +
				note('G', 4, 'eighth', 8, T3) +
				note('C', 5, 'quarter', 24, '', end ? `<slur type="stop" number="1"/>` : '') +
				halfRest,
		);

	it('a slur passing over a bracketless triplet clears the numeral’s box', async () => {
		const svg = await render(slurOver('s', 'e'));
		const g = groups(svg)[0];
		const a = arcs(svg)[0];
		const box = numeralBox({ midX: g.x, yBr: g.y - 3.5 });
		expect(g.lines).toBe(0);
		for (let x = Math.max(a.x1, box.left); x <= Math.min(a.x2, box.right); x += 0.5) expect(yAt(a, x)).toBeLessThan(box.top);
	});

	it('the slur at bar 10 of song 1 ends at the head and the beam, where the bracket line held it higher', async () => {
		// Before this row the second slur of the fixture began at y 39.33 raised to the bracket's line, 31.33 (`f93b9e5`+), and its numeral stood off-centre at x 557.47.
		const xml = readFileSync(new URL('./fixtures/row126-song1-bars-9-10.musicxml', import.meta.url), 'utf8');
		const svg = await render(xml);
		const a = arcs(svg)[2];
		expect(a.y1).toBeGreaterThan(31.33);
		const g = groups(svg)[1];
		expect(g.lines).toBe(0);
		expect(g.x).toBeCloseTo(560.72, 1);
	});
});

describe('a duplet printed 2 whose ratio is 4:3 (two halves for three quarters, lane 195)', () => {
	it('is drawn as one group of two notes under a 2', async () => {
		const tm = '<time-modification><actual-notes>4</actual-notes><normal-notes>3</normal-notes><normal-type>quarter</normal-type></time-modification>';
		const two = '<tuplet><tuplet-actual><tuplet-number>2</tuplet-number></tuplet-actual></tuplet>';
		const g = groups(await render(doc(note('E', 4, 'half', 36, tm, two) + note('E', 4, 'half', 36, tm, two) + '<note><rest/><duration>24</duration><type>quarter</type></note>')));
		expect(g.map((x) => x.n)).toEqual([2]);
	});
});

describe('a group under a number is told by its time, not by a count of notes (lane 195)', () => {
	/** `q` a quarter, `h` a half, `e` an eighth, `s` a sixteenth, all under 3:2; the groups as their letters. */
	const BASE: Record<string, string> = { h: 'half', q: 'quarter', e: 'eighth', s: '16th' };
	const split = (line: string, actual = 3, normal = 2, normalType?: string) =>
		tupletGroups([...line].map((c) => ({ c, ev: { measureIndex: 0, duration: { base: BASE[c], dots: 0, tuplet: { actualNotes: actual, normalNotes: normal, normalType: normalType ?? BASE[c] } } } }))).map((g) => g.map((p) => p.c).join(''));

	it('groups the bars of Sunless 3 as they are printed', () => {
		expect(split('hqhq')).toEqual(['hq', 'hq']); // bar 17
		expect(split('hqqeeq')).toEqual(['hq', 'qeeq']); // bar 20
		expect(split('qeeqqqq')).toEqual(['qeeq', 'qqq']); // bar 23
		expect(split('qqqhess')).toEqual(['qqq', 'hess']); // bar 24
		expect(split('eeeeeeeeeqe')).toEqual(['eee', 'eee', 'eee', 'qe']); // bar 32
		expect(split('eeeqeeeeqe')).toEqual(['eee', 'qe', 'eee', 'qe']); // bar 34
	});

	it('groups by the value the file names, keeps a quadruplet whole, and divides mixed values', () => {
		expect(split('hh', 4, 3, 'quarter')).toEqual(['hh']);
		expect(split('eeeeeeee', 4, 3)).toEqual(['eeee', 'eeee']);
		expect(split('qqqeee')).toEqual(['qqq', 'eee']);
		expect(split('qe', 3, 2, 'eighth')).toEqual(['qe']);
		expect(split('eeeee')).toEqual(['eee', 'ee']);
	});

	it('draws a triplet inside a triplet: a bracketed 3 over a bare 3, and the inner beam stops between them (Mussorgsky, «Где ты, звёздочка?», bar 5)', async () => {
		const outer = `<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes><normal-type>eighth</normal-type></time-modification>`;
		const side = (step: string) => note(step, 4, '16th', 4, outer);
		// Durations in thirds of a division are not whole, so the inner notes run in 72 divisions to the quarter.
		const inner = (step: string) => note(step, 4, '16th', 8, trip(9, 4), '<tuplet><tuplet-actual><tuplet-number>3</tuplet-number></tuplet-actual></tuplet>');
		const seven = [side('B'), side('B'), inner('B'), inner('B'), inner('B'), side('A'), side('B')].join('').replace(/<duration>4</g, '<duration>12<');
		const svg = await render(doc(seven + '<note><rest/><duration>216</duration><type>half</type><dot/></note>').replace('<divisions>24<', '<divisions>72<'));
		const [low, high] = groups(svg).sort((a, b) => b.y - a.y);
		expect([low.n, low.lines, high.n, high.lines]).toEqual([3, 0, 3, 4]);
		expect(low.y - high.y).toBeGreaterThanOrEqual(11);
		expect((svg.match(/data-beam-level="1"/g) ?? []).length).toBe(1);
		expect((svg.match(/data-beam-level="2"/g) ?? []).length).toBe(3);
	});

	it('draws one 3 over a half and a quarter, and the dot of a dotted rest', async () => {
		const pair = note('B', 4, 'half', 32, T3) + note('B', 4, 'quarter', 16, T3);
		expect(groups(await render(doc(pair + pair))).map((x) => x.n)).toEqual([3, 3]);
		const dot = String.fromCodePoint(0xe1e7);
		const rest = (d: string) => doc(note('G', 4, 'quarter', 24) + `<note><rest/><duration>72</duration><type>half</type>${d}</note>`);
		const count = (svg: string) => svg.split(dot).length - 1 + (svg.match(/&#xE1E7;/gi) ?? []).length;
		expect(count(await render(rest('<dot/>')))).toBe(1);
		expect(count(await render(rest('')))).toBe(0);
	});

	it('draws a slur outside the one it encloses, at the end they share and over all of it (Mussorgsky, «Где ты, звёздочка?», bars 6 and 8)', async () => {
		const end = (n: number, type: string) => `<slur number="${n}" type="${type}"/>`;
		const line = (marks: string[]) => doc(['F', 'E', 'F', 'E'].map((step, i) => note(step, 5, 'quarter', 24, '', marks[i])).join(''));
		for (const marks of [
			[end(2, 'start'), '', end(1, 'start'), end(1, 'stop') + end(2, 'stop')],
			[end(1, 'start') + end(2, 'start'), '', end(1, 'stop'), end(2, 'stop')],
		]) {
			const both = slurPaths(await render(line(marks))).sort((a, b) => b.x2 - b.x1 - (a.x2 - a.x1));
			expect(both).toHaveLength(2);
			const [outer, inner] = both;
			for (const t of [0.02, 0.25, 0.5, 0.75, 0.98]) {
				const x = inner.x1 + (inner.x2 - inner.x1) * t;
				if (x <= outer.x1 || x >= outer.x2) continue;
				expect(slurYAt(inner, x) - slurYAt(outer, x)).toBeGreaterThan(2);
			}
		}
	});
});
