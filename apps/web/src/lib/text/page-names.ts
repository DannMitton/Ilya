/**
 * page-names.ts: the composer, poet, and title that a page names about its poem, for PIECE (Dann, 2026-12-25: "I wonder if Latin composer
 * information can be harvested for the PIECE metadata entry?").
 *
 * Two witnesses. A lieder.net page says who is who: its author stands by the poem, and its composers under "Musical settings", each as
 * "by Name (dates)". On any other text, only the people Ilya already lists (`composers-poets.ts`) are known, by surname and first name.
 * A poem's author is never taken for its composer. What is stored is the dropdown's own English form, as everywhere (N.78).
 */
import { COMPOSERS, POETS, formatForPaper, type PersonEntry } from '$lib/composers-poets';

export interface PageNames {
	title: string;
	composers: string[];
	poets: string[];
}

/** A text that names more people than this is a list of them, and speaks of no one song. */
const TOO_MANY = 6;

/** Other Latin spellings in use, beside each entry's English and French ones. */
const ALSO: Record<string, string[]> = {
	'Cui, César': ['Kyui'],
	'Gretchaninov, Alexander': ['Grechaninov', 'Gretchaninoff'],
	'Gurilev, Alexander': ['Gurilyov'],
	'Medtner, Nikolai': ['Metner'],
	'Mussorgsky, Modest': ['Musorgsky', 'Moussorgsky'],
	'Prokofiev, Sergei': ['Prokofieff'],
	'Rachmaninoff, Sergei': ['Rachmaninov', 'Rakhmaninov'],
	'Scriabin, Alexander': ['Skryabin'],
	'Taneyev, Sergei': ['Taneev'],
	'Tchaikovsky, Pyotr': ['Chaikovsky', 'Tschaikowsky'],
	'Baratynsky, Yevgeny': ['Boratynsky'],
	'Bryusov, Valery': ['Briusov'],
	'Gippius, Zinaida': ['Hippius'],
	'Maykov, Apollon': ['Maikov'],
	'Mey, Lev': ['Mei'],
	'Pleshcheyev, Alexei': ['Pleshcheev'],
	'Rathaus, Daniil': ['Ratgauz'],
	'Tolstoy, Alexei K.': ['Tolstoi'],
	'Tyutchev, Fyodor': ['Tiutchev'],
	'Yesenin, Sergei': ['Esenin'],
};

const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** The first letters a first name can open with: «Евгений» is Yevgeny, Evgeny, and Ievgueni. */
const OPENS: Record<string, string> = { Е: 'eyi', Ц: 'ct', Я: 'yij', И: 'ij', Г: 'gh', У: 'wu', Ф: 'ft', К: 'kc', В: 'vw', Э: 'e', М: 'm', П: 'p' };

interface Known {
	entry: PersonEntry;
	surnames: Set<string>;
	initials: string;
}
const knownOf = (entry: PersonEntry): Known => {
	const forms = [entry.latin, entry.french ?? entry.latin, entry.cyrillic].map((f) => f.split(', '));
	const given = forms[2][1];
	return {
		entry,
		surnames: new Set([...forms.map((f) => f[0]), ...(ALSO[entry.latin] ?? [])].map(plain)),
		initials: plain(given[0]) + plain(forms[0][1][0]) + plain(forms[1][1][0]) + (OPENS[given[0]] ?? ''),
	};
};
const KNOWN = { composer: COMPOSERS.map(knownOf), poet: POETS.map(knownOf) };

/** The listed person this line names: the surname, and a first name or an initial beside it. */
function personsIn(line: string, list: Known[]): PersonEntry[] {
	const words = plain(line).match(/\p{L}+(?:-\p{L}+)*/gu) ?? [];
	return list
		.filter(({ entry, surnames, initials }) =>
			words.some((word, i) => {
				if (!surnames.has(word)) return false;
				// "Lev Nikolayevich Tolstoy" and "Aleksei Nikolayevich Tolstoy" are other men.
				if (entry.latin === 'Tolstoy, Alexei K.' && !words.some((w) => /^(k|к|konstantinovi\w*|константинович\p{L}*)$/u.test(w))) return false;
				return [i - 1, i - 2, i - 3, i + 1].some((at) => words[at] !== undefined && initials.includes(words[at][0]) && !/^(by|and|of|in)$/.test(words[at]));
			}),
		)
		.map((k) => k.entry);
}

/** "by Name (1889 - 1966)": the listed person, or the name and dates as the page has them. */
function signedIn(line: string, list: Known[]): string[] {
	const signed = /^\W*by\s+([^(),"“”]+?)\s*\(((?:b\.\s*)?\d{4}(?:\s*[-–]\s*(?:\d{4})?)?)\)/i.exec(line);
	if (!signed) return [];
	const listed = personsIn(signed[1], list);
	if (listed.length > 0) return listed.map(formatForPaper);
	return [`${signed[1].trim()} (${signed[2].replace(/\s*[-–]\s*/, '–')})`];
}

const SETTINGS = /^\W*musical settings\b/i;
const AFTER_SETTINGS = /^\W*(available translations|settings in other languages|researcher for|other authorship)/i;
const WORDS_BY = /^\W*(by|text|words|poem|poet|lyrics|слова|стихи|текст|автор)\b|^\W*(слова|стихи|текст|автор)/i;

export function namesOnPage(text: string): PageNames {
	const lines = text.split('\n').filter((l) => l.trim() !== '');
	const one = (names: string[]): string[] => ([...new Set(names)].length > TOO_MANY ? [] : [...new Set(names)]);
	const settings = lines.findIndex((l) => SETTINGS.test(l));
	if (settings >= 0) {
		const end = lines.findIndex((l, i) => i > settings && AFTER_SETTINGS.test(l));
		const language = lines.findIndex((l) => /^\W*language:/i.test(l));
		const title = language > 0 ? lines[language - 1].trim() : '';
		return {
			title: /\p{Script=Cyrillic}/u.test(title) && title.length <= 80 ? title : '',
			composers: one(lines.slice(settings, end < 0 ? undefined : end).flatMap((l) => signedIn(l, KNOWN.composer))),
			// The page's first signature is the text's author. Those under it can be a translator's, or an earlier poet's.
			poets: lines.slice(0, settings).map((l) => signedIn(l, KNOWN.poet)).find((n) => n.length > 0) ?? [],
		};
	}
	const named = (list: Known[], skip?: RegExp) => one(lines.filter((l) => l.length <= 160 && !skip?.test(l)).flatMap((l) => personsIn(l, list)).map(formatForPaper));
	return { title: '', composers: named(KNOWN.composer, WORDS_BY), poets: named(KNOWN.poet) };
}
