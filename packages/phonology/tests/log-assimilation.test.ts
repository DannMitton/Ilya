/**
 * The log follows the word through voicing (`src/log-assimilation.ts`, lane 202): each letter's sound is the one the IPA carries at
 * that letter's own place, also where the syllable holds the same sound twice.
 */
import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '../src/index';

const read = (word: string, stress: number) => {
  const r = GraysonEngine.transcribe(word, stress, false, null);
  return { log: r.transcriptionLog, card: r.transcriptionLog.map((e) => e.ipa ?? '').join(''), line: r.syllables.map((s) => s.ipa).join('') };
};

describe('the log follows the word through voicing', () => {
  it.each([['сгустится', 1], ['сорвавшись', 1], ['овдовевшая', 2], ['рвавшую', 0], ['лёгкие', 0], ['мягкими', 0], ['просьба', 0], ['подсказка', 1]] as [string, number][])('%s: the letters read together are the line', (word, stress) => {
    const { card, line } = read(word, stress);
    expect(card).toBe(line);
  });

  it('сорвавшись: the second ⟨в⟩ is [f], marked as devoiced, and the first stays [v]', () => {
    const [first, second] = read('сорвавшись', 1).log.filter((e) => e.char === 'в');
    expect(first.ipa).toBe('v');
    expect(first.features.devoiced).toBeUndefined();
    expect(second.ipa).toBe('f');
    expect(second.features).toMatchObject({ voicingAssimilation: true, devoiced: true });
  });
});
