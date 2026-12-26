/**
 * What a pasted text keeps (Dann, 2026-12-25). The page below is set out as lieder.net sets its own; the poem is Lermontov's (1841).
 */
import { describe, expect, it } from 'vitest';
import { keepRussian, loneLink } from './keep-russian';
import { mendLookAlikes } from './look-alikes';
import { namesOnPage } from './page-names';

const PINE = 'На севере диком стоит одиноко\nНа голой вершине сосна,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.\n\nИ снится ей всё, что в пустыне далёкой,\nВ том крае, где солнца восход,\nОдна и грустна на утёсе горючем\nПрекрасная пальма растёт.';
const SAIL = 'Белеет парус одинокой\nВ тумане моря голубом!..\nЧто ищет он в стране далёкой?\nЧто кинул он в краю родном?..';

const page = (poem: string) => `Reprint Basket (0)
×
Home | Introduction
Composers (21,418)

by Mikhail Yur'yevich Lermontov (1814 - 1841)
На севере диком
Language: Russian (Русский)
Available translation(s): ENG FRE

${poem}

Show a transliteration: Default | DIN | GOST

Text Authorship:
by Mikhail Yur'yevich Lermontov (1814 - 1841), "Сосна = Sosna (The Pine)", 1841 [author's text checked 1 time against a primary source]

Musical settings (art songs, Lieder, mélodies, (etc.), choral pieces, and other vocal works set to this text), listed by composer (not necessarily exhaustive):
by Nikolai Andreyevich Rimsky-Korsakov (1844 - 1908), "Сосна = Sosna", op. 3, no. 1 (1866)
by Ivan Ivanovich Neizvestny (1870 - 1921), "На севере диком"

Researcher for this page: Somebody
This text was added to the website: 2008-01-01
Line count: 8

Gentle Reminder
This website began in 1995 as a personal project.
We use cookies. © 1995`;

describe('keepRussian', () => {
	it('leaves a Russian text exactly as it came', () => {
		const text = `* * *\n\n\n${PINE}\n\n1841\n`;
		expect(keepRussian(text)).toEqual({ text, left: 0, poems: [] });
	});
	it('leaves a text with no Cyrillic as it came', () => {
		expect(keepRussian('Beleet parus odinokij').text).toBe('Beleet parus odinokij');
	});
	it('keeps the Cyrillic of a whole page, and offers its poem alone', () => {
		const { text, left, poems } = keepRussian(page(PINE));
		expect(text).toBe(`На севере диком\n\n${PINE}\n\n"Сосна"\n\n"Сосна"\n"На севере диком"`);
		expect(left).toBeGreaterThan(10);
		expect(poems).toEqual([PINE]);
	});
	it('starts the poem under the lines of a page as Chromium copies it, with no blank line between them', () => {
		const copied = `MENU\nReprint Basket (\n0\n)\n\nСосна\nLanguage: Russian (Русский) \nOur translations:  ENG FRE\n${PINE}\nAbout the headline (FAQ)\n\nAlso set in Russian (Русский), a translation by Anonymous/Unidentified Artist\n Go to the text.`;
		expect(keepRussian(copied)).toMatchObject({ text: `Сосна\n${PINE}`, poems: [PINE] });
	});
	it("keeps the poet's Latin beside a footnote's number, and takes the number out", () => {
		const knight = (a: string, b: string) => `Полон верой и любовью,\nВерен набожной мечте,\nAve, Mater Dei${a} кровью\nНаписал он на щите.\n\nМежду тем как паладины\nМчались, именуя дам,\n\nLumen coelum, sancta Rosa!${b}\nВосклицал всех громче он.`;
		expect(keepRussian(`Language: Russian (Русский)\n${knight('[1]', '[2]')}\nLine count: 9`).text).toBe(knight('', ''));
	});
	it('offers each poem of a page with several', () => {
		expect(keepRussian(page(`${PINE}\n\nThe Sail\n\n${SAIL}`)).poems).toEqual([PINE, SAIL]);
	});
	it('takes the Russian of a poem and its translation, side by side or line by line', () => {
		const ru = SAIL.split('\n');
		const en = ['White is the sail and lonely', 'In the blue mist of the sea!..', 'What does it seek in a far land?', 'What has it left at home?..'];
		for (const gap of ['\t', '    ']) expect(keepRussian(ru.map((l, i) => l + gap + en[i]).join('\n')).text).toBe(SAIL);
		expect(keepRussian(ru.map((l, i) => `${l}\n${en[i]}`).join('\n')).text).toBe(SAIL);
		expect(keepRussian(`${SAIL}\n\n${en.join('\n')}`).text).toBe(SAIL);
	});
	it('keeps the stanzas of a translation by stanzas whole, as one poem', () => {
		const [a, b] = PINE.split('\n\n');
		const en = 'In the wild north there stands\nOn a bare height a pine,\nAnd dozes, and in snow\nIt is clad as in a robe.';
		expect(keepRussian(`${a}\n\n${en}\n\n${b}\n\n${en}`)).toMatchObject({ text: PINE, poems: [] });
	});
	it('keeps the Latin and French that a poet wrote', () => {
		for (const poem of [
			'Он имел одно виденье,\nLumen coelum, sancta Rosa!\nВосклицал он, дик и рьян,\nИ как гром его угроза\nПоражала мусульман.',
			'Ave, Mater Dei кровью\nНаписал он на щите.',
			'Panis, piscis, crinis, finis,\nIgnis, lapis, pulvis, cinis.\n\nАх ты, горе моё, горе!',
			'Vivat, vivat, vivat!\nСлава, слава!',
			'С своими "benedicite" и "amen",\nС своими чётками.',
			'Он пел: Mon cher ami!\nQue tout est beau ce soir,\nИ мы ему внимали,\nИ было нам легко.',
		])
			expect(keepRussian(poem)).toEqual({ text: poem, left: 0, poems: [] });
	});
	it('mends the signs about a word that went', () => {
		const said = (line: string) => keepRussian(`${line}\n\nEnglish`).text;
		expect(said('«Вечер = Vecher (Evening)», no. 28')).toBe('«Вечер»');
		expect(said('Средь шумного бала (Amid the din of the ball)')).toBe('Средь шумного бала');
		expect(said('Сосна / The Pine')).toBe('Сосна');
		expect(said('Language: Russian (Русский)')).toBe('');
	});
	it('keeps the old spelling, stress marks, and spaces of a line', () => {
		const old = '  Бѣлѣетъ па́русъ одинокій\n  Въ туманѣ моря голубомъ!';
		expect(keepRussian(`The Sail\n\n${old}`).text).toBe(old);
	});
});

describe('mendLookAlikes', () => {
	it('makes a Latin letter in a Russian word the Russian one, with its accent', () => {
		expect(mendLookAlikes('тaм')).toBe('там');
		expect(mendLookAlikes('И Визáнтию громили')).toBe('И Виза́нтию громили');
		expect(mendLookAlikes('ещë, Oн, мiръ')).toBe('ещё, Он, міръ');
		expect(mendLookAlikes('Прощай, o друг, a я c тобой')).toBe('Прощай, о друг, а я с тобой');
		expect(mendLookAlikes('дοм')).toBe('дом'); // a Greek omicron
	});
	it('reads every kind of stress mark as an acute on its vowel', () => {
		for (const w of ['за̀мок', 'за´мок', 'за`мок', "за'мок", 'за’мок', 'за′мок', 'зáмок', 'зàмок', 'зАмок', 'ˈзамок', 'за́мок']) expect(mendLookAlikes(w), w).toBe('за́мок');
		expect(mendLookAlikes('«ЗамОк», мукá, пѐсня, во̀доснабже́ние')).toBe('«Замо́к», мука́, пе́сня, водоснабже́ние');
	});
	it('takes two capitals that open a word for a large first letter, as a scan reads them, and never for a stress', () => {
		for (const w of ['ЛЮбовь', 'КОту', 'ДУши', '«ЛЮбовь,']) expect(mendLookAlikes(w), w).toBe(w);
		expect(mendLookAlikes('ЗамОк')).toBe('Замо\u0301к');
	});
	it('takes no apostrophe or capital for a stress that is none', () => {
		for (const text of ["об'явил", "'моя песня'", 'ЗАМОК', 'Окно', 'О’Нил', 'вО сне', "д'Артаньян"]) expect(mendLookAlikes(text), text).toBe(text);
	});
	it('leaves Latin words and Russian ones as they are', () => {
		for (const text of ['Moskva a o', 'Он сказал: a priori', 'С своими "amen", o друг', 'XX век', 'Всё ещё й ё']) expect(mendLookAlikes(text)).toBe(text);
	});
});

describe('loneLink', () => {
	it('knows an address, and nothing else', () => {
		expect(loneLink(' https://www.lieder.net/lieder/get_text.html?TextId=67 ')?.hostname).toBe('www.lieder.net');
		expect(loneLink('lieder.net/lieder/x')?.hostname).toBe('lieder.net');
		for (const text of ['Белеет парус', 'и/или', `https://a.net\n${SAIL}`, 'amen.', '']) expect(loneLink(text)).toBeNull();
	});
});

describe('namesOnPage', () => {
	it('reads the author, the composers, and the title off a lieder.net page', () => {
		expect(namesOnPage(page(PINE))).toEqual({
			title: 'На севере диком',
			poets: ['Mikhail Lermontov (1814–1841)'],
			composers: ['Nikolai Rimsky-Korsakov (1844–1908)', 'Ivan Ivanovich Neizvestny (1870–1921)'],
		});
	});
	it('reads names without dates or with brackets, and an author who set his own words', () => {
		const signed = (author: string, ...composers: string[]) => namesOnPage(`Text Authorship:\n\n by ${author}, no title\nMusical settings: art songs\n\n${composers.map((c) => ` by ${c}, "Песня" [sung text not yet checked]`).join('\n')}\nResearcher for this text: Somebody`);
		expect(signed('Modest Petrovich Musorgsky (1839 - 1881)', 'Ivan Neizvestny ', '(Edward) Pavel Neizvestny (1870 - 1921)', 'Anonymous/Unidentified Artist ')).toEqual({
			title: '',
			poets: ['Modest Mussorgsky (1839–1881)'],
			composers: ['Ivan Neizvestny', '(Edward) Pavel Neizvestny (1870–1921)'],
		});
		expect(signed('Volkslieder (Folksongs) ').poets).toEqual([]);
	});
	it('knows the listed people on any other text, in either alphabet', () => {
		expect(namesOnPage('М. И. Глинка\nСлова А. С. Пушкина'.replace('Пушкина', 'Пушкин'))).toEqual({ title: '', composers: ['Mikhail Glinka (1804–1857)'], poets: ['Alexander Pushkin (1799–1837)'] });
		expect(namesOnPage('Music: Modest Petrovich Musorgsky').composers).toEqual(['Modest Mussorgsky (1839–1881)']);
	});
	it('never takes an author for a composer, or a namesake for the poet', () => {
		expect(namesOnPage('Text by Modest Mussorgsky').composers).toEqual([]);
		expect(namesOnPage('Lev Nikolayevich Tolstoy').poets).toEqual([]);
		expect(namesOnPage('Белый парус').poets).toEqual([]);
	});
});
