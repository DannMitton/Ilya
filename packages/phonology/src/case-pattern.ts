/** Put the capitals and the final punctuation of a word as typed onto its restored spelling (out of `engine.ts`). */
import { stripMarks, TRAILING_MARKS } from '@ilya/dictionary';

// Apply the case pattern from original word to canonical form
// Preserves uppercase/lowercase pattern when restoring ё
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
