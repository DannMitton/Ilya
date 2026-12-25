/**
 * Clitic display merging, lifted out of `pipeline.ts` (row 139) so the file stays under its
 * ratchet. It imports one type from the engine and no code.
 *
 * Runs after cross-word assimilation and after each word's own IPA is built. A clitic's
 * display becomes an arrow and its IPA is merged into its host, so every word's `ipaDisplay`
 * and `ipaReconstituted` carry the fused string the page prints.
 */

import { isModernVowelLetter } from '@ilya/dictionary';
import type { TranscriptionLogEntry } from '@ilya/phonology';
import { applyReconstitution } from './reconstitution';
import { SYNTACTIC_BREAK } from './syntactic-break';

export function hasVowel(word: string): boolean {
  return Array.from(word).some(isModernVowelLetter);
}

/** The host's IPA with a proclitic joined on: one with a vowel stands before it, and one without tucks in behind its stress mark. */
export function joinProclitic(host: string, clitic: string, vowelless: boolean): string {
  if (!vowelless) return clitic + ' ' + host;
  return host.startsWith('ˈ') ? 'ˈ' + clitic + host.slice(1) : clitic + host;
}

/** The host's IPA with an enclitic joined on: one with a vowel stands after it, and one without closes it. */
export function joinEnclitic(host: string, clitic: string, vowelless: boolean): string {
  return vowelless ? host + clitic : host + ' ' + clitic;
}

/** What the merge reads and writes of `pipeline.ts`'s `TranscribedWord`. */
export interface CliticMergeWord {
  cleanWord: string;
  isProclitic: boolean;
  isEnclitic: boolean;
  isVowellessClitic?: boolean;
  syntacticBreak?: boolean;
  transcriptionLog: TranscriptionLogEntry[];
  ipaContent?: string;
  ipaDisplay?: string;
  ipaReconstituted?: string;
  ipaOwnReconstituted?: string;
}

export function mergeCliticDisplay(transcribedWords: CliticMergeWord[]): void {
  // Row 139: a typed # prints in the IPA alone, grafted after the word's last syllable, as an
  // enclitic is. It goes onto the word's own strings first, so the merge below carries it with an
  // enclitic into its host (`же#` reaches the host as `ʒɨ#`) and every re-merge reads it from there.
  // A # after a proclitic follows the proclitic's own IPA, wherever the merge tucks that into its host.
  for (const w of transcribedWords) {
    if (!w.syntacticBreak) continue;
    w.ipaContent = (w.ipaContent ?? '') + SYNTACTIC_BREAK;
    w.ipaDisplay = (w.ipaDisplay ?? '') + SYNTACTIC_BREAK;
    w.ipaReconstituted = (w.ipaReconstituted ?? '') + SYNTACTIC_BREAK;
    w.ipaOwnReconstituted = (w.ipaOwnReconstituted ?? '') + SYNTACTIC_BREAK;
  }

  // Second pass: merge clitic IPA into host words for display.
  // Both ipaDisplay and ipaReconstituted are merged in parallel
  // so the reconstituted string has the same clitic structure.
  //
  // Proclitic chains are processed as units: when consecutive proclitics
  // precede a host, ALL their IPA merges into the host in correct order
  // (closest to host first, then farther proclitics prepend).
  // Enclitic chains work symmetrically: consecutive enclitics after a host
  // all merge into the host in forward order (e.g., ли бы: host absorbs both).
  let idx = 0;
  while (idx < transcribedWords.length) {
    const tw = transcribedWords[idx];

    if (tw.isProclitic) {
      // Collect the full proclitic chain
      const chainStart = idx;
      while (idx < transcribedWords.length && transcribedWords[idx].isProclitic) {
        const p = transcribedWords[idx];
        p.ipaDisplay = '→';
        p.ipaReconstituted = '→';
        p.isVowellessClitic = !hasVowel(p.cleanWord);
        idx++;
      }
      // idx now points to the host (or end of array)
      const hostWord = idx < transcribedWords.length ? transcribedWords[idx] : null;

      // No host on this line («я не / знаю»): an arrow would point at nothing and the sounds would print nowhere (N.204, row n-D9),
      // so each proclitic prints its own.
      if (!hostWord) {
        for (const p of transcribedWords.slice(chainStart, idx)) {
          p.ipaDisplay = p.ipaContent ?? '';
          p.ipaReconstituted = applyReconstitution(p.ipaContent ?? '', p.transcriptionLog);
        }
      }

      if (hostWord) {
        // Merge proclitics in reverse order (closest to host first).
        // This ensures vowelless proclitics tuck into the stressed syllable
        // correctly, and vowel-bearing proclitics prepend in reading order.
        for (let ci = idx - 1; ci >= chainStart; ci--) {
          const proclitic = transcribedWords[ci];
          const isVowelless = !hasVowel(proclitic.cleanWord);
          const own = proclitic.ipaContent ?? '';
          const reconstituted = isVowelless ? own : applyReconstitution(own, proclitic.transcriptionLog);
          hostWord.ipaDisplay = joinProclitic(hostWord.ipaDisplay ?? '', own, isVowelless);
          hostWord.ipaReconstituted = joinProclitic(hostWord.ipaReconstituted ?? '', reconstituted, isVowelless);
        }
      }
      // idx already points past the chain; continue to process host or next word
      idx++;
    } else if (tw.isEnclitic) {
      // Collect the full enclitic chain
      const chainStart = idx;
      while (idx < transcribedWords.length && transcribedWords[idx].isEnclitic) {
        const e = transcribedWords[idx];
        e.ipaDisplay = '←';
        e.ipaReconstituted = '←';
        e.isVowellessClitic = !hasVowel(e.cleanWord);
        idx++;
      }
      // Host is the word before the chain
      const hostWord = chainStart > 0 ? transcribedWords[chainStart - 1] : null;

      if (hostWord && !hostWord.isProclitic) {
        // Merge enclitics in forward order (closest to host first)
        for (let ci = chainStart; ci < idx; ci++) {
          const enclitic = transcribedWords[ci];
          const isVowelless = !hasVowel(enclitic.cleanWord);
          const own = enclitic.ipaContent ?? '';
          const reconstituted = isVowelless ? own : applyReconstitution(own, enclitic.transcriptionLog);
          hostWord.ipaDisplay = joinEnclitic(hostWord.ipaDisplay ?? '', own, isVowelless);
          hostWord.ipaReconstituted = joinEnclitic(hostWord.ipaReconstituted ?? '', reconstituted, isVowelless);
        }
      }
      // idx already points past the chain; no increment needed
    } else {
      idx++;
    }
  }
}
