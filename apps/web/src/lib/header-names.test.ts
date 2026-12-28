import { describe, expect, it } from 'vitest';
import { COMPOSERS, POETS } from './composers-poets';
import { personNamed } from './header-names';
import { onScoreIngested, savedScoreNames, scoreHeaderAsFields } from './metadata-provenance';

const composer = (raw: string) => personNamed(raw, COMPOSERS)?.latin ?? null;
const poet = (raw: string) => personNamed(raw, POETS)?.latin ?? null;

describe('a listed person named in Russian', () => {
	it('is found by every entry\'s own Cyrillic, in both orders', () => {
		for (const [list, find] of [[COMPOSERS, composer], [POETS, poet]] as const) {
			for (const e of list) {
				if (['Titov, Nikolai', 'Varlamov, Alexander'].includes(e.latin)) continue;
				const [surname, given] = e.cyrillic.split(', ');
				expect(find(e.cyrillic), e.cyrillic).toBe(e.latin);
				expect(find(`${given} ${surname}`), e.cyrillic).toBe(e.latin);
			}
		}
	});

	it.each([
		['П. И. Чайковский', 'Tchaikovsky, Pyotr'],
		['П.И.Чайковский', 'Tchaikovsky, Pyotr'],
		['ЧАЙКОВСКИЙ П. И.', 'Tchaikovsky, Pyotr'],
		['Пётр Ильич Чайковский (1840–1893)', 'Tchaikovsky, Pyotr'],
		['Петр Чайковский, 1840-1893', 'Tchaikovsky, Pyotr'],
		['Музыка П. Чайковского', 'Tchaikovsky, Pyotr'],
		['Муз. Петра Ильича Чайковского', 'Tchaikovsky, Pyotr'],
		['Н. А. Римский-Корсаков', 'Rimsky-Korsakov, Nikolai'],
		['Музыка Н. Римского-Корсакова', 'Rimsky-Korsakov, Nikolai'],
		['Н. Римскій-Корсаковъ', 'Rimsky-Korsakov, Nikolai'],
		['Ц. Кюи', 'Cui, César'],
		['А. Е. Варламов', 'Varlamov, Alexander'],
		['Н. А. Титов', 'Titov, Nikolai'],
		['Пётр Булахов', 'Bulakhov, Pyotr'],
	])('composer: %s', (raw, latin) => expect(composer(raw)).toBe(latin));

	it.each([
		['А. К. Толстой', 'Tolstoy, Alexei K.'],
		['Слова А. К. Толстого', 'Tolstoy, Alexei K.'],
		['Слова А. Пушкина', 'Pushkin, Alexander'],
		['Сл. Льва Мея', 'Mey, Lev'],
		['Стихи М. Цветаевой', 'Tsvetaeva, Marina'],
		['Слова Г. Галиной', 'Galina, Glafira'],
		['Слова А. Блока', 'Blok, Alexander'],
		['Слова Тараса Шевченко', 'Shevchenko, Taras'],
		['И. В. фон Гёте', 'Goethe, Johann Wolfgang'],
		['Е. Боратынский', 'Baratynsky, Yevgeny'],
	])('poet: %s', (raw, latin) => expect(poet(raw)).toBe(latin));
});

describe('a listed person named in Latin letters', () => {
	it('is found by every entry\'s own English and French, in both orders', () => {
		for (const [list, find] of [[COMPOSERS, composer], [POETS, poet]] as const) {
			for (const e of list) {
				if (['Titov, Nikolai', 'Varlamov, Alexander'].includes(e.latin)) continue;
				for (const form of [e.latin, e.french ?? e.latin]) {
					const [surname, given] = form.split(', ');
					expect(find(form), form).toBe(e.latin);
					expect(find(`${given} ${surname}`), form).toBe(e.latin);
				}
			}
		}
	});

	it.each([
		['P. I. Tchaikovsky', 'Tchaikovsky, Pyotr'],
		['P.I. TCHAIKOVSKY', 'Tchaikovsky, Pyotr'],
		['Tchaikovsky, P. I.', 'Tchaikovsky, Pyotr'],
		['Pyotr Ilyich Tchaikovsky (1840-1893)', 'Tchaikovsky, Pyotr'],
		['Peter Ilitch Tschaikowsky', 'Tchaikovsky, Pyotr'],
		["Petr Il'ich Chaykovskiy", 'Tchaikovsky, Pyotr'],
		['Music by P. Tchaikovsky', 'Tchaikovsky, Pyotr'],
		['Piotr Ilitch Tchaïkovski', 'Tchaikovsky, Pyotr'],
		['S. V. Rachmaninov', 'Rachmaninoff, Sergei'],
		['Sergey Rakhmaninov', 'Rachmaninoff, Sergei'],
		['N. A. Rimsky-Korsakov', 'Rimsky-Korsakov, Nikolai'],
		['Nikolay Andreyevich Rimsky-Korsakov', 'Rimsky-Korsakov, Nikolai'],
		['M. Musorgsky', 'Mussorgsky, Modest'],
		['C. Cui', 'Cui, César'],
		['Ts. A. Cui', 'Cui, César'],
		['A. E. Varlamov', 'Varlamov, Alexander'],
		['A. Varlamov (1801–1848)', 'Varlamov, Alexander'],
		['Pyotr Petrovich Bulakhov', 'Bulakhov, Pyotr'],
	])('composer: %s', (raw, latin) => expect(composer(raw)).toBe(latin));

	it.each([
		['A. K. Tolstoy', 'Tolstoy, Alexei K.'],
		['Aleksey Konstantinovich Tolstoy', 'Tolstoy, Alexei K.'],
		['Words by A. S. Pushkin', 'Pushkin, Alexander'],
		['Aleksandr Sergeyevich Pushkin', 'Pushkin, Alexander'],
		['M. Yu. Lermontov', 'Lermontov, Mikhail'],
		['F. I. Tyutchev', 'Tyutchev, Fyodor'],
		['Y. P. Polonsky', 'Polonsky, Yakov'],
		['E. A. Baratynsky', 'Baratynsky, Yevgeny'],
		['Johann Wolfgang von Goethe', 'Goethe, Johann Wolfgang'],
		['J. W. von Goethe', 'Goethe, Johann Wolfgang'],
		['H. Heine', 'Heine, Heinrich'],
	])('poet: %s', (raw, latin) => expect(poet(raw)).toBe(latin));
});

/** Each second name as French writes it. The pen names Bely and Galina have none; Goethe, Heine, and Shakespeare are not Russian. */
const FRENCH_SECOND: Record<string, string> = {
	Arenski: 'Stepanovitch', Balakirev: 'Alexeïevitch', Borodine: 'Porfirievitch', Boulakhov: 'Petrovitch', Dargomyjski: 'Sergueïevitch', Glazounov: 'Konstantinovitch',
	Glinka: 'Ivanovitch', Gretchaninov: 'Tikhonovitch', Gouriliov: 'Lvovitch', Kabalevski: 'Borissovitch', Medtner: 'Karlovitch', Moussorgski: 'Petrovitch',
	Prokofiev: 'Sergueïevitch', Rachmaninov: 'Vassilievitch', 'Rimski-Korsakov': 'Andreïevitch', Scriabine: 'Nikolaïevitch', Chostakovitch: 'Dmitrievitch',
	Sviridov: 'Vassilievitch', Taneïev: 'Ivanovitch', Tchaïkovski: 'Ilitch', Varlamov: 'Egorovitch', Verstovski: 'Nikolaïevitch', Apoukhtine: 'Nikolaïevitch',
	Balmont: 'Dmitrievitch', Baratynski: 'Abramovitch', Blok: 'Alexandrovitch', Brioussov: 'Iakovlevitch', Bounine: 'Alexeïevitch', Delwig: 'Antonovitch',
	Fet: 'Afanassievitch', Hippius: 'Nikolaïevna', Khomiakov: 'Stepanovitch', Koltsov: 'Vassilievitch', Lermontov: 'Iourievitch', Mandelstam: 'Emilievitch',
	Marchak: 'Iakovlevitch', Maïkov: 'Nikolaïevitch', Merejkovski: 'Sergueïevitch', Meï: 'Alexandrovitch', Nekrassov: 'Alexeïevitch', Plechtcheïev: 'Nikolaïevitch',
	Polonski: 'Petrovitch', Pouchkine: 'Sergueïevitch', Chevtchenko: 'Grigorievitch', Sologoub: 'Kouzmitch', Tolstoï: 'Konstantinovitch', Tsvetaïeva: 'Ivanovna',
	Tiouttchev: 'Ivanovitch', Essénine: 'Alexandrovitch', Joukovski: 'Andreïevitch',
};

describe('every person with a French form, as a French score can write them', () => {
	const people = [...COMPOSERS.map((e) => ({ e, find: composer })), ...POETS.map((e) => ({ e, find: poet }))].filter(({ e }) => e.french);
	it('covers all 52', () => {
		expect(people).toHaveLength(52);
		expect(people.filter(({ e }) => !FRENCH_SECOND[e.french!.split(', ')[0]]).map(({ e }) => e.latin)).toEqual(['Napravnik, Eduard', 'Bely, Andrei']);
	});
	it.each(people.map(({ e, find }) => [e.french!, e, find] as const))('%s', (french, e, find) => {
		const [surname, givenNames] = french.split(', ');
		const given = givenNames.split(' ')[0];
		const second = FRENCH_SECOND[surname];
		// A name that two people shared is known by its second name, or, for Boulakhov, by the whole first name.
		const shared = ['Tolstoï', 'Varlamov'].includes(surname);
		const initialAlone = shared || surname === 'Boulakhov' ? null : e.latin;
		expect(find(`${given} ${surname}`), 'whole').toBe(shared ? null : e.latin);
		expect(find(`${given[0]}. ${surname}`), 'initial').toBe(initialAlone);
		expect(find(`${given} ${surname} (${e.dates})`), 'with dates').toBe(e.latin);
		if (!second) return;
		expect(find(`${given} ${second} ${surname}`), 'both names').toBe(e.latin);
		expect(find(`${surname.toUpperCase()}, ${given} ${second}`), 'surname first').toBe(e.latin);
		expect(find(`${given[0]}. ${second[0]}. ${surname}`), 'both initials').toBe(surname === 'Boulakhov' ? null : e.latin);
	});
	it.each(['Musique de P. I. Tchaïkovski', 'Musique : Piotr Ilitch Tchaïkovski'])('%s', (raw) => expect(composer(raw)).toBe('Tchaikovsky, Pyotr'));
	it.each(['Paroles d’Alexandre Pouchkine', "Paroles d'A. S. Pouchkine", 'Poème de A. Pouchkine'])('%s', (raw) => expect(poet(raw)).toBe('Pushkin, Alexander'));
	it.each(['L. Tolstoï', 'Léon Tolstoï', 'A. Tolstoï', 'Alexis Tolstoï', 'Alexis Nikolaïevitch Tolstoï'])('leaves %s as it is', (raw) => expect(poet(raw)).toBeNull());
});

describe('a name in doubt stays as the score has it', () => {
	it.each([
		'Чайковский',
		'Б. Чайковский',
		'М. И. Чайковский',
		'П. И. Чайковский (1925–1996)',
		'А. С. Танеев',
		'А. Варламов',
		'Александр Варламов',
		'А. В. Варламов',
		'Н. Титов',
		'Н. С. Титов',
		'П. П. Булахов',
		'П. Булахов',
		'П. И. Чайковский, С. И. Танеев',
		'П. И. Чайковский, соч. 38',
		'П. И. Чайковский, обр. Иванова',
		'Народная песня',
	])('composer: %s', (raw) => expect(composer(raw)).toBeNull());

	it.each(['А. Толстой', 'Алексей Толстой', 'А. Н. Толстой', 'Л. Н. Толстой', 'И. Цветаева', 'Б. Н. Бугаев', 'Слова народные', 'Слова и музыка А. Пушкина'])(
		'poet: %s',
		(raw) => expect(poet(raw)).toBeNull(),
	);

	it.each([
		'Tchaikovsky',
		'B. Tchaikovsky',
		'Boris Tchaikovsky',
		'M. I. Tchaikovsky',
		'P. A. Tchaikovsky',
		'A. S. Taneyev',
		'A. Varlamov',
		'Alexander Vladimirovich Varlamov',
		'N. Titov',
		'N. S. Titov',
		'P. P. Bulakhov',
		'Pavel Bulakhov',
		'A. Varlamov (1904–1990)',
		'P. I. Tchaikovsky, arr. J. Smith',
		'P. I. Tchaikovsky, Op. 38',
		'P. I. Tchaikovsky / П. И. Чайковский',
		'Franz Schubert',
		'Traditional',
	])('composer in Latin letters: %s', (raw) => expect(composer(raw)).toBeNull());

	it.each(['A. Tolstoy', 'Alexei Tolstoy', 'A. N. Tolstoy', 'Aleksei Nikolayevich Tolstoy', 'Leo Tolstoy', 'L. N. Tolstoy', 'A. Foote', 'L. May', 'A. Black', 'I. Tsvetaeva'])(
		'poet in Latin letters: %s',
		(raw) => expect(poet(raw)).toBeNull(),
	);
});

const EMPTY = { title: '', composer: '', poet: '', translator: '', opus: '', transcriber: '' };

describe('the song\'s fields', () => {
	it('stores the dropdown\'s English form with dates (N.78), and tags it', () => {
		const next = onScoreIngested({ metadata: EMPTY, fromScore: new Set() }, { title: 'Средь шумного бала', composer: 'П. И. Чайковский', poet: 'А. К. Толстой' });
		expect(next.metadata).toEqual({ ...EMPTY, title: 'Средь шумного бала', composer: 'Pyotr Tchaikovsky (1840–1893)', poet: 'Alexei K. Tolstoy (1817–1875)' });
		expect([...next.fromScore]).toEqual(['title', 'composer', 'poet']);
	});

	it('knows a composer who wrote the words', () => {
		expect(scoreHeaderAsFields({ poet: 'М. П. Мусоргский' })).toEqual({ poet: 'Modest Mussorgsky (1839–1881)' });
	});

	it('mends a saved song\'s names where the score put them, and leaves typed ones', () => {
		const saved = { ...EMPTY, composer: 'П. И. Чайковский', poet: 'А. К. Толстой' };
		expect(savedScoreNames(saved, new Set(['composer']))).toEqual({ ...saved, composer: 'Pyotr Tchaikovsky (1840–1893)' });
	});
});
