/**
 * Lane 186, with the REAL compact dictionary the app loads: «все» reads всё where the line allows no plural, and stays
 * все where a plural stands. Every line here is from the poem library. Rule: `vse-yo.ts`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary, CompactDictionary, compactDictionaryRecord } from '@ilya/dictionary';
import { processText, wordGrid } from '$lib/pipeline';
import { applyYoToggles } from '$lib/yo-swap';
import type { YoToggle } from '$lib/types';

const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const manifest = JSON.parse(readFileSync(join(DATA, 'dictionary-manifest.json'), 'utf8'));
	const buf = readFileSync(join(DATA, manifest.compact.core.file));
	const dict = compactDictionaryRecord(CompactDictionary.open(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)));
	setStressDictionary(dict);
	setGlossDictionary(dict);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
});
afterAll(() => {
	setStressDictionary({});
	setGlossDictionary({});
	setSingerSupplement({});
});

type Options = Parameters<typeof processText>[1];
const vse = (text: string, options?: Options) =>
	processText(text, options).flatMap((l) => l.words).filter((w) => /^вс[её]$/i.test(w.cleanWord));

describe('«все» read as всё', () => {
	it.each([
		['Все так же ль там сияют розы', 'still', 'toujours'],
		['Все та же ль дивная истома,', 'still', 'toujours'],
		['Все так же ль дорог гость случайный?', 'still', 'toujours'],
		['И все еще больна ты мною…', 'still', 'toujours'],
		['Чудный гость подходил все к постели моей;', 'still', 'toujours'],
		['Это горе все не горе.', 'still', 'toujours'],
		['Все же лечу я к вам памятью жадною,', 'still', 'pourtant'],
		['Все равно любимая отцветет черемухой.', 'everything', 'tout'],
		['Кругом все крепко спит,', 'everything', 'tout'],
		['Все мирно, тихо спит.', 'everything', 'tout'],
		['Все прошлое я вновь переживаю,', 'everything', 'tout'],
		['Погибло все: и честь моя, и слава.', 'everything', 'tout'],
		['Все это песня соловья', 'everything', 'tout'],
		['Все отнял у меня казнящий Бог:', 'everything', 'tout'],
		['Все, что я в мире любила,', 'everything', 'tout'],
	])('%s', (text, en, fr) => {
		const [w] = vse(text);
		expect(w.cleanWord.toLowerCase()).toBe('всё');
		expect(w.ipaDisplay).toContain('ˈfʲsʲo');
		expect(w.stressSource).toBe('yo-restored');
		expect(w.yoAlternateForm?.toLowerCase()).toBe('все');
		expect(w.gloss).toBe(en);
		expect(vse(text, { language: 'fr' })[0].gloss).toBe(fr);
	});

	it.each([
		'Любви все возрасты покорны,',
		'Меня ребенком все зовут!',
		'Мы все сойдем под вечны своды —',
		'Не бойся, все давно заснули.',
		'Да мысль, что все винят меня!',
		'Ну-те ж все разом\nВыпьем до дна!',
		'И все природы голоса\nСливались тут;',
		'Три дня все поиски по нем\nНапрасны были,',
		'Тебя так любят все!',
		'Все тебе не рады!',
		'Все лица весело глядят.',
		'Оставьте нас! Уйдите все!',
		'А годы проходят — все лучшие годы!',
		'Сравненья все перебирая,',
	])('%s stays все', (text) => {
		const [w] = vse(text);
		expect(w.cleanWord.toLowerCase()).toBe('все');
		expect(w.ipaDisplay).toContain('ˈfʲsʲɛ');
		expect(w.stressSource).not.toBe('yo-restored');
	});

	it('a printed всё the adverb glosses "still", and is not marked restored', () => {
		const [w] = vse('Всё та же ночь и мрак унылый,');
		expect(w.gloss).toBe('still');
		expect(w.stressSource).toBe('dictionary');
	});

	it('всѣ, the old spelling of the plural, is never read as всё', () => {
		expect(vse('Кругомъ всѣ крѣпко спитъ,')[0].cleanWord).toBe('все');
	});

	it('всё at a line end is not turned back by a rhyme on мне', () => {
		expect(vse('Он знает все,\nПриди ко мне,')[0].cleanWord).toBe('всё');
	});

	it('the word grid, which singers’ marks are matched on, keeps the typed все', () => {
		expect(wordGrid('Все спит')[0][0]).toBe('Все');
	});
});

describe('the singer’s ⟨ё⟩ marks on a restored всё', () => {
	const marked = (mark: Partial<YoToggle>) => vse('Кругом все спит', { yoToggles: new Map([['0-1-2', { source: 'user-override', ...mark } as YoToggle]]) })[0];
	it('a mark that chose е prints все, "everyone"', () => {
		const w = marked({ to: 'е' });
		expect(w.cleanWord).toBe('все');
		expect(w.ipaDisplay).toContain('ˈfʲsʲɛ');
		expect(w.gloss).toBe('everyone');
	});
	it('a mark saved before lane 186 had chosen ё on the printed е, and still prints всё', () => {
		expect(marked({}).cleanWord).toBe('всё');
	});
	it('a mark that chose ё prints всё', () => {
		expect(marked({ to: 'ё' }).cleanWord).toBe('всё');
	});
	it('an older mark on any other word switches it, as before', () => {
		expect(applyYoToggles('небо', new Map([[1, undefined]]))).toBe('нёбо');
		expect(applyYoToggles('«Нёбо»', new Map([[1, undefined]]))).toBe('«Небо»');
	});
});
