import { describe, expect, it } from 'vitest';
import { COMPOSERS, POETS } from './composers-poets';
import { personNamedInCyrillic } from './cyrillic-names';
import { onScoreIngested, savedScoreNames, scoreHeaderAsFields } from './metadata-provenance';

const composer = (raw: string) => personNamedInCyrillic(raw, COMPOSERS)?.latin ?? null;
const poet = (raw: string) => personNamedInCyrillic(raw, POETS)?.latin ?? null;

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

	it('leaves Latin names to the match that was there', () => {
		expect(composer('P. I. Tchaikovsky')).toBeNull();
	});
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
