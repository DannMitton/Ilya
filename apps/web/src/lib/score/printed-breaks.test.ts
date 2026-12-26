/**
 * The Russian under the notes breaks where the score breaks it (rulings row 61;
 * Dann 2026-10-14: "I want o be true to the score as a default").
 *
 * The first block runs every tracked score that carries words. The two files
 * that showed the fault are named in the second.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { ParsedScore } from '@ilya/score-parser';
import { processText } from '$lib/pipeline';
import { loadShippedDictionary } from '$lib/shipped-dictionary.support';
import type { LineData } from '$lib/types';
import { musicxmlParser } from './ingestion/parse-score.support';
import { findCliticFolds, isCliticSeated, seatCliticFolds } from './clitic-seat';
import { buildSlotQueue, drawPairings, placeSyllable, refreshPairings, type PairingMap } from './pairings';
import { rawSlotOf, slotsAsPrinted } from './printed-breaks';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import { wordLineText, wordScoreFor } from './word-line';
import { cleanForAlignment, collectScoreWords, scoreWordsText } from './score-words';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const FIXTURES = 'apps/web/src/lib/score/ingestion/fixtures';
const SUNLESS = `${FIXTURES}/sunless-01-engraved.musicxml`;
const LONE_V = `${FIXTURES}/sunless-01-finale-lone-v.musicxml`;
const N188 = 'packages/score-parser/src/fixtures/n188-markings.musicxml';
const TCHAIKOVSKY = `${FIXTURES}/tchaikovsky-op38-3-voice.musicxml`;

// An old spelling is read by the dictionary, so its words line up only with the real one.
beforeAll(() => void loadShippedDictionary(), 60_000);

async function load(file: string): Promise<ParsedScore> {
	const data = readFileSync(join(ROOT, file), 'utf8');
	return (await musicxmlParser.parse({ format: 'musicxml', data, sourcePath: file })).score;
}

/** What `+page.svelte` seats when the score arrives. */
const arrive = (score: ParsedScore, lines: LineData[]): PairingMap =>
	rekeySeatsToLines(seatScoreWords(score, seatCliticFolds(score, {}), lines).map, lines).map;

const scoreLines = (score: ParsedScore) => processText(scoreWordsText(collectScoreWords(score, 1)));

/** Letters in their modern form, so an old spelling compares by its break alone. */
const letters = (s: string) =>
	cleanForAlignment(s).replace(/ъ/g, '').replace(/ѣ/g, 'е').replace(/і/g, 'и').replace(/ё/g, 'е');

/** A word's syllables on the slots, by the word's letters. */
const cut = (slots: ReturnType<typeof buildSlotQueue>, word: string) =>
	slots.filter((s) => s.origin.word.toLowerCase() === word).map((s) => s.cyrillic).join('|');

describe('every tracked score that carries words', () => {
	const files = execFileSync('git', ['ls-files', '-z', '--', '*.musicxml', '*.xml'], { cwd: ROOT })
		.toString().split('\0').filter((f) => f && /<lyric/.test(readFileSync(join(ROOT, f), 'utf8')));

	it('draws each syllable as the score prints it, and leaves the IPA as it was', async () => {
		let compared = 0;
		for (const file of files) {
			const score = await load(file);
			const words = collectScoreWords(score, 1);
			if (words.length === 0) continue;
			const lines = scoreLines(score);
			const queue = buildSlotQueue(lines);
			const shown = slotsAsPrinted(queue, score, lines);
			expect(shown.map(({ ipa, vowel, origin }) => ({ ipa, vowel, origin })), file).toEqual(queue.map(({ ipa, vowel, origin }) => ({ ipa, vowel, origin })));
			expect(shown.map((s) => s.cyrillic).join(''), file).toBe(queue.map((s) => s.cyrillic).join(''));
			if (file === LONE_V || file === N188) continue; // a piece with no vowel has its own note there, so the fold moves words along the notes
			const seats = refreshPairings(arrive(score, lines), shown);
			for (const word of words) {
				if (/аго$/.test(word.raw)) continue; // «шумнаго» prints as «шумного»: a changed letter, tested below
				for (const cell of word.cells) {
					const seat = seats[cell.eventId];
					if (seat?.kind !== 'syllable') continue;
					expect(letters(seat.cyrillic), `${file}: ${word.raw}`).toBe(letters(cell.text));
					compared++;
				}
			}
		}
		expect(compared).toBeGreaterThan(1000);
	});
});

describe('the words that showed the fault', () => {
	it('Mussorgsky, Sunless 1: «про-гляд-на-я» and «сча-стье»', async () => {
		for (const file of [SUNLESS, LONE_V]) {
			const score = await load(file);
			const lines = scoreLines(score);
			const queue = buildSlotQueue(lines);
			expect(cut(queue, 'проглядная')).toBe('прог|ляд|на|я,');
			const shown = slotsAsPrinted(queue, score, lines);
			expect(cut(shown, 'проглядная')).toBe('про|гляд|на|я,');
			expect(cut(shown, 'счастье')).toBe('сча|стье');
		}
	});

	it('Tchaikovsky, op. 38 no. 3: «по-кры-ва-ла», and an old spelling keeps its break in modern letters', async () => {
		const score = await load(TCHAIKOVSKY);
		const lines = scoreLines(score);
		const shown = slotsAsPrinted(buildSlotQueue(lines), score, lines);
		expect(cut(shown, 'покрывала')).toBe('по|кры|ва|ла');
		expect(cut(shown, 'мирской')).toBe('мир|ской');
		expect(cut(shown, 'шумного')).toBe('шум|но|го');
	});
});

describe('the singer’s own text and seats', () => {
	it('a poem in the singer’s own lines, with a word the score lacks, still takes the score’s breaks', async () => {
		const score = await load(SUNLESS);
		const lines = processText('Комнатка тесная, тихая, милая;\nВечерняя тень проглядная, тень');
		const shown = slotsAsPrinted(buildSlotQueue(lines), score, lines);
		expect(cut(shown, 'проглядная')).toBe('про|гляд|на|я,');
		const own = buildSlotQueue(lines);
		expect(cut(shown, 'вечерняя')).toBe(cut(own, 'вечерняя'));
	});

	it('a hyphen the singer typed outranks the score, at that break only', async () => {
		const score = await load(SUNLESS);
		const lines = processText('тень прог-лядная');
		expect(cut(slotsAsPrinted(buildSlotQueue(lines), score, lines), 'проглядная')).toBe('прог|ляд|на|я');
	});

	it('a consonant dragged in the word card outranks the score and a typed hyphen, in that word only (Dann 2026-12-26)', async () => {
		const score = await load(SUNLESS);
		for (const text of ['тень проглядная, счастье', 'тень прог-лядная, счастье']) {
			const lines = processText(text);
			const queue = buildSlotQueue(lines);
			const drags = (boundaries: number[]) => new Map([['0-1', { boundaries }]]);
			const dragged = slotsAsPrinted(queue, score, lines, drags([4, 6, 8]));
			expect(cut(dragged, 'проглядная')).toBe('прогл|яд|на|я,');
			expect(cut(dragged, 'счастье')).toBe('сча|стье');
			// The IPA under the same notes is cut at the same letters.
			const seats = Object.fromEntries(queue.map((s, i) => [`n${i}`, { kind: 'syllable' as const, ...s }])) as PairingMap;
			const drawn = drawPairings(refreshPairings(seats, dragged), lines, { openSyllabification: false, reconstitution: false, syllableOverrides: drags([4, 6, 8]) });
			expect([1, 2, 3, 4].map((i) => drawn[`n${i}`].cyrillic)).toEqual(['прогл', 'яд', 'на', 'я,']);
			expect(drawn.n1.ipa).toMatch(/ɡ.?lʲ?$/);
			// The card's reset takes the drag away, and a division that would split a vowel off is ignored, as the IPA ignores it.
			const plain = slotsAsPrinted(queue, score, lines);
			expect(slotsAsPrinted(queue, score, lines, new Map())).toEqual(plain);
			expect(slotsAsPrinted(queue, score, lines, drags([0, 6, 8]))).toEqual(plain);
		}
	});

	it('the IPA follows the syllable setting, not the print (Dann 2026-08-06)', async () => {
		const score = await load(SUNLESS);
		const lines = scoreLines(score);
		const queue = buildSlotQueue(lines);
		const map = arrive(score, lines);
		for (const openSyllabification of [false, true]) {
			const switches = { openSyllabification, reconstitution: false };
			const before = drawPairings(refreshPairings(map, queue), lines, switches);
			const after = drawPairings(refreshPairings(map, slotsAsPrinted(queue, score, lines)), lines, switches);
			expect(Object.values(after).map((d) => d.ipa)).toEqual(Object.values(before).map((d) => d.ipa));
		}
	});

	it('with no poem typed, the score’s own words are cut as printed', async () => {
		const score = await load(SUNLESS);
		const lines = scoreLines(score);
		expect(cut(slotsAsPrinted(buildSlotQueue(lines), score, []), 'проглядная')).toBe('про|гляд|на|я,');
	});

	it('with no score, the queue is Ilya’s own', () => {
		const queue = buildSlotQueue(processText('проглядная'));
		expect(slotsAsPrinted(queue, null, [])).toEqual(queue);
	});

	it('a tap on a shown syllable stores the raw slot, so the clitic seat still reads as seated', async () => {
		const score = await load(LONE_V);
		const lines = scoreLines(score);
		const queue = buildSlotQueue(lines);
		const map = arrive(score, lines);
		const fold = findCliticFolds(score, 1)[0];
		const shown = slotsAsPrinted(queue, score, lines).find((s) => s.cyrillic === fold.fusedText)!;
		const placed = placeSyllable(map, [fold.cliticEventId], fold.cliticEventId, rawSlotOf(queue, shown))!;
		expect(isCliticSeated(placed, fold)).toBe(true);
		const word = slotsAsPrinted(queue, score, lines).find((s) => s.cyrillic === 'гляд')!;
		expect(rawSlotOf(queue, word).cyrillic).toBe('ляд');
	});
});

it('breaks a later verse where the score breaks it', async () => {
	const note = (pitch: string, ...sung: [string, string][]) =>
		`<note><pitch><step>${pitch}</step><octave>4</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type>${sung
			.map(([syllabic, text], i) => `<lyric number="${i + 1}"><syllabic>${syllabic}</syllabic><text>${text}</text></lyric>`)
			.join('')}</note>`;
	const xml = `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>4</divisions><key><fifths>0</fifths></key><time><beats>3</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${note('E', ['begin', 'го'], ['begin', 'по'])}${note('F', ['middle', 'ло'], ['middle', 'кры'])}${note('G', ['end', 'ва'], ['end', 'ла'])}</measure></part></score-partwise>`;
	const { score } = await musicxmlParser.parse({ format: 'musicxml', data: xml, sourcePath: 'two-verses.musicxml' });
	const line = wordScoreFor(score, '', {});
	const lines = processText(wordLineText(line));
	const queue = buildSlotQueue(lines);
	expect(cut(queue, 'покрыла')).toBe('пок|ры|ла');
	expect(cut(slotsAsPrinted(queue, line, lines), 'покрыла')).toBe('по|кры|ла');
	expect(cut(slotsAsPrinted(queue, score, lines), 'покрыла'), 'verse 1 alone does not hold the word').toBe('пок|ры|ла');
});
