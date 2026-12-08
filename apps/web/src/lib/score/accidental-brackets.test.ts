/**
 * accidental-brackets.test.ts: the bracket cell (A7, N.190 part 2, brief r3 done-whens 3, 4, and 7), through the
 * page's own wiring: a correction map, `BarLayer` over it, `CorrectionVerbs`, one undo stack, and the corrected
 * score drawn by the renderer with Finale Maestro. Every "draws" assertion reads the drawn glyphs of one note.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { analyzeScore, MusicXmlScoreParser, prepareSmuflFont, renderAnalyzedStaff, type ParsedScore } from '@ilya/score-parser';
import { parseXml } from './ingestion/mini-dom';
import { BarLayer } from './bar-layer';
import { CorrectionVerbs } from './correction-verbs.svelte';
import { lineWithGraceStops } from './grace-layer';
import { UndoHistory } from './undo-history.svelte';
import { applyCorrections, clearCorrection, type CorrectionMap } from './correction';
import type { Cursor } from './entry';

const fonts = new URL('../../../static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const maestro = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json') as never, prepareSmuflFont(readJson('bravura/bravura_metadata.json') as never));
const FIXTURE = readFileSync(new URL('../../../../../packages/score-parser/src/fixtures/a7-printed-accidentals.musicxml', import.meta.url), 'utf8');
const UNPRINTED = FIXTURE.replace(/<accidental[^>]*>[^<]*<\/accidental>/g, '');

const NAME: Record<number, string> = {
	0xe260: 'flat', 0xe261: 'natural', 0xe262: 'sharp', 0xe263: 'double-sharp', 0xe264: 'double-flat', 0xe26a: '(', 0xe26b: ')',
	0xf5d5: '(flat)', 0xf5d6: '(natural)', 0xf5d7: '(sharp)', 0xf5d8: '(double-sharp)', 0xf5d9: '(double-flat)',
};

async function parse(xml: string): Promise<ParsedScore> {
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never)).score;
}

/** What each note draws, by id, on a score. */
function drawn(score: ParsedScore): Record<string, string> {
	const analyzed = analyzeScore(score, { fR1: {} } as never, () => undefined, { generatedAt: '2026-12-07T00:00:00.000Z' });
	const svg = renderAnalyzedStaff(score, analyzed, { font: maestro, fontFamily: 'Finale Maestro', clef: 'treble' });
	const out: Record<string, string> = {};
	for (const m of svg.matchAll(/<text data-of-event="([^"]+)"[^>]*>([^<])<\/text>/gu)) {
		const name = NAME[m[2].codePointAt(0)!];
		if (name) out[m[1]] = (out[m[1]] ?? '') + name;
	}
	return out;
}

/** The page's wiring, as `+page.svelte` builds it (`singer-marks.test.ts`'s `station`). */
function station(score: ParsedScore, initial: CorrectionMap = {}) {
	let corrections = initial;
	let cursor: Cursor | null = null;
	const layer = new BarLayer({ score: () => score, corrections: () => corrections });
	const undo = new UndoHistory(
		() => ({ corrections, pairings: {}, selected: null, gapAfter: undefined, seatedText: '' }),
		(s) => (corrections = s.corrections),
	);
	const verbs = new CorrectionVerbs({
		corrections: () => corrections,
		setCorrections: (next) => (corrections = next),
		line: () => lineWithGraceStops(layer.line, layer.score?.graceNotes),
		readLine: () => score.vocalLine,
		graces: () => layer.score?.graceNotes,
		readGraces: () => score.graceNotes,
		cursor: () => cursor,
		inGap: () => cursor?.kind === 'gap',
		selectedEventId: () => (cursor?.kind === 'entry' ? cursor.id : null),
		setCursor: (next) => (cursor = next),
		selectEntry: (id) => (cursor = id ? { kind: 'entry', id } : null),
		keyOf: (m) => layer.measureAt(m)?.keySignature,
		clef: () => ({ sign: 'G' }),
		label: (p) => `${p.step}${p.alter === -1 ? '♭' : p.alter === 1 ? '♯' : ''}${p.octave}`,
		word: (key) => key,
		pushUndo: (n) => undo.push(n),
	});
	return {
		verbs,
		undo,
		get map() {
			return corrections;
		},
		take(id: string) {
			cursor = { kind: 'entry', id };
		},
		gap(after: string | null) {
			cursor = { kind: 'gap', after };
		},
		press(id: string) {
			cursor = { kind: 'entry', id };
			verbs.handleAccidental('parens');
		},
		drawn: () => drawn(layer.score!),
		get cell() {
			return verbs.markCells.parens!;
		},
	};
}

describe('the bracket cell (done-when 7)', () => {
	it('brackets a bare required sign, and a second press leaves the map as it was', async () => {
		const s = station(await parse(FIXTURE));
		s.take('m0-0-1');
		expect(s.cell).toMatchObject({ on: false, enabled: true });
		expect(s.drawn()['m0-0-1']).toBe('flat');
		s.press('m0-0-1');
		expect(s.drawn()['m0-0-1']).toBe('(flat)');
		expect(s.cell.on).toBe(true);
		expect(s.map).toEqual({ 'm0-0-1': { accidentalForm: 'parens' } });
		s.press('m0-0-1');
		expect(s.map).toEqual({});
		expect(s.drawn()['m0-0-1']).toBe('flat');
	});

	it('adds a bracketed natural on a note that draws nothing, and a second press takes it away', async () => {
		const s = station(await parse(FIXTURE));
		expect(s.drawn()['m1-3-4']).toBeUndefined();
		s.press('m1-3-4');
		expect(s.drawn()['m1-3-4']).toBe('(natural)');
		s.press('m1-3-4');
		expect(s.map).toEqual({});
		expect(s.drawn()['m1-3-4']).toBeUndefined();
	});

	it("takes the brackets off the rule's courtesy, and that 'bare' draws nothing once an edit leaves the rule drawing nothing", async () => {
		const s = station(await parse(UNPRINTED));
		expect(s.drawn()['m1-0-1']).toBe('(natural)');
		s.press('m1-0-1');
		expect(s.drawn()['m1-0-1']).toBe('natural');
		expect(s.map['m1-0-1']).toEqual({ accidentalForm: 'bare' });
		// Bar 1's two B flats made natural: the rule now draws nothing on bar 2's B, and 'bare' adds nothing.
		for (const id of ['m0-0-1', 'm0-1-4']) {
			s.take(id);
			s.verbs.handleAccidental('natural');
		}
		expect(s.drawn()['m1-0-1']).toBeUndefined();
		expect(s.map['m1-0-1']).toEqual({ accidentalForm: 'bare' }); // kept, and lights Restore (brief step 10)
	});

	it('writes no record on a rest or a grace note, and the cell is disabled there and in a gap', async () => {
		const xml = FIXTURE.replace(
			'<note>\n        <pitch><step>A</step><octave>4</octave></pitch>\n        <duration>2</duration>\n        <type>quarter</type>\n      </note>\n    </measure>\n    <measure number="3">',
			'<note><rest/><duration>2</duration><type>quarter</type></note>\n    </measure>\n    <measure number="3">',
		).replace('<measure number="4">\n', '<measure number="4">\n      <note><grace/><pitch><step>E</step><octave>5</octave></pitch><type>eighth</type></note>\n');
		const score = await parse(xml);
		expect(score.vocalLine.find((e) => e.id === 'm1-3-4')?.type).toBe('rest');
		const grace = score.graceNotes?.[0];
		expect(grace).toBeDefined();
		const s = station(score);
		for (const id of ['m1-3-4', grace!.id]) {
			s.take(id);
			expect(s.cell.enabled).toBe(false);
			s.press(id);
			expect(s.map).toEqual({});
		}
		s.gap('m0-0-1');
		expect(s.cell.enabled).toBe(false);
	});

	it('never changes the pitch, names the press on Undo, and a flat pressed after keeps the bracket on the flattened sign', async () => {
		const s = station(await parse(FIXTURE));
		s.press('m1-3-4');
		expect(s.map['m1-3-4'].pitch).toBeUndefined();
		s.take('m1-3-4');
		s.verbs.handleAccidental('flat');
		expect(s.map['m1-3-4']).toEqual({ accidentalForm: 'parens', pitch: { step: 'A', octave: 4, alter: -1 } });
		expect(s.drawn()['m1-3-4']).toBe('(flat)');
		s.undo.undo();
		s.undo.undo();
		expect(s.map).toEqual({});
	});

	it('acts on a note the singer entered', async () => {
		const map: CorrectionMap = { e1: { entered: { after: 'm3-0-1' }, pitch: { step: 'F', octave: 4, alter: 0 }, base: 'quarter' } };
		const s = station(await parse(FIXTURE), map);
		expect(s.drawn()['e1']).toBe('(natural)');
		s.press('e1');
		expect(s.drawn()['e1']).toBe('natural');
		s.press('e1');
		expect(s.map).toEqual(map);
	});
});

describe('an entered note keeps its courtesy on a score that prints (done-when 3)', () => {
	it("draws the rule's bracketed natural on the entered F, and nothing on the read C beside it, printed with no sign", async () => {
		const score = await parse(FIXTURE);
		const map: CorrectionMap = { e1: { entered: { after: 'm3-0-1' }, pitch: { step: 'F', octave: 4, alter: 0 }, base: 'quarter' } };
		const got = drawn({ ...score, vocalLine: applyCorrections(score.vocalLine, map, score.graceNotes) });
		expect(got['e1']).toBe('(natural)');
		expect(got['m3-0-1']).toBeUndefined();
	});
});

describe('the guard (done-when 4)', () => {
	it('draws a natural and no flat on a printed flat corrected to natural, and the printed flat again on Restore', async () => {
		const score = await parse(FIXTURE);
		const map: CorrectionMap = { 'm0-1-4': { pitch: { step: 'B', octave: 4, alter: 0 } } };
		expect(drawn({ ...score, vocalLine: applyCorrections(score.vocalLine, map) })['m0-1-4']).toBe('natural');
		const restored = clearCorrection(map, 'm0-1-4');
		expect(drawn({ ...score, vocalLine: applyCorrections(score.vocalLine, restored) })['m0-1-4']).toBe('flat');
	});
});
