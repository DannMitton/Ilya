/**
 * С, З + Ш, Ж across a word boundary merge into one long hushing consonant (Grayson 2012, pp. 235-236).
 *
 *   с шумом /ˈʃːu mʌm/, без шума /bʲɪ ˈʃːu mɑ/, из шубы /i ˈʃːu bɨ/   (с, з + ш: /ʃː/, voiceless)
 *   с жаром /ˈʒːɑ rʌm/, из жизни /i ˈʒːɨzʲ ɲi/                      (с, з + ж: /ʒː/, voiced)
 *
 * The left word loses its final; the right word's first consonant becomes the long one. The same mergers inside a word are
 * engine.ts's specialClusters (бесшумно, сжигать).
 *
 * The right word records the change as `mergedInitial` ({ from, to }), because the merger changes the word's FIRST syllable
 * and the pipeline's surface writer (apps/web voicing-log.ts) otherwise carries only a changed LAST syllable into the syllables
 * the page draws. Before lane 161 it did exactly that, and the extra ː pushed the host's syllables out of line: с шумом printed
 * [ˈʃu umʌm], из жизни [i ˈʒɨzʲ ʲɲi].
 *
 * Where the right word's consonant is already long (нос жжёт, ʒʒ), the left final is absorbed and nothing is added. DESK INFERENCE:
 * Grayson gives no such example; a triple [ʒʒʒ] is not a Russian consonant.
 *
 * WHEN IT FAILS: one of the phrases above prints a repeated vowel, a stray ʲ, or a short [ʃ]. `tests/sibilant-merger.test.ts`
 * and apps/web `sibilant-merger-pipeline.test.ts` pin them.
 */
import type { BoundaryWord } from './engine';

const LONG: Readonly<Record<string, string>> = { 'ʃ': 'ʃː', 'ʒ': 'ʒː' };
const MERGING_FINALS = new Set(['s', 'z', 'sʲ', 'zʲ']);

/** Merge the left word's final с/з into the right word's first ш/ж, if they meet. Returns whether it did. */
export function mergeSibilants(left: BoundaryWord, right: BoundaryWord, leftFinal: string, rightInitial: string): boolean {
  const long = MERGING_FINALS.has(leftFinal) ? LONG[rightInitial] : undefined;
  if (!long) return false;
  left.ipaSurface = left.ipaSurface.slice(0, -leftFinal.length);
  const stress = right.ipaSurface.match(/^[ˈˌ]*/)![0]; // getInitialConsonant skips a stress mark; keep it in front
  const after = right.ipaSurface.slice(stress.length + rightInitial.length);
  // нос жжёт: the right word's consonant is already long (ʒʒ), so the left final is absorbed into it and nothing is added
  if (!after.startsWith(rightInitial)) {
    right.ipaSurface = stress + long + after;
    right.mergedInitial = { from: rightInitial, to: long };
  }
  left.skipFinalDevoicing = true;
  return true;
}
