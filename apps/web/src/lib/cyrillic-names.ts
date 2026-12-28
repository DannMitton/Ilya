/**
 * cyrillic-names.ts: the listed person whom a score names in Russian, «П. И. Чайковский» or «Слова А. К. Толстого».
 *
 * Dann, 2026-12-28: "There should be dates populating the composer and poet data". The lists carry each name in Cyrillic, but the
 * score header was compared with the English forms alone, so a Russian name went to the page as it came, without its dates.
 *
 * NEVER A GUESS. Every word of the name has to fit the one entry, and a surname alone names nobody. The dates in the score, where it
 * prints any, have to be the entry's. A name that another musician or poet shared is left as the score has it (`SHARED`).
 */
import type { PersonEntry } from './composers-poets';

/** Second names, by the entry's `latin`. An entry that has none here (pen names) fits no name that carries one. */
const PATRONYMICS: Record<string, string> = {
	'Arensky, Anton': 'Степанович',
	'Balakirev, Mily': 'Алексеевич',
	'Borodin, Alexander': 'Порфирьевич',
	'Bulakhov, Pyotr': 'Петрович',
	'Cui, César': 'Антонович',
	'Dargomyzhsky, Alexander': 'Сергеевич',
	'Glazunov, Alexander': 'Константинович',
	'Glinka, Mikhail': 'Иванович',
	'Gretchaninov, Alexander': 'Тихонович',
	'Gurilev, Alexander': 'Львович',
	'Kabalevsky, Dmitri': 'Борисович',
	'Medtner, Nikolai': 'Карлович',
	'Mussorgsky, Modest': 'Петрович',
	'Napravnik, Eduard': 'Францевич',
	'Prokofiev, Sergei': 'Сергеевич',
	'Rachmaninoff, Sergei': 'Васильевич',
	'Rimsky-Korsakov, Nikolai': 'Андреевич',
	'Rubinstein, Anton': 'Григорьевич',
	'Scriabin, Alexander': 'Николаевич',
	'Shostakovich, Dmitri': 'Дмитриевич',
	'Stravinsky, Igor': 'Фёдорович',
	'Sviridov, Georgy': 'Васильевич',
	'Taneyev, Sergei': 'Иванович',
	'Tchaikovsky, Pyotr': 'Ильич',
	'Titov, Nikolai': 'Алексеевич',
	'Varlamov, Alexander': 'Егорович',
	'Verstovsky, Alexei': 'Николаевич',
	'Akhmatova, Anna': 'Андреевна',
	'Apukhtin, Alexei': 'Николаевич',
	'Balmont, Konstantin': 'Дмитриевич',
	'Baratynsky, Yevgeny': 'Абрамович',
	'Blok, Alexander': 'Александрович',
	'Bryusov, Valery': 'Яковлевич',
	'Bunin, Ivan': 'Алексеевич',
	'Delvig, Anton': 'Антонович',
	'Fet, Afanasy': 'Афанасьевич',
	'Gippius, Zinaida': 'Николаевна',
	'Goethe, Johann Wolfgang': 'Вольфганг',
	'Golenishchev-Kutuzov, Arseny': 'Аркадьевич',
	'Khomyakov, Alexei': 'Степанович',
	'Koltsov, Alexei': 'Васильевич',
	'Lermontov, Mikhail': 'Юрьевич',
	'Mandelstam, Osip': 'Эмильевич',
	'Marshak, Samuil': 'Яковлевич',
	'Maykov, Apollon': 'Николаевич',
	'Merezhkovsky, Dmitry': 'Сергеевич',
	'Mey, Lev': 'Александрович',
	'Nekrasov, Nikolai': 'Алексеевич',
	'Pasternak, Boris': 'Леонидович',
	'Pleshcheyev, Alexei': 'Николаевич',
	'Polonsky, Yakov': 'Петрович',
	'Pushkin, Alexander': 'Сергеевич',
	'Rathaus, Daniil': 'Максимович',
	'Shevchenko, Taras': 'Григорьевич',
	'Sologub, Fyodor': 'Кузьмич',
	'Tolstoy, Alexei K.': 'Константинович',
	'Tsvetaeva, Marina': 'Ивановна',
	'Tyutchev, Fyodor': 'Иванович',
	'Yesenin, Sergei': 'Александрович',
	'Zhukovsky, Vasily': 'Андреевич',
};

/**
 * Names that another person shared, and what tells the two apart. `second`: the second name or its initial has to be there. `first`: the
 * first name has to be more than an initial.
 */
const SHARED: Record<string, 'first' | 'second'> = {
	// Aleksei Nikolayevich Tolstoy, 1883–1945.
	'Tolstoy, Alexei K.': 'second',
	// Nikolai Sergeyevich Titov, who also wrote romances.
	'Titov, Nikolai': 'second',
	// Aleksandr Vladimirovich Varlamov, 1904–1990.
	'Varlamov, Alexander': 'second',
	// The tenor Pavel Petrovich Bulakhov, his brother, is «П. П. Булахов» too.
	'Bulakhov, Pyotr': 'first',
};

/** Other Cyrillic spellings in use. */
const ALSO_GIVEN: Record<string, string> = { 'Shakespeare, William': 'Вильям', 'Rathaus, Daniil': 'Данил' };
const ALSO_SURNAME: Record<string, string> = { 'Baratynsky, Yevgeny': 'Боратынский' };

/** One spelling for comparing: no stress marks, ё as е, and the letters of 1918 for the older ones. */
const plain = (text: string): string =>
	text
		.normalize('NFD')
		.replace(/[\u0300\u0301]/g, '')
		.normalize('NFC')
		.toLowerCase()
		.replace(/ё/g, 'е')
		.replace(/ѣ/g, 'е')
		.replace(/і/g, 'и')
		.replace(/ѳ/g, 'ф')
		.replace(/ъ(?!\p{L})/gu, '');

/** «Слова Пушкина», «Музыка П. Чайковского»: the genitive that a credit puts a name in. */
function genitive(name: string, surname: boolean): string {
	if (name.includes('-')) return name.split('-').map((part) => genitive(part, surname)).join('-');
	if (name === 'петр') return 'петра';
	if (name === 'лев') return 'льва';
	if (surname && /(ий|ый|ой)$/.test(name)) return name.slice(0, -2) + 'ого';
	if (surname && /[внс]а$|ина$/.test(name)) return name.slice(0, -1) + 'ой';
	if (/а$/.test(name)) return name.slice(0, -1) + 'ы';
	if (/[йь]$/.test(name)) return name.slice(0, -1) + 'я';
	return /[аеиоуыэюя]$/.test(name) ? name : name + 'а';
}

const isName = (word: string, name: string, surname = false): boolean => word === plain(name) || word === genitive(plain(name), surname);
/** A first or second name, whole or cut short: «Пётр», «Петра», «П.», «Ал.» */
const isGiven = (word: string, name: string): boolean => isName(word, name) || plain(name).startsWith(word);

const CREDIT = /^\s*(музыка|муз|слова|сл|стихи|текст|перевод|пер|композитор|автор)(?=[\s.:])[\s.:]*/u;
const YEARS = /\(?\s*\d{4}(?:\s*[-–—]\s*\d{4})?\s*(?:гг?\.)?\s*\)?/gu;

function fits(entry: PersonEntry, words: string[]): boolean {
	const [surname, givenNames] = entry.cyrillic.split(', ');
	const surnames = [surname, ALSO_SURNAME[entry.latin] ?? surname];
	const isSurname = (word: string) => surnames.some((s) => isName(word, s, true));
	const given = isSurname(words[words.length - 1]) ? words.slice(0, -1) : isSurname(words[0]) ? words.slice(1) : [];
	if (given.length === 0 || given.length > 2) return false;
	const [first, second] = given;
	const firstName = givenNames.split(' ')[0];
	if (!isGiven(first, firstName) && !isGiven(first, ALSO_GIVEN[entry.latin] ?? firstName)) return false;
	const patronymic = PATRONYMICS[entry.latin];
	if (second !== undefined && (patronymic === undefined || !isGiven(second, patronymic))) return false;
	if (SHARED[entry.latin] === 'second') return second !== undefined;
	return SHARED[entry.latin] !== 'first' || first.length > 1;
}

/** The one listed person whom `raw` names in Cyrillic, or null where there is none, more than one, or any doubt. */
export function personNamedInCyrillic(raw: string, list: PersonEntry[]): PersonEntry | null {
	if (!/\p{Script=Cyrillic}/u.test(raw)) return null;
	const years: string[] = raw.match(/\d{4}/g) ?? [];
	const name = plain(raw).replace(YEARS, ' ').replace(CREDIT, '');
	if (/\d/.test(name)) return null;
	const words = (name.match(/\p{L}+(?:-\p{L}+)*/gu) ?? []).filter((word) => word !== 'фон');
	if (words.length < 2) return null;
	const found = list.filter((entry) => years.every((year) => entry.dates.includes(year)) && fits(entry, words));
	return found.length === 1 ? found[0] : null;
}
