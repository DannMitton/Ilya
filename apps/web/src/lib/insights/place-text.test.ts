/** Where a finding about one note sits: the word under each note (`word-place.ts`), and the words for it (`place-text.ts`). The wording is RULED (Dann 2026-12-29 18:20 UTC; the French decided by Claude, as Dann asked at 18:18). */
import { describe, expect, it } from 'vitest';
import type { ParsedScore } from '@ilya/score-parser';
import { sungReading } from '$lib/analysis/sung-reading';
import { sungLine } from '$lib/analysis/sung-line';
import { scoreFromText } from '../score/ingestion/parse-score.support';
import type { BeatPlace } from './beat-place';
import { leapLead, placeLead, placeTag, placesOf, type NotePlace } from './place-text';
import type { WordPlace } from './word-place';

/** Quarters in one voice. `да` a whole word, `гля-` a start, `-де-` a middle, `-ли` an end, `~` a note with no syllable, `r` a rest. */
async function song(bars: string[], time = '6/4'): Promise<ParsedScore> {
	const [beats, type] = time.split('/');
	const note = (s: string) => {
		if (s === 'r') return '<note><rest/><duration>1</duration><voice>1</voice></note>';
		const kind = s.startsWith('-') ? (s.endsWith('-') ? 'middle' : 'end') : s.endsWith('-') ? 'begin' : 'single';
		const lyric = s === '~' ? '' : `<lyric number="1"><syllabic>${kind}</syllabic><text>${s.replace(/^-|-$/g, '')}</text></lyric>`;
		return `<note><pitch><step>A</step><octave>4</octave></pitch><duration>1</duration><voice>1</voice>${lyric}</note>`;
	};
	const head = `<attributes><divisions>1</divisions><time><beats>${beats}</beats><beat-type>${type}</beat-type></time></attributes>`;
	const xml = bars.map((b, i) => `<measure number="${i + 1}">${i ? '' : head}${b.split(' ').map(note).join('')}</measure>`).join('');
	return scoreFromText(`<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1">${xml}</part></score-partwise>`);
}
async function places(bars: string[], time?: string): Promise<Array<NotePlace | null>> {
	const sung = sungReading(await song(bars, time), { openSyllabification: false });
	const of = placesOf(sung, sungLine(sung));
	return sung.analysisScore.vocalLine.map((e) => of(e.id));
}
const plain = (s: string) => s.replaceAll('\u00a0', ' ');
const leads = async (bars: string[], language: 'en' | 'fr' = 'en') => (await places(bars)).map((p) => (p ? plain(placeLead(p, '1', language)) : '-'));

describe('the word being sung', () => {
	it('stands in for a beat that is not sure, and only there', async () => {
		expect(await places(['да да да да да да'], '6/4')).not.toContainEqual(expect.objectContaining({ beat: expect.anything() }));
		expect((await places(['свет да нет он'], '4/4')).map((p) => p && 'beat' in p && p.beat.beat)).toEqual([1, 2, 3, 4]);
	});
	it('names a one-syllable word, and the syllable of a longer one', async () => {
		expect(await leads(['свет, гля- -де- -ли r r'])).toEqual(['On “свет” in bar 1,', 'On the “гля” of “глядели” in bar 1,', 'On the “де” of “глядели” in bar 1,', 'On the “ли” of “глядели” in bar 1,', '-', '-']);
		expect((await leads(['свет, гля- -де- -ли r r'], 'fr')).slice(0, 2)).toEqual(['Sur « свет », à la mesure 1,', 'Sur le « гля » de « глядели », à la mesure 1,']);
	});
	it('says which, where the bar has the word twice or the word has the syllable twice', async () => {
		expect((await leads(['свет он Свет r r r'])).slice(0, 3)).toEqual(['On the first “свет” in bar 1,', 'On “он” in bar 1,', 'On the second “Свет” in bar 1,']);
		expect((await leads(['ма- -ма гля- -дел гля- -дел'], 'fr')).slice(1, 5)).toEqual(['Sur le deuxième « ма » de « мама », à la mesure 1,', 'Sur le « гля » du premier « глядел », à la mesure 1,', 'Sur le « дел » du premier « глядел », à la mesure 1,', 'Sur le « гля » du deuxième « глядел », à la mesure 1,']);
	});
	it('carries a melisma in its bar, and names no word after a rest or in a later bar', async () => {
		expect(await leads(['свет ~ r ~ он ~', '~ да r r r r'])).toEqual(['On “свет” in bar 1,', 'On “свет” in bar 1,', '-', '-', 'On “он” in bar 1,', 'On “он” in bar 1,', '-', 'On “да” in bar 1,', '-', '-', '-', '-']);
	});
});

describe('the words for a place', () => {
	const beat = (b: number, on = true): { beat: BeatPlace } => ({ beat: { beat: b, on } });
	const word = (w: Partial<WordPlace>): { word: WordPlace } => ({ word: { word: { text: 'глядели' }, starts: true, ...w } });
	it.each([
		[beat(3), 'The leap that lands on beat 3 of bar 15', 'Le saut qui aboutit au troisième temps de la mesure 15'],
		[beat(3, false), 'The leap that lands after beat 3 of bar 15', 'Le saut qui aboutit après le troisième temps de la mesure 15'],
		[word({ word: { text: 'свет' } }), 'The leap that lands on “свет” in bar 15', 'Le saut qui aboutit sur « свет », à la mesure 15,'],
		[word({ word: { text: 'свет' }, starts: false }), 'The leap within “свет” in bar 15', 'Le saut à l’intérieur de « свет », à la mesure 15,'],
		[word({ syllable: { text: 'ли' }, starts: false }), 'The leap within the “ли” of “глядели” in bar 15', 'Le saut à l’intérieur du « ли » de « глядели », à la mesure 15,'],
	])('places one leap: %j', (p, en, fr) => {
		expect(plain(leapLead(p, '15', 'en'))).toBe(`${en} crosses a resonance change for the vowel.`);
		expect(plain(leapLead(p, '15', 'fr'))).toBe(`${fr} franchit un changement de résonance pour la voyelle.`);
	});
	it('places a note before, on, or after a beat', () => {
		expect(placeLead(beat(1), '6', 'fr')).toBe('Au premier temps de la mesure 6,');
		expect(placeLead(beat(2, false), '6', 'en')).toBe('After beat 2 of bar 6,');
		expect(placeLead(beat(2, false), '6', 'fr')).toBe('Après le deuxième temps de la mesure 6,');
	});
	it('puts the beat or the word in the small heading', () => {
		expect([beat(3), beat(3, false), word({ syllable: { text: 'ли' } })].map((p) => placeTag(p, 'fr'))).toEqual(['temps 3', 'après le temps 3', 'глядели']);
		expect(placeTag(beat(3, false), 'en')).toBe('after beat 3');
	});
});
