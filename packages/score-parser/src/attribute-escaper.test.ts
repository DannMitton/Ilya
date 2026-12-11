/**
 * N.204 lane 125, step 3 (entry 23, defect N204-c-D5): one attribute escaper.
 * A measure number or a note id holding `"`, `'`, `&`, or `$` draws well-formed
 * markup with no injected attribute; a lyric's text node keeps its bytes.
 */
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont, type PreparedSmuflFont } from './smufl-metadata';
import { renderAnalyzedStaff, type StaffRenderOptions } from './staff-renderer';
import { renderSystemSlice } from './page-layout';
import type { ParsedScore } from './types';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const bravura = prepareSmuflFont(readJson('bravura/bravura_metadata.json'));
const maestro: PreparedSmuflFont = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), bravura);
const OPTS: StaffRenderOptions = { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60 };
const ATTRS = '<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>';
const xmlAttr = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

async function parse(measures: Array<{ number: string; notes: string }>): Promise<ParsedScore> {
	const body = measures.map((m, i) => `<measure number="${xmlAttr(m.number)}">${i === 0 ? ATTRS : ''}${m.notes}</measure>`).join('');
	const xml = `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${body}</part></score-partwise>`;
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never)).score;
}
/** A sharp quarter note with a supplied id, so the accidental is drawn and tagged `data-of-event`. */
const sharp = (id: string, lyric = ''): string =>
	`<note id="${xmlAttr(id)}"><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>1</duration><type>quarter</type><accidental>sharp</accidental>${lyric ? `<lyric number="1"><syllabic>single</syllabic><text>${xmlAttr(lyric)}</text></lyric>` : ''}</note>`;
const rest = (n: number): string => `<note><rest/><duration>${n}</duration><type>${n === 3 ? 'half' : 'quarter'}</type>${n === 3 ? '<dot/>' : ''}</note>`;
const analyse = (s: ParsedScore) => analyzeScore(s, { fR1: {} }, () => undefined, { generatedAt: '2026-10-20T00:00:00.000Z' });

/** Every tag is `<name` then only `name="value"` pairs whose value holds no `"` or `<`. */
function wellFormed(svg: string): string[] {
	const bad: string[] = [];
	for (const m of svg.matchAll(/<[^!?/][^>]*>/g)) if (!/^<[\w:-]+(\s+[\w:-]+="[^"<]*")*\s*\/?>$/.test(m[0])) bad.push(m[0]);
	return bad;
}
const unescape = (v: string): string => v.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** The attribute names inside the tags only: a text node may hold `"` (it keeps the three-character escape). */
const attrNames = (svg: string): string[] => [...svg.matchAll(/<[^!?/][^>]*>/g)].flatMap((t) => [...t[0].matchAll(/\s([\w:-]+)="[^"]*"/g)].map((m) => m[1]));
const attrValues = (svg: string, name: string): string[] => [...svg.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => unescape(m[1]));

describe('step 3: one attribute escaper', () => {
	it.each([["a$'b"], ['a$&b']])('id %s gives one well-formed data-of-event that reads back as the id', async (id) => {
		const score = await parse([{ number: '1', notes: sharp(id) + rest(3) }]);
		const svg = renderAnalyzedStaff(score, analyse(score), OPTS);
		expect(wellFormed(svg)).toEqual([]);
		expect(attrValues(svg, 'data-of-event')).toEqual([id]);
		expect(attrValues(svg, 'data-event-id')).toContain(id);
	});

	it('a measure number and a note id holding " and ’ draw well-formed SVG, with no injected attribute', async () => {
		const id = `n"1' onclick="x`;
		const number = `2" onload="x'`;
		const score = await parse([
			{ number: '1', notes: rest(1) + rest(3) },
			{ number, notes: sharp(id) + rest(3) },
		]);
		const svg = renderSystemSlice(score, analyse(score), OPTS, 1, 1, { finalBarline: true, targetWidth: 400 });
		expect(wellFormed(svg)).toEqual([]);
		expect(attrNames(svg)).not.toContain('onclick');
		expect(attrNames(svg)).not.toContain('onload');
		expect(attrValues(svg, 'data-of-event')).toEqual([id]);
		expect(attrValues(svg, 'data-bar-number')).toContain(number);
	});

	it('a lyric holding " and ’ draws the same text node as before the change (hash taken at the base, a15baeb4)', async () => {
		const score = await parse([{ number: '1', notes: sharp('n1', `"ла'`) + rest(3) }]);
		const svg = renderAnalyzedStaff(score, analyse(score), { ...OPTS, cyrPreview: { n1: `"ла'` } } as StaffRenderOptions);
		const texts = [...svg.matchAll(/<text[^>]*>[^<]*ла[^<]*<\/text>/g)].map((m) => m[0]);
		expect(texts.length).toBeGreaterThan(0);
		expect(createHash('sha256').update(texts.join('\n')).digest('hex')).toBe('4074646769f08b289f7c1219404688c7d9c50f28c0a9ea5c8b32e7f400cdf6e2');
	});
});
