/**
 * Lane 1, step 3 (`brief-code-the-words-the-reader-threw-away_r2`): a left-out token enters the score's words only where its text is
 * Cyrillic letters with at most trailing punctuation, because `align` (`score/clitic-seat.ts`) returns null for the WHOLE song on one
 * score word the pipeline does not spell. Any other left-out token stays in the field, out of the score's words.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { MusicXmlScoreParser, type ParsedScore } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { processText } from '$lib/pipeline';
import { collectScoreWords, scoreWordsText } from '$lib/score/vowel-resolver';
import type { ScoreWithUnseatedWords } from '$lib/score/unseated-words';
import { seatScoreWords } from '$lib/score/score-seat';
import { sameWords } from '$lib/text/same-words';
import type { LineData } from '$lib/types';
import { isCarriable } from './carried-words';

const xml = readFileSync(fileURLToPath(new URL('../score/ingestion/fixtures/sunless-01-engraved.musicxml', import.meta.url)), 'utf8');

async function parse(): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document, sourcePath: 'sunless-01-engraved.musicxml' });
	return res.score;
}
const withWords = (score: ParsedScore, ...words: [text: string, at: number][]): ScoreWithUnseatedWords => ({
	...score,
	unseatedWords: words.map(([text, at]) => ({ at, word: { raw: text, clean: text.normalize('NFC').replace(/[^\p{L}\p{M}]/gu, '').toLowerCase(), slots: [], cells: [] } })),
});
const poemLines = (score: ParsedScore): LineData[] => processText(scoreWordsText(collectScoreWords(score, 1)), { language: 'en' });

describe('isCarriable: Cyrillic letters with at most trailing punctuation', () => {
	it.each(['мир', 'Мир', 'лѣсъ', 'домъ', 'ночь,', 'ёлка!', 'ночь…', 'слово.»', 'о', 'но́чь', 'ѵмнъ'])('takes «%s»', (text) => {
		expect(isCarriable(text)).toBe(true);
	});

	it.each(['', 'abc', 'мир3', '3', 'м-р', "м'ир", '«мир', 'mир', 'мирx', 'м.ир', '12,5', '—', ',', 'м и р', 'мир дом', 'ab cd'])('leaves «%s» in the field', (text) => {
		expect(isCarriable(text)).toBe(false);
	});
});

describe('the field is read whole and the text takes only the carriable', () => {
	it('brings a Cyrillic word into scoreWordsText and keeps a Latin word, a digit, and a mark between letters out of it', async () => {
		const { ingestScoreFile } = await import('$lib/score/ingestion/ingest');
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { setMiscField } = await import('./misc-field');
		const { CARRIED_FIELD, encodeCarried } = await import('./carried-words');
		const field = encodeCarried([
			{ at: 1, text: 'лѣсъ', far: false },
			{ at: 2, text: 'abc', far: false },
			{ at: 3, text: 'мир3', far: false },
			{ at: 4, text: "м'ир", far: true },
		]);
		const text = setMiscField(xml, CARRIED_FIELD, field);
		const musicxmlParser = { canParse: () => true, parse: (input: Record<string, unknown>) => new MusicXmlScoreParser().parse({ ...input, data: parseXml(input.data as string) as unknown as Document } as never) };
		const out = await ingestScoreFile(new File([text], 's.musicxml'), { scoreReader: { convert: async () => { throw new Error('not reached'); }, dispose: () => {} }, musicxmlParser } as never);
		if (!out.ok) throw new Error('ingest failed');
		const words = collectScoreWords(out.ingested.result.score, 1).map((w) => w.raw);
		expect(words).toContain('лѣсъ');
		for (const left of ['abc', 'мир3', "м'ир"]) expect(words).not.toContain(left);
		expect(scoreWordsText(collectScoreWords(out.ingested.result.score, 1)).split('лѣсъ')).toHaveLength(2);
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('3 left-out words kept in the file\'s field and not brought into the text'));
		// The field still holds all four: nothing was dropped from the text of the file.
		expect(text).toContain('3:u:мир3');
		warn.mockRestore();
	});
});

describe('a carried word of the permitted shape comes back from the pipeline, on the engraved Sunless no. 1', () => {
	const cases: [string, string][] = [
		['old spelling: ѣ and a final ъ', 'лѣсъ'],
		['a capital', 'Ночь'],
		['a trailing comma', 'ночь,'],
		['a vowel-bearing preposition', 'изъ'],
		['a vowel-bearing preposition, modern', 'о'],
	];

	it('seats a number of syllables with no carried word that it seats with them: the baseline', async () => {
		const score = await parse();
		const base = seatScoreWords(score, {}, poemLines(score));
		expect(base.seated).toBeGreaterThan(50);
	});

	for (const [name, word] of cases) {
		it(`${name} («${word}»): align returns rows, every other word seats, and the words are the same`, async () => {
			const score = await parse();
			const base = seatScoreWords(score, {}, poemLines(score));
			const count = collectScoreWords(score, 1).length;
			for (const at of [0, 1, Math.floor(count / 2), count - 1, count]) {
				const carried = withWords(score, [word, at]);
				const words = collectScoreWords(carried, 1);
				const text = scoreWordsText(words);
				expect(words.filter((w) => w.raw === word)).toHaveLength(1);
				const lines = poemLines(carried);
				const seat = seatScoreWords(carried, {}, lines);
				// align did not return null: a null leaves the whole song unseated.
				expect(seat.seated).toBe(base.seated);
				expect(sameWords(text, scoreWordsText(collectScoreWords(carried, 1)))).toBe(true);
			}
		});
	}

	it('THE FAILURE THE TEST GUARDS (measured): a token the pipeline splits into three words makes `align` return null, and the whole song seats nothing', async () => {
		const score = await parse();
		const base = seatScoreWords(score, {}, poemLines(score));
		expect(base.seated).toBeGreaterThan(0);
		for (const word of ['мир дом ночь', 'м и р']) {
			const carried = withWords(score, [word, 5]);
			expect(seatScoreWords(carried, {}, poemLines(carried)).seated).toBe(0);
			expect(isCarriable(word)).toBe(false);
		}
	});

	it('MEASURED, and not what the brief expected: a Latin word, a digit, or a mark between letters does NOT make `align` return null here; it seats as the baseline does', async () => {
		const score = await parse();
		const base = seatScoreWords(score, {}, poemLines(score));
		for (const word of ['abc', 'мир3', "м'ир", 'м.ир']) {
			const carried = withWords(score, [word, 5]);
			expect(seatScoreWords(carried, {}, poemLines(carried)).seated).toBe(base.seated);
			expect(isCarriable(word)).toBe(false);
		}
	});

	it('several carried words of the four shapes at once', async () => {
		const score = await parse();
		const base = seatScoreWords(score, {}, poemLines(score));
		const carried = withWords(score, ['лѣсъ', 2], ['Ночь', 7], ['ночь,', 7], ['изъ', 20], ['о', 38]);
		expect(seatScoreWords(carried, {}, poemLines(carried)).seated).toBe(base.seated);
	});
});
