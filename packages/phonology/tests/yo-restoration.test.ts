/**
 * Lane 160: an е-spelling with unknown stress (−1) yields to its ё-spelling.
 * Entries are copied from data/dictionary.83709634-*.json (fields s, l only).
 * The real-dictionary pins live in apps/web/src/lib/yo-restoration.test.ts.
 */
import { setDictionary } from '@ilya/dictionary';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraysonEngine } from '../src/index';
import { findYoSpelling, isStresslessEntry, yieldsToYo } from '../src/yo-restoration';
import { YO_ALTERNATIVE_SPELLINGS } from '../src/yo-alternative-spellings';

const DICT: Record<string, { s: number; l: string }> = {
  еще: { s: -1, l: 'еще' }, ещё: { s: 1, l: 'ещё' },
  черный: { s: -1, l: 'черный' }, чёрный: { s: 0, l: 'чёрный' },
  береза: { s: -1, l: 'береза' }, берёза: { s: 1, l: 'берёза' },
  // True homographs: both spellings carry a stress, so the е reading stays.
  все: { s: 0, l: 'весь' }, всё: { s: 0, l: 'весь' },
  небо: { s: 0, l: 'небо' }, нёбо: { s: 0, l: 'нёбо' },
  // A stressless е-entry with no ё-spelling stays as it is.
  сережка: { s: -1, l: 'сережка' },
  // A stressless ё-spelling is no improvement.
  ведомый: { s: -1, l: 'ведомый' }, вёдомый: { s: -1, l: 'вёдомый' },
};

beforeAll(() => setDictionary(DICT));
afterAll(() => setDictionary({}));

describe('isStresslessEntry', () => {
  it('is true only for a single entry with stress −1', () => {
    expect(isStresslessEntry({ s: -1 })).toBe(true);
    expect(isStresslessEntry({ stress: -1 })).toBe(true);
    expect(isStresslessEntry({ s: 0 })).toBe(false);
    expect(isStresslessEntry([{ s: -1 }])).toBe(false);
    expect(isStresslessEntry(undefined)).toBe(false);
  });
});

describe('yieldsToYo: Wiktionary alternative spellings', () => {
  it('a word Wiktionary marks only as a dotless spelling yields, whatever its stress', () => {
    expect(yieldsToYo('мед', { s: 0, l: 'мед' })).toBe(true);
    expect(yieldsToYo('шел', { s: 0, l: 'шел' })).toBe(true);
  });
  it('a form whose lemma is so marked yields', () => {
    expect(yieldsToYo('шелковые', { s: 1, l: 'шелковый' })).toBe(true);
  });
  it('real words stay: все, небо, слезы, ведро, берет', () => {
    expect(yieldsToYo('все', { s: 0, l: 'весь' })).toBe(false);
    expect(yieldsToYo('небо', { s: 0, l: 'небо' })).toBe(false);
    expect(yieldsToYo('слезы', { s: 1, l: 'слеза' })).toBe(false);
    expect(yieldsToYo('ведро', { s: 1, l: 'ведро' })).toBe(false);
    expect(yieldsToYo('берет', { s: 1, l: 'берет' })).toBe(false);
  });
  it('the generated list holds 679 words and leaves out се ("behold")', () => {
    expect(YO_ALTERNATIVE_SPELLINGS.size).toBe(679);
    expect(YO_ALTERNATIVE_SPELLINGS.has('се')).toBe(false);
    for (const w of YO_ALTERNATIVE_SPELLINGS) expect(w).not.toMatch(/ё/);
  });
});

describe('findYoSpelling', () => {
  it('finds the first listed spelling with one е as ё', () => {
    expect(findYoSpelling('береза', (w) => DICT[w])).toBe('берёза');
    expect(findYoSpelling('сережка', (w) => DICT[w])).toBeNull();
  });
  it('skips a stressless candidate when asked', () => {
    expect(findYoSpelling('ведомый', (w) => DICT[w], true)).toBeNull();
    expect(findYoSpelling('ведомый', (w) => DICT[w])).toBe('вёдомый');
  });
});

describe('lookupStress prefers the ё-spelling over a stressless е-entry', () => {
  it.each([['еще', 'ещё', 1], ['черный', 'чёрный', 0], ['береза', 'берёза', 1]])('%s → %s', (e, yo, s) => {
    const r = GraysonEngine.lookupStress(e)!;
    expect(r.source).toBe('yo-restored');
    expect(r.canonicalForm).toBe(yo);
    expect(r.originalInput).toBe(e);
    expect(r.stress).toBe(s);
  });
  it.each([['все', 0], ['всё', 0], ['небо', 0], ['нёбо', 0]])('%s keeps its own entry', (w, s) => {
    const r = GraysonEngine.lookupStress(w)!;
    expect(r.source).toBe('dictionary');
    expect(r.canonicalForm).toBe(w);
    expect(r.stress).toBe(s);
  });
  it('keeps a stressless е-entry when no stressed ё-spelling exists', () => {
    expect(GraysonEngine.lookupStress('сережка')!.source).toBe('dictionary');
    expect(GraysonEngine.lookupStress('ведомый')!.source).toBe('dictionary');
  });
  it('still restores a word the dictionary lacks in its е-spelling', () => {
    setDictionary({ ёлка: { s: 0, l: 'ель' } });
    expect(GraysonEngine.lookupStress('елка')!.canonicalForm).toBe('ёлка');
    setDictionary(DICT);
  });
});
