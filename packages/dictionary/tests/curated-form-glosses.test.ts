/**
 * Lane 155, step 2: exact-form gloss corrections. A key matches only its own
 * form, never other forms through their lemma, and a singer's homograph choice
 * sets it aside.
 */
import { describe, it, expect } from 'vitest';
import { formatGlossWithSource, CURATED_FORM_GLOSSES, CURATED_GLOSSES } from '../src';

const dog = { en: 'bitch', fr: 'chienne' };

describe('CURATED_FORM_GLOSSES', () => {
  it('prints the reviewed gloss for the exact form, in both languages', () => {
    expect(formatGlossWithSource(dog, 'noun', 'сук', 'сук', 'en').text).toBe('bough, branch');
    expect(formatGlossWithSource(dog, 'noun', 'сук', 'сук', 'fr').text).toBe('branche');
    expect(formatGlossWithSource({ en: 'guilt', fr: 'culpabilité, faute' }, 'noun', 'вино', 'Вина', 'fr').text).toBe('vin');
  });

  it('never reaches another form through its lemma', () => {
    expect(formatGlossWithSource(dog, 'noun', 'сук', 'суки', 'en').text).toBe('bitch');
    expect(formatGlossWithSource(dog, 'noun', 'сук', 'суки', 'fr').text).toBe('chienne');
  });

  it('steps aside when the caller says the singer chose the reading', () => {
    expect(formatGlossWithSource(dog, 'noun', 'сук', 'сук', 'en', false).text).toBe('bitch');
  });

  it('is never machine-marked', () => {
    expect(formatGlossWithSource({ en: 'x', fr: 'y', t: 1 } as any, 'noun', '', 'поле', 'fr').machine).toBe(false);
  });

  it('keeps every gloss within the page column and apart from CURATED_GLOSSES', () => {
    for (const [k, g] of CURATED_FORM_GLOSSES) {
      expect(k).toBe(k.toLowerCase());
      expect(g.en.length, k).toBeLessThanOrEqual(20);
      expect(g.fr.length, k).toBeLessThanOrEqual(20);
      expect(g.en.trim() && g.fr.trim(), k).toBeTruthy();
      expect(CURATED_GLOSSES.has(k), k).toBe(false);
    }
  });

  it('holds the hyphenated pairs under the letters the page keeps (lane 186)', () => {
    expect(formatGlossWithSource('', '', '', 'МатьЗемля', 'en').text).toBe('mother earth');
    expect(formatGlossWithSource('', '', '', 'баюбаю', 'fr').text).toBe('dodo');
  });
});
