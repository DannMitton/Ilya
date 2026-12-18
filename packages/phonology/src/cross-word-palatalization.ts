/**
 * A preposition's final consonant softened by the next word (Grayson 2012, pp. 249-250).
 *
 * Palatalization "neither crosses the word boundary, including prepositions, nor the prefix/suffix boundary" (p. 249), with two
 * exceptions for a preposition:
 *   1. it ends in the same consonant as the first letter of its object, and that consonant is palatalized: к киоску
 *      /kʲ‿kʲi ˈos ku/, под диваном /pʌdʲ‿dʲi ˈvɑ nʌm/; из села /isʲ‿sʲɪ ˈɫɑ/, с сиропом /sʲ‿sʲi ˈro pʌm/ (pp. 233, 250);
 *   2. it ends in ⟨в⟩, ⟨с⟩, or ⟨з⟩, and the first letter of the next word "indicates regressive palatalization": в мире
 *      /vʲ ˈmʲi rʲɪ/ (p. 250).
 * Everything else stays hard across the boundary: к сердцу /k ˈsʲɛr tsu/, под вечер /pɑd ˈvʲe tʃʲɪr/ (p. 250). Inside a word the
 * prefix boundary does the same (`prefix-boundary.ts`).
 *
 * The softened consonant is the preposition's sung final after voicing assimilation (из села: [z] → [s] → [sʲ]). ч, щ and й are
 * not counted as a palatalized initial here: с and з before ч or щ merge into one sound (`sibilant-merger.ts`).
 *
 * WHEN IT FAILS: в мире prints [v], к киоску [k], or к сердцу [kʲ]. `tests/cross-word-palatalization.test.ts` pins each.
 */

const FINAL_VZS = new Set(['в', 'с', 'з']);

export interface CrossWordSoftLeft {
  cyrillic: string;
  cleanWord?: string;
  isProclitic?: boolean;
  ipaSurface: string;
  rightBoundary: string;
}

const lettersOf = (w: string) => w.toLowerCase().replace(/[^а-яё]/g, '');
const base = (c: string) => (c === 'ɲ' ? 'n' : c.replace(/ʲ/g, ''));
const isSoft = (c: string) => (c.endsWith('ʲ') || c === 'ɲ') && !c.startsWith('tʃ') && !c.startsWith('ʃ');

/** The softened final for the left word, or null when neither exception applies. */
export function crossWordSoftFinal(
  left: CrossWordSoftLeft,
  leftFinal: string | null,
  rightInitial: string | null,
  proclitics: ReadonlySet<string>,
): string | null {
  if (!leftFinal || !rightInitial || left.rightBoundary === 'hard') return null;
  const clean = lettersOf(left.cleanWord ?? left.cyrillic);
  if (!(left.isProclitic ?? proclitics.has(clean))) return null;
  if (!isSoft(rightInitial) || leftFinal.includes('ʲ') || leftFinal === 'ɲ') return null;
  const same = base(leftFinal) === base(rightInitial);
  if (!same && !FINAL_VZS.has(clean.slice(-1))) return null;
  return leftFinal === 'n' ? 'ɲ' : leftFinal + 'ʲ';
}
