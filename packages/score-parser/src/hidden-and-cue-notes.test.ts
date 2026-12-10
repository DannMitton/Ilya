/**
 * N.204 lane 125, step 1 (ledger N204-x-HIDDEN-1): a `<note>` the file does not
 * print (`print-object="no"`) or prints as a cue (`<cue/>`) advances the cursor
 * by its duration and adds no event. One warning names the count for the file.
 * Every kept note keeps its id, and no two events share one.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { analyzeScore } from './overlay-engine';
import { prepareSmuflFont, type PreparedSmuflFont } from './smufl-metadata';
import type { StaffRenderOptions } from './staff-renderer';
import { paginateScore } from './page-layout';
import type { ParseResult } from './types';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const bravura = prepareSmuflFont(readJson('bravura/bravura_metadata.json'));
const maestro: PreparedSmuflFont = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json'), bravura);
const OPTS: StaffRenderOptions = { font: maestro, fontFamily: 'Finale Maestro', lineGap: 12, staffMidY: 60 };

const ATTRS = '<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>';
const doc = (...bars: string[]): string =>
	`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${bars
		.map((b, i) => `<measure number="${i + 1}">${i === 0 ? ATTRS : ''}${b}</measure>`)
		.join('')}</part></score-partwise>`;
/** A quarter note; `attrs` go on `<note>`, `inner` after `<type>`. */
const N = (step: string, attrs = '', inner = '', lyric = ''): string =>
	`<note${attrs}><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration>${inner.includes('<cue/>') ? '' : ''}<type>quarter</type>${inner}${lyric ? `<lyric number="1"><syllabic>single</syllabic><text>${lyric}</text></lyric>` : ''}</note>`;
const CUE = (step: string): string => `<note><cue/><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>`;
const HID = ' print-object="no"';
const tie = (t: 'start' | 'stop'): string => `<tie type="${t}"/><notations><tied type="${t}"/></notations>`;
const slur = (t: 'start' | 'stop'): string => `<notations><slur type="${t}" number="1"/></notations>`;

async function parse(xml: string): Promise<ParseResult> {
	return new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
}
const ids = (r: ParseResult): string[] => r.score.vocalLine.map((e) => e.id);
const unique = (r: ParseResult): boolean => new Set(ids(r)).size === ids(r).length;
const leftOut = (r: ParseResult) => r.warnings.filter((w) => /not print/.test(w.message));
const draws = (r: ParseResult): void => {
	const analyzed = analyzeScore(r.score, { fR1: {} }, () => undefined, { generatedAt: '2026-10-20T00:00:00.000Z' });
	paginateScore(r.score, analyzed, { ...OPTS, pageWidth: 520, pageHeight: 900, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
};

describe('step 1: hidden and cue notes add no event', () => {
	it('a vocal note marked print-object="no" is not drawn or counted; the cursor still moves', async () => {
		const r = await parse(doc(N('C') + N('D', HID) + N('E') + N('F')));
		expect(ids(r)).toEqual(['m0-0-1', 'm0-1-2', 'm0-3-4']);
		expect(unique(r)).toBe(true);
		expect(leftOut(r)).toHaveLength(1);
		expect(leftOut(r)[0].code).toBe('unrecognised-element');
		expect(leftOut(r)[0].message).toContain('1 ');
	});

	it('a hidden whole rest in a second voice adds no rest on beat 1, and no id is shared', async () => {
		const hiddenRest = `<backup><duration>4</duration></backup><note${HID}><rest/><duration>4</duration><voice>2</voice><type>whole</type></note>`;
		const r = await parse(doc(N('C') + N('D') + N('E') + N('F') + hiddenRest));
		expect(ids(r)).toEqual(['m0-0-1', 'm0-1-4', 'm0-1-2', 'm0-3-4']);
		expect(r.score.vocalLine.filter((e) => e.type === 'rest')).toHaveLength(0);
		expect(unique(r)).toBe(true);
	});

	it('a cue note adds no event', async () => {
		const r = await parse(doc(N('C') + CUE('D') + N('E') + N('F')));
		expect(ids(r)).toEqual(['m0-0-1', 'm0-1-2', 'm0-3-4']);
		expect(unique(r)).toBe(true);
	});

	it('a hidden note carrying a lyric adds no event and no syllable', async () => {
		const r = await parse(doc(N('C', '', '', 'ла') + N('D', HID, '', 'ли') + N('E', '', '', 'лу') + N('F')));
		expect(ids(r)).toEqual(['m0-0-1', 'm0-1-2', 'm0-3-4']);
		expect(r.score.vocalLine.map((e) => e.syllable?.text ?? '')).toEqual(['ла', 'лу', '']);
	});

	it('the verse census skips a hidden or cue note: a verse only it sang takes no number', async () => {
		const lyric = (n: number, t: string): string => `<lyric number="${n}"><syllabic>single</syllabic><text>${t}</text></lyric>`;
		const D = `<note${HID}><pitch><step>D</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${lyric(2, 'x')}</note>`;
		const E = `<note><pitch><step>E</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${lyric(3, 'y')}</note>`;
		const r = await parse(doc(N('C', '', '', 'ла') + D + E + N('F')));
		expect(r.score.vocalLine.find((e) => e.syllable?.text === 'y')?.syllable?.verseNumber).toBe(2);
	});

	it('supplied ids: a hidden note that repeats a kept note’s id does not refuse the file’s ids', async () => {
		const r = await parse(doc('<note id="a"><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>' + `<note id="a"${HID}><pitch><step>D</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>` + N('E') + N('F')));
		expect(ids(r)[0]).toBe('a');
		expect(r.warnings.filter((w) => w.code === 'duplicate-note-ids')).toHaveLength(0);
	});
});

describe('step 1: the other end of a tie or slur on a hidden note', () => {
	it.each([
		['a tie into a hidden note', doc(N('C', '', tie('start')) + N('C', HID, tie('stop')) + N('E') + N('F'))],
		['a tie out of a hidden note', doc(N('C', HID, tie('start')) + N('C', '', tie('stop')) + N('E') + N('F'))],
		['a tie chain through a hidden note', doc(N('C', '', tie('start')) + N('C', HID, '<tie type="stop"/><tie type="start"/>') + N('C', '', tie('stop')) + N('F'))],
		['a slur start on a hidden note', doc(N('C', HID, slur('start')) + N('D') + N('E', '', slur('stop')) + N('F'))],
		['a slur stop on a hidden note', doc(N('C', '', slur('start')) + N('D') + N('E', HID, slur('stop')) + N('F'))],
	])('%s: the visible end keeps what the file wrote, ids are unique, and the page draws', async (_label, xml) => {
		const r = await parse(xml);
		expect(ids(r)).toHaveLength(3);
		expect(unique(r)).toBe(true);
		expect(() => draws(r)).not.toThrow();
	});
});

describe('step 1: grace notes beside hidden notes', () => {
	const GRACE = (attrs = '', inner = ''): string => `<note${attrs}><grace/><pitch><step>G</step><octave>4</octave></pitch><type>eighth</type>${inner}</note>`;
	it('a hidden or cue grace note is dropped, and its slur start is not carried', async () => {
		const hidden = await parse(doc(GRACE(HID, slur('start')) + N('C') + N('D', '', slur('stop')) + N('E') + N('F')));
		expect(hidden.score.graceNotes ?? []).toHaveLength(0);
		expect(hidden.score.vocalLine.every((e) => !(e.slurs ?? []).some((s) => s.type === 'start'))).toBe(true);
		const cue = await parse(doc(`<note><grace/><cue/><pitch><step>G</step><octave>4</octave></pitch><type>eighth</type></note>` + N('C') + N('D') + N('E') + N('F')));
		expect(cue.score.graceNotes ?? []).toHaveLength(0);
	});

	it('a visible grace note before a hidden principal takes the next kept note', async () => {
		const r = await parse(doc(N('C') + GRACE() + N('D', HID) + N('E') + N('F')));
		expect(r.score.graceNotes?.map((g) => g.principalId)).toEqual(['m0-1-2']);
	});
});
