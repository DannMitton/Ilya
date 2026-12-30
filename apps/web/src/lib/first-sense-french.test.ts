/**
 * The French that opened on the sense the French Wiktionnaire lists first, read as the page prints it, in its own line.
 * The words: /mnt/project-files/rulings/french-first-sense (2026-12-29).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from './pipeline';
import { loadShippedDictionary } from './shipped-dictionary.support';

beforeAll(() => void loadShippedDictionary());

/** The French and the English under one word of a line. */
const under = (line: string, word: string) =>
	(['fr', 'en'] as const).map((language) => processText(line, { language })[0].words.find((w) => w.cleanWord.toLowerCase() === word)?.gloss);

describe('a French meaning fits the line, not the first sense its source lists', () => {
	it.each([
		['Где ты, звёздочка, где ты, ясная?', 'звёздочка', 'petite étoile', 'small star'],
		['Мой костёр в тумане светит', 'костёр', 'feu de camp', 'campfire, bonfire'],
		['Да пол не метён', 'пол', 'sol, plancher', 'floor'],
		['Вдруг распустился цвет весенний', 'распустился', 'éclore, s’ouvrir', 'to bloom, to open'],
		['Я одна вся дрожу, распустилась коса', 'распустилась', 'se défaire', 'to come undone'],
		['Теперь вникать в них нет охоты', 'охоты', 'envie, désir', 'wish, inclination'],
		['Знаешь, с охоты его принесли', 'охоты', 'chasse', 'hunt'],
		['Сырую кость', 'сырую', 'cru', 'raw'],
		['О сырую землю', 'сырую', 'humide', 'damp, moist'],
		['Рву я цветы и мечтаю', 'рву', 'cueillir', 'to pick'],
		['Под насыпью, во рву некошенном', 'рву', 'fossé', 'ditch'],
		['В тёмной чаще замолк соловей', 'чаще', 'fourré, bois épais', 'thicket'],
		['Что стрела пропала в море', 'пропала', 'disparaître', 'to vanish'],
		['То к небу, то в пропасть бросает', 'пропасть', 'abîme, gouffre', 'precipice, abyss'],
		['Над раздольем дорожной рани', 'рани', 'petit matin', 'early morning'],
		['Нежней румянец, круче локон', 'круче', 'serré', 'tight'],
		['и разума крепость и спасенье', 'крепость', 'fermeté, force', 'firmness, strength'],
		['Стоит крепость', 'крепость', 'forteresse, force', 'fortress, strength'],
		['Молодость светлую, старость покойную', 'покойную', 'tranquille, paisible', 'calm, tranquil'],
		['Будь покоен, не жалей', 'покоен', 'tranquille, paisible', 'calm, tranquil'],
		['Моя покойная мать', 'покойная', 'tranquille, défunt', 'calm, late'],
		['Осень рыжая кобыла чешет гриву', 'чешет', 'peigner', 'to comb'],
		['Он чешет затылок', 'чешет', 'peigner, gratter', 'to comb, to scratch'],
		['И вдруг поняв, что плач мой значит', 'значит', 'signifier', 'to mean, to signify'],
		['Под надзором богомолки', 'богомолки', 'dévote', 'devout woman'],
		['Твои покрывала черты', 'покрывала', 'couvrir, voiler', 'to cover, to veil'],
		['Твои покрывала черты', 'черты', 'trait, ligne', 'feature, trait'],
		['Как звон отдалённой свирели', 'отдалённой', 'lointain, éloigné', 'distant, remote'],
		['На чёрный отдалённый путь', 'отдалённый', 'lointain, éloigné', 'distant, remote'],
		['Новые покрывала', 'покрывала', 'couverture', 'bedspread, bedcover'],
		['Провести черту', 'черту', 'trait, ligne', 'line'],
	])('%s: %s', (line, word, fr, en) => expect(under(line, word)).toEqual([fr, en]));
});
