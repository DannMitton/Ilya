/** A mark written into a page's MusicXML, and carried through the join with its bar. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { joinPages } from '../join-pages';
import { MEASURES, NOTES } from '../score-xml';
import { resolveTempo } from '@ilya/score-parser';
import { scoreFromText } from '$lib/score/ingestion/parse-score.support';
import { tempoSource } from '$lib/tempo/singer-tempo';
import type { MetronomeMark } from './tempo-marks';
import { writeTempo } from './tempo-write';

const page = readFileSync(new URL('../fixtures/tch-1.musicxml', import.meta.url), 'utf8');
const mark = (text: string, bar: number, note: number | null) => ({ text, kind: 'steady' as const, bar, note, raw: text });
const words = (measure: string) => [...measure.matchAll(/<words>([^<]*)<\/words>/g)].map((m) => m[1]);

describe('writeTempo', () => {
	it('gives a page without marks back as it was', () => {
		expect(writeTempo(page, [])).toBe(page);
	});

	it('writes a direction before its note, and touches no note', () => {
		const out = writeTempo(page, [mark('Andante', 1, 0)]);
		expect(out.match(NOTES)).toEqual(page.match(NOTES));
		expect((out.match(MEASURES) ?? [])[1]).toMatch(/<direction placement="above"><direction-type><words>Andante<\/words><\/direction-type><\/direction><note/);
	});

	it('writes into a bar that holds no note', () => {
		const xml = '<score-partwise><part id="P1"><measure number="1"></measure></part></score-partwise>';
		expect(words(writeTempo(xml, [mark('Lento', 0, null)]))).toEqual(['Lento']);
	});

	it('comes through the join in its bar, on the second page as on the first', () => {
		const alone = joinPages([page, page]).match(MEASURES) ?? [];
		const joined = joinPages([writeTempo(page, [mark('Andante', 0, 0)]), writeTempo(page, [mark('a tempo', 1, 0)])]).match(MEASURES) ?? [];
		const first = (page.slice(0, page.indexOf('</part>')).match(MEASURES) ?? []).length;
		expect(joined.map((m, i) => [i, words(m)] as const).filter(([, w]) => w.length > 0)).toEqual([[0, ['Andante']], [first + 1, ['a tempo']]]);
		// Nothing else of the song is moved by it.
		expect(joined.map((m) => m.replace(/<direction [\s\S]*?<\/direction>/g, ''))).toEqual(alone);
	});

	it('writes the number beside a heading as a file does, and the score reads it', async () => {
		const read = async (metronome: MetronomeMark) => {
			const xml = writeTempo(page, [{ ...mark('Allegro agitato', 0, 0), metronome }]);
			return resolveTempo(await scoreFromText(xml));
		};
		const sure = await read({ note: { unit: 'quarter', dots: 1 }, perMinute: 108 });
		expect(sure).toMatchObject({ provenance: 'encoded', bpm: 108, beatUnit: 'quarter', beatUnitDots: 1, printedText: 'Allegro agitato' });
		expect(tempoSource(sure)).toBe('printed');
		const unread = await read('unread');
		expect(unread).toMatchObject({ provenance: 'inferred', numberUnread: true, printedText: 'Allegro agitato' });
		expect(tempoSource(unread)).toBe('estimated');
	});
});
