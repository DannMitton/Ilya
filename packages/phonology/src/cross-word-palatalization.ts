/**
 * A preposition's final consonant softened by the next word (Grayson 2012, pp. 249-250).
 *
 * Palatalization "neither crosses the word boundary, including prepositions, nor the prefix/suffix boundary" (p. 249), with two
 * exceptions for a preposition:
 *   1. it ends in the same consonant as the first letter of its object, and that consonant is palatalized: к киоску
 *      /kʲ‿kʲi ˈos ku/, под диваном /pʌdʲ‿dʲi ˈvɑ nʌm/; из села /isʲ‿sʲɪ ˈɫɑ/, с сиропом /sʲ‿sʲi ˈro pʌm/ (pp. 233, 250);
 *   2. it ends in ⟨в⟩, ⟨с⟩, or ⟨з⟩, and the first letter of the next word "indicates regressive palatalization": в мире
 *      /vʲ ˈmʲi rʲɪ/ (p. 250). "Indicates" is read by the in-word limits (`palatalization.ts` rule 3, ruled 2026-12-18): a
 *      ⟨в⟩ softens before a soft labial, dental, or [ɲ], and stays hard before soft р, л, or a velar (в лесу, в руке);
 *      ⟨с⟩ and ⟨з⟩, dentals, soften before any soft consonant (rule 4).
 * Everything else stays hard across the boundary: к сердцу /k ˈsʲɛr tsu/, под вечер /pɑd ˈvʲe tʃʲɪr/ (p. 250). Inside a word the
 * prefix boundary does the same (`prefix-boundary.ts`).
 *
 * The softened consonant is the preposition's sung final after voicing assimilation (из села: [z] → [s] → [sʲ]). ч, щ and й are
 * not counted as a palatalized initial here: с and з before ч or щ merge into one sound (`sibilant-merger.ts`).
 *
 * WHEN IT FAILS: в мире prints [v], к киоску [k], or к сердцу [kʲ]. `apps/web/src/lib/grayson-pass.pipeline.test.ts` pins each.
 */
import type { RightBoundary } from './cross-word-voicing';

const FINAL_VZS = new Set(['в', 'с', 'з']);
/** What softens a labial in lyric diction: a soft labial, a soft dental, or [ɲ] (pp. 209, 310, as ruled). */
const LABIAL_AGENTS = new Set(['p', 'b', 'f', 'v', 'm', 't', 'd', 's', 'z', 'n']);
const LABIAL_FINALS = new Set(['p', 'b', 'f', 'v', 'm']);

export interface CrossWordSoftLeft {
  cyrillic: string;
  cleanWord?: string;
  isProclitic?: boolean;
  ipaSurface: string;
  rightBoundary: RightBoundary;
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
  // A dental before a soft dental also softens: под сенью /pɑtʲ ˈsʲe ɲu/ (p. 238), as his prints show (Dann 2026-12-18).
  const dentals = !same && 'tdsz'.includes(base(leftFinal)) && 'tdsz'.includes(base(rightInitial));
  if (!same && !dentals && !FINAL_VZS.has(clean.slice(-1))) return null;
  if (!same && LABIAL_FINALS.has(base(leftFinal)) && !LABIAL_AGENTS.has(base(rightInitial))) return null;
  return leftFinal === 'n' ? 'ɲ' : leftFinal + 'ʲ';
}

export interface CrossWordSoftWord extends CrossWordSoftLeft { softenedFinal?: boolean; softenedBy?: string }

/** Softens each preposition's final in place (sets `softenedFinal` and `softenedBy` for the log). */
export function softenPrepositionFinals(
  words: CrossWordSoftWord[],
  finalOf: (ipa: string) => string | null,
  initialOf: (ipa: string) => string | null,
  proclitics: ReadonlySet<string>,
): void {
  for (let i = 0; i < words.length - 1; i++) {
    const left = words[i];
    const leftFinal = finalOf(left.ipaSurface);
    const rightInitial = initialOf(words[i + 1].ipaSurface);
    const soft = crossWordSoftFinal(left, leftFinal, rightInitial, proclitics);
    if (!soft || !leftFinal) continue;
    const at = left.ipaSurface.lastIndexOf(leftFinal);
    left.ipaSurface = left.ipaSurface.slice(0, at) + soft + left.ipaSurface.slice(at + leftFinal.length);
    left.softenedFinal = true;
    left.softenedBy = rightInitial ?? '';
  }
}
