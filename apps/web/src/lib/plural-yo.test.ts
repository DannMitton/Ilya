/**
 * Words read from their line, with the dictionary the app loads: слёзы and слезы́ (`plural-yo.ts`), and полно, смотрите, and their kind
 * (`LINE_READINGS` in context-reading.ts). Every line is from a poem in the library, except the genitives marked as made up.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';
import type { YoToggle } from '$lib/types';

beforeAll(() => { loadRealDictionary(); }, 100_000);
afterAll(() => { setStressDictionary({}); setGlossDictionary({}); setSingerSupplement({}); });

const words = (text: string) => processText(text).flatMap((l) => l.words);
const word = (text: string, printed: string) => words(text).find((w) => (w.originalInput ?? w.cleanWord).toLowerCase() === printed || w.cleanWord.toLowerCase() === printed)!;

describe('ё read from the line', () => {
	it.each([
		['Перед тобою слезы лью,', 'слезы', 'слёзы'],
		['За слезы слышал их проклятья.', 'слезы', 'слёзы'],
		['И улыбалась ему, тихие слезы лия.', 'слезы', 'слёзы'],
		['Без отзыва вздохи, без радости слезы;', 'слезы', 'слёзы'],
		['Чтоб не лить мне горьких слез,', 'слез', 'слёз'],
		['Без слез, без жизни, без любви.', 'слез', 'слёз'],
		['Если звезды меркнут в небесах,', 'звезды', 'звёзды'],
		['Щеки бледнеют, слабеет дыханье…', 'щеки', 'щёки'],
		['Ружье заряжает джигит,', 'ружье', 'ружьё'],
		['Что, вольная, поешь?', 'поешь', 'поёшь'],
	])('%s: %s reads %s', (line, printed, reads) => {
		const w = words(line).find((x) => x.cleanWord.toLowerCase() === reads)!;
		expect(w, line).toBeDefined();
		expect(w.stressSource).toBe('yo-restored');
		expect(w.originalInput?.toLowerCase()).toContain(printed);
	});

	it.each([
		['Слезы не знал я никогда;', 'слезы'],
		['Три далекие звезды.', 'звезды'],
		['В три звезды березняк над прудом', 'звезды'],
		['И на волне звезды сиянье.', 'звезды'],
		['без слезы', 'слезы'], // made up, as are the next three
		['ни одной слезы', 'слезы'],
		['он слез с коня', 'слез'],
		['в старом ружье', 'ружье'],
	])('%s keeps the е of %s', (line, printed) => {
		const w = word(line, printed);
		expect(w.cleanWord.toLowerCase()).toBe(printed);
		expect(w.stressSource).not.toBe('yo-restored');
	});

	it('a word alone keeps its print', () => {
		expect(words('слезы')[0].cleanWord).toBe('слезы');
	});

	it('the ⟨ё⟩ on the letter row switches it back', () => {
		const toggles = new Map<string, YoToggle>([['0-2-2', { source: 'user-override', to: 'е' } as unknown as YoToggle]]);
		expect(processText('Перед тобою слезы лью', { yoToggles: toggles })[0].words[2].cyrillic).toBe('слезы');
	});
});

describe('a stress read from the line', () => {
	it.each([
		['«Полно пугаться, мой друг!', 'полно', 0],
		['Полно, не вешать ружья!', 'полно', 0],
		['Но полно, час настал. Гори, письмо любви.', 'полно', 0],
		['И скорбью сердце полно,', 'полно', 1],
		['Небо полно красоты.', 'полно', 0], // «Ярче вешние цветы», a trochee: Не́бо по́лно красоты́ (`line-readings.ts`)
		['Смотрите: хочет говорить,', 'смотрите', 1],
		['что вы смотрите', 'смотрите', 0],
		['В землю потом свои кости сложите,', 'сложите', 1],
		['Грохочет битва, блещут брони,', 'брони', 0],
		['А чашу жизни пьем мы по глоткам,', 'глоткам', 1],
		['Не заводи о прежнем слова,', 'слова', 0],
		['Очам моим, младая Лила,', 'лила', 0],
		['Поплелся\nДорогой,', 'дорогой', 1],
		['Образ желанный,\nдорогой', 'дорогой', 2],
		['На старом коне боевом', 'коне', 1],
		['Прочь ты, проклятая!', 'проклятая', 1],
		['И с севера, с юга летят,', 'севера', 0],
	])('%s: %s on syllable %i', (line, printed, stress) => {
		expect(word(line, printed).stressIndex).toBe(stress);
	});

	it('a colour in тёмно- has its ё, and the adverb темно́ keeps its own', () => {
		expect(words('С темно-лазоревой ризы')[1].cyrillic).toBe('тёмно-лазоревой');
		expect(words('темно-темно')[0].cyrillic).toBe('темно-темно');
	});
});
