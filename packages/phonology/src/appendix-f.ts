/**
 * Grayson's lexicon of loanwords (2012, Appendix F, "Lexicon of Some Pronunciation Exceptions to Orthography", pp. 344-352,
 * PDF pp. 360-368). "The transcriptions in this section reflect lyric diction, not speech pronunciation" (p. 344). Two lists:
 *
 *   е = /ɛ/ not /jɛ/ or [jɪ] (pp. 346-351): the consonant before ⟨е⟩ stays hard (кафе /kɑ ˈfɛ/, темп /tɛmp/), the ⟨е⟩ keeps its
 *     full [ɛ] away from the stress (анданте /ɑn ˈdɑn tɛ/), and an ⟨е⟩ after a vowel takes no [j] (поэтесса /pɑ ɛ ˈtɛ sʌ/).
 *   Unstressed о = /o/ not /ɑ/ or [ʌ] (pp. 351-352): радио /ˈrɑ dʲi o/, боа /bo ˈɑ/.
 *
 * DANN RULED (2026-12-14 21:45 UTC): the printed reading follows Grayson, and the word card names the alternative (sung, not speech).
 *
 * The list is Grayson's printed IPA, typed from the page images (lane 157), one row per word: [word, IPA, page]. What each ⟨е⟩ and
 * ⟨о⟩ does is READ from that IPA: the Cyrillic vowels and the IPA vowels pair one to one, in order (every row but мадемуазель,
 * whose first ⟨е⟩ Grayson does not sound, /mʌd mu ɑ ˈzɛlʲ/: there the vowels pair from the end).
 *   - an ⟨е⟩ after a consonant whose IPA has no ʲ: that consonant stays hard (`appendixFHard`);
 *   - an ⟨е⟩ printed [ɛ] or [e] after a hard consonant, away from the stress, or with no [j]: the vowel is Grayson's
 *     (`appendixFVowel`), and `appendixFNoGlide` drops the [j] after a vowel, ⟨ь⟩, or at the start;
 *   - an unstressed ⟨о⟩ printed [o], or an unstressed ⟨э⟩ printed [ɛ]: the vowel is Grayson's.
 * The consonants are read from the IPA too, where letters and sounds pair (`consonantsOf`; all rows but интермеццо, мадемуазель,
 * палаццо): a consonant Grayson prints without ʲ stays hard (дерби /ˈdɛr bʲi/, антисептик /ɑn tʲi ˈsɛp tʲik/), and a doubled
 * pair he prints as one consonant reads as one (антенна /ɑn ˈtɛ nɑ/, шоссе /ʃɑ ˈsɛ/), its first letter silent.
 * Other letters are left to the rules. A form of a listed word (модели, отеля) takes its lemma's readings for the letters it shares
 * with it, by dictionary lemma, as `lexical-r.ts` does. The prefixes деци- and нео- and Grayson's "plus derivatives" are NOT
 * extended to other words: нео- is easily confused with не- + о- (неоконченный, p. 351, note).
 *
 * WHEN IT FAILS: кафе prints [fʲ], анданте ends in [ɪ], поэтесса has a [j], or радио ends in [ʌ]. `tests/appendix-f.test.ts` pins
 * every row against the IPA below.
 */
import { MODERN_VOWEL_LETTERS } from '@ilya/dictionary';
import { lemmasOf, type LemmaLookup } from './lexical-palatalization';

/** Grayson's rows: word, his IPA, page. */
export const APPENDIX_F: ReadonlyArray<readonly [string, string, number]> = [
  ['абитуриент', 'ɑ bʲi tu rʲi ˈɛnt', 346],
  ['абсент', 'ɑp ˈsɛnt', 346],
  ['абсентеист', 'ɑp sɛn tɛ ˈist', 346],
  ['адаптер', 'ɑ ˈdɑp tɛr', 346],
  ['адекватный', 'ɑ dɛ ˈkvɑt nɨj', 346],
  ['адепт', 'ɑ ˈdɛpt', 346],
  ['адюльтер', 'ɑ dʲulʲ ˈtɛr', 346],
  ['альтернатива', 'ɑlʲ tɛr nɑ ˈtʲi vɑ', 346],
  ['амбре', 'ɑm ˈbrɛ', 346],
  ['анданте', 'ɑn ˈdɑn tɛ', 346],
  ['анестезия', 'ɑ nɛ stɛ ˈzʲi jɪ', 346],
  ['аннексия', 'ɑn ˈnɛk sʲi jɪ', 346],
  ['антенна', 'ɑn ˈtɛ nɑ', 346],
  ['антисептик', 'ɑn tʲi ˈsɛp tʲik', 346],
  ['антитеза', 'ɑn tʲi ˈtɛ zɑ', 346],
  ['антре', 'ɑn ˈtrɛ', 346],
  ['ариетта', 'ɑ rʲi ˈɛ tɑ', 346],
  ['астероид', 'ɑ stɛ ˈro it', 346],
  ['атеизм', 'ɑ tɛ ˈizm', 346],
  ['ателье', 'ɑ tɛ ˈlʲɛ', 346],
  ['аудиенция', 'ɑ u dʲi ˈɛn tsɨ jɪ', 346],
  ['аутентичный', 'ɑ u tɛn ˈtʲi tʃnɨj', 346],
  ['аутсайдер', 'ɑ u ˈtsɑj dɛr', 346],
  ['багатель', 'bʌ ɡɑ ˈtɛlʲ', 346],
  ['баронесса', 'bʌ rɑ ˈnɛ sɑ', 346],
  ['бельведер', 'bʲilʲ vʲɪ ˈdɛr', 346],
  ['бельканто', 'bɛlʲ ˈkɑn to', 347],
  ['бижутерия', 'bʲi ʒu ˈtɛ rʲɪ jɪ', 347],
  ['бизнес', 'ˈbʲiz nɛs', 347],
  ['бутерброд', 'bu tɛr ˈbrot', 347],
  ['вендетта', 'vʲɪn ˈdɛ tɑ', 347],
  ['вольтер', 'vɑlʲ ˈtɛr', 347],
  ['геликоптер', 'ɡʲɪ lʲi kɑp ˈtɛr', 347],
  ['генезис', 'ˈɡʲɛ nɛ zʲis', 347],
  ['грейпфрут', 'ɡrɛjp ˈfrut', 347],
  ['гротеск', 'ɡrɑ ˈtɛsk', 347],
  ['гульден', 'ˈɡulʲ dɛn', 347],
  ['деградация', 'dɛ ɡrɑ ˈdɑ tsɨ jɪ', 347],
  ['деизм', 'dɛ ˈizm', 347],
  ['дерби', 'ˈdɛr bʲi', 347],
  ['дервиш', 'ˈdɛr vʲiʃ', 347],
  ['детектор', 'dɛ ˈtɛ ktʌr', 347],
  ['деформация', 'dɛ fɑr ˈmɑ tsɨ jɪ', 347],
  ['деци-', 'dɛ tsɨ', 347],
  ['додекафония', 'dʌ dɛ kɑ ˈfo ɲi jɪ', 347],
  ['дрифтер', 'ˈdrʲif tɛr', 347],
  ['дульцинея', 'dulʲ tsɨ ˈnɛ jɪ', 347],
  ['зеро', 'zɛ ˈro', 347],
  ['изабелла', 'i zɑ ˈbɛ ɫɑ', 347],
  ['индекс', 'ˈin dɛks', 347],
  ['инженю', 'in ʒɛ ˈɲu', 348],
  ['интервал', 'in tɛr ˈvɑɫ', 348],
  ['интерлюдия', 'in tɛr ˈlʲu dʲi jɪ', 348],
  ['интермеццо', 'in tɛr ˈmjɛ tsʌ', 348],
  ['интернационал', 'in tɛr ˌnɑ tsɨ ʌ ˈnɑɫ', 348],
  ['интерьер', 'in tɛ ˈrʲɛr', 348],
  ['кабаре', 'kʌ bɑ ˈrɛ', 348],
  ['каденция', 'kɑ ˈdɛn tsɨ jɪ', 348],
  ['кафе', 'kɑ ˈfɛ', 348],
  ['капелла', 'kɑ ˈpɛ ɫɑ', 348],
  ['кодекс', 'ˈko dɛks', 348],
  ['коктейль', 'kɑk ˈtɛjlʲ', 348],
  ['констебль', 'kɑn ˈstɛblʲ', 348],
  ['кордебалет', 'kʌr dɛ bɑ ˈlʲɛt', 348],
  ['кузен', 'ku ˈzɛn', 348],
  ['купе', 'ku ˈpɛ', 348],
  ['мадемуазель', 'mʌd mu ɑ ˈzɛlʲ', 348],
  ['мадера', 'mɑ ˈdɛ rʌ', 348],
  ['мейстерзингер', 'mʲi stɛr ˈzin ɡʲɪr', 348],
  ['метр', 'mɛtr', 348],
  ['мизерере', 'mʲi zɛ ˈrɛ rɛ', 348],
  ['миннезингер', 'mʲi nɛ ˈzin ɡʲɪr', 348],
  ['модель', 'mɑ ˈdɛlʲ', 348],
  ['модерато', 'mʌ dɛ ˈrɑ to', 348],
  ['модерн', 'mɑ ˈdɛrn', 348],
  ['монотеизм', 'mʌ nʌ tɛ ˈizm', 348],
  ['нео-', 'nɛ o', 349],
  ['нонсенс', 'ˈnon sɛns', 349],
  ['одеон', 'ɑ dɛ ˈon', 349],
  ['отель', 'o ˈtɛlʲ', 349],
  ['падре', 'ˈpɑ drɛ', 349],
  ['пантеон', 'pʌn tɛ ˈon', 349],
  ['партер', 'pɑr ˈtɛr', 349],
  ['пастель', 'pɑ ˈstɛlʲ', 349],
  ['пастернак', 'pʌ stɛr ˈnɑk', 349],
  ['патетика', 'pɑ ˈtɛ tʲi kʌ', 349],
  ['портмоне', 'pʌrt mɑ ˈnɛ', 349],
  ['потенциал', 'pʌ tɛn tsɨ ˈɑɫ', 349],
  ['поэтесса', 'pɑ ɛ ˈtɛ sʌ', 349],
  ['престо', 'ˈprɛ sto', 349],
  ['претенциозный', 'prʲɪ tɛn tsɨ ˈoz nɨj', 349],
  ['продюсер', 'prɑ ˈdʲu sɛr', 349],
  ['протеже', 'prʌ tɛ ˈʒɛ', 349],
  ['регби', 'ˈrɛɡ bʲi', 349],
  ['резюме', 'rʲi zʲu ˈmɛ', 349],
  ['реквием', 'ˈrɛ kʲvʲi ɛm', 349],
  ['ритурнель', 'rʲi tur ˈnɛlʲ', 349],
  ['свитер', 'ˈsvʲi tɛr', 349],
  ['секретер', 'sʲi kʲrʲɪ ˈtɛr', 349],
  ['сентенция', 'sɛn ˈtɛn tsɨ jɪ', 349],
  ['сентиментальный', 'sɛn tʲi mʲɪn ˈtɑlʲ nɨj', 349],
  ['септима', 'ˈsɛp tʲi mʌ', 349],
  ['сет', 'sɛt', 350],
  ['сеттер', 'ˈsɛ tɛr', 350],
  ['сонет', 'sɑ ˈnɛt', 350],
  ['солитер', 'sʌ lʲi ˈtɛr', 350],
  ['состенуто', 'so stɛ ˈnu to', 350],
  ['спондей', 'spɑn ˈdɛj', 350],
  ['тарантелла', 'tʌ rɑn ˈtɛ ɫɑ', 350],
  ['теизм', 'tɛ ˈizm', 350],
  ['тембр', 'ˈtɛm br', 350],
  ['темп', 'tɛmp', 350],
  ['тенденция', 'tɛn ˈdɛn tsɨ jɪ', 350],
  ['теннис', 'ˈtɛ ɲis', 350],
  ['теология', 'tɛ ɑ ˈɫo ɡʲi jɪ', 350],
  ['терракота', 'tɛ rɑ ˈko tɑ', 350],
  ['терцет', 'tɛr ˈtsɛt', 350],
  ['терция', 'ˈtɛr tsɨ jɪ', 350],
  ['теситура', 'tɛ sʲi ˈtu rɑ', 350],
  ['тест', 'tɛst', 350],
  ['тет-а-тет', 'tɛ tɑ ˈtɛt', 350],
  ['тоннель', 'tɑ ˈnɛlʲ', 350],
  ['тремоло', 'ˈtrɛ mo lo', 350],
  ['филодендрон', 'fʲi ɫɑ ˈdɛn drʌn', 350],
  ['фламенко', 'fɫɑ ˈmɛn ko', 350],
  ['форель', 'fɑ ˈrɛlʲ', 350],
  ['форте', 'ˈfor tɛ', 350],
  ['фортепьяно', 'fʌr tɛ ˈpʲɑ nʌ', 350],
  ['хабанера', 'xʌ bɑ ˈnɛ rʌ', 351],
  ['цитадель', 'tsɨ tɑ ˈdɛlʲ', 351],
  ['шимпанзе', 'ʃɨm pɑn ˈzɛ', 351],
  ['шоссе', 'ʃɑ ˈsɛ', 351],
  ['штемпель', 'ˈʃtɛm pʲilʲ', 351],
  ['эдельвейс', 'ɛ dɛlʲ ˈvʲejs', 351],
  ['эдем', 'ɛ ˈdɛm', 351],
  ['энергия', 'ɛ ˈnɛr ɡʲi jɪ', 351],
  ['эстет', 'ɛ ˈstɛt', 351],
  ['эссе', 'ɛ ˈsɛ', 351],
  ['юмореска', 'ju mɑ ˈrɛ skɑ', 351],
  ['арпеджио', 'ɑr ˈpʲɛ dʒi o', 351],
  ['арпеджо', 'ɑr ˈpʲɛ dʒo', 351],
  ['боа', 'bo ˈɑ', 351],
  ['бомонд', 'bo ˈmont', 351],
  ['бонвиван', 'bon vʲi ˈvɑn', 351],
  ['бонмо', 'bon ˈmo', 351],
  ['бонтон', 'bon ˈton', 352],
  ['каприччио', 'kɑ ˈprʲi tʃi o', 352],
  ['каприччо', 'kɑ ˈprʲi tʃo', 352],
  ['мажордом', 'mʌ ʒor ˈdom', 352],
  ['палаццо', 'pɑ ˈɫɑ tːso', 352],
  ['патио', 'ˈpɑ tʲi o', 352],
  ['радио', 'ˈrɑ dʲi o', 352],
  ['сольфеджио', 'sɑlʲ ˈfʲɛ dʒi o', 352],
  ['сольфеджо', 'sɑlʲ ˈfʲɛ dʒo', 352],
  ['фолио', 'ˈfo lʲi o', 352],
  ['фортиссимо', 'fɑr ˈtʲi sʲi mo', 352],
  // Ch. 3's examples of the same rule (p. 99): "not /kʌn sɑ ˈmʲɛ/", "not /kɑ ˈkɑ ʌ/".
  ['консоме', 'kon so ˈmɛ', 99],
  ['какао', 'kɑ ˈkɑ o', 99],
  // p. 233, the geminate list: глиссандо keeps its final [o] and reads one [s].
  ['глиссандо', 'ɡʲlʲi ˈsɑn do', 233],
];

const CY_VOWELS = MODERN_VOWEL_LETTERS;
const IPA_VOWELS = 'ɑaɛeiɪɨouʌ';

interface Reading {
  /** Indices of consonant letters that stay hard before an ⟨е⟩. */
  hard: Set<number>;
  /** Vowel letter index -> Grayson's vowel. */
  vowel: Map<number, string>;
  /** Indices of ⟨е⟩ with no [j]. */
  noGlide: Set<number>;
  /** First letters of doubled pairs Grayson prints as one consonant (антенна /ɑn ˈtɛ nɑ/). */
  silent: Set<number>;
  /** ⟨л⟩ Grayson prints as a plain [l], neither [ɫ] nor [lʲ] (тремоло /ˈtrɛ mo lo/, p. 350). */
  plainL?: Set<number>;
}

/** Grayson's IPA as units: a vowel, or a consonant with its ʲ and ː (ts, tʃ, dʒ as one). */
function ipaUnits(ipa: string): string[] {
  const s = [...ipa].filter((c) => c !== ' ' && c !== 'ˈ' && c !== 'ˌ');
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let tok = s[i];
    if ((tok === 't' || tok === 'd') && 'sʃʒ'.includes(s[i + 1] ?? '-')) tok += s[++i];
    i++;
    while (i < s.length && (s[i] === 'ʲ' || s[i] === 'ː')) tok += s[i++];
    out.push(tok);
  }
  return out;
}

/** Letters whose hardness Grayson's print can set: not the always-soft ч, щ, й, nor ⟨л⟩ unless printed [ɫ]. */
const CAN_HARDEN = 'бвгдзкмнпрстфх';

/**
 * Pairs the word's consonant letters with Grayson's consonants, left to right, and returns the hard ones and the doubled pairs he
 * prints single. An iotated vowel may bring a [j]; ⟨дж⟩, ⟨тс⟩, ⟨дс⟩ may be one affricate; ⟨й⟩ may be silent (мейстерзингер /mʲi/).
 * Null where the two do not pair (интермеццо, мадемуазель, палаццо): the row then sets only what its vowels show.
 */
function consonantsOf(word: string, ipa: string): { hard: number[]; silent: number[]; plainL: number[] } | null {
  const b = ipaUnits(ipa);
  const hard: number[] = [];
  const silent: number[] = [];
  const plainL: number[] = [];
  let k = 0;
  for (let i = 0; i < word.length; ) {
    const c = word[i];
    if (c === 'ь' || c === 'ъ') { i++; continue; }
    if (k >= b.length) return null;
    let t = b[k];
    if (CY_VOWELS.includes(c)) {
      if ('еёюя'.includes(c) && (i === 0 || (CY_VOWELS + 'ьъ').includes(word[i - 1])) && t === 'j') t = b[++k] ?? '';
      if (!IPA_VOWELS.includes(t[0] ?? '-')) return null;
      i++; k++; continue;
    }
    if (c === 'й') { if (t === 'j') k++; i++; continue; }
    if (IPA_VOWELS.includes(t[0])) return null;
    if (['дж', 'тс', 'дс'].includes(word.slice(i, i + 2)) && ['dʒ', 'ts', 'dʒː'].includes(t)) { i += 2; k++; continue; }
    const doubled = word[i + 1] === c;
    if (doubled) {
      const next = b[k + 1] ?? '';
      if (next && !IPA_VOWELS.includes(next[0]) && next[0] === t[0] && !t.includes('ː')) k += 2;
      else { silent.push(i); k++; }
    } else k++;
    const at = doubled ? i + 1 : i;
    if (CAN_HARDEN.includes(c) && !t.includes('ʲ') && t[0] !== 'ɲ') hard.push(at); // ɲ is a soft н (теннис /ˈtɛ ɲis/)
    if (c === 'л' && t === 'ɫ') hard.push(at);
    if (c === 'л' && t === 'l') plainL.push(at);
    i += doubled ? 2 : 1;
  }
  return k === b.length ? { hard, silent, plainL } : null;
}

/** What Grayson's IPA says each ⟨е⟩ and ⟨о⟩ of the row does. Exported for the tests. */
export function readRow(word: string, ipa: string): Reading {
  const r: Reading = { hard: new Set(), vowel: new Map(), noGlide: new Set(), silent: new Set(), plainL: new Set() };
  const cy = [...word.replace(/-/g, '')];
  const consonants = consonantsOf(word.replace(/-/g, ''), ipa);
  for (const i of consonants?.hard ?? []) r.hard.add(i);
  for (const i of consonants?.silent ?? []) r.silent.add(i);
  for (const i of consonants?.plainL ?? []) r.plainL!.add(i);
  const letters = cy.map((c, i) => [i, c] as const).filter(([, c]) => CY_VOWELS.includes(c));
  const ipaChars = [...ipa.replace(/ /g, '')];
  const vowels: Array<{ v: string; prev: string; stressed: boolean }> = [];
  let stressNext = false;
  ipaChars.forEach((ch, k) => {
    if (ch === 'ˈ') stressNext = true;
    if (!IPA_VOWELS.includes(ch)) return;
    let j = k - 1;
    while (j >= 0 && (ipaChars[j] === 'ˈ' || ipaChars[j] === 'ˌ')) j--;
    vowels.push({ v: ch, prev: j >= 0 ? ipaChars[j] : '', stressed: stressNext });
    stressNext = false;
  });
  const pairs = letters.slice(letters.length - vowels.length).map((l, k) => [l, vowels[k]] as const);
  for (const [[i, c], { v, prev, stressed }] of pairs) {
    const before = cy[i - 1];
    const afterVowelOrSign = i === 0 || CY_VOWELS.includes(before) || before === 'ь' || before === 'ъ';
    if (c === 'е') {
      const hard = !afterVowelOrSign && prev !== 'ʲ' && prev !== 'j';
      if (hard) r.hard.add(i - 1);
      if (afterVowelOrSign && prev !== 'j') r.noGlide.add(i);
      // a stressed [ɛ] after a soft consonant too: its next consonant is hard by this row (генезис /ˈɡʲɛ nɛ zʲis/)
      if ((v === 'ɛ' || v === 'e') && (hard || !stressed || r.noGlide.has(i) || v === 'ɛ')) r.vowel.set(i, v);
    } else if (c === 'о' && !stressed && v === 'o') {
      r.vowel.set(i, 'o');
    } else if (c === 'э' && !stressed && (v === 'ɛ' || v === 'e')) {
      r.vowel.set(i, v); // эссе /ɛ ˈsɛ/, поэтесса /pɑ ɛ ˈtɛ sʌ/: the unstressed ⟨э⟩ keeps its full [ɛ]
    }
  }
  return r;
}

/**
 * Rows the engine does not read. каденция used to wait here (p. 284 against p. 348); RULED (Dann, 2026-12-14): Appendix F stands
 * for it and the other -ция rows (lexical-palatalization.ts). метр: Grayson glosses it "poetic meter" only (p. 348), hard [mɛtr];
 * the far commoner метр, the unit (сто метров), is soft [mʲetr], and the spelling cannot tell the two apart. The soft reading stays.
 */
const DEFERS_TO_OTHER_PAGE: ReadonlySet<string> = new Set(['метр']);

let table: Map<string, Reading> | null = null;
function readings(): Map<string, Reading> {
  if (!table) table = new Map(APPENDIX_F.filter(([w]) => !w.endsWith('-') && !DEFERS_TO_OTHER_PAGE.has(w)).map(([w, ipa]) => [w.replace(/-/g, ''), readRow(w, ipa)]));
  return table;
}

/** The row's reading for this word; for a form of a listed lemma, only the letters the form shares with the lemma. */
function readingFor(word: string, lookup: LemmaLookup | null): Reading | null {
  const w = word.toLowerCase();
  const own = readings().get(w);
  if (own) return own;
  const lemma = lemmasOf(lookup).map((l) => l.toLowerCase()).find((l) => readings().has(l));
  if (!lemma) return null;
  const row = readings().get(lemma)!;
  const shared = (i: number) => w.slice(0, i + 1) === lemma.slice(0, i + 1);
  return {
    hard: new Set([...row.hard].filter((i) => shared(i + 1))),
    vowel: new Map([...row.vowel].filter(([i]) => shared(i))),
    noGlide: new Set([...row.noGlide].filter((i) => shared(i))),
    silent: new Set([...row.silent].filter((i) => shared(i + 1))),
    plainL: new Set([...(row.plainL ?? [])].filter((i) => shared(i + 1))),
  };
}

/** The ⟨л⟩ letters a loanword reads as a plain [l] (тремоло, p. 350; ruled for тремоло by Dann). */
export function appendixFPlainL(word: string, lookup: LemmaLookup | null): number[] {
  return [...(readingFor(word, lookup)?.plainL ?? [])];
}

/** Consonants that stay hard before a loanword's ⟨е⟩ (palReason `loanword-hard`). */
export function appendixFHard(word: string, lookup: LemmaLookup | null): number[] {
  return [...(readingFor(word, lookup)?.hard ?? [])];
}

/** The word's silent letters, with a loanword's doubled pairs that Grayson prints single (p. 346ff.) added. */
export function appendixFSilent<T>(word: string, lookup: LemmaLookup | null, silent: Map<number, T>, make: () => NoInfer<T>): Map<number, T> {
  for (const i of readingFor(word, lookup)?.silent ?? []) if (!silent.has(i) && !silent.has(i + 1)) silent.set(i, make());
  return silent;
}

/** Grayson's vowel for this letter of a loanword, or null. */
export function appendixFVowel(word: string, charIndex: number, lookup: LemmaLookup | null): string | null {
  return readingFor(word, lookup)?.vowel.get(charIndex) ?? null;
}

/** True where a loanword's ⟨е⟩ takes no [j] (поэтесса, ателье). */
export function appendixFNoGlide(word: string, charIndex: number, lookup: LemmaLookup | null): boolean {
  return readingFor(word, lookup)?.noGlide.has(charIndex) ?? false;
}

/** True for a word, or a form of one, on Grayson's list: the word card's loanword line. */
export function isAppendixFWord(word: string, lookup: LemmaLookup | null): boolean {
  return readingFor(word, lookup) !== null;
}
