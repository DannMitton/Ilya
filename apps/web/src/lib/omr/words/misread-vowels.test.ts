import { describe, expect, it } from 'vitest';
import { repairMisreadVowels } from './misread-vowels';
import type { Token } from './underlay-seat';

const words = new Set(['бьющемся', 'сердце', 'быстрый', 'быстры', 'полет', 'побед', 'тобой', 'силы', 'боге', 'бог', 'поет', 'мама', 'папа', 'тумане', 'встречал', 'ветре', 'пасущихся', 'пасшихся', 'чару', 'чарующей']);
const isWord = (w: string) => words.has(w);
const t = (text: string, x0: number): Token => ({ text, x0, x1: x0 + 10 });
const read = (texts: string[], free: number) => {
	const out = repairMisreadVowels(texts.map((s, i) => t(s, i * 20)), free, isWord);
	return { texts: out.tokens.map((x) => x.text), repairs: out.repairs.map((r) => `${r.from}>${r.to}`) };
};

describe('repairMisreadVowels: certain, or nothing', () => {
	it('puts «быющемся» right where the bar has one note fewer than the letters say', () => {
		expect(read(['бы-', 'ющем-', 'ся', 'серд-', 'це'], 5)).toEqual({ texts: ['бь-', 'ющем-', 'ся', 'серд-', 'це'], repairs: ['быющемся>бьющемся'] });
	});

	it('changes nothing where the vowels and the notes agree', () => {
		expect(read(['бы-', 'ющем-', 'ся', 'серд-', 'це'], 6).repairs).toEqual([]);
	});

	it('changes no word the dictionary holds, and no word no single change explains', () => {
		expect(read(['сердце'], 1).repairs).toEqual([]);
		expect(read(['Скумчай'], 1).repairs).toEqual([]);
	});

	it('takes a pair of shapes before a letter taken out: «Быстрыи» is «Быстрый», and not «Быстры»', () => {
		expect(read(['Быстрыи', 'по-', 'лет'], 4)).toEqual({ texts: ['Быстрый', 'по-', 'лет'], repairs: ['быстрыи>быстрый'] });
	});

	it('takes out a vowel the print does not have, and keeps the rest of the token', () => {
		expect(read(['по-', 'Обед.'], 2)).toEqual({ texts: ['по-', 'бед.'], repairs: ['пообед>побед'] });
	});

	it('gives back a vowel read as a consonant, where notes are left without a syllable', () => {
		expect(read(['тсбой'], 2).repairs).toEqual(['тсбой>тобой']);
		expect(read(['тсбой'], 1).repairs).toEqual([]);
	});

	it('changes no right word the dictionary lacks: each of these was made another word until its spelling was asked about', () => {
		const right: [string, string][] = [['темь', 'темы'], ['крепь', 'крепы'], ['середь', 'середы'], ['сбрели', 'обрели'], ['лилея', 'лился'], ['опустя', 'спустя'], ['опою', 'спою'], ['ущелии', 'ущелий'], ['тополы', 'тополь'], ['грозды', 'гроздь'], ['приумолкла', 'примолкла'], ['состареюсь', 'состарюсь'], ['ряженая', 'ряжена'], ['силь', 'силы'], ['струнь', 'струны']];
		for (const [word, other] of right) for (const free of [0, 9]) {
			expect(repairMisreadVowels([t(word, 0)], free, (w) => w === other).tokens.map((x) => x.text), word).toEqual([word]);
		}
	});

	it('changes no name: a word with a capital inside the row', () => {
		expect(read(['мама', 'Быстрыи'], 4).repairs).toEqual([]);
	});

	it('changes nothing where the slurs, or the extender lines, make the count even', () => {
		const row = ['тсбой', 'мама'].map((s, i) => t(s, i * 20));
		expect(repairMisreadVowels(row, [4, 3], isWord).repairs).toEqual([]);
		expect(repairMisreadVowels(row, [5, 4], isWord).repairs).toHaveLength(1);
	});

	it('leaves a word and a preposition run together alone: «богс» is «бог с»', () => {
		expect(read(['богс'], 2).repairs).toEqual([]);
	});

	it('gives two halves of a word their hyphen back, and never makes a word of one half: «встре . чал» is not «ветре чал»', () => {
		expect(read(['встре', '.', 'чал'], 4)).toEqual({ texts: ['встре-', '.', 'чал'], repairs: [] });
		expect(read(['мама', 'папа'], 5).texts).toEqual(['мама', 'папа']);
		const known = (w: string) => ['нежны', 'нежные'].includes(w);
		expect(repairMisreadVowels([t('неж', 0), t('ны', 20), t('е', 40)], 3, known).sewn).toEqual(['нежные']);
	});

	it('sews no word the next piece carries on', () => {
		const known = (w: string) => ['права', 'та', 'правата'].includes(w);
		expect(repairMisreadVowels([t('пра', 0), t('ва', 20), t('та', 40)], 3, known).sewn).toEqual(['правата']);
		const small = (w: string) => ['право', 'бы', 'правобы'].includes(w);
		expect(repairMisreadVowels([t('пра', 0), t('во', 20), t('бы', 40)], 3, small).sewn).toEqual([]);
	});

	it('sews no word beside a syllable the dictionary happens to hold: «скло ни ла ся» is not «склонила ся»', () => {
		const known = (w: string) => ['склонила', 'ся', 'маски', 'лу'].includes(w);
		expect(repairMisreadVowels([t('скло', 0), t('ни-', 20), t('ла', 40), t('ся', 60)], 4, known).sewn).toEqual([]);
		expect(repairMisreadVowels([t('лу', 0), t('мас', 20), t('ки', 40)], 3, known).sewn).toEqual([]);
		expect(repairMisreadVowels([t('из', 0), t('мас', 20), t('ки', 40)], 3, known).sewn).toEqual(['маски']);
	});

	it('sews nothing across a comma: «люблю, как» read «лю,» «ка» «к» holds no «люка»', () => {
		const known = (w: string) => ['люка'].includes(w);
		expect(repairMisreadVowels([t('лю,', 0), t('ка', 20)], 2, known).sewn).toEqual([]);
		expect(repairMisreadVowels([t('лю', 0), t(',', 10), t('ка', 20)], 2, known).sewn).toEqual([]);
		expect(repairMisreadVowels([t('лю', 0), t('ка,', 20)], 2, known).sewn).toEqual(['люка']);
	});

	it('sews and mends at once a long word that is both in pieces and misread: «епле» «тают.» «ся» is «сплетаются»', () => {
		const known = (w: string) => ['сплетаются', 'листы'].includes(w);
		const row = [t('епле', 0), t('та-', 20), t('ют.', 40), t('ся', 60), t('ли-', 80), t('сты', 100)];
		const { tokens, repairs, sewn } = repairMisreadVowels(row, 6, known);
		expect(sewn).toEqual(['сплетаются']);
		expect(repairs.map((r) => [r.from, r.to])).toEqual([['еплетаются', 'сплетаются']]);
		expect(tokens.map((x) => x.text)).toEqual(['спле-', 'та-', 'ют-', 'ся', 'ли-', 'сты']);
		// The notes already agree with the vowels as read, or one change is not enough: nothing is touched.
		expect(repairMisreadVowels(row, 7, known).repairs).toEqual([]);
		expect(repairMisreadVowels(row, 5, known).repairs).toEqual([]);
	});

	it('takes a lone colon in the middle of the gap for the hyphen it was: «Мно : го» is «Много»', () => {
		const known = (w: string) => w === 'много';
		const mark = (text: string, x0: number): Token => ({ text, x0, x1: x0 + 3 });
		expect(repairMisreadVowels([t('Мно', 0), mark(':', 22), t('го', 38)], 2, known).sewn).toEqual(['много']);
		// A printed colon stands close to its word, or is part of it; and no other mark that ends a word is taken for a hyphen.
		expect(repairMisreadVowels([t('Мно', 0), mark(':', 12), t('го', 38)], 2, known).sewn).toEqual([]);
		expect(repairMisreadVowels([t('Мно:', 0), t('го', 38)], 2, known).sewn).toEqual([]);
		for (const other of [',', ';', '!', '?', '…']) expect(repairMisreadVowels([t('Мно', 0), mark(other, 22), t('го', 38)], 2, known).sewn).toEqual([]);
	});

	it('changes no round letter where another word is one letter away: «теое» is «тебе» in the print, and «вееа» may be anything', () => {
		const known = (w: string) => ['тебе', 'тесе', 'веса', 'вена'].includes(w);
		expect(repairMisreadVowels([t('теое', 0)], 2, known).repairs).toEqual([]);
		expect(repairMisreadVowels([t('вееа', 0)], 2, known).repairs).toEqual([]);
		expect(repairMisreadVowels([t('теое', 0)], 2, (w) => w === 'тесе').repairs).toHaveLength(1);
	});

	it('reads «б» for an «о» whose arm was lost, and small: «Ое-рег» is «бе-рег»', () => {
		const known = (w: string) => ['берег', 'мама'].includes(w);
		const row = [t('мама', 0), t('Ое-', 20), t('рег', 40)];
		expect(repairMisreadVowels(row, 4, known).tokens.map((x) => x.text)).toEqual(['мама', 'бе-', 'рег']);
		expect(repairMisreadVowels(row, 5, known).repairs).toEqual([]); // the notes agree with the letters as read
		expect(repairMisreadVowels(row, 4, (w) => ['берег', 'уерег', 'мама'].includes(w)).repairs).toEqual([]); // another word is as near
		expect(repairMisreadVowels(row, 4, (w) => ['берег', 'серег', 'мама'].includes(w)).repairs).toHaveLength(1); // «с» is not so tall
	});

	it('asks the pieces on the two sides of a wide hyphen as one word: «Ое ― рег» is «берег»', () => {
		const dash = { ...t('', 30), longDash: true };
		const { tokens } = repairMisreadVowels([t('мама', 0), t('Ое', 20), dash, t('рег', 40)], 4, (w) => ['берег', 'мама'].includes(w));
		expect(tokens.map((x) => x.text)).toEqual(['мама', 'бе', '', 'рег']);
	});

	it('mends the ending of a word that wide hyphens cut, whatever the count of notes: «ус ― та ― лыи» is «усталый»', () => {
		const dash = (x: number) => ({ ...t('', x), longDash: true });
		const { tokens } = repairMisreadVowels([t('духъ', 0), t('ус', 20), dash(30), t('та', 40), dash(50), t('лыи', 60), t('твой', 80)], 6, (w) => ['духъ', 'усталый', 'твой'].includes(w));
		expect(tokens.map((x) => x.text)).toEqual(['духъ', 'ус', '', 'та', '', 'лый', 'твой']);
	});

	describe('a capital «М» read as «И» (Tchaikovsky op. 38 no. 1): «Ино - го кро - ви» is «Много крови»', () => {
		const words = (w: string) => ['иного', 'много', 'крови', 'мной', 'иной', 'мнѣ', 'мне', 'жаль'].includes(w);
		const row = [t('Ино', 0), t('-', 10), t('го', 20), t('кро', 40), t('-', 50), t('ви,', 60)];
		const texts = (tokens: typeof row, notes: number) => repairMisreadVowels(tokens, notes, words).tokens.map((x) => x.text);

		it('is mended where the row has one vowel too many', () => expect(texts(row, 4)[0]).toBe('Мно'));
		it('stays where the notes agree with it', () => expect(texts(row, 5)[0]).toBe('Ино'));
		it('stays in a word that the print cut after its first vowel, or did not cut', () => {
			expect(texts([t('И', 0), t('-', 5), t('но', 10), t('-', 15), t('го', 20), t('кро', 40), t('-', 50), t('ви,', 60)], 4)[0]).toBe('И');
			expect(texts([t('Иной', 0), t('жаль', 20)], 2)[0]).toBe('Иной');
		});
		it('is mended in a word that is none as it was read', () => expect(texts([t('Инѣ', 0), t('жаль', 20)], 2)[0]).toBe('Мнѣ'));
	});

	it('never ends a word with the «и» that stands alone past a sustained vowel: «бы ― ло ― и» is no «былой»', () => {
		const dash = (x: number) => ({ ...t('', x), longDash: true });
		const { tokens } = repairMisreadVowels([t('что', 0), t('бы', 20), dash(30), t('ло', 40), dash(50), dash(55), t('"и', 60), t('про', 80)], 6, (w) => ['что', 'было', 'былой', 'про'].includes(w));
		expect(tokens.map((x) => x.text)).toEqual(['что', 'бы', '', 'ло', '', '', '"и', 'про']);
	});

	it('leaves a long dash to the page, on either side of it', () => {
		const dash = { ...t('', 20), longDash: true };
		expect(repairMisreadVowels([t('встре', 0), dash, t('чал', 40)], 2, isWord).sewn).toEqual([]);
		expect(repairMisreadVowels([t('быстрыи', 0), dash, t('мама', 40)], 4, isWord).repairs).toEqual([]);
	});

	it('takes out no vowel that stands alone between consonants: «пасушихся» is not «пасшихся»', () => {
		expect(read(['па-', 'су-', 'шихся'], 3).repairs).toEqual([]);
	});

	it('reads a Е before a whole word as the preposition В, a token of its own', () => {
		expect(read(['Етумане', 'мама'], 5)).toEqual({ texts: ['В', 'тумане', 'мама'], repairs: ['етумане>в тумане'] });
	});

	it('leaves half a word at the edge of a row alone', () => {
		expect(read(['мама', 'быс-', 'трыи-'], 3).repairs).toEqual([]);
	});

	it('leaves half a word before a long dash at the edge alone: a word cut there may be another word', () => {
		const dash = { ...t('', 40), longDash: true };
		expect(repairMisreadVowels([t('мама', 0), t('быстрыи', 20), dash], 4, isWord).repairs).toEqual([]);
		expect(repairMisreadVowels([t('мама', 0), t('быстрыи', 20)], 4, isWord).repairs).toHaveLength(1);
	});

	it('stops when the count comes out even', () => {
		expect(read(['Быстрыи', 'по-', 'Обед'], 5).repairs).toEqual(['быстрыи>быстрый']);
	});

	it('keeps each letter its box, and drops the box of a letter taken out', () => {
		const syms = (s: string) => Array.from(s).map((c, i) => ({ c, x0: i, x1: i + 1 }));
		const one = repairMisreadVowels([{ ...t('Быстрыи,', 0), syms: syms('Быстрыи,') }], 2, isWord).tokens[0];
		expect(one.syms?.map((y) => [y.c, y.x0])).toEqual([['Б', 0], ['ы', 1], ['с', 2], ['т', 3], ['р', 4], ['ы', 5], ['й', 6], [',', 7]]);
		const cut = repairMisreadVowels([{ ...t('поОбед', 0), syms: syms('поОбед') }], 2, isWord).tokens[0];
		expect(cut.text).toBe('побед');
		expect(cut.syms?.map((y) => y.x0)).toEqual([0, 1, 3, 4, 5]);
	});

	it('puts a long word right by its round letter where the count comes out exactly and no other word is near', () => {
		const known = (w: string) => ['смотрит', 'моря', 'островок'].includes(w);
		const at = (free: number, isKnown = known) => repairMisreadVowels(['мо-', 'ря', 'емот-', 'рит', 'ост-', 'ро-', 'вок'].map((s, i) => t(s, i * 20)), free, isKnown).repairs.map((r) => r.to);
		expect(at(7)).toEqual(['смотрит']);
		expect(at(6)).toEqual([]);
		expect(at(7, (w) => known(w) || w === 'емотрим')).toEqual([]);
	});
});
