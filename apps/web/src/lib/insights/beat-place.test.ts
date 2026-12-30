import { describe, expect, it } from 'vitest';
import type { ParsedScore } from '@ilya/score-parser';
import { scoreFromText } from '../score/ingestion/parse-score.support';
import { beatPlacer, namesBeats } from './beat-place';

/** A one-part score, 24 divisions to the quarter: each bar is its note lengths in divisions, `r` for a rest. */
function song(bars: Array<Array<number | string>>, time: string | null, software = 'Finale'): Promise<ParsedScore> {
	const [beats, type] = (time ?? '').split('/');
	const xml = bars
		.map((bar, i) => {
			const attributes = i > 0 ? '' : `<attributes><divisions>24</divisions>${time ? `<time><beats>${beats}</beats><beat-type>${type}</beat-type></time>` : ''}<clef><sign>G</sign><line>2</line></clef></attributes>`;
			const notes = bar
				.map((n) => (typeof n === 'string' ? `<note><rest/><duration>${n.slice(1)}</duration><voice>1</voice></note>` : `<note><pitch><step>A</step><octave>4</octave></pitch><duration>${n}</duration><voice>1</voice><lyric><syllabic>single</syllabic><text>да</text></lyric></note>`))
				.join('');
			return `<measure number="${i + 1}">${attributes}${notes}</measure>`;
		})
		.join('');
	return scoreFromText(`<?xml version="1.0"?><score-partwise version="4.0"><identification><encoding><software>${software}</software></encoding></identification><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${xml}</part></score-partwise>`);
}

/** Each event's place: "3" on beat 3, "3+" after it, "-" where no beat is named. */
async function places(from: Promise<ParsedScore>): Promise<string> {
	const score = await from;
	const of = beatPlacer(score);
	return score.vocalLine
		.map((e) => {
			const b = of(e.id);
			return b ? `${b.beat}${b.on ? '' : '+'}` : '-';
		})
		.join(' ');
}
const FULL = [24, 24, 24, 24];

describe('the beat a note starts on', () => {
	it('counts the denominator in a simple metre, a rest included', async () => {
		expect(await places(song([['r24', 24, 48]], '4/4'))).toBe('1 2 3');
		expect(await places(song([[48, 48]], '2/2'))).toBe('1 2');
		expect(await places(song([[24, 24, 24, 24, 24]], '5/4'))).toBe('1 2 3 4 5');
	});
	it('puts a note between two beats after the earlier one, at any subdivision', async () => {
		expect(await places(song([[12, 12, 18, 6, 8, 8, 8, 24]], '4/4'))).toBe('1 1+ 2 2+ 3 3+ 3+ 4');
	});
	it('counts a compound metre in dotted beats', async () => {
		expect(await places(song([[12, 12, 12, 24, 12]], '6/8'))).toBe('1 1+ 1+ 2 2+');
		expect(await places(song([[36, 36, 36, 36]], '12/8'))).toBe('1 2 3 4');
	});
	it('counts a pickup back from its barline', async () => {
		expect(await places(song([[24], FULL], '4/4'))).toBe('4 1 2 3 4');
		expect(await places(song([[12], [36, 36]], '6/8'))).toBe('2+ 1 2');
		expect(await places(song([[12, 12, 12], FULL], '4/4'))).toBe('3+ 4 4+ 1 2 3 4');
	});
	it('names no beat in a scan’s short first bar, where a pickup and a missed note look the same', async () => {
		expect(await places(song([[24], FULL], '4/4', 'homr'))).toBe('- 1 2 3 4');
	});
	it('names no beat where the bar does not add up to its metre', async () => {
		expect(await places(song([FULL, [24, 24, 24], [24, 24, 24, 24, 24], FULL], '4/4'))).toBe('1 2 3 4 - - - - - - - - 1 2 3 4');
	});
	it('names no beat where the source states no metre, nor where the bar holds one beat', async () => {
		expect(await places(song([FULL], null))).toBe('- - - -');
		expect(await places(song([[12, 12, 12]], '3/8'))).toBe('- - -');
	});
	it('names a beat only in the metres it counts surely', () => {
		const sure = (list: string) => list.split(' ').map((m) => namesBeats({ beats: Number(m.split('/')[0]), beatType: Number(m.split('/')[1]) }));
		expect(new Set(sure('2/4 3/4 4/4 2/2 3/2 6/8 9/8 12/8 5/4 7/4 4/2 15/8 6/16 9/16 12/16'))).toEqual(new Set([true]));
		expect(new Set(sure('6/4 9/4 5/8 7/8 3/8 2/8 4/8 8/8 1/4 8/4 10/4 5/2 6/2 3/16 4/16 2/1'))).toEqual(new Set([false]));
	});
	it('names no beat for a note it does not know, or with no score', async () => {
		expect(beatPlacer(await song([FULL], '4/4'))('nothing')).toBeNull();
		expect(beatPlacer(null)('e1')).toBeNull();
	});
});
