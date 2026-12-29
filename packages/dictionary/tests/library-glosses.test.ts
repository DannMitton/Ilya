/**
 * Lane 187: the meaning a headword opens on. One reviewed gloss per headword, for every form that has no meaning of
 * its own. Evidence for each word: docs/sessions/table-lane-187-opening-meanings_r1_2026-12-24.md.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { formatGlossWithSource, setDictionary, CURATED_GLOSSES } from '../src';
import { truncateGloss } from '../src/gloss';
import { CURATED_FORM_GLOSSES } from '../src/curated-form-glosses';
import { LIBRARY_GLOSSES } from '../src/library-glosses';
import { nameInLatinLetters } from '../src/name-glosses';

const entry = (en: string, fr: string, p: string, l: string) => ({ s: 0, p, l, g: { en, fr } }) as any;
const page = (e: any, word: string, lang: 'en' | 'fr', curated = true) => formatGlossWithSource(e.g, e.l, word, lang, curated);

const caress = entry('caress, endearment', 'belette', 'noun', 'ласка');
const cloud = entry('rain cloud; dark,…', 'nuage de pluie,…', 'noun', 'туча');
const deaf = entry('deaf', 'sourd', 'adj', 'глухой');
const stand = entry('to stand', 'se mettre à,…', 'verb', 'стать');

describe('LIBRARY_GLOSSES', () => {
  beforeAll(() => setDictionary({ ласка: caress, туча: cloud, стать: stand, глухой: deaf } as any));

  it('speaks for the headword and its forms, in both languages', () => {
    expect(page(caress, 'ласка', 'fr').text).toBe('caresse');
    expect(page(caress, 'ласкою', 'fr').text).toBe('caresse');
    expect(page(cloud, 'тучами', 'en').text).toBe('cloud, storm cloud');
    expect(page(stand, 'стал', 'en').text).toBe('to become, to begin');
    expect(page(stand, 'стал', 'fr').text).toBe('devenir, se mettre à');
  });

  it('speaks for a form whose own gloss is only a grammar label, or missing', () => {
    expect(page(entry('comparative degree of ти́хий', '', 'adj', 'тихий'), 'тише', 'en').text).toBe('quiet, still');
    expect(formatGlossWithSource('', 'туча', 'тучею', 'fr').text).toBe('nuage, nuée');
  });

  it('leaves a form its own meaning: another word, or a derived one', () => {
    expect(page(entry('build', 'stature', 'noun', 'стать'), 'статью', 'en').text).toBe('build');
    expect(page(entry('diminutive of струя́: trickle', 'filet', 'noun', 'струя'), 'струйка', 'en').text).toBe('trickle');
  });

  it('lets the exact-form glosses come first', () => {
    expect(page(entry('wicked, evil,…', 'mal', 'adj', 'злой'), 'зло', 'en').text).toBe('evil');
    expect(page(cloud, 'тучка', 'fr').text).toBe('petit nuage');
    expect(page(entry('theme, subject,…', 'thème, sujet', 'noun', 'тема'), 'тем', 'en').text).toBe('that');
    expect(page(entry('to eat', 'variante de если', 'verb', 'есть'), 'ели', 'fr').text).toBe('sapin');
  });

  it('speaks for one of two readings with the same letters: забега́ть, never за́бегать', () => {
    const start = entry('to start running', 'passer en courant,…', 'verb', 'забегать');
    const dropIn = entry('to get [with в (v, + accusative) or на (na, + accusative) ‘somewhere’] by running or as if by running', '', 'verb', 'забегать');
    const form = entry('plural past indicative imperfective of забега\u0301ть (zabegátʹ)', '', 'verb', 'забегать');
    expect(page(start, 'забегать', 'en', false).text).toBe('to start running');
    for (const [e, word] of [[dropIn, 'забегать'], [form, 'забегали']] as const) {
      expect(page(e, word, 'en', false).text).toBe('to run in, drop in');
      expect(page(e, word, 'fr', false).text).toBe('entrer en courant');
    }
  });

  it('keeps the circled T on French that is a machine translation', () => {
    expect(page(deaf, 'глухом', 'fr')).toEqual({ text: 'sourd, reculé', machine: true });
    expect(page(caress, 'ласки', 'fr').machine).toBe(false);
  });

  it('keeps every gloss within the page column, and no key in two lists with two meanings', () => {
    for (const [k, g] of LIBRARY_GLOSSES) {
      expect(k).toBe(k.toLowerCase());
      for (const text of [g.en, g.fr]) {
        expect(text, k).toBe(text.trim());
        expect(text.length, k).toBeGreaterThan(0);
        expect(text.length, `${k} ${text}`).toBeLessThanOrEqual(20);
      }
      expect(CURATED_GLOSSES.has(k), k).toBe(false);
      // «биться» the word is also filed under бить, so it needs both rows, and they must agree.
      const form = CURATED_FORM_GLOSSES.get(k);
      if (form) expect([form.en, form.fr], k).toEqual([g.en, g.fr]);
    }
  });
});

describe('a gloss cut to the page column stops at a whole sense', () => {
  it.each([
    ['news, piece of…', 'news'],
    ['to kiss, to give a…', 'to kiss'],
    ['lune, satellite de…', 'lune'],
    ['cordial, qui a du…', 'cordial'],
    ['alors, en ce temps-là', 'alors'],
    ['to dare, to make bold', 'to dare'],
  ])('%s', (full, printed) => expect(truncateGloss(full)).toBe(printed));

  it('keeps a whole sense that ends on a small word, and one long sense with nothing before it', () => {
    expect(truncateGloss('why, what for')).toBe('why, what for');
    expect(truncateGloss('to visit, to call on')).toBe('to visit, to call on');
    expect(truncateGloss('the sound of talking')).toBe('the sound of talking');
    expect(truncateGloss('to stare in an admiring fashion')).toBe('to stare in an');
  });

  it('clears the space and the bracket the source left behind', () => {
    expect(truncateGloss('to come , to arrive')).toBe('to come, to arrive');
    expect(truncateGloss('sotto voce )')).toBe('sotto voce');
  });
});

describe('meanings that lost their bracketed object', () => {
  const embrace = entry('to come , to…', 'entourer, envelopper', 'verb', 'объять');
  beforeAll(() => setDictionary({ объять: embrace } as any));

  it('«объять» and its forms open on the embrace, in both languages', () => {
    for (const word of ['объять', 'обойми', 'объятый', 'обоймёт']) {
      expect(page(embrace, word, 'en').text).toBe('to embrace, to seize');
      expect(page(embrace, word, 'fr').text).toBe('étreindre, saisir');
    }
  });

  it('prints a sense once where the cut made it read twice', () => {
    expect(truncateGloss('to rush, to rush around, to run/drive around', 5)).toBe('to rush');
    expect(truncateGloss('couronne, couronne…', 5)).toBe('couronne');
    expect(truncateGloss('frequently, often', 5)).toBe('frequently, often');
  });

  it('leaves out a last sense cut after "usually"', () => {
    expect(truncateGloss('icon, usually referring to images', 5)).toBe('icon');
  });

  it('gives за́мок its French, and leaves замо́к to the dictionary when the singer moves the stress', () => {
    const lock = entry('lock', 'serrure', 'noun', 'замок');
    expect(page(lock, 'замке', 'fr').text).toBe('château');
    expect(page(lock, 'замке', 'fr', false).text).toBe('serrure');
  });
});

describe('names', () => {
  it('a name prints as itself, in the reader’s letters', () => {
    const natasha = entry('a diminutive of…', 'Natacha', 'name', 'Наташа');
    const zarema = entry('a female given…', 'prénom féminin', 'name', 'Зарема');
    setDictionary({ наташа: natasha, зарема: zarema } as any);
    expect([page(natasha, 'Наташа', 'en').text, page(natasha, 'Наташа', 'fr').text]).toEqual(['Natasha', 'Natacha']);
    expect([page(zarema, 'Зарема', 'en').text, page(zarema, 'Зарема', 'fr').text]).toEqual(['Zarema', 'Zarema']);
  });
  it('a common noun that is a diminutive keeps the dictionary’s text', () => {
    expect(page(entry('a diminutive form', 'petite table', 'noun', 'столик'), 'столик', 'en').text).not.toBe('Stolik');
  });
  it.each([
    ['Алексей', 'Aleksey', 'Alekseï'], ['Сергей', 'Sergey', 'Sergueï'], ['Юрий', 'Yury', 'Iouri'], ['Екатерина', 'Yekaterina', 'Ekaterina'],
    ['Наталья', 'Natalya', 'Natalia'], ['Ксения', 'Xenia', 'Xenia'], ['Фёдор', 'Fyodor', 'Fiodor'], ['Соловьёв', 'Solovyov', 'Soloviov'],
  ])('%s', (name, en, fr) => {
    expect([nameInLatinLetters(name, 'en'), nameInLatinLetters(name, 'fr')]).toEqual([en, fr]);
  });
});

describe('an everyday word with another meaning in the poems', () => {
  it.each([
    ['месяц', 'month', 'mois', 'month, moon', 'mois, lune'], ['доля', 'part, portion, share', 'part', 'part, fate', 'part, destin'],
    ['чистый', 'clean, tidy', 'propre, pur', 'clean, pure', 'propre, pur'], ['образ', 'shape, form', 'figure, forme', 'shape, image', 'forme, image'],
    ['нога', 'leg', 'jambe', 'leg, foot', 'jambe, pied'],
  ])('«%s» prints both, the everyday one first', (word, enBefore, frBefore, en, fr) => {
    const e = entry(enBefore, frBefore, 'noun', word);
    expect([page(e, word, 'en').text, page(e, word, 'fr').text]).toEqual([en, fr]);
  });
});

describe('meanings read in the poems of batch 5 (26 December 2026)', () => {
  it.each([
    ['часовой', 'часовой', 'sentry', 'sentinelle'],
    ['боле', 'бола', 'more', 'plus, davantage'],
    ['горючих', 'горючее', 'bitter, burning', 'amer, brûlant'],
    ['спою', 'спеть', 'to sing', 'chanter'],
    ['волненье', 'волнение', 'agitation, emotion', 'émoi, agitation'],
    ['биться', 'бить', 'to beat, to fight', 'battre, se battre'],
    ['родимый', 'родить', 'native, dear', 'natal, cher'],
    ['усопший', 'усопнуть', 'deceased', 'défunt'],
    ['как', null, 'like, how', 'comme, comment'],
  ])('%s', (word, lemma, en, fr) => {
    const entry = { en: 'the dictionary’s own', fr: 'celui du dictionnaire' };
    expect(formatGlossWithSource(entry, lemma, word, 'en').text).toBe(en);
    expect(formatGlossWithSource(entry, lemma, word, 'fr').text).toBe(fr);
  });
});

describe('a form that is a word of its own keeps its meaning, though it is filed under the headword', () => {
  it.each([['роды', 'род', 'childbirth', 'naissance'], ['закрытый', 'закрыть', 'closed', 'fermé, clos'], ['чашка', 'чаша', 'cup', 'tasse']])('%s', (word, lemma, en, fr) => {
    expect([page(entry(en, fr, 'noun', lemma), word, 'en').text, page(entry(en, fr, 'noun', lemma), word, 'fr').text]).toEqual([en, fr]);
    expect(page(entry(en, fr, 'noun', lemma), lemma, 'fr').text).toBe(LIBRARY_GLOSSES.get(lemma)!.fr);
  });
});
