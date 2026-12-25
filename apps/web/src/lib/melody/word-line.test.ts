/** Strophic lane B: every written-out verse's words, seated and corrected as verse 1's are. */
import { beforeAll, describe, expect, it } from 'vitest';
import { analyzeScore, renderScoreOf, sourceIdOf, type ParsedScore } from '@ilya/score-parser';
import { demoProfile } from '@ilya/score-parser/src/demo-fixture';
import { processText } from '$lib/pipeline';
import { ENGRAVING_DEFAULTS } from '$lib/score/engraving';
import { paginateMelody } from './melody-pages';
import { sungReading } from '$lib/analysis/sung-reading';
import { diffWordGrid } from '$lib/text-diff';
import { wordGrid } from '$lib/pipeline';
import { pairVersesWithPipeline, seatCliticFolds } from '$lib/score/clitic-seat';
import { bundleForVerse } from '$lib/score/loupe-render-bundle';
import { firstSungSyllable } from '$lib/score/loupe-lead-hyphen';
import { buildSlotQueue, pairedCyrillic, type PairingMap } from '$lib/score/pairings';
import { musicPhraseEnds } from '$lib/score/phrase-ends';
import { reseatByDiff } from '$lib/score/reseat';
import { loadFixture as loadFrom } from '$lib/score/row108.support';
import { loadShardDictionary } from '$lib/shipped-dictionary.support';
import { seatScoreWords } from '$lib/score/score-seat';
import { syllableTargetIds } from '$lib/score/sung-notes';
import { collectScoreWords, scoreWordsText } from '$lib/score/score-words';
import { mirroredIds, pairingsOfPlace, placeOf, slotsOfPlace, wordLine, wordLineText, wordScoreFor } from '$lib/score/word-line';

beforeAll(() => void loadShardDictionary(), 60_000);

/** The score package's strophic fixtures. */
const loadFixture = (name: string) => loadFrom(`../../../../../../../packages/score-parser/src/fixtures/${name}`);
const REPEAT = 'strophic-repeat.musicxml';
const PREFS = { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false };

const seat = (line: ParsedScore, text = wordLineText(line)): PairingMap => seatScoreWords(line, seatCliticFolds(line, {}), processText(text)).map;
const wordsOn = (line: ParsedScore, map: PairingMap, place: number): string =>
	syllableTargetIds(line.vocalLine).filter((id) => placeOf(id) === place).flatMap((id) => { const p = map[id]; return p?.kind === 'syllable' ? [p.cyrillic] : []; }).join(' ');

function pages(score: ParsedScore, pairings: PairingMap) {
	return paginateMelody({
		score,
		analyzed: analyzeScore(score, demoProfile, () => undefined),
		pageWidth: 624,
		pageHeight: 727,
		laterPageHeight: 727,
		engraving: ENGRAVING_DEFAULTS,
		channels: { ipaPreview: {}, cyrPreview: pairedCyrillic(pairings) },
		verses: { profile: demoProfile, notationPrefs: PREFS, openSyllabification: false, pairings },
	});
}

/** The page after one word of LYRICS is changed: the diff and the re-seat `SeatKeeper.follow` runs. */
function edit(line: ParsedScore, map: PairingMap, from: string, to: string): { text: string; map: PairingMap } {
	const old = wordLineText(line);
	expect(old).toContain(from);
	const text = old.replace(from, to);
	const before = wordGrid(old);
	return { text, map: reseatByDiff(map, syllableTargetIds(line.vocalLine), buildSlotQueue(processText(text)), diffWordGrid(before, wordGrid(text)), before).map };
}

describe('the word line', () => {
	it('holds every verse, each on its own line of LYRICS, and a bar of one line once', async () => {
		const score = await loadFixture(REPEAT);
		const line = wordLine(score);
		const text = wordLineText(line);
		for (const first of ['Ночь тиха', 'День тепел', 'Мгла низка']) expect(text).toContain(first);
		expect(text.split('\n').length).toBeGreaterThanOrEqual(3);
		const mirrored = mirroredIds(score, renderScoreOf(score));
		expect(line.vocalLine.some((ev) => mirrored.has(ev.id))).toBe(false);
		expect(new Set(line.vocalLine.map((ev) => ev.id)).size).toBe(line.vocalLine.length);
	});

	it('is the score itself where one verse is printed', async () => {
		const score = await loadFixture('repeat-one-verse.musicxml');
		expect(wordLine(score)).toBe(score);
	});

	it.each(['strophic-repeat.musicxml', 'strophic-stacked.musicxml', 'strophic-volta.musicxml', 'strophic-volta-23.musicxml'])('seats every verse of %s on its own notes', async (name) => {
		const line = wordLine(await loadFixture(name));
		const map = seat(line);
		const places = new Set(Object.keys(map).map(placeOf));
		expect(places.size).toBeGreaterThan(1);
		// every note that prints a syllable with a vowel holds one
		const bare = line.vocalLine.filter((ev) => /[аеёиоуыэюя]/iu.test(ev.syllable?.text ?? '') && map[ev.id] === undefined);
		expect(bare.map((ev) => ev.id)).toEqual([]);
	});
});

describe('which line a song uses', () => {
	it('keeps verse 1 alone for a song saved with verse 1 alone, and the word line for one that holds the rest', async () => {
		const score = await loadFixture(REPEAT);
		const one = scoreWordsText(collectScoreWords(score, 1));
		const all = wordLineText(wordLine(score));
		const id = score.vocalLine.find((ev) => ev.syllable)!.id;
		const placed: PairingMap = { [id]: { kind: 'melisma' } };
		expect(wordScoreFor(score, one, placed)).toBe(score);
		expect(wordScoreFor(score, one.replace('Ночь', 'Дочь'), placed)).toBe(score);
		expect(wordScoreFor(score, '', placed)).toBe(score);
		expect(wordScoreFor(score, '', {})).toBe(wordLine(score));
		expect(wordScoreFor(score, all.replace('День', 'Тень'), placed)).toBe(wordLine(score));
		expect(wordScoreFor(score, one, { [`${id}~v2`]: { kind: 'melisma' } })).toBe(wordLine(score));
	});
});

describe('a word corrected in a later verse', () => {
	it('changes that verse in LYRICS, on the page, and in INSIGHTS, and no other verse', async () => {
		const score = await loadFixture(REPEAT);
		const line = wordLine(score);
		const map = seat(line);
		const after = edit(line, map, 'День', 'Тень').map;
		expect(wordsOn(line, map, 2)).toContain('День');
		expect(wordsOn(line, after, 2)).toBe(wordsOn(line, map, 2).replace('День', 'Тень'));
		expect(wordsOn(line, after, 1)).toBe(wordsOn(line, map, 1));
		expect(wordsOn(line, after, 3)).toBe(wordsOn(line, map, 3));

		const drawn = pages(score, after).pages.join('');
		expect(drawn).toContain('>Тень<');
		expect(drawn).not.toContain('>День<');
		const id = Object.keys(after).find((k) => { const p = after[k]; return p.kind === 'syllable' && p.cyrillic === 'Тень'; })!;
		expect(placeOf(id)).toBe(2);
		const paired = after[id];
		expect(pages(score, after).channels.ipaPreview?.[id]).toBe(paired.kind === 'syllable' ? paired.ipa : '');
		expect(sungReading(score, { openSyllabification: false, pairings: { ...after, [id]: { ...(paired as object), vowel: 'u' } as never } }).vowelResolver({ id } as never)).toBe('u');
	});

	it('puts a word typed over a misread one on that word\'s notes, past a held note before them', () => {
		const at = (wordIndex: number, word: string, cyrillic: string) => ({ kind: 'syllable', cyrillic, ipa: '', vowel: undefined, origin: { lineIndex: 0, wordIndex, slotIndex: 0, word } }) as never;
		const map: PairingMap = { n1: at(0, 'я', 'я'), n4: at(1, 'дан', 'дан'), n5: at(2, 'тут', 'тут') };
		const text = 'я дом тут';
		const before = wordGrid('я дан тут');
		const after = reseatByDiff(map, ['n1', 'n2', 'n3', 'n4', 'n5'], buildSlotQueue(processText(text)), diffWordGrid(before, wordGrid(text)), before).map;
		expect(Object.entries(after).map(([id, p]) => [id, p.kind === 'syllable' && p.cyrillic]).sort()).toEqual([['n1', 'я'], ['n4', 'дом'], ['n5', 'тут']]);
	});

	it('mends every copy of a refrain from the one place it is held', async () => {
		const score = await loadFixture(REPEAT);
		const mirrored = [...mirroredIds(score, renderScoreOf(score))];
		const line = wordLine(score);
		const map = seat(line);
		const copy = mirrored.find((id) => map[sourceIdOf(id)]?.kind === 'syllable');
		if (!copy) return; // this fixture's later passes print no bar of one line
		const held = map[sourceIdOf(copy)];
		const after = { ...map, [sourceIdOf(copy)]: { ...held, cyrillic: 'Ю' } as never };
		expect(pages(score, after).channels.cyrPreview?.[copy]).toBe('Ю');
	});

	it('costs a verse the pipeline divides otherwise its own seats, and no other verse', async () => {
		const line = wordLine(await loadFixture(REPEAT));
		const words = collectScoreWords(line, 1);
		const lines = processText(wordLineText(line).replace('тепел', 'тёплый тепел'));
		const rows = pairVersesWithPipeline(words, lines.flatMap((l) => l.words), buildSlotQueue(lines), lines.map((l) => l.words.length))!;
		const places = new Set(rows.map((r) => placeOf(r.word.cells[0].eventId)));
		expect([...places].sort()).toEqual([1, 3]);
	});

	it('ends a phrase where a verse ends', async () => {
		const line = wordLine(await loadFixture(REPEAT));
		const text = wordLineText(line);
		const grid = wordGrid(text);
		const ends = musicPhraseEnds(line, seat(line), grid);
		const last = [...grid.keys()].map((l) => `${l}-${grid[l].length - 1}`).slice(0, -1);
		for (const key of last) if (ends.has(key)) expect(ends.get(key), key).toBe(true);
	});
});

describe('the Loupe on a later verse', () => {
	it('draws that verse\'s words on the notated bar and offers that verse\'s syllables', async () => {
		const score = await loadFixture(REPEAT);
		const line = wordLine(score);
		const map = seat(line);
		const drawn = pages(score, map);
		const bundle = { readingScore: score, analyzed: drawn.analyzed, pages: drawn } as never;
		const second = line.vocalLine.find((ev) => placeOf(ev.id) === 2 && ev.syllable)!;
		const bar = score.vocalLine.find((ev) => ev.id === sourceIdOf(second.id))!.measureIndex;
		expect(firstSungSyllable(bundleForVerse(bundle, 2)!, bar)?.cyr).toBe('День');
		expect(bundleForVerse(bundle, 1)).toBe(bundle);

		const slots = buildSlotQueue(processText(wordLineText(line)));
		expect(slotsOfPlace(slots, map, 2).map((s) => s.cyrillic).join(' ')).toBe(wordsOn(line, map, 2));
		const seen = pairingsOfPlace(map, 2, new Set(line.vocalLine.map((ev) => ev.id)));
		expect(seen[sourceIdOf(second.id)]).toBe(map[second.id]);
		expect(Object.keys(seen)).toHaveLength(Object.keys(map).length);
	});
});
