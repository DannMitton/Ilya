/** A song saved from a scan before N.204: seated again only where every word stands where the earlier Ilya put it. */
import { describe, expect, it } from 'vitest';
import type { ParseResult } from '@ilya/score-parser';
import { parseXml } from '@ilya/score-parser/src/mini-xml.test-support';
import { ingestReadingAsBefore, ingestScoreFile } from './ingestion/ingest';
import { processText } from '$lib/pipeline';
import { collectScoreWords, scoreWordsText } from './score-words';
import { seatCliticFolds } from './clitic-seat';
import type { PairingMap } from './pairings';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import { seatWaitingScore } from './waiting-seat';
import { seatAgain, type SavedScanSong } from './saved-scan-seat';

(globalThis as Record<string, unknown>).DOMParser ??= class {
	parseFromString(text: string) {
		return parseXml(text.replace(/<\?xml[^>]*>/, ''));
	}
};

/** «Месяц ясный светит»: the reader glued «я» and «сный» on one note, as it did until `underlay@8`. */
const CELLS: [string, string][] = [['Ме', 'begin'], ['сяц', 'end'], ['ясный', 'single'], ['све', 'begin'], ['тит', 'end'], ['', '']];
const xml = (software = 'homr'): string => `<score-partwise><identification><encoding><software>${software}</software></encoding></identification><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>6</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${CELLS.map(
	([text, type], i) => `<note><pitch><step>${'CDEFGA'[i]}</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${text ? `<lyric number="1"><syllabic>${type}</syllabic><text>${text}</text></lyric>` : ''}</note>`,
).join('')}</measure></part></score-partwise>`;

const linesOf = (text: string) => processText(text, { language: 'en' });
async function saved(): Promise<{ before: ParseResult; text: string; pairings: PairingMap }> {
	const before = (await ingestReadingAsBefore(xml()))!.result;
	const text = scoreWordsText(collectScoreWords(before.score, 1));
	const lines = linesOf(text);
	const pairings = rekeySeatsToLines(seatCliticFolds(before.score, seatScoreWords(before.score, {}, lines).map), lines).map;
	return { before, text, pairings };
}
const cyrillic = (map: PairingMap): string[] => Object.values(map).map((p) => (p.kind === 'syllable' ? p.cyrillic : p.kind));
async function read(): Promise<ParseResult> {
	const now = await ingestScoreFile(new File([xml()], 'x.musicxml'), { scoreReader: null as never });
	if (!now.ok) throw new Error('did not parse');
	return now.ingested.result;
}
const again = async (song: Pick<SavedScanSong, 'text' | 'pairings'> & Partial<SavedScanSong>, before: ParseResult) => seatAgain({ poem: '', marked: false, ...song }, before, await read());

describe('seatAgain', () => {
	it('knows the earlier arrangement, which moved every syllable after the glued one and lost the last', async () => {
		const { pairings } = await saved();
		expect(cyrillic(pairings)).toEqual(['Ме', 'сяц', 'яс', 'ный', 'све']);
		expect((await read()).score.vocalLine.map((e) => e.syllable?.text)).toEqual(['Ме', 'сяц', 'яс', 'све', 'тит', undefined]);
	});

	it('gives the new words of a song nobody touched, in either order of arrival', async () => {
		const { before, text, pairings } = await saved();
		expect((await again({ text, pairings }, before))?.words).toBe('Месяц ясный светит');
		expect(await again({ text, pairings: seatWaitingScore(before.score, {}, linesOf(text)) }, before)).not.toBeNull();
	});

	it('does so where the poem gave the words its lines', async () => {
		const { before, text, pairings } = await saved();
		const broken = text.replace(/ (?=св)/u, '\n');
		const lines = linesOf(broken);
		expect(lines).toHaveLength(2);
		expect(await again({ text: broken, pairings: rekeySeatsToLines(pairings, lines).map }, before)).not.toBeNull();
	});

	it('carries over a word the poem corrected, and leaves a word she wrote herself', async () => {
		const { before, text } = await saved();
		const fixed = text.replace('ясный', 'красный');
		const lines = linesOf(text);
		// The join edits Lyrics, and the seats follow with the new word's letters.
		const pairings = Object.fromEntries(
			Object.entries(rekeySeatsToLines(seatScoreWords(before.score, {}, lines).map, lines).map).map(([id, p]) =>
				p.kind === 'syllable' && p.origin.wordIndex === 1 ? [id, { ...p, cyrillic: ['крас', 'ный'][p.origin.slotIndex], origin: { ...p.origin, word: 'красный' } }] : [id, p],
			),
		) as PairingMap;
		const out = await again({ text: fixed, poem: 'Месяц красный,\nсветит!', pairings }, before);
		expect(out?.words).toBe('Месяц ясный светит');
		expect(out?.corrected('Месяц ясный\nсветит')).toBe('Месяц красный\nсветит');
		expect(await again({ text: fixed, pairings }, before)).toBeNull();
	});

	it('does so where a syllable was stored in the old spelling that Ilya now reads as the modern one', async () => {
		const { before, text, pairings } = await saved();
		const old = Object.fromEntries(
			Object.entries(pairings).map(([id, p]) => [id, p.kind === 'syllable' && p.cyrillic === 'све' ? { ...p, cyrillic: 'свѣ', origin: { ...p.origin, word: 'свѣ' } } : p]),
		) as PairingMap;
		expect(old).not.toEqual(pairings);
		expect(await again({ text, pairings: old }, before)).not.toBeNull();
	});

	it('leaves a song alone where the singer moved, removed, or added one placement', async () => {
		const { before, text, pairings } = await saved();
		const ids = Object.keys(pairings);
		const { [ids[4]]: _gone, ...fewer } = pairings;
		const touched: PairingMap[] = [
			{ ...pairings, [ids[3]]: pairings[ids[4]], [ids[4]]: pairings[ids[3]] },
			{ ...pairings, [ids[3]]: { kind: 'melisma' } },
			fewer,
			{ ...pairings, another: { kind: 'melisma' } },
			{},
		];
		for (const map of touched) expect(await again({ text, pairings: map }, before)).toBeNull();
	});

	it('leaves a song alone where a word is hers, or carries her mark, or no reading was kept', async () => {
		const { before, text, pairings } = await saved();
		expect(await again({ text: `${text} мой`, pairings }, before)).toBeNull();
		expect(await again({ text, pairings, marked: true }, before)).toBeNull();
		expect(seatAgain({ text, poem: '', pairings, marked: false }, null, before)).toBeNull();
	});

	it('leaves alone a song this Ilya seated', async () => {
		const { before } = await saved();
		const { score } = await read();
		const text = scoreWordsText(collectScoreWords(score, 1));
		expect(await again({ text, pairings: seatScoreWords(score, {}, linesOf(text)).map }, before)).toBeNull();
	});
});
