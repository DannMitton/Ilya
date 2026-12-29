/**
 * INPUT's field in modern letters (`modern-spelling.ts`), on the shipped dictionary. Dann 2026-11-05: "Lyrics should always work in modern spelling
 * only", and no sung vowel changes.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from '$lib/pipeline';
import { loadShardDictionary } from '../shipped-dictionary.support';
import { FieldSpelling } from './field-spelling.svelte';
import { carry, modernText, offsetIn } from './modern-spelling';

beforeAll(() => void loadShardDictionary(), 60_000);

const show = (text: string): string => modernText(text, true);

describe('the letters', () => {
	it('writes each abolished letter in its modern one, and drops the hard sign that ends a word', () => {
		expect(show('Гдѣ ты, звѣздочка? Ахъ, гдѣ ты, ясная?')).toBe('Где ты, звездочка? Ах, где ты, ясная?');
		expect(show('Маріи Ѳедоровнѣ мѵро')).toBe('Марии Федоровне миро');
		expect(show('объѣхать, съѣлъ, объятія')).toBe('объехать, съел, объятия');
	});
	it('writes -аго and -яго as sung, by the dictionary', () => {
		expect(show('милаго, послѣдняго шумнаго хорошаго большаго')).toBe('милого, последнего шумного хорошего большого');
		expect(show('благо Чикаго саго')).toBe('благо Чикаго саго');
	});
	it('keeps the printed vowel of онѣ, ея, and the adjectives in -ыя', () => {
		expect(show('онѣ однѣ ея нея черныя большія')).toBe('оне одне ея нея черныя большия');
	});
	it('shows modern letters also where the dictionary has no such word', () => {
		expect(show('дѣца ирачною')).toBe('деца ирачною');
	});
	it('adds no ё of Ilya’s own, and keeps a printed one', () => {
		expect(show('звѣзды моемъ')).toBe('звезды моем');
		expect(show('берёзъ')).toBe('берёз');
	});
	it('keeps case, punctuation, hyphens, spaces, and lines', () => {
		expect(show('«ГДѢ-ТО»,\n\n  въ\u00A0тѣни - ,')).toBe('«ГДЕ-ТО»,\n\n  в\u00A0тени - ,');
		expect(show('шум-на-го онъ-то')).toBe('шум-но-го он-то');
	});
	it('leaves a modern text exactly as it is', () => {
		const modern = 'Средь шумного бала, случайно,\nВ тревоге мирской суеты… моё всё объять # ёлка';
		expect(show(modern)).toBe(modern);
	});
	it('shows the letters before the dictionary has loaded, and the endings after', () => {
		expect(modernText('гдѣ милаго', false)).toBe('где милаго');
		expect(modernText('гдѣ милаго', true)).toBe('где милого');
	});
});

describe('an edit goes back to the stored text', () => {
	const stored = 'Гдѣ ты, звѣздочка? Ахъ, гдѣ ты, ясная?';
	it('touches only the words the singer changed', () => {
		const shown = show(stored);
		expect(carry(shown, stored, shown.replace('ясная', 'милая'))).toBe('Гдѣ ты, звѣздочка? Ахъ, гдѣ ты, милая?');
		expect(carry(shown, stored, shown.replace('Ах, ', ''))).toBe('Гдѣ ты, звѣздочка? гдѣ ты, ясная?');
		expect(carry(shown, stored, shown.replace('? ', '?\n'))).toBe('Гдѣ ты, звѣздочка?\nАхъ, гдѣ ты, ясная?');
		expect(carry(shown, stored, '')).toBe('');
		expect(carry(shown, stored, shown)).toBe(stored);
	});
	it('keeps the letters of words between two changes, and of a word that moved', () => {
		const shown = show(stored);
		expect(carry(shown, stored, 'И Где ты, звездочка? Ах, где ты, ясная? О')).toBe('И Гдѣ ты, звѣздочка? Ахъ, гдѣ ты, ясная? О');
		expect(carry(shown, stored, 'где Ах, ты, ясная?')).toBe('гдѣ Ахъ, ты, ясная?');
	});
	it('the field shows what the singer entered as it was entered, and the rest in modern letters', () => {
		const field = new FieldSpelling();
		const shown = field.shown('s', 'lyrics', stored, true);
		const edited = shown + ' дѣти';
		const next = field.edit('s', 'lyrics', stored, edited, true);
		expect(next).toBe(stored + ' дѣти');
		expect(field.shown('s', 'lyrics', next, true)).toBe(edited);
		expect(field.shown('s', 'lyrics', 'иной текстъ', true)).toBe('иной текст');
	});
	it('a word glued to its neighbour on the way, or typed again, is still the word it was', () => {
		const field = new FieldSpelling();
		let source = 'Онъ всѣ видитъ';
		for (const text of ['ООн все видит', 'О, Он все видит', 'О, Он вс видит', 'О, Он все, видит']) source = field.edit('s', 'lyrics', source, text, true);
		expect(source).toBe('О, Онъ всѣ, видитъ');
		expect(field.edit('s', 'lyrics', source, 'О, Она все, видит', true)).toBe('О, Она всѣ, видитъ');
	});
	it('POEM goes to its source’s spelling and back, and an edit there is stored as it stands', () => {
		const field = new FieldSpelling();
		expect(field.shown('s', 'poem', stored, true)).toBe(show(stored));
		field.choosePoem('s', true);
		expect(field.shown('s', 'poem', stored, true)).toBe(stored);
		expect(field.shown('s', 'lyrics', stored, true)).toBe(show(stored)); // LYRICS is always modern
		expect(field.shown('t', 'poem', stored, true)).toBe(show(stored)); // and so is another song's POEM
		expect(field.edit('s', 'poem', stored, stored + ' Іюнь', true)).toBe(stored + ' Іюнь');
		field.choosePoem('s', false);
		expect(field.shown('s', 'poem', stored + ' Іюнь', true)).toBe(show(stored) + ' Июнь');
	});
	it('what the singer typed in old letters is modern once they leave, and the song keeps their letters', () => {
		const field = new FieldSpelling();
		expect(field.edit('s', 'poem', '', stored, true)).toBe(stored);
		expect(field.showsSource('s', stored, true)).toBe(true);
		field.leave('s', 'poem');
		expect(field.shown('s', 'poem', stored, true)).toBe(show(stored));
		expect(field.showsSource('s', stored, true)).toBe(false);
	});
	it('a pasted text is modern at once, unless the singer chose POEM’s own spelling', () => {
		const field = new FieldSpelling();
		expect(field.bring('s', 'poem', '', stored, true)).toBe(show(stored));
		field.choosePoem('s', true);
		expect(field.bring('s', 'poem', stored, stored + ' Іюнь', true)).toBe(stored + ' Іюнь');
		expect(field.bring('s', 'lyrics', '', stored, true)).toBe(show(stored));
	});
	it('an undo gives back the stored letters with the text, also after another poem took its place', () => {
		const field = new FieldSpelling();
		const [one, two] = ['Онъ всѣ видитъ', 'Ахъ, гдѣ ты'];
		field.bring('s', 'poem', '', one, true);
		field.bring('s', 'poem', one, two, true);
		expect(field.edit('s', 'poem', two, show(one), true)).toBe(one);
		expect(field.edit('s', 'poem', one, show(two), true)).toBe(two);
		expect(field.edit('s', 'poem', two, '', true)).toBe('');
	});
	it('«всѣ» stays все for the singer, though the field shows «все»', () => {
		const line = 'Онъ всѣ видитъ';
		expect(show(line)).toBe('Он все видит');
		const edited = carry(show(line), line, show(line) + ' вновь');
		expect(processText(edited)[0].words[1].cleanWord).toBe('все');
		expect(processText(show(line) + ' вновь')[0].words[1].cleanWord).toBe('всё'); // what storing the modern letters would sing
	});
});

it('offsets keep to their words', () => {
	const [a, b] = ['Ахъ, гдѣ ты', 'Ах, где ты'];
	const at = a.indexOf('гдѣ');
	expect(b.slice(offsetIn(a, b, at), offsetIn(a, b, at + 3))).toBe('где');
	expect(offsetIn(a, b, 0)).toBe(0);
	expect(offsetIn(a, b, a.length)).toBe(b.length);
});
