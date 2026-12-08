/**
 * singer-marks.test.ts: the four singer's marks in Corrections' Length group (A6, brief r2, done-when 1). It lives in
 * `melody/` because it draws through MELODY's pages and reads the watch list, which `score/` may not import.
 *
 * EVERY "DRAWN" AND "NOT DRAWN" ASSERTION COUNTS `data-marking="<kind>"` IN THE RENDERED SVG, through MELODY's own call
 * (`paginateMelody`, `MarkupPane.svelte`) on the score `BarLayer.score` builds from the map, never on `articulations`
 * alone. Each score below is built so that the note under test is the ONLY note that could carry the kind counted,
 * so the count over the page is that note's count.
 *
 * The scan scores are the MusicXML ones with `source.origin` set to `homr-musicxml-from-image`, the reader's origin
 * (`printed-marks.ts`, `READ_SCAN_ORIGIN`), which is the only thing `isReadScan` reads.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
	analyzeScore,
	demoProfile,
	isReadScan,
	MusicXmlScoreParser,
	noteConditions,
	prepareSmuflFont,
	type ParsedScore,
	type PreparedSmuflFont,
	type VocalLineEvent,
} from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { ENGRAVING_DEFAULTS } from '$lib/score/engraving';
import { paginateMelody } from './melody-pages';
import { buildWatchList } from '$lib/analysis/watchlist';
import { fieldsFromRecord, recordFromFields, validateRecord } from '$lib/library/library';
import { emptySongRecord } from '$lib/library/types';
import { BarLayer } from '$lib/score/bar-layer';
import { CorrectionVerbs } from '$lib/score/correction-verbs.svelte';
import { lineWithGraceStops } from '$lib/score/grace-layer';
import { UndoHistory } from '$lib/score/undo-history.svelte';
import type { CorrectionMap } from '$lib/score/correction';
import type { Cursor } from '$lib/score/entry';
import { SINGER_MARKS, type SingerMark } from '$lib/score/singer-marks';

const fonts = new URL('../../../static/fonts/', import.meta.url);
const readJson = (p: string): unknown => JSON.parse(readFileSync(new URL(p, fonts), 'utf8'));
const bravura = prepareSmuflFont(readJson('bravura/bravura_metadata.json') as never);
const maestro: PreparedSmuflFont = prepareSmuflFont(readJson('finale-maestro/FinaleMaestro.json') as never, bravura);

const SCAN = 'homr-musicxml-from-image';
const KIND: Record<SingerMark, string> = { staccato: 'staccato', tenuto: 'tenuto', fermata: 'fermata', breath: 'breath-mark' };
const NOTATION: Record<SingerMark, string> = {
	staccato: '<articulations><staccato/></articulations>',
	tenuto: '<articulations><tenuto/></articulations>',
	fermata: '<fermata type="upright"/>',
	breath: '<articulations><breath-mark/></articulations>',
};

/** One 4/4 bar per four bodies, quarter notes; `tempo` adds a metronome mark of quarter = 60. */
function song(bodies: string[], tempo = false): string {
	const bars: string[] = [];
	for (let i = 0; i < bodies.length; i += 4) bars.push(bodies.slice(i, i + 4).join(''));
	const head = `<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${
		tempo ? '<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>60</per-minute></metronome></direction-type><sound tempo="60"/></direction>' : ''
	}`;
	const measures = bars.map((b, i) => `<measure number="${i + 1}">${i === 0 ? head : ''}${b}</measure>`).join('');
	return `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${measures}</part></score-partwise>`;
}
const N = (step: string, octave = 4, notations = '', lyric = ''): string =>
	`<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>1</duration><type>quarter</type>${notations ? `<notations>${notations}</notations>` : ''}${
		lyric ? `<lyric number="1"><syllabic>single</syllabic><text>${lyric}</text></lyric>` : ''
	}</note>`;
const REST = '<note><rest/><duration>1</duration><type>quarter</type></note>';
const GRACE = (step: string): string => `<note><grace/><pitch><step>${step}</step><octave>4</octave></pitch><type>eighth</type></note>`;

async function parse(xml: string, origin?: string): Promise<ParsedScore> {
	const { score } = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never);
	return origin ? { ...score, source: { ...score.source, origin } as ParsedScore['source'] } : score;
}

/** The page's wiring, as `+page.svelte` builds it: a doc, the layer over it, the verbs, one undo stack. */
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
		readScan: () => isReadScan(score),
		cursor: () => cursor,
		inGap: () => cursor?.kind === 'gap',
		selectedEventId: () => (cursor?.kind === 'entry' ? cursor.id : null),
		setCursor: (next) => (cursor = next),
		selectEntry: (id) => (cursor = id ? { kind: 'entry', id } : null),
		keyOf: () => undefined,
		clef: () => ({ sign: 'G' }),
		label: (p) => `${p.step}${p.octave}`,
		word: (key) => key,
		pushUndo: (n) => undo.push(n),
	});
	return {
		verbs,
		undo,
		layer,
		get map() {
			return corrections;
		},
		take(id: string) {
			cursor = { kind: 'entry', id };
		},
		gap(after: string | null) {
			cursor = { kind: 'gap', after };
		},
		cell(mark: SingerMark) {
			return verbs.markCells.marks.find((m) => m.mark === mark)!;
		},
		/** MELODY's pages for the corrected score, joined. */
		svg(): string {
			const s = layer.score!;
			const analyzed = analyzeScore(s, demoProfile, () => undefined, { generatedAt: '2026-12-07T00:00:00.000Z' });
			const m = paginateMelody({
				score: s, analyzed, pageWidth: 624, pageHeight: 727, laterPageHeight: 727, engraving: ENGRAVING_DEFAULTS,
				channels: {}, font: { prepared: maestro, family: 'Finale Maestro' },
			});
			return m.pages.join('\n');
		},
		count(kind: string): number {
			return this.svg().split(`data-marking="${kind}"`).length - 1;
		},
	};
}

const idAt = (score: ParsedScore, i: number): string => score.vocalLine[i].id;

describe('each mark, on and off, on a MusicXML score and on a scan', () => {
	for (const origin of [undefined, SCAN]) {
		const where = origin ? 'a scan' : 'a MusicXML score';
		for (const mark of SINGER_MARKS) {
			it(`${mark} on and off on a note with none, on ${where}`, async () => {
				const score = await parse(song([N('C'), N('D'), N('E'), N('F')]), origin);
				const s = station(score);
				s.take(idAt(score, 1));
				expect(s.cell(mark)).toMatchObject({ on: false, enabled: true });
				expect(s.count(KIND[mark])).toBe(0);
				s.verbs.handleMark(mark);
				expect(s.map[idAt(score, 1)]).toEqual({ noteMarks: { [mark]: 'on' } });
				expect(s.count(KIND[mark])).toBe(1);
				expect(s.cell(mark).on).toBe(true);
				s.verbs.handleMark(mark);
				expect(s.map).toEqual({});
				expect(s.count(KIND[mark])).toBe(0);
			});
		}
		/* On a scan only the fermata is drawn as read (`SCAN_DRAWN_KINDS`), so it is the one mark a scan note can show
		   and have taken off; the other three are below, "a staccato the reader wrote but Ilya does not draw". */
		for (const mark of origin ? (['fermata'] as const) : SINGER_MARKS) {
			it(`${mark} off and back on on a note that has one, on ${where}`, async () => {
				const score = await parse(song([N('C'), N('D', 4, NOTATION[mark]), N('E'), N('F')]), origin);
				const s = station(score);
				s.take(idAt(score, 1));
				expect(s.count(KIND[mark])).toBe(1);
				expect(s.cell(mark).on).toBe(true);
				s.verbs.handleMark(mark);
				expect(s.map[idAt(score, 1)]).toEqual({ noteMarks: { [mark]: 'off' } });
				expect(s.count(KIND[mark])).toBe(0);
				expect(s.cell(mark).on).toBe(false);
				s.verbs.handleMark(mark);
				expect(s.map).toEqual({});
				expect(s.count(KIND[mark])).toBe(1);
			});
		}
	}
});

describe('on a scan, what is hers is recorded per kind', () => {
	it('a read staccato Ilya does not draw shows the cell off, and pressing it draws exactly one', async () => {
		const score = await parse(song([N('C'), N('D', 4, NOTATION.staccato), N('E'), N('F')]), SCAN);
		expect(score.vocalLine[1].articulations).toEqual(['staccato']);
		const s = station(score);
		s.take(idAt(score, 1));
		expect(s.count('staccato')).toBe(0);
		expect(s.cell('staccato').on).toBe(false);
		s.verbs.handleMark('staccato');
		expect(s.count('staccato')).toBe(1);
		expect(s.cell('staccato').on).toBe(true);
		expect(s.layer.line[1].articulations).toEqual(['staccato']);
		s.verbs.handleMark('staccato');
		expect(s.count('staccato')).toBe(0);
		expect(s.map).toEqual({});
	});

	it('her staccato on a note with a read, undrawn tenuto draws one staccato and no tenuto', async () => {
		const score = await parse(song([N('C'), N('D', 4, NOTATION.tenuto), N('E'), N('F')]), SCAN);
		const s = station(score);
		s.take(idAt(score, 1));
		s.verbs.handleMark('staccato');
		expect(s.count('staccato')).toBe(1);
		expect(s.count('tenuto')).toBe(0);
		expect(s.cell('tenuto').on).toBe(false);
	});
});

describe('lane 118: her mark beside a printed one', () => {
	/** Each drawn mark of a kind, with its baseline y and whether it is the glyph drawn above its head. */
	const drawn = (svg: string, kind: string): Array<{ y: number; above: boolean }> =>
		[...svg.matchAll(new RegExp(`<text data-marking="${kind}" x="[^"]*" y="([^"]*)"[^>]*>([^<]*)</text>`, 'g'))].map((m) => ({
			y: Number(m[1]),
			above: [maestro.glyph('articStaccatoAbove').char, maestro.glyph('articAccentAbove').char, maestro.glyph('articTenutoAbove').char].includes(m[2]),
		}));

	it('her staccato added to a printed accent draws one glyph of each kind, the dot nearer the head', async () => {
		for (const [step, octave] of [['D', 5], ['A', 4], ['F', 4]] as const) {
			const score = await parse(song([N('C'), N(step, octave, '<articulations><accent/></articulations>'), N('E'), N('F')]));
			const s = station(score);
			s.take(idAt(score, 1));
			s.verbs.handleMark('staccato');
			expect(s.layer.line[1].articulations).toEqual(['accent', 'staccato']);
			const svg = s.svg();
			const [dot] = drawn(svg, 'staccato');
			const [accent] = drawn(svg, 'accent');
			expect(drawn(svg, 'staccato')).toHaveLength(1);
			expect(drawn(svg, 'accent')).toHaveLength(1);
			expect(dot.above).toBe(accent.above);
			// above the head the dot is the lower of the two; below it, the higher
			if (dot.above) expect(dot.y).toBeGreaterThan(accent.y);
			else expect(dot.y).toBeLessThan(accent.y);
		}
	});

	it('her staccato beside a printed detached-legato draws one dot, not two', async () => {
		const score = await parse(song([N('C'), N('D', 5, '<articulations><detached-legato/></articulations>'), N('E'), N('F')]));
		const s = station(score);
		expect(s.count('detached-legato')).toBe(2);
		s.take(idAt(score, 1));
		s.verbs.handleMark('staccato');
		expect(s.count('staccato')).toBe(1);
		expect(s.count('detached-legato')).toBe(1);
		const all = s.svg().match(/<text data-marking="(?:staccato|detached-legato)"[^>]*>([^<]*)<\/text>/g)!;
		expect(all.filter((t) => t.endsWith(`>${maestro.glyph('articStaccatoAbove').char}</text>`) || t.endsWith(`>${maestro.glyph('articStaccatoBelow').char}</text>`))).toHaveLength(1);
	});
});

describe('a mark pressed twice leaves nothing behind', () => {
	for (const origin of [undefined, SCAN]) {
		it(`leaves the map deep-equal and Restore unavailable, every mark, on ${origin ? 'a scan' : 'a MusicXML score'}`, async () => {
			const score = await parse(song([N('C'), N('D', 4, NOTATION.fermata), N('E', 4, NOTATION.tenuto), N('F')]), origin);
			const before: CorrectionMap = { [idAt(score, 0)]: { dots: 1 } };
			for (const i of [1, 2, 3]) {
				for (const mark of SINGER_MARKS) {
					const s = station(score, before);
					s.take(idAt(score, i));
					s.verbs.handleMark(mark);
					expect(s.verbs.restoreAvailable).toBe(true);
					s.verbs.handleMark(mark);
					expect(s.map).toEqual(before);
					expect(s.verbs.restoreAvailable).toBe(false);
				}
			}
		});
	}
});

describe('a note she entered', () => {
	it('takes a mark, loses it, and Undo brings it back', async () => {
		const score = await parse(song([N('C'), N('D'), N('E'), N('F')]));
		const s = station(score);
		s.gap(idAt(score, 0));
		s.verbs.handleDurationCell('eighth');
		const id = Object.keys(s.map).find((k) => s.map[k].entered)!;
		expect(id).toBeTruthy();
		const tenuti = s.count('tenuto');
		s.verbs.handleMark('tenuto');
		expect(s.map[id].noteMarks).toEqual({ tenuto: 'on' });
		expect(s.count('tenuto')).toBe(tenuti + 1);
		s.verbs.handleMark('tenuto');
		expect(s.map[id].noteMarks).toBeUndefined();
		expect(s.map[id].entered).toBeTruthy();
		expect(s.count('tenuto')).toBe(tenuti);
		s.undo.undo();
		expect(s.map[id].noteMarks).toEqual({ tenuto: 'on' });
		expect(s.count('tenuto')).toBe(tenuti + 1);
	});
});

describe('the record survives a save and a reload', () => {
	it('keeps noteMarks through recordFromFields, validateRecord, and JSON', () => {
		const map: CorrectionMap = {
			'm0-1': { noteMarks: { staccato: 'on', fermata: 'off' } },
			'm0-2': { base: 'half', noteMarks: { breath: 'on' } },
			'hand:1': { entered: { after: 'm0-2' }, base: 'quarter', dots: 0, type: 'note', pitch: { step: 'G', alter: 0, octave: 4 }, noteMarks: { tenuto: 'on' } },
		};
		const base = emptySongRecord('x', '2026-12-07T00:00:00.000Z');
		const stored = recordFromFields(base, { ...fieldsFromRecord(base), corrections: map });
		expect(stored.corrections).toEqual(map);
		const result = validateRecord(JSON.parse(JSON.stringify(stored)), 'x', '2026-12-07T01:00:00.000Z');
		expect(result.reason).toBeUndefined();
		expect(fieldsFromRecord(result.record!).corrections).toEqual(map);
	});
});

describe('Undo and Redo, a rest, a grace note, and a gap', () => {
	it('undo and redo restore each state of a mark', async () => {
		const score = await parse(song([N('C'), N('D', 4, NOTATION.breath), N('E'), N('F')]));
		const s = station(score);
		s.take(idAt(score, 1));
		s.verbs.handleMark('breath');
		s.verbs.handleMark('fermata');
		const after = s.map;
		expect(s.undo.undoStack.map((e) => e.note)).toEqual([
			{ kind: 'text', key: 'loupe.undo.breathOff' },
			{ kind: 'text', key: 'loupe.undo.fermataOn' },
		]);
		s.undo.undo();
		expect(s.map).toEqual({ [idAt(score, 1)]: { noteMarks: { breath: 'off' } } });
		expect([s.count('breath-mark'), s.count('fermata')]).toEqual([0, 0]);
		s.undo.undo();
		expect(s.map).toEqual({});
		expect(s.count('breath-mark')).toBe(1);
		s.undo.redo();
		s.undo.redo();
		expect(s.map).toEqual(after);
		expect([s.count('breath-mark'), s.count('fermata')]).toEqual([0, 1]);
	});

	it('takes a fermata on a rest, and disables the other three there', async () => {
		const score = await parse(song([N('C'), N('D'), REST, N('F')]));
		const s = station(score);
		s.take(idAt(score, 2));
		expect(s.verbs.markCells.marks.map((m) => [m.mark, m.enabled])).toEqual([['staccato', false], ['tenuto', false], ['fermata', true], ['breath', false]]);
		s.verbs.handleMark('staccato');
		expect(s.map).toEqual({});
		s.verbs.handleMark('fermata');
		expect(s.count('fermata')).toBe(1);
		expect(s.cell('fermata').on).toBe(true);
	});

	it('disables all four on a grace note and in a gap', async () => {
		const score = await parse(song([N('C'), GRACE('E'), N('D'), N('E'), N('F')]));
		expect(score.graceNotes?.length).toBe(1);
		const s = station(score);
		s.take(score.graceNotes![0].id);
		expect(s.verbs.selectedIsGrace).toBe(true);
		expect(s.verbs.markCells.marks.every((m) => !m.enabled && !m.on)).toBe(true);
		for (const mark of SINGER_MARKS) s.verbs.handleMark(mark);
		expect(s.map).toEqual({});
		s.gap(idAt(score, 0));
		expect(s.verbs.markCells.marks.every((m) => !m.enabled && !m.on)).toBe(true);
		for (const mark of SINGER_MARKS) s.verbs.handleMark(mark);
		expect(s.map).toEqual({});
	});
});

describe('through the real path: the map, BarLayer.score, the conditions, the overlay, and the watch list', () => {
	const conditionsOf = (score: ParsedScore, vowel: (e: VocalLineEvent) => string | undefined) => {
		const analyzed = analyzeScore(score, demoProfile, vowel);
		return { analyzed, conditions: noteConditions(score, demoProfile, analyzed.events) };
	};

	/* THE BRIEF ASKED FOR `heldBasis: 'fermata-only'`, which no real score reaches on this tree: `resolveTempo` always
	   returns at least the metre estimate (`tempo-seam.ts`, rung 4), which `noteConditions` reads as 'inferred'
	   (`conditions.ts`, the tempo state). With no tempo mark the basis is 'inferred-tempo', where a fermata also makes
	   the note held (`held = fermata || seconds >= threshold`), so that is what is pinned. */
	it('her fermata makes a short note with no tempo mark held, on the inferred-tempo basis', async () => {
		const score = await parse(song([N('C', 4, '', 'да'), N('D', 4, '', 'да'), N('E', 4, '', 'да'), N('F', 4, '', 'да')]));
		const s = station(score);
		const id = idAt(score, 1);
		const before = conditionsOf(s.layer.score!, () => 'a').conditions.notes.find((n) => n.eventId === id)!;
		expect([before.held, before.heldBasis]).toEqual([false, 'inferred-tempo']);
		s.take(id);
		s.verbs.handleMark('fermata');
		const after = conditionsOf(s.layer.score!, () => 'a').conditions.notes.find((n) => n.eventId === id)!;
		expect([after.held, after.heldBasis]).toEqual([true, 'inferred-tempo']);
	});

	it('her breath ends a phrase between two notes, with the boundary breath-mark', async () => {
		const score = await parse(song([N('C', 4, '', 'да'), N('D', 4, '', 'да'), N('E', 4, '', 'да'), N('F', 4, '', 'да')]));
		const s = station(score);
		const id = idAt(score, 1);
		const before = conditionsOf(s.layer.score!, () => 'a').conditions;
		expect(before.boundaryCounts['breath-mark']).toBe(0);
		s.take(id);
		s.verbs.handleMark('breath');
		const after = conditionsOf(s.layer.score!, () => 'a').conditions;
		expect(after.boundaryCounts['breath-mark']).toBe(1);
		const [b, c] = [after.notes.find((n) => n.eventId === id)!, after.notes.find((n) => n.eventId === idAt(score, 2))!];
		expect(c.phrase.index).toBe(b.phrase.index + 1);
	});

	it('her fermata on a close vowel at her ceiling turns on the exposure and adds a sustain line', async () => {
		/* demoProfile's ceiling is E4; [a] on E4 is close there and its own turning pitch (measured through `analyzeScore`
		   in this lane), so a long sustain on it is both the overlay's exposure and the watch list's tier 5 "sustain". */
		const score = await parse(song([N('C', 4, '', 'да'), N('E', 4, '', 'да'), N('D', 4, '', 'да'), N('C', 4, '', 'да')], true));
		const s = station(score);
		const id = idAt(score, 1);
		const before = conditionsOf(s.layer.score!, () => 'a').analyzed;
		expect(before.events[id]).toMatchObject({ timbre: 'close', sustainedCeilingExposure: false });
		const sustainBefore = buildWatchList(s.layer.score!, before).entries.find((e) => e.eventId === id)?.kinds ?? [];
		expect(sustainBefore).not.toContain('sustain');
		s.take(id);
		s.verbs.handleMark('fermata');
		const after = conditionsOf(s.layer.score!, () => 'a').analyzed;
		expect(after.events[id].sustainedCeilingExposure).toBe(true);
		const kindCounts = buildWatchList(s.layer.score!, after).kindCounts!;
		expect(kindCounts.sustain).toBe(1);
		expect(buildWatchList(s.layer.score!, after).entries.find((e) => e.eventId === id)?.kinds).toContain('sustain');
	});
});
