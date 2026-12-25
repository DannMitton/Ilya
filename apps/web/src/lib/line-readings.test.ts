/** Lane 217: words read from the phrase they stand in (`line-readings.ts`), with the dictionary the app ships. */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from '$lib/pipeline';
import { LINE_READINGS } from './line-readings';
import { loadShippedDictionary, shippedPoems } from './shipped-dictionary.support';

beforeAll(() => { loadShippedDictionary(); });

const ACUTE = '\u0301';
const plain = (s: string) => s.replaceAll(ACUTE, '').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const fold = (s: string) => plain(s.normalize('NFC')).toLowerCase();
const words = (text: string, options: Parameters<typeof processText>[1] = {}) => processText(text, options).flatMap((l) => l.words);
/** «та́ю» and «полёт» as the page shows them: the accent, or the ё, on the syllable that is stressed. */
const shown = (w: { stressedCyrillic: string; cyrillic: string }) => (w.cyrillic.includes('ё') || w.cyrillic.includes('Ё') ? w.cyrillic : w.stressedCyrillic).normalize('NFC').replace(/[^\p{L}\u0301-]/gu, '').toLowerCase();
const at = (text: string, word: string, options = {}) => words(text, options).find((w) => fold(w.cleanWord) === fold(word))!;

describe('a word read from its line', () => {
	it('every row prints its stress or its ё, from a print that has neither', () => {
		const wrong = LINE_READINGS.flatMap(([phrase]) => {
			const got = words(plain(phrase));
			return phrase.split(' ').flatMap((w, i) => (/[\u0301ё]/.test(w) && shown(got[i]) !== w.toLowerCase().normalize('NFC') ? [`${phrase}: ${shown(got[i])}`] : []));
		});
		expect(wrong).toEqual([]);
	});

	it('every row is in a line of the library', () => {
		const lines = shippedPoems().flatMap((p) => p.textModern.split('\n')).map((l) => ` ${fold(l).replace(/[^\p{L}-]+/gu, ' ').replaceAll('-', ' ')} `);
		const unused = LINE_READINGS.map(([phrase]) => fold(phrase)).filter((p) => !lines.some((l) => l.includes(` ${p.replaceAll('-', ' ')} `)));
		expect(unused).toEqual([]);
	});

	it.each([
		['Как я таю, как изнываю', 'таю', 'та́ю', 'to melt, to thaw'],
		['И горний ангелов полет', 'полет', 'полёт', 'flight, flying'],
		['Глядишь в забытые вороты', 'вороты', 'воро́ты', 'gate'],
		['Во гусельки играл и звонки песни пел?', 'звонки', 'зво́нки', 'sonorous, clear'],
		['О, не грусти, ты всё мне дорога,', 'дорога', 'дорога́', 'dear, precious'],
		['Поглотит медленная Лета.', 'Лета', 'ле́та', 'Lethe'],
		['Труд, честность сказки для бабья.', 'бабья', 'бабья́', 'womenfolk'],
		['Мой ангел, я любви не стою!', 'стою', 'сто́ю', 'to be worth'],
	])('%s', (line, word, stressed, gloss) => {
		const w = at(line, word);
		expect([shown(w), String(w.gloss).slice(0, gloss.length)]).toEqual([stressed, gloss]);
	});
});

describe('the other reading stays where its line asks for it', () => {
	it.each([
		['таю', 'таю́'], ['Я таю от всех', 'таю́'], ['полет', 'по́лет'], ['звонки', 'звонки́'], ['вороты', 'во́роты'], ['в волнах', 'во́лнах'],
		['дорога', 'доро́га'], ['к грусти', 'гру́сти'], ['стою', 'стою́'], ['лета', 'лета́'], ['по улице и утрам', 'у́трам'],
	])('%s', (text, stressed) => {
		const all = words(text);
		expect(shown(all.find((w) => shown(w) === stressed) ?? all[all.length - 1])).toBe(stressed);
	});

	it('таю́ ("I hide") in every library line but one', () => {
		const got = shippedPoems().flatMap((p) => processText(p.textModern).flatMap((l) => l.words)).filter((w) => fold(w.cleanWord) === 'таю').map(shown);
		expect([got.filter((w) => w === 'та́ю').length, got.filter((w) => w === 'таю́').length]).toEqual([1, 3]);
	}, 60_000);
});

describe('what outranks a line', () => {
	it('the singer’s stress', () => {
		const w = at('Как я таю, как изнываю', 'таю', { userStressOverrides: new Map([['0-2', { stressIndex: 1, stressSource: 'user-override' }]]) });
		expect(shown(w)).toBe('таю́');
	});
	it('an accent in the print', () => {
		expect(shown(at('Как я таю́, как изнываю', 'таю'))).toBe('таю́');
		expect(shown(at('Перед тобою слезы́ лью', 'слезы'))).toBe('слезы́');
	});
	it('the singer’s ⟨ё⟩, which switches a restored ё back', () => {
		const w = at('И горний ангелов полет', 'полет');
		expect([w.stressSource, w.originalInput, w.yoAlternateForm]).toEqual(['yo-restored', 'полет', 'полет']);
		expect(at('И горний ангелов полет', 'полет', { yoToggles: new Map([['0-3-3', { to: 'е' }]]) }).cyrillic).toBe('полет');
	});
	it('a ё mark from before the line was read keeps its ё', () => {
		expect(at('И горний ангелов полет', 'полет', { yoToggles: new Map([['0-3-3', {}]]) }).cyrillic).toBe('полёт');
	});
});

describe('«слез» and «слезы» without their dots', () => {
	it.each([
		['не пил слез', 'слёз'], ['он слез с коня', 'сле́з'], ['И слезы, и любовь', 'слёзы'], ['Слезы не знал я никогда', 'слезы́'],
		['капля слезы', 'слезы́'], ['одной слезы довольно', 'слезы́'], ['от слезы', 'слезы́'],
	])('%s: %s', (text, want) => {
		expect(words(text).map(shown)).toContain(want);
	});
});
