/**
 * Doubled consonant letters read as ONE consonant (Grayson 2012, pp. 225-231, PDF pp. 241-247, "Double Consonants").
 *
 * Grayson's first rule: "Doubled letters that represent consonants are more often read as a single consonant phoneme rather than
 * as a double or elongated consonant" (p. 225). His tables then sort the pairs by how reliably they double. This module reads as
 * single the pairs whose rule he states without leaning on the dictionary:
 *
 *   РР  always single within a word (p. 228): терраса /tʲɪ ˈrɑ sɑ/, территория /tʲɪ rʲi ˈto rʲi jɑ/.
 *   ВВ  single inside the word, double where the word begins (p. 228): раввин /rɑ ˈvʲin/, but ввоз /vːos/, ввиду /vʲːi ˈdu/.
 *   ББ  single and soft before и or е, double before а (p. 228): баббит /bɑ ˈbʲit/, роббер /ˈro bʲɪr/, but аббат /ɑ ˈbːɑt/.
 *       Not after the prefix об- (оббить): a prefix junction doubles (p. 249, exception 1).
 *   КК  single inside the word and at its end (p. 229): аккорд /ɑ ˈkort/, кокк /kok/, кокки /ˈko kʲi/. Doubled only in borrowed
 *       or specialized words: мокко /ˈmo kːʌ/, his one example, is kept double.
 *   ЛЛ  single inside the word and at its end (p. 229): баллон /bɑ ˈɫon/, миллион /mi lʲi ˈon/, голландцы /ɡɑ ˈɫɑn tsɨ/ (p. 243). Doubled in borrowed words only:
 *       his examples мулла /mu ˈɫːɑ/, эллинизм /ɪ lʲːi ˈɲizm/, and вилл [vʲiɫː] are kept double.
 *   ММ  single in most cases (p. 230): грамматика /ɡrɑ ˈmɑ tʲi kʌ/, грамм /ɡrɑm/, комментарий /kʌ mʲɪn ˈtɑ rʲij/. His
 *       doubled examples, сумма /ˈsu mːɑ/ and суммировать, are kept double, and симметрический, which he prints
 *       /sʲi mʲmʲi ˈtʲrʲi tʃʲɪ skɨj/ (p. 211).
 *   ПП  single (p. 230): оппозиция /ɑ pɑ ˈzʲi tsɨ jɪ/, аппетит /ɑ pʲɪ ˈtʲit/, групп /ɡrup/. A long [pː] after a stressed
 *       vowel (группа) is "a stylistic option"; the default is single.
 *   ФФ  single (p. 231): диффузия /dʲi ˈfu zʲi jɪ/, эффект /ɪ ˈfʲɛkt/. His doubled example диффамация is kept double.
 *
 * Two words Derwing and Priestly print with a soft doubled consonant (p. 80) now read one: гулливая (лл) and иррегулярно (рр).
 * Grayson's table rules here (AGENTS.md: Grayson is the foundation); tests/truth-set-palatalization.test.ts records the change.
 *
 * НН, СС, ТТ (pp. 231-234): Grayson sends the singer to a dictionary, so only the root words he prints single read single:
 * анналы, теннис, тонн; глиссандо, кассета, класс, ссора; атташе, либреттист (and русский, consonant-deletion.ts). ДД/ТД, ЖЖ/ЗЖ, ЗЗ/СЗ, and ГГ are "Always Doubled" (p. 227).
 *
 * The first letter of the pair is the silent one, so palatalization reads the second, as in русский (p. 233): the pair is
 * "palatalized, if the second ... is palatalized". The Cyrillic syllables are unchanged.
 *
 * WHEN IT FAILS: терраса, раввин, or аккорд prints two consonants; ввоз, аббат, мокко, or сумма prints one.
 * `tests/geminates.test.ts` pins every example word above.
 */
import type { SilentLetter } from './consonant-deletion';

interface GeminateRule {
  pair: string;
  page: string;
  /** Whether the pair at `at` reads single; absent means always. */
  single?: (word: string, at: number) => boolean;
}

const notInitial = (_w: string, at: number) => at > 0;
const outside = (stems: readonly string[]) => (w: string) => !stems.some((s) => w.startsWith(s));

const RULES: readonly GeminateRule[] = [
  { pair: 'рр', page: 'p. 228' },
  { pair: 'вв', page: 'p. 228', single: notInitial },
  { pair: 'бб', page: 'p. 228', single: (w, at) => 'иеё'.includes(w[at + 2] ?? '') && !w.startsWith('обб') },
  { pair: 'кк', page: 'p. 229', single: outside(['мокко']) },
  { pair: 'лл', page: 'p. 229', single: (w) => outside(['мулл', 'эллин'])(w) && w !== 'вилл' },
  { pair: 'мм', page: 'p. 230', single: outside(['сумм', 'симметр', 'гумми']) }, // гумми /ˈgum mʲi/ (p. 145)
  { pair: 'пп', page: 'p. 230' },
  { pair: 'фф', page: 'p. 231', single: outside(['диффам']) },
  // НН, СС, ТТ in a root: single or double by word, so only the words Grayson prints single (pp. 232-234). His doubled
  // prints stay double: ванна, тонне, длинный, ванн; касса, массив, этрусский, масс; гетто, Аттика, оттуда, оттиск.
  { pair: 'нн', page: 'p. 232', single: (w) => /^(аннал|теннис)/.test(w) || w === 'тонн' },
  { pair: 'сс', page: 'p. 233', single: (w, at) => /^(глиссанд|кассет|класс|ссор)/.test(w) && at === w.indexOf('сс') },
  { pair: 'тт', page: 'p. 234', single: (w) => /^(атташе|либреттист)/.test(w) },
];

/** The first letters of the doubled pairs this word reads as one consonant, by index, each with its page. */
export function singleGeminates(word: string): Array<[number, SilentLetter]> {
  const out: Array<[number, SilentLetter]> = [];
  for (const rule of RULES) {
    for (let at = word.indexOf(rule.pair); at !== -1; at = word.indexOf(rule.pair, at + 2)) {
      if (!rule.single || rule.single(word, at)) out.push([at, { cluster: rule.pair, page: rule.page, geminateSimplified: true, ...(rule.pair === 'сс' ? { rootSingle: true } : {}) }]);
    }
  }
  return out;
}
