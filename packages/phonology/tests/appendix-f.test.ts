/**
 * Loanwords read as Grayson prints them in Appendix F (`src/appendix-f.ts`; Grayson 2012 pp. 344-353, PDF pp. 360-369): a hard
 * consonant before ⟨е⟩, a full [ɛ] or [o] away from the stress, no [j] after a vowel, and a doubled pair printed as one consonant.
 * Each row is read against Grayson's own IPA, stress marks and spaces out. The rows that still differ are listed with the reason.
 * WHEN IT FAILS: a listed loanword prints a soft consonant before ⟨е⟩ (кафе [fʲɛ]), a reduced vowel (анданте [tʲɪ]), a [j] after
 * a vowel (поэтесса), or two consonants for a pair Grayson prints single (антенна); or a word outside the list changes.
 */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';
import { APPENDIX_F, isAppendixFWord, readRow } from '../src/appendix-f';

const VOWELS = 'аеёиоуыэюя';
const IPA_VOWELS = 'ɑaɛeiɪɨouʌ';

/** The stressed vowel, counted from 0, from the one Grayson marks (vowels pair from the end, as in readRow). */
function stressOf(word: string, ipa: string): number {
  const count = [...word].filter((c) => VOWELS.includes(c)).length;
  const chars = [...ipa.replace(/ /g, '')];
  const marks: boolean[] = [];
  let next = false;
  for (const ch of chars) {
    if (ch === 'ˈ') next = true;
    if (IPA_VOWELS.includes(ch)) { marks.push(next); next = false; }
  }
  const k = marks.indexOf(true);
  return k < 0 ? 0 : k + count - marks.length;
}

const rows = APPENDIX_F.filter(([w]) => !w.endsWith('-') && w !== 'метр').map(([w, ipa, page]) => [w.replace(/-/g, ''), ipa, page] as const);
beforeAll(() => setDictionary(Object.fromEntries(rows.map(([w, ipa]) => [w, { s: stressOf(w, ipa), l: w }]))));

const flat = (s: string) => s.normalize('NFC').replace(/[ˈˌ ‿]/g, '').replace(/ɡ/g, 'g');

/**
 * Rows that still differ from Grayson's print, and why. None of these is the loanword reading itself: each is a rule the whole
 * engine applies, or a printing this lane does not adopt.
 */
const FINAL_A = 'a final unstressed vowel: the engine sings it [ɑ] in every word (роза [zɑ]), Grayson prints [ʌ] or [ɪ]';
const I_REDUCTION = 'unstressed ⟨и⟩, ⟨е⟩ after a soft consonant: the engine prints [i] where Grayson prints [ɪ], in every word';
const HUSHING = 'after ⟨ж⟩, ⟨ч⟩: the engine prints [ɨ] after ж and [tʃʲ] with its ʲ, in every word';
const KNOWN: Record<string, string> = {
  'анестезия': FINAL_A, 'дульцинея': FINAL_A, 'мадера': FINAL_A, 'хабанера': FINAL_A,
  'бельведер': I_REDUCTION, 'бижутерия': I_REDUCTION, 'геликоптер': I_REDUCTION, 'претенциозный': I_REDUCTION,
  'аутентичный': HUSHING, 'арпеджио': HUSHING, 'сольфеджио': HUSHING, 'каприччио': HUSHING, 'каприччо': HUSHING,
  'интермеццо': 'Grayson prints /mjɛ/ and one [ts]; the row does not pair letter for letter, so only its vowels apply',
  'палаццо': 'Grayson prints [tːs]; the engine prints [ts ts]; the row does not pair letter for letter',
  'мадемуазель': 'Grayson does not sound the first ⟨е⟩ (/mʌd mu/); the engine reads it',
  'интернационал': 'Grayson prints a secondary stress (/ˌnɑ/) and [ʌ] after it; the engine has no secondary stress here',
  'мейстерзингер': 'Grayson prints ⟨ей⟩ as [i] with no [j]; the engine keeps the [j]',
  'глиссандо': 'Grayson prints /gʲlʲ/ (p. 233); a velar stays hard before a soft л under the ruled limits (option B, Dann 2026-12-18): a print against them, logged for the author',
  'поэтесса': 'Grayson prints /pɑ/ before the vowel ⟨э⟩, and [ʌ] at the end; the engine prints [pʌ] and [ɑ]',
  'реквием': 'Grayson softens [k] before the soft [vʲ] (/kʲvʲ/); the engine has no such softening',
  'секретер': 'Grayson softens [k] before the soft [rʲ] (/kʲrʲɪ/); the engine has no such softening',
  'фортепьяно': 'Grayson prints /pʲɑ/ with no [j] after ⟨ь⟩; the engine prints [pʲj]',
};

describe('Appendix F rows read as Grayson prints them (pp. 346-352)', () => {
  it.each(rows.filter(([w]) => !(w in KNOWN)))('%s', (w, ipa) => {
    expect(flat(transcribeWord(w).ipa)).toBe(flat(ipa));
  });
});

describe('what the table sets', () => {
  it('leaves метр soft: the unit (сто метров) is the common sense; Grayson glosses only "poetic meter" (p. 348)', () => {
    expect(isAppendixFWord('метр', null)).toBe(false);
  });

  it('keeps the consonant before ⟨е⟩ hard, and leaves words outside the list alone', () => {
    expect(readRow('кафе', 'kɑ ˈfɛ').hard.has(2)).toBe(true);
    expect(isAppendixFWord('кафе', null)).toBe(true);
    expect(isAppendixFWord('тема', null)).toBe(false);
  });

  it('reads a doubled pair printed as one consonant with its first letter silent (антенна /ɑn ˈtɛ nɑ/)', () => {
    expect([...readRow('антенна', 'ɑn ˈtɛ nɑ').silent]).toEqual([4]);
  });

  it('reads ɲ as a soft н, not a hard one (теннис /ˈtɛ ɲis/)', () => {
    expect(readRow('теннис', 'ˈtɛ ɲis').hard.has(3)).toBe(false);
  });

  it('every known difference names a row of the table', () => {
    for (const w of Object.keys(KNOWN)) expect(rows.some(([r]) => r === w)).toBe(true);
  });
});
