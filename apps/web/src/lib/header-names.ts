/**
 * header-names.ts: the listed person whom a score names, «П. И. Чайковский», «Слова А. К. Толстого», or "P. I. Tchaikovsky",
 * or « Piotr Ilitch Tchaïkovski ».
 *
 * Dann, 2026-12-28: "There should be dates populating the composer and poet data". The score header was compared with the lists' own
 * English forms alone, so a name in Russian, or by its initials, went to the page as it came, without its dates.
 *
 * NEVER A GUESS. Every word of the name has to fit the one entry, and a surname alone names nobody. The dates in the score, where it
 * prints any, have to be the entry's. A name that another musician or poet shared is left as the score has it (`SHARED`).
 */
import { OTHER_SURNAMES, type PersonEntry } from './composers-poets';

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
const CREDIT_LATIN = /^\s*(music|composed|composer|words|text|lyrics|poem|poet|translation|translated|musique|paroles|poeme|texte|traduction)(?=[\s:])\s*(by\s|de\s|d['’])?[\s:]*/;
const YEARS = /\(?\s*\d{4}(?:\s*[-–—]\s*\d{4})?\s*(?:гг?\.)?\s*\)?/gu;

/* ── Latin letters ── */

const bare = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** One spelling of a surname for the several ways of writing Russian in Latin letters: "Tschaikowsky", "Chaykovskiy", "Tchaikovsky". */
const latinSurname = (name: string): string =>
	bare(name).replace(/tsch|tch/g, 'ch').replace(/w/g, 'v').replace(/ff$/, 'v').replace(/kh/g, 'h').replace(/[yj]/g, 'i').replace(/i+/g, 'i');
/** A first or second name by its consonants, which the spellings share: "Pyotr", "Piotr", and "Peter"; "Ilyich" and "Ilitch". */
const consonants = (name: string): string =>
	bare(name)
		.replace(/tsch|tch|ch/g, 'č')
		.replace(/kh/g, 'h')
		.replace(/ph/g, 'f')
		.replace(/w/g, 'v')
		.replace(/x/g, 'ks')
		.replace(/[aeiouyj]/g, '')
		.replace(/c/g, 'k')
		.replace(/(.)\1+/g, '$1');

/** The Latin letters that stand for each Cyrillic one, for a second name, which the lists have in Cyrillic alone. */
const LATIN: Record<string, string> = {
	а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', з: 'z', и: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
const inLatin = (cyrillic: string): string => [...plain(cyrillic)].map((letter) => LATIN[letter] ?? letter).join('');
/** What a name can be cut to, where that is more than its first letter in `LATIN`: «Ю.» is "Yu.", "Iu.", "J.", or "Y." */
const CUT: Record<string, string[]> = {
	е: ['e', 'y', 'ye', 'i', 'ie', 'j', 'je'],
	и: ['i', 'j'],
	к: ['k', 'c'],
	ф: ['f', 'fy', 'th'],
	ц: ['c', 't', 'ts', 'tz'],
	в: ['v', 'w'],
	ю: ['y', 'yu', 'i', 'iu', 'iou', 'j', 'ju'],
	я: ['y', 'ya', 'i', 'ia', 'j', 'ja'],
};

/** `forms` are the name's Latin spellings; `cyrillic` is the same name in Russian. */
const isGivenInLatin = (word: string, cyrillic: string, forms: string[]): boolean =>
	(CUT[plain(cyrillic)[0]] ?? []).includes(word) || forms.some((form) => bare(form).startsWith(word) || (word.length > 2 && consonants(word) === consonants(form)));

/* ── The match ── */

/** How one script's words are held against an entry. */
interface Reader {
	isSurname(word: string): boolean;
	isFirst(word: string): boolean;
	isSecond(word: string, patronymic: string): boolean;
}

function cyrillicReader(entry: PersonEntry): Reader {
	const [surname, given] = entry.cyrillic.split(', ');
	const surnames = [surname, ALSO_SURNAME[entry.latin] ?? surname];
	const firsts = [given.split(' ')[0], ALSO_GIVEN[entry.latin] ?? given.split(' ')[0]];
	return {
		isSurname: (word) => surnames.some((s) => isName(word, s, true)),
		isFirst: (word) => firsts.some((f) => isGiven(word, f)),
		isSecond: isGiven,
	};
}

function latinReader(entry: PersonEntry): Reader {
	const forms = [entry.latin, entry.french ?? entry.latin].map((form) => form.split(', '));
	const surnames = [...forms.map(([surname]) => surname), ...(OTHER_SURNAMES[entry.latin] ?? [])].map(latinSurname);
	const firsts = forms.map(([, given]) => given.split(' ')[0]);
	return {
		isSurname: (word) => surnames.includes(latinSurname(word)),
		isFirst: (word) => isGivenInLatin(word, entry.cyrillic.split(', ')[1], firsts),
		isSecond: (word, patronymic) => isGivenInLatin(word, patronymic, [inLatin(patronymic)]),
	};
}

function fits(entry: PersonEntry, words: string[], reader: Reader, dated: boolean): boolean {
	const given = reader.isSurname(words[words.length - 1]) ? words.slice(0, -1) : reader.isSurname(words[0]) ? words.slice(1) : [];
	if (given.length === 0 || given.length > 2) return false;
	const [first, second] = given;
	if (!reader.isFirst(first)) return false;
	const patronymic = PATRONYMICS[entry.latin];
	if (second !== undefined && (patronymic === undefined || !reader.isSecond(second, patronymic))) return false;
	// The years of birth and death tell two namesakes apart.
	if (dated) return true;
	if (SHARED[entry.latin] === 'second') return second !== undefined;
	return SHARED[entry.latin] !== 'first' || first.length > 1;
}

/** The one listed person whom `raw` names, in Russian or in Latin letters, or null where there is none, more than one, or any doubt. */
export function personNamed(raw: string, list: PersonEntry[]): PersonEntry | null {
	const russian = /\p{Script=Cyrillic}/u.test(raw);
	const years: string[] = raw.match(/\d{4}/g) ?? [];
	const name = (russian ? plain(raw) : bare(raw)).replace(YEARS, ' ').replace(russian ? CREDIT : CREDIT_LATIN, '');
	if (/\d/.test(name)) return null;
	// In Latin letters an apostrophe can stand for the soft sign, "Il'ich".
	const words = (name.replace(/['’ʹ]/g, '').match(/\p{L}+(?:-\p{L}+)*/gu) ?? []).filter((word) => word !== 'фон' && word !== 'von');
	if (words.length < 2) return null;
	const found = list.filter(
		(entry) => years.every((year) => entry.dates.includes(year)) && fits(entry, words, russian ? cyrillicReader(entry) : latinReader(entry), years.length === 2),
	);
	return found.length === 1 ? found[0] : null;
}
