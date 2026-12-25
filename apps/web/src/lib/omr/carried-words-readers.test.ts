/**
 * Lane 1, step 4 (`brief-code-the-words-the-reader-threw-away_r2`): the score's words stay ONE TEXT FOR EVERY READER. The carried
 * words enter the string `scoreWordsText` returns, and so every reader that goes through `collectScoreWords(score, 1)` or the
 * page's `scoreText`. What each reader does with a word that has no slot and no cell is read in the report; the two that the
 * singer's notes depend on are run here: the underlay resolver (every other note keeps what it had) and the clitic reader.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser, type ParsedScore } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { processText } from '$lib/pipeline';
import { collectScoreWords, scoreWordsText, buildUnderlayResolvers } from '$lib/score/vowel-resolver';
import type { ScoreWithUnseatedWords } from '$lib/score/unseated-words';
import { readScoreText } from '$lib/score/clitic-seat';
import { oneLine } from '$lib/score/row108.support';

const xml = readFileSync(fileURLToPath(new URL('../score/ingestion/fixtures/sunless-01-engraved.musicxml', import.meta.url)), 'utf8');
async function parse(): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document, sourcePath: 'sunless-01-engraved.musicxml' });
	return res.score;
}
const withWords = (score: ParsedScore, ...words: [text: string, at: number][]): ScoreWithUnseatedWords => ({
	...score,
	unseatedWords: words.map(([text, at]) => ({ at, word: { raw: text, clean: text.normalize('NFC').replace(/[^\p{L}\p{M}]/gu, '').toLowerCase(), slots: [], cells: [] } })),
});
const CARRIED: [string, number][] = [['лѣсъ', 2], ['Ночь', 7], ['ночь,', 7], ['изъ', 20], ['о', 37]];

describe('one text for every reader', () => {
	it('the page\'s fill, the clitic reader, the resolver\'s own join, and the row-108 helper all read the same string, and it holds each carried word once', async () => {
		const score = withWords(await parse(), ...CARRIED);
		const fill = scoreWordsText(collectScoreWords(score, 1));
		const clitic = readScoreText(score, 1);
		expect(clitic).not.toBeNull();
		expect(scoreWordsText(clitic!.words)).toBe(fill);
		expect(oneLine(score)).toBe(fill);
		for (const [word] of CARRIED) expect(fill.split(' ').filter((w) => w === word)).toHaveLength(1);
		// The pipeline reads that string: its words are the score's, with the one a no-break space joins counted as two.
		const pipeline = processText(fill, { language: 'en' }).flatMap((l) => l.words);
		expect(pipeline.length).toBe(fill.split(/[\s ]+/).length);
	});

	it('the string with no carried word is the string it was', async () => {
		const score = await parse();
		expect(scoreWordsText(collectScoreWords(withWords(score), 1))).toBe(scoreWordsText(collectScoreWords(score, 1)));
	});
});

describe('the underlay resolver gives every note what it gave', () => {
	it('the same vowel, IPA, Cyrillic, and abstention on every event, with five carried words among the words', async () => {
		const score = await parse();
		const carried = withWords(score, ...CARRIED);
		const before = buildUnderlayResolvers(score, 1);
		const after = buildUnderlayResolvers(carried, 1);
		let checked = 0;
		for (const ev of score.vocalLine) {
			expect(after.vowel(ev)).toBe(before.vowel(ev));
			expect(after.ipa?.(ev)).toBe(before.ipa?.(ev));
			expect(after.cyrillic?.(ev)).toBe(before.cyrillic?.(ev));
			expect(after.withheld?.(ev)).toBe(before.withheld?.(ev));
			checked++;
		}
		expect(checked).toBe(score.vocalLine.length);
		expect(score.vocalLine.some((ev) => before.vowel(ev) !== undefined)).toBe(true);
	});

	it('a carried word of the first position and of the last changes nothing either', async () => {
		const score = await parse();
		const before = buildUnderlayResolvers(score, 1);
		for (const at of [0, 100]) {
			const after = buildUnderlayResolvers(withWords(score, ['лѣсъ', at]), 1);
			for (const ev of score.vocalLine) expect([after.vowel(ev), after.ipa?.(ev), after.withheld?.(ev)]).toEqual([before.vowel(ev), before.ipa?.(ev), before.withheld?.(ev)]);
		}
	});
});
