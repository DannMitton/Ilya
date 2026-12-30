/** The fourth line: which lines get which translation, and how the file reaches the page. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { LineData } from '$lib/types';
import { fourthLineStoreKey, lineLetters, loadFourthLine, prepareFourthLines, withTranslations, type FourthLineFile, type TranslatedPiece } from './fourth-line';
import { library as shipped } from './poem-fixtures.support';
import type { PoemLibrary } from './poem-library';

const linesOf = (text: string): LineData[] =>
	text
		.split('\n')
		.filter((line) => line.trim() !== '')
		.map((line, lineNumber) => ({ lineNumber, words: line.split(' ').map((cyrillic) => ({ cyrillic })) }) as unknown as LineData);

const textModern = 'Дуют ветры,\nВетры буйные;\nХодят тучи,\nТучи тёмные.\n\nНе видать в них\nСвета белого;';
const library = { version: 1, entries: [{ id: 'k', textModern }] } as unknown as PoemLibrary;
const en: [number, number, string][] = [
	[1, 2, 'The winds blow, the wild winds;'],
	[3, 3, 'the clouds move,'],
	[4, 4, 'the dark clouds.'],
	[5, 6, 'In them the white light cannot be seen;'],
];
const file: FourthLineFile = { version: 1, poems: [{ id: 'k', en, fr: en }] };
const prepared = prepareFourthLines(library, file);
const row = (lines: LineData[]) => lines.map((l) => l.translation ?? (l.joinsNext ? '+' : ''));
const read = (text: string, known?: string) => row(withTranslations(linesOf(text), prepared, 'en', known));

describe('withTranslations', () => {
	it('puts a translation under the last line it covers, and ties the lines before it', () => {
		expect(read(textModern)).toEqual(['+', en[0][2], en[1][2], en[2][2], '+', en[3][2]]);
	});

	it('follows a verse left out, a verse sung twice, and a changed order', () => {
		expect(read('Не видать в них\nСвета белого;\nДуют ветры,\nВетры буйные;\nДуют ветры,\nВетры буйные;')).toEqual(['+', en[3][2], '+', en[0][2], '+', en[0][2]]);
	});

	it('takes stress marks, ё, capitals, and punctuation as the same words', () => {
		expect(read('ДУЮТ ве\u0301тры\nВетры буйные!\nХодят тучи\nТучи темные\nНе видать в них\nСвета белого')).toEqual(['+', en[0][2], en[1][2], en[2][2], '+', en[3][2]]);
	});

	it('matches old print, whose endings and prefixes are spelt another way', () => {
		for (const [old, modern] of [
			['Я вижу печальныя очи,', 'Я вижу печальные очи,'],
			['Въ часы одинокія ночи', 'В часы одинокие ночи'],
			['Съ тёмнаго неба, съ синяго моря', 'С тёмного неба, с синего моря'],
			['Онѣ любятъ ея голосъ', 'Они любят её голос'],
			['Но жаль разстаться, безсонная', 'Но жаль расстаться, бессонная'],
			['дальнія-синія горы', 'дальние-синие горы'],
		])
			expect(lineLetters(old), old).toBe(lineLetters(modern));
		expect(lineLetters('моя')).not.toBe(lineLetters('мое'));
	});

	it('joins translations where a line holds more than one, and follows lines broken elsewhere', () => {
		expect(read('Дуют ветры, Ветры буйные;\nХодят тучи, Тучи тёмные.\nНе видать\nв них Света\nбелого;', 'k')).toEqual([en[0][2], `${en[1][2]} ${en[2][2]}`, '+', '+', en[3][2]]);
	});

	it('gives nothing to a piece whose words the singer changed, and keeps the rest', () => {
		expect(read(textModern.replace('буйные', 'вольные'))).toEqual(['', '', en[1][2], en[2][2], '+', en[3][2]]);
	});

	it('prints nothing for a clear piece, and keeps the places of the others', () => {
		const marked = structuredClone(en) as TranslatedPiece[];
		marked[0][3] = 'clear';
		marked[2][3] = 'clear';
		const some = prepareFourthLines(library, { version: 1, poems: [{ id: 'k', en: marked, fr: en }] });
		expect(row(withTranslations(linesOf(textModern), some, 'en'))).toEqual(['', '', en[1][2], '', '+', en[3][2]]);
		// The other language has its own marks.
		expect(row(withTranslations(linesOf(textModern), some, 'fr'))).toEqual(read(textModern));
		// A line that holds a clear piece and one that is not is translated whole.
		expect(row(withTranslations(linesOf('Дуют ветры, Ветры буйные;\nХодят тучи, Тучи тёмные.'), some, 'en', 'k'))).toEqual(['', `${en[1][2]} ${en[2][2]}`]);
	});

	it('leaves other texts alone, and one short line in common names no poem', () => {
		const other = linesOf('Я помню чудное мгновенье\nХодят тучи,');
		expect(withTranslations(other, prepared, 'en')).toBe(other);
		expect(withTranslations(other, null, 'en')).toBe(other);
	});

	it('gives nothing where the file counts other lines than the poem has', () => {
		const shorter = prepareFourthLines(library, { version: 1, poems: [{ id: 'k', en: en.slice(0, 3), fr: en }] });
		const lines = linesOf(textModern);
		expect(withTranslations(lines, shorter, 'en')).toBe(lines);
		expect(withTranslations(lines, shorter, 'fr')).not.toBe(lines);
	});

	it('translates every line of every library poem that is not marked clear, in either language', () => {
		const data = join(__dirname, '../../../static/data');
		const { fourthLineFile } = JSON.parse(readFileSync(join(data, 'dictionary-manifest.json'), 'utf8'));
		const { version, poems } = JSON.parse(readFileSync(join(data, fourthLineFile), 'utf8')) as FourthLineFile;
		const all = prepareFourthLines(shipped, { version, poems });
		const clear = new Set(poems.flatMap((p) => (['en', 'fr'] as const).flatMap((language) => p[language].flatMap(([from, to, , mark]) => (mark ? Array.from({ length: to - from + 1 }, (_, n) => `${p.id} ${language} ${from + n}`) : [])))));
		const silent: string[] = [];
		for (const { id, textModern: poem } of shipped.entries)
			for (const language of ['en', 'fr'] as const)
				for (const line of withTranslations(linesOf(poem), all, language, id))
					if (!line.translation && !line.joinsNext && line.words.some((w) => lineLetters(w.cyrillic) !== '')) silent.push(`${id} ${language} ${line.lineNumber + 1}`);
		expect(silent.filter((line) => !clear.has(line))).toEqual([]);
		// Dann 2026-12-28: "The fourth line jumps in and out of a poem".
		expect(silent.length).toBeGreaterThan(0);
	});
});

describe('loadFourthLine', () => {
	const manifest = { fourthLineFile: 'dictionary.fourth-line.aa.json', fourthLineHash: 'aa' };
	const io = (stored: unknown, fetched: unknown, ok = true) => ({
		getStored: vi.fn(async () => stored as never),
		setStored: vi.fn(async () => true),
		fetchFile: vi.fn(async () => ({ ok, json: async () => fetched }) as Response),
	});

	it('fetches once and keeps the file, then reads the kept copy', async () => {
		const first = io(null, file);
		expect(await loadFourthLine(manifest, first)).toEqual(file);
		expect(first.fetchFile).toHaveBeenCalledWith('/data/dictionary.fourth-line.aa.json');
		expect(first.setStored).toHaveBeenCalledWith(fourthLineStoreKey('aa'), file);
		const again = io(file, null);
		expect(await loadFourthLine(manifest, again)).toEqual(file);
		expect(again.fetchFile).not.toHaveBeenCalled();
	});

	it('answers null where the manifest names none, the file does not arrive, or it is not one', async () => {
		expect(await loadFourthLine({}, io(null, file))).toBeNull();
		expect(await loadFourthLine(manifest, io(null, file, false))).toBeNull();
		expect(await loadFourthLine(manifest, io(null, { version: 1, poems: [{ id: 'k', en: [[1, 2]] }] }))).toBeNull();
	});
});
