/**
 * Grayson's common exceptions that the rules alone misread (`src/common-exceptions.ts`; Grayson 2012, p. 288, PDF p. 304), and the
 * derivatives of что (p. 240, PDF p. 256). Each word is pinned to the form Grayson prints, read with stress marks and spaces out:
 * ангел /ˈɑɲ ɡʲɪɫ/, ага /ɑ ˈhɑ/, сейчас /si ˈtʃʲɑs/, танцевать /tʌn tsɑ ˈvɑtʲ/. If one of them prints the rules' reading again,
 * the override stopped reaching it; if a word outside the stems changes, a match widened. The stress entries are a fixture.
 */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';
import { angelSoftNIndex, commonExceptionVowel, tantsevatEIndex } from '../src/common-exceptions';

beforeAll(() => {
  setDictionary({
    'ангел': { s: 0, l: 'ангел' },
    'ангелы': { s: 0, l: 'ангел' },
    'ангельский': { s: 0, l: 'ангельский' },
    'архангел': { s: 1, l: 'архангел' },
    'евангелие': { s: 1, l: 'евангелие' },
    'ага': { s: 1, l: 'ага' },
    'сейчас': { s: 1, l: 'сейчас' },
    'сей': { s: 0, l: 'сей' },
    'танцевать': { s: 2, l: 'танцевать' },
    'танцевала': { s: 2, l: 'танцевать' },
    'станцевать': { s: 2, l: 'станцевать' },
    'танец': { s: 0, l: 'танец' },
    'что-то': { s: 0, l: 'что-то' },
    'чтото': { s: 0, l: 'что-то' },
    'что-нибудь': { s: 0, l: 'что-нибудь' },
    'нечто': { s: 0, l: 'нечто' },
  });
});

const ipa = (w: string) => transcribeWord(w).ipa.replace(/[ˈ ]/g, '');

describe("Grayson's common exceptions, p. 288", () => {
  it.each([
    ['ангел', 'ɑɲɡʲɪɫ'],
    ['ага', 'ɑhɑ'],
    ['сейчас', 'sitʃʲɑs'],
    ['танцевать', 'tʌntsɑvɑtʲ'],
  ])('%s reads as Grayson prints it', (w, expected) => {
    expect(ipa(w)).toBe(expected);
  });

  it('ангел softens its н in every form and derivative: ангелы, ангельский, архангел', () => {
    for (const w of ['ангелы', 'ангельский', 'архангел']) expect(ipa(w), w).toMatch(/ɑɲɡʲ/);
  });

  it('евангелие is not ангел: its н stays to the rules', () => {
    expect(angelSoftNIndex('евангелие')).toBe(-1);
    expect(ipa('евангелие')).not.toMatch(/ɲ/);
  });

  it('танцевать derivatives take [ɑ] for the unstressed е after ц, and танец keeps its stressed е', () => {
    for (const w of ['танцевала', 'станцевать']) expect(ipa(w), w).toMatch(/tsɑv/);
    expect(tantsevatEIndex('танец')).toBe(-1);
  });

  it('сей keeps the rules: only сейчас is the exception', () => {
    expect(ipa('сей')).toMatch(/^sʲ/);
    expect(commonExceptionVowel('сей', 1)).toBeNull();
  });

  it("сейчас logs its й as unread by tradition, its с as hard, and its е as Grayson's [i]", () => {
    const log = transcribeWord('сейчас').transcriptionLog;
    const j = log.find((e) => e.char === 'й');
    expect(j?.ipa).toBe('');
    expect(j?.features.silentByTradition).toBe(true);
    expect(log.find((e) => e.char === 'с')?.features.palReason).toBe('lexical-hard');
    expect(log.find((e) => e.char === 'е')?.features.exception).toBe('seychas');
  });

  it("ага logs its г as [h]", () => {
    const g = transcribeWord('ага').transcriptionLog.find((e) => e.char === 'г');
    expect(g?.ipa).toBe('h');
    expect(g?.features.agaAspirate).toBe(true);
  });
});

describe('the derivatives of что, p. 240', () => {
  it.each(['что-то', 'чтото', 'что-нибудь'])('%s reads чт as [ʃt]', (w) => {
    expect(ipa(w)).toMatch(/^ʃt/);
  });

  it('нечто, Grayson\'s one exception, keeps [tʃʲt]', () => {
    expect(ipa('нечто')).toMatch(/tʃʲt/);
  });
});
