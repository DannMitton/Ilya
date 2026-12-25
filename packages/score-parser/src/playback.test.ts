/** N.152: the score on a clock (`playback.ts`). Parsed fixtures for order and grace notes; a small built score for the arithmetic. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MusicXmlScoreParser } from './musicxml-parser';
import { parseXml } from './mini-xml.test-support';
import { PLAYBACK_MARKS, playbackOf } from './playback';
import { renderScoreOf } from './render-score';
import type { Fraction, ParsedScore, VocalLineEvent } from './types';

async function load(name: string): Promise<ParsedScore> {
	const xml = readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document } as never)).score;
}

const q = (n: number): Fraction => ({ numerator: n, denominator: 4 });
const at = (n: number) => ({ fraction: q(n) });
/** A quarter note (or `len` quarters) at beat `beat` of `bar`. */
const note = (bar: number, beat: number, more: Partial<VocalLineEvent> = {}, len = 1): VocalLineEvent => ({
	id: `m${bar}-${beat}`,
	type: 'note',
	measureIndex: bar,
	rhythmicPosition: at(beat),
	duration: { base: 'quarter', dots: 0, fraction: q(len) },
	pitch: { step: 'A', octave: 4, alter: 0 },
	...more,
});
/** 4/4 at a quarter = 60, so a beat is a second. */
function score(bars: number, vocalLine: VocalLineEvent[], more: Partial<ParsedScore> = {}): ParsedScore {
	return {
		source: { format: 'musicxml', fidelity: 'native', origin: 'musicxml-direct', sourceWarnings: [] },
		vocalPart: { partId: 'P1', partName: 'Voice' },
		measures: Array.from({ length: bars }, (_, index) => ({
			index,
			number: String(index + 1),
			timeSignature: { beats: 4, beatType: 4 },
			keySignature: { fifths: 0 },
			expectedDuration: { numerator: 1, denominator: 1 },
		})),
		keySignatures: [],
		timeSignatures: [{ measureIndex: 0, signature: { beats: 4, beatType: 4 } }],
		tempoMarkings: [{ measureIndex: 0, rhythmicPosition: at(0), bpm: 60, beatUnit: 'quarter', beatUnitDots: 0 }],
		vocalLine,
		...more,
	};
}
const starts = (s: ParsedScore) => playbackOf(s).notes.map((n) => +n.start.toFixed(3));

describe('time', () => {
	it('lays notes and bars end to end, and a bar with no note keeps its printed length', () => {
		const p = playbackOf(score(3, [note(0, 0), note(0, 1), note(2, 2)]));
		expect(p.notes.map((n) => [n.start, n.seconds, n.midi])).toEqual([[0, 1, 69], [1, 1, 69], [10, 1, 69]]);
		expect(p.bars.map((b) => [b.start, b.seconds])).toEqual([[0, 4], [4, 4], [8, 3]]);
	});

	it('keeps a short bar in the middle of the song at its full length, and lets one split by a repeat be short', () => {
		const line = [note(0, 0, {}, 4), note(1, 0), note(2, 0, {}, 4)];
		expect(starts(score(3, line))).toEqual([0, 4, 8]);
		const split = score(3, line);
		split.measures[2].doubleBarBefore = true;
		expect(starts(split)).toEqual([0, 4, 5]);
	});

	it('ends on the bar where the last bar closes', () => {
		expect(playbackOf(score(2, [note(0, 0, {}, 4)])).seconds).toBe(8);
	});
});

describe('tempo', () => {
	const line = [note(0, 0), note(0, 2), note(1, 0), note(1, 1)];
	it('follows a metronome mark from where it stands, inside a bar too', () => {
		const s = score(2, line);
		s.tempoMarkings.push({ measureIndex: 0, rhythmicPosition: at(1), bpm: 120, beatUnit: 'quarter', beatUnitDots: 0 });
		expect(starts(s)).toEqual([0, 1.5, 2.5, 3]);
	});
	it('takes the singer’s tempo to the end, over every printed mark', () => {
		const s = score(2, line, { singerTempo: { bpm: 30, beatUnit: 'quarter', beatUnitDots: 0 } });
		s.tempoMarkings.push({ measureIndex: 1, rhythmicPosition: at(0), bpm: 240, beatUnit: 'quarter', beatUnitDots: 0 });
		expect(starts(s)).toEqual([0, 4, 8, 10]);
	});
	it('counts a dotted beat by its own length', () => {
		const s = score(1, line.slice(0, 2));
		s.tempoMarkings[0] = { ...s.tempoMarkings[0], beatUnitDots: 1 };
		expect(starts(s)[1]).toBeCloseTo(4 / 3, 3);
	});
	it('follows a metric modulation: the quarter becomes the dotted quarter', () => {
		const s = score(2, line, { metricModulations: [{ measureIndex: 1, rhythmicPosition: at(0), from: { base: 'quarter', dots: 0 }, to: { base: 'quarter', dots: 1 } }] });
		expect(starts(s)[3] - starts(s)[2]).toBeCloseTo(2 / 3, 2);
	});
	it('reads later words that name a tempo, returns at Tempo I, and lets every other direction pass', () => {
		const words = (texts: string[]) => playbackOf(score(texts.length, texts.map((_, i) => note(i, 0, {}, 4)), { tempoMarkings: [], tempoWords: texts.map((text, i) => ({ measureIndex: i, rhythmicPosition: at(0), text })) })).bars.map((b) => b.seconds);
		const [adagio, allegro, legato, dim, rit, back] = words(['Adagio', 'Allegro', 'legato', 'dim.', 'rit.', 'Tempo I']);
		expect(allegro).toBeLessThan(adagio);
		expect([legato, dim, rit]).toEqual([allegro, allegro, allegro]);
		expect(back).toBeCloseTo(adagio, 9);
	});
	it('plays a score that states no tempo, at the estimate from its metre', () => {
		expect(starts(score(1, line.slice(0, 2), { tempoMarkings: [] }))[1]).toBeCloseTo((2 * 60) / 66, 3);
	});
});

describe('marks', () => {
	it('joins a tie into one note, and strikes again where the pitch differs', () => {
		const tied = [note(0, 3, { tied: { type: 'start' } }), note(1, 0, { tied: { type: 'continue' } }), note(1, 1, { tied: { type: 'stop' } })];
		const p = playbackOf(score(2, [note(0, 0, {}, 3), ...tied]));
		expect(p.notes.map((n) => [n.eventId, n.start, n.seconds])).toEqual([['m0-0', 0, 3], ['m0-3', 3, 3]]);
		expect(p.cues.map((c) => c.start)).toEqual([0, 3, 4, 5]);
		tied[2].pitch = { step: 'B', octave: 4, alter: 0 };
		expect(playbackOf(score(2, tied)).notes).toHaveLength(2);
	});
	it('sustains a fermata and moves everything after it', () => {
		const p = playbackOf(score(2, [note(0, 0, { fermata: {} }), note(0, 1), note(1, 0)]));
		const f = PLAYBACK_MARKS.fermata;
		expect(p.notes.map((n) => n.start)).toEqual([0, f, 4 + (f - 1)]);
		expect(p.notes[0].seconds).toBe(f);
	});
	it('shortens staccato and breath marks without moving the next note, and waits at a caesura', () => {
		const p = playbackOf(score(1, [note(0, 0, { articulations: ['staccato'] }), note(0, 1, { articulations: ['breath-mark'] }), note(0, 2, { articulations: ['caesura'] }), note(0, 3)]));
		expect(p.notes.map((n) => n.start)).toEqual([0, 1, 2, 3 + PLAYBACK_MARKS.caesuraSeconds]);
		[0.5, 0.75, 1, 1].forEach((s, i) => expect(p.notes[i].seconds).toBeCloseTo(s, 9));
	});
});

describe('the printed order', () => {
	it('takes a repeat, and counts the bar again', async () => {
		const parsed = await load('repeat-one-verse.musicxml');
		const p = playbackOf(renderScoreOf(parsed).score);
		expect(p.bars.length).toBeGreaterThan(parsed.measures.length);
		expect(p.cues.length).toBeGreaterThan(parsed.vocalLine.length);
	});
	it.each(['strophic-repeat', 'strophic-stacked', 'strophic-volta', 'strophic-volta-23'])('plays %s bar for bar as MELODY prints it', async (name) => {
		const render = renderScoreOf(await load(`${name}.musicxml`));
		const p = playbackOf(render.score);
		expect(p.bars.map((b) => b.measureIndex)).toEqual(render.score.measures.map((_, i) => i));
		expect(p.cues.map((c) => c.eventId)).toEqual(render.score.vocalLine.map((e) => e.id));
	});
	it('sounds each grace note, inside the time of its principal', async () => {
		const parsed = await load('grace-notes.musicxml');
		const p = playbackOf(parsed);
		// Every note is struck, the tied one in bar 5 too: a grace note stands between it and its partner.
		expect(p.notes).toHaveLength(parsed.vocalLine.filter((e) => e.type === 'note').length + (parsed.graceNotes?.length ?? 0));
	});
	it.each(['grace-notes', 'strophic-repeat-grace', 'key-changes', 'n188-markings', 'mark-order', 'strophic-tacet-boundary'])('never sounds two notes at once or runs backwards: %s', async (name) => {
		const p = playbackOf(renderScoreOf(await load(`${name}.musicxml`)).score);
		p.notes.forEach((n, i) => {
			expect(n.seconds).toBeGreaterThan(0);
			if (i) expect(n.start).toBeGreaterThanOrEqual(p.notes[i - 1].start + p.notes[i - 1].seconds - 1e-9);
		});
		const last = p.notes[p.notes.length - 1];
		expect(last.start + last.seconds).toBeLessThanOrEqual(p.seconds + 1e-9);
	});
});
