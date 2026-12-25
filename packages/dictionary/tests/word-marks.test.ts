import { describe, expect, it } from 'vitest';
import { endsInMark, isMark, stripDashes, stripMarks, TRAILING_MARKS } from '../src/word-marks';

describe('the marks around a word (N.204, entry 2)', () => {
  it('takes off every quotation mark, the ellipsis, and the brackets', () => {
    for (const w of ['«ночь»', '\u201Eночь\u201C', '\u201Cночь\u201D', '"ночь"', "'ночь'", '\u2018ночь\u2019', 'ночь\u2026', '(ночь),', 'ночь —']) expect(stripMarks(w).trim(), w).toBe('ночь');
  });

  it('keeps the hyphen of «кто-то» and the apostrophe of «д’Артаньян»', () => {
    expect(stripMarks('кто-то,')).toBe('кто-то');
    expect(stripMarks('д\u2019Артаньян')).toBe('д\u2019Артаньян');
    expect(stripDashes('кто-то')).toBe('ктото');
  });

  it('knows a mark from a letter, and an end of phrase from a joining hyphen', () => {
    expect(['.', '«', '\u2019', '-', '—'].every(isMark)).toBe(true);
    expect(isMark('ё') || isMark('')).toBe(false);
    expect([endsInMark('ночь\u201D'), endsInMark('ночь»'), endsInMark('велит-'), endsInMark('ночь')]).toEqual([true, true, false, false]);
  });

  it('reads the punctuation that closes a word, and leaves the guillemet on it', () => {
    expect('ночь!\u2026'.match(TRAILING_MARKS)?.[0]).toBe('!\u2026');
    expect('велит-'.match(TRAILING_MARKS)?.[0]).toBe('-');
    expect('ночь»'.match(TRAILING_MARKS)).toBeNull();
  });
});
