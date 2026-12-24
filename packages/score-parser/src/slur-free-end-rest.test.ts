/**
 * N.204 lane 125, step 2b (entry 39, defect N204-c-D2): a half slur whose free
 * end sits beside a rest at a line break drew nothing and threw, so the whole
 * score failed to appear. A free end stands at the content edge and reads no
 * pitch; these tests pin that for each kind of half, and a control pins the
 * markup of a half whose free end sits beside a note.
 */
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont, type PreparedSmuflFont } from './smufl-metadata';
import type { StaffRenderOptions } from './staff-renderer';
import { renderSystemSlice } from './page-layout';
import type { ParsedScore } from './types';
import type { AnalyzedScore } from './analysis-types';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const bravura = prepareSmuflFont(readJson('bravura/bravura_metadata.json'));
const maestro: PreparedSmuflFont = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), bravura);
const analyse = (parsed: ParsedScore): AnalyzedScore => analyzeScore(parsed, { fR1: {} }, () => undefined, { generatedAt: '2026-10-20T00:00:00.000Z' });
const OPTS: StaffRenderOptions = { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60 };

async function parse(bars: string[][]): Promise<ParsedScore> {
	const measures = bars
		.map((b, i) =>
			i === 0
				? `<measure number="1"><attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${b.join('')}</measure>`
				: `<measure number="${i + 1}">${b.join('')}</measure>`,
		)
		.join('');
	const xml = `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${measures}</part></score-partwise>`;
	const r = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	return r.score;
}
const N = (step: string, slur?: 'start' | 'stop'): string =>
	`<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${slur ? `<notations><slur type="${slur}" number="1"/></notations>` : ''}</note>`;
const R = '<note><rest/><duration>1</duration><type>quarter</type></note>';
const slice = (score: ParsedScore, a: number, b: number): string => renderSystemSlice(score, analyse(score), OPTS, a, b, { finalBarline: false, targetWidth: 600 });
const halves = (svg: string): string[] => [...svg.matchAll(/data-slur-half="([^"]*)"/g)].map((m) => m[1]);

describe('step 2b: a half slur whose free end sits beside a rest', () => {
	it('a half "out" on a system that ends with a rest draws, and does not throw', async () => {
		const score = await parse([[N('C', 'start'), N('D'), N('E'), R], [N('F', 'stop'), N('G'), N('A'), N('B')]]);
		let svg = '';
		expect(() => (svg = slice(score, 0, 0))).not.toThrow();
		expect(halves(svg)).toEqual(['out']);
	});

	it('a half "in" on a system that opens with a rest draws, and does not throw', async () => {
		const score = await parse([[N('C'), N('D'), N('E'), N('F', 'start')], [R, N('G'), N('A', 'stop'), N('B')]]);
		let svg = '';
		expect(() => (svg = slice(score, 1, 1))).not.toThrow();
		expect(halves(svg)).toEqual(['in']);
	});

	it('a "through" slur on a system with a rest at each edge draws, and does not throw', async () => {
		const score = await parse([[N('C'), N('D'), N('E'), N('F', 'start')], [R, N('G'), N('A'), R], [N('B', 'stop'), N('A'), N('G'), N('F')]]);
		let svg = '';
		expect(() => (svg = slice(score, 1, 1))).not.toThrow();
		expect(halves(svg)).toEqual(['through']);
	});

	it('control: a half whose free end sits beside a note draws the same markup as before the fix (hashes taken at the base, a15baeb4; the two that arrive re-taken in N.204 c-D1, which starts them after the head)', async () => {
		const score = await parse([[N('C', 'start'), N('D'), N('E'), N('F')], [N('G'), N('A'), N('B'), N('C')], [N('D', 'stop'), N('E'), N('F'), N('G')]]);
		const sha = (s: string): string => createHash('sha256').update(s).digest('hex');
		const out = slice(score, 0, 0);
		const through = slice(score, 1, 1);
		const inn = slice(score, 2, 2);
		expect([halves(out), halves(through), halves(inn)]).toEqual([['out'], ['through'], ['in']]);
		expect([sha(out), sha(through), sha(inn)]).toEqual([
			'44b9247d3153bd17cf2b52dad65ab73dc728235f78c03d3414feab5ab175f0e8',
			'2de27af14e489c9f5b765740ad9900f118aa374c105d3afd3b44a2fd213e10e4',
			'7786bfb13eab0657f2d9755b740d7b4025b6a08feb4a881645fae3f647a9e9e9',
		]);
	});
});
