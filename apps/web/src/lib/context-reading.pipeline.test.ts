/** Lane 155: «по горе» reads горе́ (hill), with its stress, IPA, and gloss; elsewhere го́ре (grief) stands. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

beforeAll(() => { loadRealDictionary(); }, 120_000);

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

/** Song trial, 2026-12-24: a preposition that takes the genitive rules the plural out (во́ды, "waters"; из воды́, "out of the water"). */
describe('context reading: the genitive singular after a preposition', () => {
	const at = (text: string, target: string) => processText(text)[0].words.find((w) => w.cleanWord.toLowerCase() === target)!;

	it.each([
		['И светились из воды', 'воды', 'воды́'], ['С поля битвы', 'поля', 'по́ля'], ['С лица кончины', 'лица', 'лица́'],
		['Мимо острова Буяна', 'острова', 'о́строва'], ['из века в век', 'века', 'ве́ка'], ['Не говори ей ни слова', 'слова', 'сло́ва'],
		['От той волны морской', 'волны', 'волны́'], ['Из большого леса', 'леса', 'ле́са'], ['с поля ратного', 'поля', 'по́ля'],
	])('%s', (text, target, stressed) => expect(at(text, target).stressedCyrillic).toBe(stressed));

	it('keeps the gloss', () => expect(at('из воды', 'воды').gloss).toBe('water'));

	it('elsewhere the plural stands: у names an owner, and с милой is also the instrumental', () => {
		for (const [text, target, stressed] of [
			['поля шумят', 'поля', 'поля́'], ['у милой руки', 'руки', 'ру́ки'], ['с милой руки', 'руки', 'ру́ки'], ['от него воды', 'воды', 'во́ды'],
		]) expect(at(text, target).stressedCyrillic, text).toBe(stressed);
	});

	it('с, до, and от утра́; elsewhere у́тра', () => {
		for (const text of ['с утра', 'до утра', 'с раннего утра', 'До нового утра']) expect(at(text, 'утра').stressedCyrillic, text).toBe('утра́');
		expect(at('с утра', 'утра').gloss).toBe('morning');
		for (const text of ['свет утра', 'для утра']) expect(at(text, 'утра').stressedCyrillic, text).toBe('у́тра');
	});

	it('the singer\'s own stress outranks it', () => {
		const w = processText('из воды', { userStressOverrides: new Map([['0-1', { stressIndex: 0, stressSource: 'user-override' }]]) })[0].words[1];
		expect(w.stressedCyrillic).toBe('во́ды');
	});
});

/** Song trial, 2026-12-24: words the library's verse metre showed on the wrong syllable. */
describe('readings settled by verse metre', () => {
	it.each([
		['Краса и радость, свет души моей', 'души', 'души́'], ['Как мимолётное виденье', 'виденье', 'виде́нье'],
		['И рой живых видений', 'видений', 'виде́ний'], ['Святая воля провиденья', 'провиденья', 'провиде́нья'],
		['Прошедшее исчезнет без следа', 'следа', 'следа́'], ['На заре ты её не буди', 'буди', 'буди́'],
		['наводит сомнение', 'наводит', 'наво́дит'], ['в глухой степи широкой', 'степи', 'степи́'],
	])('%s', (text, target, stressed) =>
		expect(processText(text)[0].words.find((w) => w.cleanWord.toLowerCase() === target)!.stressedCyrillic).toBe(stressed));
});

/** Lane 217: after два, три, четыре, оба a noun is in the genitive singular («Вдали чернели две горы»). */
describe('context reading: counted nouns', () => {
	it.each([
		['две горы', 'горы́'], ['Три окна на вид!', 'окна́'], ['Три ярких глаза', 'гла́за'], ['обе руки', 'руки́'], ['два часа', 'часа́'],
		['горы', 'го́ры'], ['Глаза', 'Глаза́'], ['две, горы', 'го́ры'],
	])('%s: %s', (text, want) => {
		expect(processText(text)[0].words.map((w) => w.stressedCyrillic)).toContain(want);
	});

	it('«в сем» is this, not seven', () => {
		expect(processText('В сем гробе')[0].words[1].cyrillic).toBe('сём');
	});
});
