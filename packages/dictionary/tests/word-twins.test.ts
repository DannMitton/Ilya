import { describe, expect, it } from 'vitest';
import { markedTwin, wordTwin } from '../src/word-twins';

const D: Record<string, unknown> = {
	билось: { s: 0, p: 'verb', l: 'биться' },
	склонившись: { s: 1, p: 'verb', l: 'склониться' },
	смертью: { s: 0, p: 'noun', l: 'смерть' },
	печенью: { s: 0, p: 'noun', l: 'печень' },
	забью: { s: 1, p: 'verb', l: 'забить' },
	счастье: { s: 0, p: 'noun', l: 'счастье' },
	житье: { s: 1, p: 'noun', l: 'житье' },
	мечтаниях: { s: 1, p: 'noun', l: 'мечтание' },
	печальнее: { s: 1, p: 'adj', l: 'печальный' },
	менее: { s: 0, p: 'adv', l: 'мало' },
	исчезнуть: { s: 1, p: 'verb', l: 'исчезнуть' },
	гадаю: { s: 1, p: 'verb', l: 'гадать' },
	пою: { s: 1, p: 'verb', l: 'петь' },
	утопаю: [{ s: 1, p: 'verb', l: 'утопать' }, { s: 2, p: 'verb', l: 'утопать' }],
	великие: { s: 1, p: 'adj', l: 'великий' },
	морось: { s: 0, p: 'noun', l: 'морось' },
};
const twin = (w: string) => wordTwin(w, (x) => D[x]);

describe('wordTwin: a form no dictionary lists takes the stress of the one it stands for', () => {
	it.each([
		['билося', 'билось', 0],
		['склонясь', 'склонившись', 1],
		['смертию', 'смертью', 0],
		['счастие', 'счастье', 0],
		['мечтаньях', 'мечтаниях', 1],
		['печальней', 'печальнее', 1],
		['исчезнул', 'исчезнуть', 1],
		['гадаючи', 'гадаю', 1],
		['великия', 'великие', 1],
	])('%s from %s', (word, form, stress) => expect(twin(word)).toEqual({ form, stress }));

	it.each([
		['печению', 'the dative of печение, not печень'],
		['забию', 'a verb: забью is stressed on the ending the rule replaces'],
		['житие', 'stressed on the ending, which moves'],
		['поючи', 'stressed on the ending'],
		['утопаючи', 'its verb has two stresses, so neither is sure'],
		['меней', 'too short to be a comparative'],
		['морося', 'морось is a noun'],
		['незлобному', 'no rule for не-'],
		['ся', 'nothing before the ending'],
	])('%s proposes nothing: %s', (word) => expect(twin(word)).toBeNull());
});

describe('markedTwin: a compound the dictionary lists under another spelling of itself', () => {
	const listed: Record<string, unknown> = { 'дрѐвнерусских': { s: 1 }, 'тё̀мно-зелёные': { s: 3 }, трёхколёсный: { s: 2 }, 'за̀мок': { s: 1 }, замок: { s: 0 } };
	const marked = (w: string) => markedTwin(w, (x) => listed[x]);
	it('finds a second stress marked with a grave, and two ё, together or apart', () => {
		expect(marked('древнерусских')).toEqual({ form: 'дрѐвнерусских', word: 'древнерусских', stress: 2 });
		expect(marked('темно-зеленые')).toEqual({ form: 'тё̀мно-зелёные', word: 'тёмно-зелёные', stress: 3 });
		expect(marked('трехколесный')).toEqual({ form: 'трёхколёсный', word: 'трёхколёсный', stress: 2 });
	});
	it('says nothing where two spellings disagree, or none is listed', () => {
		expect(marked('замок')).toBeNull();
		expect(marked('береза')).toBeNull();
	});
});
