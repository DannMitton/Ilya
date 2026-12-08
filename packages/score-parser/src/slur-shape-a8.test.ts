/**
 * A8 (QUEUE row 145): a printed slur's shape, as Dann ruled it on 2026-12-07.
 * Brief `docs/sessions/brief-code-a8-slur-shape_r3_2026-12-07.md`, done-whens 1 to 5.
 *
 * The two song 1 fixtures are bars 4 to 6 only, by Dann's ruling (their `.provenance.md`). Bar 5's slur passes
 * over a bare triplet numeral near its right end (drop) or near its middle (truth). Stave: the shipping 5.5 px.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont } from './smufl-metadata';
import { renderAnalyzedStaff } from './staff-renderer';
import { numeralBox } from './tuplet-bracket';
import { slurPaths, slurSamples, type SlurPath } from './slur-path.test-support';
import { SLUR_RISE_CAP_SP, SLUR_RISE_PER_H } from './slur-curve';
import { SLUR_NUMERAL_CLEAR_SP } from './ties-and-slurs';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), prepareSmuflFont(readJson('bravura/bravura_metadata.json')));
const LG = 5.5;

async function render(xml: string): Promise<string> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	const analyzed = analyzeScore(res.score, { fR1: {} }, () => undefined, { generatedAt: '2026-12-08T00:00:00.000Z' });
	return renderAnalyzedStaff(res.score, analyzed, { font: maestro, fontFamily: 'Finale Maestro', lineGap: LG, staffMidY: 60, pxPerWhole: 110, minGap: 14 }); // the app's spacing (`ENGRAVING_DEFAULTS`)
}
const fixture = (name: string): string => readFileSync(new URL(`./fixtures/${name}.musicxml`, import.meta.url), 'utf8');
const riseSp = (a: SlurPath): number => (Math.abs(a.h) * SLUR_RISE_PER_H) / LG;
const spanSp = (a: SlurPath): number => (a.x2 - a.x1) / LG;
const numerals = (svg: string) => [...svg.matchAll(/<g data-tuplet="\d+"><text x="([\d.-]+)" y="([\d.-]+)"/g)].map((m) => numeralBox({ midX: +m[1], yBr: +m[2] - 3.5 }));

describe('A8 done-when 1: song 1 bar 5 rises at most the cap, above the numeral and clear of it', () => {
	it.each([
		['a8-song1-drop-bars-4-6', 'm1-0-1'],
		['a8-song1-truth-bars-4-6', 'm1-1-4'],
	])('%s, slur %s', async (name, id) => {
		const svg = await render(fixture(name));
		const slur = slurPaths(svg).find((s) => s.id === id)!;
		expect(slur).toBeDefined();
		expect(riseSp(slur)).toBeLessThanOrEqual(SLUR_RISE_CAP_SP + 1e-6);
		const boxes = numerals(svg).filter((b) => b.right >= slur.x1 && b.left <= slur.x2);
		expect(boxes.length).toBeGreaterThan(0);
		for (const box of boxes) {
			for (const p of slurSamples(slur, Math.max(slur.x1, box.left), Math.min(slur.x2, box.right))) {
				expect(p.y, `x ${p.x.toFixed(1)}`).toBeLessThanOrEqual(box.top - SLUR_NUMERAL_CLEAR_SP * LG + 0.01);
			}
		}
	});
});

describe('A8 done-when 2: bar 10 of the row 126 fixture', () => {
	it('rises at most the cap, above the numeral and clear of it', async () => {
		const svg = await render(fixture('row126-song1-bars-9-10'));
		const slur = slurPaths(svg).find((s) => s.id === 'm1-1-4')!;
		expect(riseSp(slur)).toBeLessThanOrEqual(SLUR_RISE_CAP_SP + 1e-6);
		const box = numerals(svg).find((b) => b.right >= slur.x1 && b.left <= slur.x2)!;
		for (const p of slurSamples(slur, Math.max(slur.x1, box.left), Math.min(slur.x2, box.right))) expect(p.y).toBeLessThanOrEqual(box.top - SLUR_NUMERAL_CLEAR_SP * LG + 0.01);
	});
});

describe('A8 done-whens 3 and 4: short slurs with nothing to clear, and the cap', () => {
	it('every slur under 3.6 sp on the fixtures rises between 0.65 and 1.0 sp, and none passes the cap', async () => {
		let short = 0;
		for (const name of ['a8-song1-drop-bars-4-6', 'a8-song1-truth-bars-4-6', 'row126-song1-bars-9-10']) {
			for (const s of slurPaths(await render(fixture(name)))) {
				expect(riseSp(s), `${name} ${s.id}`).toBeLessThanOrEqual(SLUR_RISE_CAP_SP + 1e-6);
				if (spanSp(s) < 3.6) {
					short++;
					expect(riseSp(s)).toBeGreaterThanOrEqual(0.65);
					expect(riseSp(s)).toBeLessThanOrEqual(1.0);
				}
			}
		}
		expect(short).toBeGreaterThan(0);
	});
});

describe('A8 done-when 5: a slur tilts with its melody', () => {
	const note = (step: string, oct: number, slur?: string) =>
		`<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>24</duration><type>quarter</type>${slur ? `<notations><slur type="${slur}" number="1"/></notations>` : ''}</note>`;
	const doc = (notes: string[]) =>
		`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>24</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${notes.join('')}</measure></part></score-partwise>`;

	it('over one pitch it is level', async () => {
		const [s] = slurPaths(await render(doc([note('C', 5, 'start'), note('C', 5), note('C', 5, 'stop'), note('C', 5)])));
		expect(s.y2).toBeCloseTo(s.y1, 6);
	});

	it('over a rising line it rises with it', async () => {
		const [s] = slurPaths(await render(doc([note('C', 5, 'start'), note('D', 5), note('E', 5), note('F', 5, 'stop')])));
		expect(s.y2).toBeLessThan(s.y1);
	});
});

describe('A8 done-when 6: the peak follows the line (Dann, 2026-12-08)', () => {
	const note = (step: string, oct: number, slur?: string) =>
		`<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>12</duration><type>eighth</type>${slur ? `<notations><slur type="${slur}" number="1"/></notations>` : ''}</note>`;
	const doc = (notes: string[]) =>
		`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>24</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${notes.join('')}</measure></part></score-partwise>`;
	const rightEndDownDeg = (s: SlurPath): number => {
		const m = s.d.match(/^M[\d.-]+ [\d.-]+ C [\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number);
		return (Math.atan2(m[3] - m[1], m[2] - m[0]) * 180) / Math.PI;
	};

	it('song 1 bar 5 (drop): the numeral near the right end moves the peak right and turns the right end down', async () => {
		const slur = slurPaths(await render(fixture('a8-song1-drop-bars-4-6'))).find((s) => s.id === 'm1-0-1')!;
		expect(slur.skew).toBeGreaterThan(0);
		expect(rightEndDownDeg(slur)).toBeGreaterThan(15);
	});

	it('song 1 bar 5 (truth): the numeral near the middle keeps the peak centred', async () => {
		const slur = slurPaths(await render(fixture('a8-song1-truth-bars-4-6'))).find((s) => s.id === 'm1-1-4')!;
		expect(slur.skew).toBe(0);
	});

	it('an even line peaks at the middle', async () => {
		const [s] = slurPaths(await render(doc([note('C', 5, 'start'), note('C', 5), note('C', 5), note('C', 5), note('C', 5), note('C', 5, 'stop'), note('C', 5), note('C', 5)])));
		expect(s.skew).toBe(0);
	});

	it('a line whose highest notes come early peaks early, and one whose highest come late peaks late', async () => {
		const [early] = slurPaths(await render(doc([note('C', 5, 'start'), note('A', 5), note('G', 5), note('D', 5), note('C', 5), note('C', 5, 'stop'), note('C', 5), note('C', 5)])));
		const [late] = slurPaths(await render(doc([note('C', 5, 'start'), note('C', 5), note('D', 5), note('G', 5), note('A', 5), note('C', 5, 'stop'), note('C', 5), note('C', 5)])));
		expect(early.skew).toBeLessThan(0);
		expect(late.skew).toBeGreaterThan(0);
	});
});
