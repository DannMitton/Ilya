/**
 * The capitals of a word as typed, put onto another spelling of it. `applyCasePattern` goes letter by letter, for a spelling of the
 * same length (ё restored). `restoreCasing` carries the first capital alone, for one of another length (Восстанье, восстание).
 */
import { stripMarks, TRAILING_MARKS } from './word-marks';

/** The case of `original` on `canonical`, letter by letter, with the marks that closed the word: ПУТЕМ! with путём is ПУТЁМ! */
export function applyCasePattern(original: string, canonical: string): string {
  // Strip punctuation from original to get just letters
  const origLetters = stripMarks(original);
  const canonLetters = canonical;

  // If lengths don't match, just return canonical (shouldn't happen with е→ё)
  if (origLetters.length !== canonLetters.length) {
    return canonical;
  }

  // Apply case from original to canonical, character by character
  const result: string[] = [];
  for (let i = 0; i < canonLetters.length; i++) {
    const origChar = origLetters[i];
    const canonChar = canonLetters[i];

    // Check if original was uppercase
    if (origChar === origChar.toUpperCase() && origChar !== origChar.toLowerCase()) {
      // Original was uppercase — apply to canonical
      result.push(canonChar.toUpperCase());
    } else {
      result.push(canonChar.toLowerCase());
    }
  }

  // Re-append any trailing punctuation from original
  const trailingPunct = original.match(TRAILING_MARKS);
  return result.join('') + (trailingPunct ? trailingPunct[0] : '');
}

/**
 * Restore the casing pattern from a source word onto a target word.
 *
 * Russian poetic texts capitalise line-initial words. When normalisation
 * produces "восстание" from "Восстанье", the display should show
 * "Восстание" to match the source casing.
 *
 * Russian has no mid-word case changes in standard orthography,
 * so this handles line-initial capitalisation only.
 *
 * @param source - Original word with casing to preserve
 * @param target - Normalised lowercase word to apply casing to
 * @returns Target word with source's casing pattern applied
 */
export function restoreCasing(source: string, target: string): string {
  if (!source || !target) return target;

  const sourceChars = Array.from(source);
  const targetChars = Array.from(target);

  // Check if first character is uppercase
  if (sourceChars.length > 0 && sourceChars[0] === sourceChars[0].toUpperCase() &&
      sourceChars[0] !== sourceChars[0].toLowerCase()) {
    targetChars[0] = targetChars[0].toUpperCase();
  }

  return targetChars.join('');
}
