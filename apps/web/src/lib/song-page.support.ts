/** The open song with its words, their marks, and a score, joined as the page joins them, for tests that run a whole step without a browser. */
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { ParsedScore } from '@ilya/score-parser';
import { SongDocument } from './library/document.svelte';
import { createMemoryDriver } from './library/driver';
import { Library } from './library/library';
import { emptySongRecord } from './library/types';
import { Questions } from './questions.svelte';
import { readScoreText } from './score/clitic-seat';
import { ingestScoreFile, type IngestDeps, type IngestedScore } from './score/ingestion/ingest';
import { musicxmlParser } from './score/ingestion/parse-score.support';
import { buildSlotQueue } from './score/pairings';
import { ScoreArrival, type ArrivingScan } from './score/score-arrival.svelte';
import { SeatKeeper } from './score/seat-keeper.svelte';
import { syllableTargetIds } from './score/sung-notes';
import { wordLineText, wordScoreFor } from './score/word-line';
import { ChosenWord } from './text/chosen-word.svelte';
import { TextEntry } from './text/text-entry.svelte';
import { Transcriber } from './text/transcriber.svelte';
import { WordEdits } from './text/word-edits.svelte';

export const FIXTURES = join(__dirname, 'score/ingestion/fixtures');

const unusedReader: IngestDeps['scoreReader'] = { convert: () => Promise.reject(new Error('no picture is read here')), dispose: () => {} };

export async function ingested(xml: string, name: string): Promise<{ score: IngestedScore; file: File }> {
	const file = new File([xml], name);
	const out = await ingestScoreFile(file, { scoreReader: unusedReader, musicxmlParser });
	if (!out.ok) throw new Error(JSON.stringify(out));
	return { score: out.ingested, file };
}

export const fixture = (name: string) => ingested(readFileSync(join(FIXTURES, name), 'utf8'), basename(name));

export function songPage(id = 'song') {
	const library = new Library(createMemoryDriver());
	const page = {
		doc: SongDocument.fromLoaded(library, { record: emptySongRecord(id, '2026-12-25T00:00:00.000Z') }),
		dictionaryReady: true,
		switching: false,
		known: [] as { song: { id: string } & Record<string, unknown>; label: string }[],
		log: [] as string[],
	};
	const questions = new Questions();
	const chosen = new ChosenWord();
	const words = (score: ParsedScore) => wordScoreFor(score, page.doc.inputText, page.doc.pairings);
	const line = () => (arrival.score ? words(arrival.score.result.score) : null);
	const scoreText = () => (line() ? wordLineText(line()!) : '');
	const transcriber: Transcriber = new Transcriber({
		doc: () => page.doc,
		language: () => 'en',
		dictionaryReady: () => page.dictionaryReady,
		phraseEnds: () => undefined,
		starting: () => (chosen.word = null),
		drawn: (lines) => chosen.reread(lines),
		seat: (first) => seats.follow(first),
	});
	const seats: SeatKeeper = new SeatKeeper({
		doc: () => page.doc,
		score: () => arrival.score,
		lines: () => transcriber.lines,
		transcribedText: () => transcriber.text,
		slots: () => (transcriber.lines.length > 0 ? buildSlotQueue(transcriber.lines) : (line() && readScoreText(line()!, 1)?.queue) || []),
		notes: () => (line() ? syllableTargetIds(line()!.vocalLine) : []),
		scoreText,
		seated: () => {},
		layInPoemLines: () => entry.layInPoemLines('paste'),
	});
	const entry: TextEntry = new TextEntry(transcriber, chosen, questions, {
		doc: () => page.doc,
		language: () => 'en',
		derivedPoem: () => (page.doc.inputText.trim() === '' ? scoreText() : ''),
		scoreText,
		wordlessScore: () => arrival.notice !== null && arrival.score !== null,
		switching: () => page.switching,
		nameSong: () => {},
	});
	const edits = new WordEdits(chosen, {
		doc: () => page.doc,
		language: () => 'en',
		shown: () => 'lyrics',
		lines: () => transcriber.lines,
		reconstitution: () => false as never,
		claimScoreWords: () => entry.claimScoreWords(),
		soundChanged: () => transcriber.run(),
	});
	const arrival: ScoreArrival = new ScoreArrival(seats, questions, {
		doc: () => page.doc,
		language: () => 'en',
		lines: () => transcriber.lines,
		transcribeNow: () => transcriber.flush(),
		setLyrics: (text) => {
			page.log.push('lyrics');
			entry.setLyrics(text);
		},
		layInPoemLines: () => entry.layInPoemLines('paste'),
		wordsArrived: () => void page.log.push('words arrived'),
		poemArrived: (text, where) => void page.log.push(`poem to ${where}: ${text}`),
		fillHeader: () => void page.log.push(`header, stored: ${page.doc.source !== null}`),
		scanArrived: (_: ArrivingScan) => void page.log.push('scan'),
		arrived: () => void page.log.push('arrived'),
		resetNotices: () => void page.log.push('notices'),
		switching: () => page.switching,
		recognize: async () => page.known as never,
		openSong: (song) => void page.log.push(`open ${song}`),
		exportSong: () => void page.log.push('export'),
	});
	/** The syllables under the notes, in the order of the notes. */
	const seated = () => (line()?.vocalLine ?? []).map((ev) => page.doc.pairings[ev.id]).flatMap((p) => (p?.kind === 'syllable' ? [p.cyrillic] : []));
	return { page, questions, chosen, transcriber, seats, entry, edits, arrival, seated };
}
