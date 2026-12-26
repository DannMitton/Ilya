/**
 * The clusters read as one long hushing affricate (`src/long-clusters.ts`; Grayson 2012 p. 237, PDF p. 253): тш, дш, чш as
 * /tʃː/ and дж, тж as [dʒː], hard, with the length. Each of Grayson's single-word examples is pinned, read with stress marks and spaces
 * out. The vowel after the cluster is left to the rules (the engine prints [ɨ] after a hard hushing consonant; Grayson's examples
 * print [i]), so only the consonants are pinned. WHEN IT FAILS: the length is gone, ч is soft again in лучший, or джаз gains length.
 * Also pinned here: тц, дц as /tːs/ (p. 238), the t+sʲ junction of отсюда without a stray ʲ (p. 238), and word-initial а, о as [ɑ]
 * however far from the stress (p. 97), which these p. 237-238 examples show (отстоять /ɑt stɑ ˈjatʲ/).
 */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';

beforeAll(() => {
  setDictionary({
    'ветшать': { s: 1, l: 'ветшать' },
    'младший': { s: 0, l: 'младший' },
    'лучший': { s: 0, l: 'лучший' },
    'поджёг': { s: 1, l: 'поджечь' },
    'отжил': { s: 0, l: 'отжить' },
    'джаз': { s: 0, l: 'джаз' },
    'бесшумно': { s: 1, l: 'бесшумно' },
    'отца': { s: 1, l: 'отец' },
    'молодцы': { s: 2, l: 'молодец' },
    'отцветать': { s: 2, l: 'отцветать' },
    'сердце': { s: 0, l: 'сердце' },
    'отсюда': { s: 1, l: 'отсюда' },
    'адвокат': { s: 2, l: 'адвокат' },
    'оборона': { s: 2, l: 'оборона' },
    'отстоять': { s: 2, l: 'отстоять' },
    'отцом': { s: 1, l: 'отец' },
    'огород': { s: 2, l: 'огород' },
    'мужчина': { s: 1, l: 'мужчина' },
    'арпеджио': { s: 1, l: 'арпеджио' },
  });
});

const ipa = (w: string) => transcribeWord(w).ipa.replace(/[ˈ ]/g, '');

describe('тш, дш, чш read /tʃː/; дж, тж read [dʒː] (p. 237)', () => {
  it.each([
    ['ветшать', 'vʲɪtʃːɑtʲ'],
    ['младший', 'mɫɑtʃː'],
    ['лучший', 'ɫutʃː'],
    ['поджёг', 'pɑdʒːok'],
    ['отжил', 'odʒː'],
  ])('%s has the long affricate, hard', (w, expected) => {
    expect(ipa(w)).toContain(expected);
    expect(ipa(w)).not.toMatch(/tʃʲ/);
  });

  it('джаз, a loanword, keeps one short affricate where the word begins', () => {
    expect(ipa('джаз')).toMatch(/^dʒɑ/);
  });

  it('the сш merger of p. 236 is unchanged', () => {
    expect(ipa('бесшумно')).toContain('ʃːum');
  });
});

describe('тц, дц read /tːs/; тс, дс stay two sounds (p. 238)', () => {
  it.each([
    ['отца', 'ɑtːsɑ'],
    ['молодцы', 'ɫɑtːsɨ'],
  ])('%s has one long [tːs]', (w, expected) => {
    expect(ipa(w)).toContain(expected);
  });

  it('отцветать, the цвет derivative, reads soft and long: /tʲːsʲ/', () => {
    expect(ipa('отцветать')).toContain('ɑtʲːsʲvʲ');
  });

  it('сердце keeps its silent д: ц alone, no length (p. 242)', () => {
    expect(ipa('сердце')).toBe('sʲɛrtsɨ');
  });

  it('отсюда reads [t] then [sʲ], with no ʲ left over', () => {
    expect(transcribeWord('отсюда').ipa).not.toMatch(/(^|[ˈ ])ʲ/);
    expect(ipa('отсюда')).toContain('sʲu');
  });
});

describe('word-initial а, о read [ɑ] however far from the stress (p. 97)', () => {
  it.each([
    ['адвокат', /^ɑdvɑ/],
    ['оборона', /^ɑbɑ/],
    ['отстоять', /^ɑtstɑ/],
  ])('%s begins with [ɑ], not [ʌ]', (w, expected) => {
    expect(ipa(w)).toMatch(expected);
  });
});

/** The IPA syllables, spaced, with a stress mark before the stressed one. */
const syllables = (w: string) => transcribeWord(w).syllables.map((x) => (x.isStressed ? 'ˈ' : '') + x.ipa).join(' ');

describe('a long cluster opens the syllable of the vowel after it (desk, 2026-12-14)', () => {
  it.each([
    ['отца', 'ɑ ˈtːsɑ'], ['отцом', 'ɑ ˈtːsom'], ['молодцы', 'mʌ ɫɑ ˈtːsɨ'], ['поджёг', 'pɑ ˈdʒːo'], ['младший', 'ˈmɫɑ tʃː'],
    ['лучший', 'ˈɫu tʃː'], ['мужчина', 'mu ˈʃʲʃʲi'], ['бесшумно', 'bʲɪ ˈʃːum'],
  ])('%s prints %s', (w, expected) => {
    expect(syllables(w)).toContain(expected);
  });

  it('арпеджио keeps one short [dʒ]: no prefix before the ж (p. 351)', () => {
    expect(ipa('арпеджио')).not.toContain('dʒː');
  });
});

describe('word-initial о two syllables before the stress (p. 97)', () => {
  it('огород prints ɑ ɡɑ ˈrot', () => {
    expect(transcribeWord('огород').ipa.replace(/ˈ/g, '')).toBe('ɑɡɑrot');
    expect(syllables('огород')).toBe('ɑ ɡɑ ˈrod');
  });
});
