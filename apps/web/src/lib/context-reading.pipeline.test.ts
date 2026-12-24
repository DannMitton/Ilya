/** Lane 155: «по горе» reads горе́ (hill), with its stress, IPA, and gloss; elsewhere го́ре (grief) stands. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

beforeAll(() => loadRealDictionary());

const word = (text: string, lang: 'en' | 'fr' = 'en', opts: Record<string, unknown> = {}) =>
	processText(text, { language: lang, ...opts })[0].words.find((w) => w.cleanWord.toLowerCase() === 'горе')!;

describe('context reading: горе', () => {
	it('after по, к, or ко it is the hill, in both languages', () => {
		for (const p of ['по', 'к', 'ко']) {
			const w = word(`${p} горе`);
			expect(w.stressedCyrillic, p).toBe('горе́');
			expect(w.gloss).toBe('mountain');
			expect(word(`${p} горе`, 'fr').gloss).toBe('montagne');
		}
	});

	it('elsewhere it is grief, the default (на горе included: на го́ре is real)', () => {
		for (const t of ['горе мне', 'о горе', 'на горе']) {
			const w = word(t);
			expect(w.stressedCyrillic).toBe('го́ре');
			expect(w.gloss).toBe('grief, sorrow');
		}
	});

	it('the singer\'s own stress outranks it', () => {
		const w = word('по горе', 'en', { userStressOverrides: new Map([['0-1', { stressIndex: 0, stressSource: 'user-override' }]]) });
		expect(w.stressedCyrillic).toBe('го́ре');
		expect(w.gloss).toBe('grief, sorrow');
	});
});

/** Lane 157: the second locative, stressed on its ending after в, во, на (English Wiktionary's declension tables, via kaikki.org). */
describe('context reading: the second locative', () => {
	const at = (text: string, target: string) => processText(text)[0].words.find((w) => w.cleanWord.toLowerCase() === target)!;

	it('after в, во, or на, the locative is stressed on its ending', () => {
		expect(at('в саду', 'саду').stressedCyrillic).toBe('саду́');
		expect(at('во саду', 'саду').stressedCyrillic).toBe('саду́');
		expect(at('на берегу', 'берегу').stressedCyrillic).toBe('берегу́');
		expect(at('в тени', 'тени').stressedCyrillic).toBe('тени́');
		expect(at('в саду', 'саду').ipaDisplay).toContain('ˈdu');
	});

	it('one adjective or pronoun in the prepositional may stand between', () => {
		expect(at('в зелёном саду', 'саду').stressedCyrillic).toBe('саду́');
		expect(at('на крутом берегу', 'берегу').stressedCyrillic).toBe('берегу́');
	});

	it('elsewhere the dictionary reading stands: к са́ду is the dative', () => {
		expect(at('к саду', 'саду').stressedCyrillic).toBe('са́ду');
		expect(at('саду', 'саду').stressedCyrillic).toBe('са́ду');
		expect(at('в зелёный саду', 'саду').stressedCyrillic).toBe('са́ду');
	});

	it('keeps the good cases: в лесу́, в груди́, в дали́, на лету́', () => {
		expect(at('в лесу', 'лесу').stressedCyrillic).toBe('лесу́');
		expect(at('в груди', 'груди').stressedCyrillic).toBe('груди́');
		expect(at('в туманной дали', 'дали').stressedCyrillic).toBe('дали́');
		expect(at('искры гаснут на лету', 'лету').stressedCyrillic).toBe('лету́');
	});

	it('leaves a plural or another noun\'s accusative alone (desk, 2026-12-14)', () => {
		for (const [text, target, stressed] of [
			['в двери', 'двери', 'две́ри'], ['в сети', 'сети', 'се́ти'], ['в цепи', 'цепи', 'це́пи'], ['в сени', 'сени', 'се́ни'],
			['на брови', 'брови', 'бро́ви'], ['в кости', 'кости', 'ко́сти'], ['в щели', 'щели', 'ще́ли'],
			['в полу шинели', 'полу', 'по́лу'], ['одет в пару', 'пару', 'па́ру'],
		]) expect(at(text, target).stressedCyrillic, text).toBe(stressed);
	});

	it('never takes нём, ней, ком, or чём for an adjective: в нём кро́ви нет', () => {
		for (const [text, target, stressed] of [
			['в нём крови нет', 'крови', 'кро́ви'], ['что в нём дали мне', 'дали', 'да́ли'], ['в нём чести', 'чести', 'че́сти'],
			['в ней пыли', 'пыли', 'пы́ли'], ['в нём тени', 'тени', 'те́ни'], ['в нём цвету', 'цвету', 'цве́ту'],
		]) expect(at(text, target).stressedCyrillic, text).toBe(stressed);
	});

	it('the singer\'s own stress outranks it', () => {
		const w = processText('в саду', { userStressOverrides: new Map([['0-1', { stressIndex: 0, stressSource: 'user-override' }]]) })[0].words[1];
		expect(w.stressedCyrillic).toBe('са́ду');
	});
});

/** Lane 186: «то» with spaces around it is the word, stressed; the particle is written with a hyphen. */
describe('context reading: то', () => {
	const to = (text: string) => processText(text)[0].words.find((w) => w.cleanWord.toLowerCase() === 'то')!;

	it.each([
		['В то утро был небесный свод', 'ˈfto'],
		['Одно и то же надо вам твердить', 'ˈto ʒɨ'],
		['Нет, всё не то! Начну сначала!', 'ɲɪ ˈto'],
		['Пусть будет то, что быть должно со мной!', 'ˈto'],
		['Простая песня то была,', 'ˈto'],
		['Ведь на то и власть!', 'nɑ ˈto'],
	])('«%s» stresses it', (line, ipa) => {
		const w = to(line);
		expect([w.ipaDisplay, w.gloss, w.isEnclitic]).toEqual([ipa, 'that', false]);
	});

	it.each(['Во раздолье то, душа просится!', 'Кто то пришёл', 'он то знает', 'где то'])('«%s» keeps the particle', (line) => {
		expect(to(line).isEnclitic).toBe(true);
	});
});
