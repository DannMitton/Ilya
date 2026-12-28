/**
 * scan-replay.ts: what Ilya itself makes of a kept scan and its poem, step by step as the page does it, with no page.
 *
 * A saved song is placed anew only where nothing in it is the singer's (`saved-scan-seat.ts`). The song's poem has worked on the words since they were
 * read: it gave them its lines, joined the words that were read in pieces («то ва ришъ,» to «товарищ,»), mended misread ones, and filled bars that had none
 * (`text/poem-join.svelte.ts`). None of that is the singer's. So the same steps are taken again, on the same reading, by the same code: a song that
 * stands exactly where they end is Ilya's own work.
 */
import type { ParseResult } from '@ilya/score-parser';
import { processText } from '$lib/pipeline';
import { PoemJoin } from '$lib/text/poem-join.svelte';
import { joinDeps } from '$lib/text/poem-join-lend';
import { lyricsInPoemLines } from '$lib/text/relining';
import type { LineData } from '$lib/types';
import { seatCliticFolds } from './clitic-seat';
import { shouldFoldOnArrival } from './first-seat';
import { buildSlotQueue, type PairingMap } from './pairings';
import { reseatByDiff } from './reseat';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import { collectScoreWords, scoreWordsText } from './score-words';
import { seatedTextDiff } from './seated-text';
import { withExtenderMelismas } from './slur-seat';
import { syllableTargetIds } from './sung-notes';

export interface ReplayedSong {
	text: string;
	/** The text before the poem mended it: what is left where the singer takes the poem's repairs back. */
	unmended: string;
	pairings: PairingMap;
}

const linesOf = (text: string): LineData[] => processText(text, { language: 'en' });

/**
 * The placements of a scan whose words were just set. Two orders, because the dictionary may have been ready when the scan arrived, or still loading
 * (`waiting-seat.ts`).
 */
export function firstSeats({ score, warnings }: ParseResult, lines: LineData[]): PairingMap[] {
	const seat = (map: PairingMap): PairingMap => seatScoreWords(score, map, lines).map;
	const fold = (map: PairingMap): PairingMap => (shouldFoldOnArrival(map) ? seatCliticFolds(score, map) : map);
	const ready = withExtenderMelismas(seatCliticFolds(score, seat({})), warnings);
	const waited = seat(fold(withExtenderMelismas({}, warnings)));
	return [ready, waited].map((map) => rekeySeatsToLines(map, lines).map);
}

/** The song as Ilya leaves it: this reading's words, then the poem's lines, then the poem's repairs. */
export function replayScan(reading: ParseResult, poem: string): ReplayedSong[] {
	const words = scoreWordsText(collectScoreWords(reading.score, 1));
	if (words === '' || poem.trim() === '') return [];
	const notes = syllableTargetIds(reading.score.vocalLine);
	const first = linesOf(words);
	return firstSeats(reading, first).map((seats) => {
		const song = { id: 'replay', inputText: words, publishedPoem: poem, readOnly: false };
		let lines = first;
		let pairings = seats;
		const setLyrics = (text: string): void => {
			const { diff, before } = seatedTextDiff(song.inputText, text);
			song.inputText = text;
			lines = linesOf(text);
			if (!diff.unchanged) pairings = reseatByDiff(pairings, notes, buildSlotQueue(lines), diff, before).map;
		};
		const laid = lyricsInPoemLines(words, poem, '', words);
		if (laid !== null) setLyrics(laid);
		const unmended = song.inputText;
		const join = new PoemJoin();
		join.attach({
			...joinDeps({ doc: () => song, setLyrics, ingested: () => ({ result: reading }), scoreText: () => words, lines: () => lines, pairings: () => pairings, ready: () => true, hasScan: () => true }),
			silent: true,
		});
		join.run();
		return { text: song.inputText, unmended, pairings };
	});
}
