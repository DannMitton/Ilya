/**
 * Lane 1, step 5 (`brief-code-the-words-the-reader-threw-away_r2`): the rest of the song still seats. A carried word has no cell and no
 * slot, so `align` walks past it, `seatScoreWords` withholds its row and seats every other, and the offset it leaves makes `foldAt`
 * refuse the clitic folds after it (`clitic-seat.ts`, condition 5). The arrival and the reopening are in `underlay-integration.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser, type ParsedScore } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { processText } from '$lib/pipeline';
import { collectScoreWords, scoreWordsText } from '$lib/score/vowel-resolver';
import type { ScoreWithUnseatedWords } from '$lib/score/unseated-words';
import { align, findCliticFolds } from '$lib/score/clitic-seat';
import { buildSlotQueue } from '$lib/score/pairings';
import { seatScoreWords } from '$lib/score/score-seat';

const fixture = (name: string) => readFileSync(fileURLToPath(new URL(`../score/ingestion/fixtures/${name}.musicxml`, import.meta.url)), 'utf8');
async function parse(name: string): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(fixture(name)) as unknown as Document, sourcePath: `${name}.musicxml` });
	return res.score;
}
const withWord = (score: ParsedScore, text: string, at: number): ScoreWithUnseatedWords => ({
	...score,
	unseatedWords: [{ at, word: { raw: text, clean: text.normalize('NFC').replace(/[^\p{L}\p{M}]/gu, '').toLowerCase(), slots: [], cells: [] } }],
});
const linesOf = (score: ParsedScore) => processText(scoreWordsText(collectScoreWords(score, 1)), { language: 'en' });
const rowsOf = (score: ParsedScore) => {
	const lines = linesOf(score);
	return align(collectScoreWords(score, 1), lines.flatMap((l) => l.words), buildSlotQueue(lines), lines.map((l) => l.words.length));
};

describe('align walks past a carried word and goes on', () => {
	it('returns a row for it, and every later row is one vowel lower than it was (the offset goes negative)', async () => {
		const score = await parse('sunless-01-engraved');
		const base = rowsOf(score)!;
		const at = 10;
		const rows = rowsOf(withWord(score, 'лѣсъ', at))!;
		expect(rows).not.toBeNull();
		expect(rows).toHaveLength(base.length + 1);
		expect(rows[at].word.raw).toBe('лѣсъ');
		expect(rows[at].firstSlot).toBeGreaterThanOrEqual(0);
		// The carried word owns the one slot its vowel makes in the queue, and no cell: the offset falls by that slot.
		const owned = rows[at].lastSlot - rows[at].firstSlot + 1;
		expect(owned).toBe(1);
		expect(rows[at].word.cells).toHaveLength(0);
		for (let i = 0; i < base.length; i++) {
			const after = rows[i < at ? i : i + 1];
			expect(after.offset).toBe(base[i].offset - (i < at ? 0 : owned));
		}
	});
});

describe('the rest of the song seats', () => {
	/** A pairing without the text position it was made at. */
	const bare = (map: Record<string, unknown>) => Object.fromEntries(Object.entries(map).map(([id, p]) => [id, { ...(p as object), origin: undefined }]));

	it('seats every other word\'s syllables, the same number with the carried word as without, on the same notes, and withholds the carried word\'s one', async () => {
		const score = await parse('sunless-01-engraved');
		const base = seatScoreWords(score, {}, linesOf(score));
		expect(base.seated).toBe(96);
		for (const [text, vowels] of [['лѣсъ', 1], ['Ночь', 1], ['ночь,', 1], ['изъ', 1], ['о', 1]] as const) {
			for (const at of [0, 5, 20, 38]) {
				const carried = withWord(score, text, at);
				const seat = seatScoreWords(carried, {}, linesOf(carried));
				expect(seat.seated).toBe(base.seated);
				expect(seat.withheld).toBe(base.withheld + vowels);
				// The same syllable, vowel, and IPA on the same note: only the text position of a pairing's origin moves.
				expect(bare(seat.map)).toEqual(bare(base.map));
			}
		}
	});

	it('moves the text position of the origin of every pairing after the carried word by one word, and no other', async () => {
		const score = await parse('sunless-01-engraved');
		const base = seatScoreWords(score, {}, linesOf(score)).map;
		const at = 5;
		const carried = withWord(score, 'лѣсъ', at);
		const seat = seatScoreWords(carried, {}, linesOf(carried)).map;
		let moved = 0;
		for (const [id, p] of Object.entries(base)) {
			const was = (p as { origin: { wordIndex: number } }).origin.wordIndex;
			const now = (seat[id] as { origin: { wordIndex: number } }).origin.wordIndex;
			expect(now).toBe(was >= at ? was + 1 : was);
			if (now !== was) moved++;
		}
		expect(moved).toBeGreaterThan(50);
	});
});

describe('a clitic fold and a carried word', () => {
	it('MEASURED on the raw parse (no arrival): a carried word at or before the clitic refuses the fold, and one after it cuts the fold\'s run short at the carried word', async () => {
		const score = await parse('sunless-01-finale-lone-v');
		const folds = findCliticFolds(score, 1);
		expect(folds).toHaveLength(1);
		const words = collectScoreWords(score, 1);
		const clitic = words.findIndex((w) => w.cells.some((c) => c.eventId === folds[0].cliticEventId));
		expect(clitic).toBe(14);
		for (const at of [0, 7, clitic]) expect(findCliticFolds(withWord(score, 'лѣсъ', at), 1)).toEqual([]);
		const seats = (at: number) => findCliticFolds(withWord(score, 'лѣсъ', at), 1)[0]?.seat.length;
		expect(seats(clitic + 1)).toBeLessThan(folds[0].seat.length);
		expect(seats(clitic + 10)).toBeLessThan(folds[0].seat.length);
		expect(seats(clitic + 10)!).toBeGreaterThan(seats(clitic + 1)!);
	});

	it('THROUGH THE ARRIVAL, as every file reaches the page: the lone «в» is fused into its host, so there is no fold to refuse, with or without a carried word', async () => {
		const { ingestScoreFile } = await import('$lib/score/ingestion/ingest');
		const { setMiscField } = await import('./misc-field');
		const { CARRIED_FIELD, encodeCarried } = await import('./carried-words');
		const musicxmlParser = { canParse: () => true, parse: (input: Record<string, unknown>) => new MusicXmlScoreParser().parse({ ...input, data: parseXml(input.data as string) as unknown as Document } as never) };
		const deps = { scoreReader: { convert: async () => { throw new Error('not reached'); }, dispose: () => {} }, musicxmlParser } as never;
		const folds: number[] = [];
		for (const at of [null, 0, 20, 99]) {
			const text = at === null ? fixture('sunless-01-finale-lone-v') : setMiscField(fixture('sunless-01-finale-lone-v'), CARRIED_FIELD, encodeCarried([{ at, text: 'лѣсъ', far: false }]));
			const out = await ingestScoreFile(new File([text], 'a.musicxml'), deps);
			if (!out.ok) throw new Error('ingest failed');
			folds.push(findCliticFolds(out.ingested.result.score, 1).length);
		}
		expect(folds).toEqual([0, 0, 0, 0]);
	});

	it('on a score with no clitic fold, a carried word changes none', async () => {
		const score = await parse('sunless-01-engraved');
		expect(findCliticFolds(score, 1)).toEqual([]);
		expect(findCliticFolds(withWord(score, 'лѣсъ', 3), 1)).toEqual([]);
	});

	it('no MusicXML fixture of this repository carries the field, so none has a fold after a carried word', () => {
		// 0 of the 218 `.musicxml` files in the tree hold `ilya-unseated-words` (grep, 2026-12-01); these two are the ones read here.
		for (const name of ['sunless-01-engraved', 'sunless-01-finale-lone-v']) expect(fixture(name)).not.toContain('ilya-unseated-words');
	});
});
