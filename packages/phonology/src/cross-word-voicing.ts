/**
 * Voicing from one word to the next (N.204, entry 33; out of `engine.ts`).
 */
import { PROCLITICS } from './clitic-data';
import { softenPrepositionFinals } from './cross-word-palatalization';
import { applyCrossWordI } from './cross-word-i';
import { affricatePrepositionFinal, mergeSibilants } from './sibilant-merger';
import { finishBog, initialPastV, keepsVoicingAtBoundary4 } from './voicing-rule2';
import { applyFinalDevoicing, sonorantIPA, voicedToVoiceless, voicelessToVoiced } from './word-voicing';

/** Word object for cross-word assimilation */
export interface BoundaryWord {
  cyrillic: string;
  ipaSurface: string;
  ipaUnderlying: string;
  rightBoundary: 'hard' | 'soft' | 'clitic';
  boundarySource: 'user' | 'auto' | 'punctuation' | 'score';
  skipFinalDevoicing: boolean;
  cleanWord?: string; isProclitic?: boolean; retainedVoicing?: boolean;
  [key: string]: any;
}

// --- CROSS-WORD BOUNDARY ASSIMILATION — Grayson p. 248-257 ---
// Voiceless → Voiced: the pairs inside a word, and the sounds that voice only across a boundary
const crossWordVoicingMap: Readonly<Record<string, string>> = { ...voicelessToVoiced, 'kʲ': 'ɡʲ', 'x': 'ɣ', 'xʲ': 'ɣʲ' };

// Voiced → Voiceless: the pairs inside a word, for both ways of writing [ɡ]
const crossWordDevoicingMap: Readonly<Record<string, string>> = { ...voicedToVoiceless, 'g': 'k', 'gʲ': 'kʲ' };

// Consonant sets for cross-word assimilation
const crossWordVoicelessSet = new Set(['p', 'pʲ', 'f', 'fʲ', 't', 'tʲ', 's', 'sʲ', 'ʃ', 'ʃʲ', 'k', 'kʲ', 'x', 'xʲ', 'ts', 'tʲsʲ', 'tʃʲ', 'ʃʲʃʲ']);
const crossWordVoicedObstruentSet = new Set(['b', 'bʲ', 'd', 'dʲ', 'g', 'gʲ', 'ɡ', 'ɡʲ', 'z', 'zʲ', 'ʒ', 'ʒʲ']);
const crossWordVSet = new Set(['v', 'vʲ']);

/**
 * Extract final consonant(s) from IPA string.
 * Returns null if word ends in vowel.
 */
export function getFinalConsonant(ipa: string): string | null {
  // Remove stress marks first
  const clean = ipa.replace(/[ˈˌ]/g, '');
  // Match final consonant cluster (including affricates and palatalization)
  // Order matters: try longer sequences first
  const patterns = [
    'ʃʲʃʲ', 'tʲsʲ', 'tʃʲ', 'dʒʲ', 'ts', 'dz',  // Affricates
    'bʲ', 'pʲ', 'vʲ', 'fʲ', 'dʲ', 'tʲ', 'gʲ', 'ɡʲ', 'kʲ', 'zʲ', 'sʲ', 'ʒʲ', 'ʃʲ', 'xʲ', 'mʲ', 'nʲ', 'lʲ', 'rʲ',  // Palatalized
    'b', 'p', 'v', 'f', 'd', 't', 'g', 'ɡ', 'k', 'z', 's', 'ʒ', 'ʃ', 'x', 'm', 'n', 'ɲ', 'l', 'ɫ', 'r', 'j'  // Plain
  ];

  for (const pat of patterns) {
    if (clean.endsWith(pat)) {
      return pat;
    }
  }
  return null;
}

/**
 * Extract initial consonant(s) from IPA string.
 * Returns null if word starts with vowel.
 */
export function getInitialConsonant(ipa: string): string | null {
  // Remove stress marks first
  const clean = ipa.replace(/[ˈˌ]/g, '');
  // Match initial consonant cluster
  const patterns = [
    'ʃʲʃʲ', 'tʲsʲ', 'tʃʲ', 'dʒʲ', 'ts', 'dz',
    'bʲ', 'pʲ', 'vʲ', 'fʲ', 'dʲ', 'tʲ', 'gʲ', 'ɡʲ', 'kʲ', 'zʲ', 'sʲ', 'ʒʲ', 'ʃʲ', 'xʲ', 'mʲ', 'nʲ', 'lʲ', 'rʲ',
    'b', 'p', 'v', 'f', 'd', 't', 'g', 'ɡ', 'k', 'z', 's', 'ʒ', 'ʃ', 'x', 'm', 'n', 'ɲ', 'l', 'ɫ', 'r', 'j'
  ];

  for (const pat of patterns) {
    if (clean.startsWith(pat)) {
      return pat;
    }
  }
  return null;
}

/** Check if consonant is voiceless. */
function isVoicelessConsonant(c: string): boolean {
  return crossWordVoicelessSet.has(c);
}

/** Check if consonant is voiced obstruent (can trigger voicing). */
function isVoicedObstruent(c: string): boolean {
  return crossWordVoicedObstruentSet.has(c);
}

/** Check if consonant is sonorant (neutral for voicing). */
function isSonorantConsonant(c: string): boolean {
  return sonorantIPA.has(c);
}

/** Check if consonant is /v/ (special: no assimilative influence per Grayson). */
function isVPhoneme(c: string): boolean {
  return crossWordVSet.has(c);
}

/** Apply voicing to final consonant of IPA string. */
function applyVoicingToFinal(ipa: string, finalC: string): string {
  const voiced = crossWordVoicingMap[finalC];
  if (!voiced) return ipa; const head = ipa.slice(0, -finalC.length), prev = /[ˈˌ\s]$/.test(head) ? null : getFinalConsonant(head); // гость бы /gozʲdʲ bɨ/: the whole final cluster voices (p. 252)
  return (prev && crossWordVoicingMap[prev] ? applyVoicingToFinal(head, prev) : head) + voiced;
}

/** Apply devoicing to final consonant of IPA string. */
function applyDevoicingToFinal(ipa: string, finalC: string): string {
  const devoiced = crossWordDevoicingMap[finalC];
  if (!devoiced) return ipa;
  return ipa.slice(0, -finalC.length) + devoiced;
}

/**
 * Apply cross-word voicing assimilation to a line of words.
 * Modifies word objects in place, setting ipaSurface.
 *
 * Grayson p. 248-257:
 * - Voicing determined by RIGHTMOST consonant (regressive)
 * - Only crosses 'soft' or 'clitic' boundaries
 * - Sonorants and /v/ are neutral (don't trigger, but DO undergo)
 */
export function applyCrossWordAssimilation(words: BoundaryWord[]): void {
  // Initialize: copy ipaUnderlying to ipaSurface, set skipFinalDevoicing
  words.forEach(word => {
    word.ipaSurface = word.ipaUnderlying;
    word.skipFinalDevoicing = word.retainedVoicing = false; word.voicedBy = undefined;
  });

  // Process each boundary
  for (let i = 0; i < words.length - 1; i++) {
    const leftWord = words[i];
    const rightWord = words[i + 1];

    // Skip hard boundaries
    if (leftWord.rightBoundary === 'hard') continue;

    const leftFinal = getFinalConsonant(leftWord.ipaSurface);
    const rightInitial = getInitialConsonant(rightWord.ipaSurface);

    // Skip if left word has no final consonant
    if (!leftFinal) continue;

    // Rule 2 (Grayson p. 251): before a vowel or sonorant only boundary #4 (preposition, б, ж) keeps
    // a final's voicing. в is ignored where it would influence, for a voiceless final too (row 157): "look to the next letter in line".
    const viaV = rightInitial !== null && isVPhoneme(rightInitial);
    const effInitial = viaV ? initialPastV(words, i, (ipa) => getInitialConsonant(ipa)) : rightInitial;
    if (!rightInitial || !effInitial || isSonorantConsonant(effInitial)) {
      if (isVoicedObstruent(leftFinal) && keepsVoicingAtBoundary4(leftWord, PROCLITICS)) {
        leftWord.skipFinalDevoicing = true; if (!viaV) leftWord.retainedVoicing = true; // row 157: the Inspector says why; not through в
      }
      continue;
    }

    // Before voicing assimilation (sibilant-merger.ts): с шумом /ˈʃːu mʌm/ (Grayson pp. 235-236), and под шапкой /pɑtʃ‿ˈʃɑp kʌj/ (p. 237)
    if (mergeSibilants(leftWord, rightWord, leftFinal, rightInitial) || affricatePrepositionFinal(leftWord, leftFinal, rightInitial, PROCLITICS)) continue;

    // Determine assimilation direction
    if (isVoicedObstruent(effInitial) && isVoicelessConsonant(leftFinal)) {
      // Voice the left final: слух был → sɫuɣ bɨɫ
      leftWord.ipaSurface = applyVoicingToFinal(leftWord.ipaSurface, leftFinal);
      leftWord.skipFinalDevoicing = true; leftWord.voicedBy = effInitial; // the card names the agent (voicing-log.ts; lane 169)
    } else if (isVoicelessConsonant(effInitial) && isVoicedObstruent(leftFinal)) {
      // Devoice the left final: друг там → druk tam
      leftWord.ipaSurface = applyDevoicingToFinal(leftWord.ipaSurface, leftFinal);
      leftWord.skipFinalDevoicing = true;  // Already handled
    } else if (isVoicelessConsonant(effInitial) && isVPhoneme(leftFinal)) {
      // Special case: /v/ devoices before voiceless consonants (в шутку → f ʃutku)
      // Grayson: /v/ doesn't TRIGGER voicing, but DOES UNDERGO devoicing
      leftWord.ipaSurface = applyDevoicingToFinal(leftWord.ipaSurface, leftFinal);
      leftWord.skipFinalDevoicing = true;
    } else if (isVoicedObstruent(effInitial) && isVoicedObstruent(leftFinal)) {
      // N.13. Voiced obstruent before voiced obstruent: муж дома, нож брата,
      // дождь был. Nothing changes segmentally, but the following voiced
      // obstruent blocks the categorical final devoicing applied below.
      // Without this the fall-through left skipFinalDevoicing false and
      // :2221 devoiced a consonant that regressive assimilation protects.
      leftWord.skipFinalDevoicing = true;
    }
  }

  // A preposition's final softened by the next word (Grayson pp. 249-250), after voicing: из села softens the [s] it sings
  softenPrepositionFinals(words, (ipa) => getFinalConsonant(ipa), (ipa) => getInitialConsonant(ipa), PROCLITICS);

  // Final devoicing (Grayson pp. 199-202) for words that did not undergo cross-word assimilation; only clitic boundaries suppress it.
  words.forEach((word) => {
    if (!word.skipFinalDevoicing && word.rightBoundary !== 'clitic') word.ipaSurface = applyFinalDevoicing(word.ipaSurface);
  });
  finishBog(words, (ipa) => getInitialConsonant(ipa), (c) => isVoicedObstruent(c)); applyCrossWordI(words); // Grayson 2012, pp. 103, 131 (cross-word и)
}
