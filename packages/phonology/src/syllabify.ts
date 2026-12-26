/** How a printed word divides into syllables (out of `engine.ts`). */
import { stripMarks } from '@ilya/dictionary';
import { isVowel } from './letters';
import { computePalatalization, type PalMap } from './palatalization';
import { yoStress } from './yo-stress';

// Protected suffixes that must stay together as syllable units (Grayson p. 237-238)
// Format: { cyrillic: 'suffix', placeholder: '◊' }
// The placeholder replaces consonants, keeping the vowel visible for syllable counting
const PROTECTED_SUFFIXES = [
  { suffix: 'ться', placeholder: '◊', vowelKept: 'я' }, { suffix: 'дься', placeholder: '◊', vowelKept: 'я' }, // купаться, уладься
  { suffix: 'тся', placeholder: '◊', vowelKept: 'я' }, { suffix: 'дся', placeholder: '◊', vowelKept: 'я' },   // боится
];

/** A word's syllables: open syllables, with a reflexive ending kept whole. */
export function syllabify(word: string): string[] {
  const cleanWord = stripMarks(word).toLowerCase();

  // STEP 1: Check for protected suffixes and replace with placeholders
  let processedWord = cleanWord;
  let activeProtection: any = null;

  for (const protection of PROTECTED_SUFFIXES) {
    if (cleanWord.endsWith(protection.suffix)) {
      // Replace the consonant portion with placeholder, keep vowel
      // e.g., "боится" → "бои◊я" (тс replaced with ◊, я kept)
      const suffixStart = cleanWord.length - protection.suffix.length;
      const beforeSuffix = cleanWord.slice(0, suffixStart);
      processedWord = beforeSuffix + protection.placeholder + protection.vowelKept;
      activeProtection = { ...protection, startIndex: suffixStart };
      break; // Only one suffix per word
    }
  }

  // STEP 2: Apply open-syllable rules to processed word
  const rawSyllables = syllabifyOpenSyllable(processedWord);

  // STEP 3: Restore protected suffix in final syllable
  if (activeProtection) {
    const lastIdx = rawSyllables.length - 1;
    // Replace placeholder+vowel back to original suffix
    rawSyllables[lastIdx] = rawSyllables[lastIdx].replace(
      activeProtection.placeholder + activeProtection.vowelKept,
      activeProtection.suffix
    );
  }

  return rawSyllables;
}

// A syllable ends at its vowel where it can: of the consonants before the next vowel, the last opens that vowel's syllable
// and the rest close this one. `syllabify` protects the suffixes that are not divided so, and calls this for everything else.
function syllabifyOpenSyllable(word: string): string[] {
  const chars = [...word];
  const syllables: string[] = [];
  let current = '';

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    current += char;

    if (isVowel(char)) {
      let j = i + 1;
      // Advance through consonants AND soft/hard signs (they attach to consonants)
      while (j < chars.length && !isVowel(chars[j])) {
        j++;
      }

      // If we've reached the end of the word, attach all remaining chars to this syllable
      if (j >= chars.length) {
        current += chars.slice(i + 1).join('');
        syllables.push(current);
        break;
      }

      // We have consonants between this vowel and the next
      const cluster = chars.slice(i + 1, j);
      if (cluster.length === 0) {
        // No consonants between vowels (e.g., two vowels in a row)
        syllables.push(current);
        current = '';
      } else if (cluster.length === 1) {
        // Single consonant goes with next syllable (CV.CV pattern)
        syllables.push(current);
        current = '';
      } else {
        // Multiple consonants: keep last one for next syllable, rest stay with current
        // But soft/hard signs always stay with preceding consonant
        let splitPoint = cluster.length - 1;
        // If the last char is a soft/hard sign, move split point back
        while (splitPoint > 0 && (cluster[splitPoint] === 'ь' || cluster[splitPoint] === 'ъ')) {
          splitPoint--;
        }
        current += cluster.slice(0, splitPoint).join('');
        syllables.push(current);
        current = '';
        i = i + splitPoint;
      }
    }
  }

  // A word with no vowel is one syllable.
  return syllables.length > 0 ? syllables : [word];
}

/** What a word's exceptions say of its softness, each set by index in the full word. */
interface PalatalizeInput {
  stressIndex: number;
  lexicalSoft: Set<number>;
  lexicalHard: Set<number>;
  wordHard: Set<number>;
  loanHard: Set<number>;
  velarAdjectivalHard: Set<number>;
}

/**
 * The word as read, with its silent letters out (consonant-deletion.ts): its syllables, with each silent letter put back into
 * the syllable of the letter read before it, and its palatalization map, keyed by index in the full word. Putting the letter back
 * that way keeps the Cyrillic division `syllabify` gives (серд|це, позд|но), which the score's hyphens follow; only the IPA's
 * division moves (/ˈsʲɛr tsɨ/, /ˈpoz nʌ/). A silent letter maps to
 * reason `cluster` (no softness of its own). With no silent letter this is `syllabify` and `computePalatalization` as they are.
 */
export function readingOf(word: string, silent: ReadonlyMap<number, unknown>) {
  const kept: number[] = [];
  for (let i = 0; i < word.length; i++) if (!silent.has(i)) kept.push(i);
  const readWord = kept.map((i) => word[i]).join('');
  const readSyllables = syllabify(readWord);
  let syllables = readSyllables;
  if (silent.size > 0) {
    const sylOfRead: number[] = [];
    readSyllables.forEach((syl, si) => { for (let k = 0; k < syl.length; k++) sylOfRead.push(si); });
    const out = readSyllables.map(() => '');
    let r = 0;
    for (let i = 0; i < word.length; i++) {
      if (!silent.has(i)) r++;
      out[sylOfRead[Math.max(r - 1, 0)]] += word[i];
    }
    syllables = out;
  }
  const toRead = new Map(kept.map((full, r) => [full, r] as const));
  const onRead = (set: ReadonlySet<number>) => new Set([...set].filter((i) => toRead.has(i)).map((i) => toRead.get(i)!));
  return {
    syllables,
    palatalize(input: PalatalizeInput): PalMap {
      if (silent.size === 0) return computePalatalization({ word, syllables, ...input });
      const readMap = computePalatalization({
        word: readWord, syllables: readSyllables, stressIndex: input.stressIndex,
        lexicalSoft: onRead(input.lexicalSoft), lexicalHard: onRead(input.lexicalHard), wordHard: onRead(input.wordHard), loanHard: onRead(input.loanHard),
        velarAdjectivalHard: onRead(input.velarAdjectivalHard),
      });
      const map: PalMap = new Map();
      for (const [r, entry] of readMap) map.set(kept[r], entry);
      for (const i of silent.keys()) map.set(i, { soft: false, reason: 'cluster' });
      return map;
    },
  };
}

/** The stressed syllable of a word with ё, or -1: the ё, or a compound's later stress, четырёхкратный (yo-stress.ts; Grayson p. 50). */
export function findYoSyllable(word: string, stress: number | null = null): number {
  return yoStress(syllabify(stripMarks(word).toLowerCase()), stress);
}
