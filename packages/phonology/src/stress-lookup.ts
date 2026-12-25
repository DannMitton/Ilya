/** Where a word's stress is found: the singer supplement, then the dictionary, then the same word with ё put back (out of `engine.ts`). */
import { stripMarks } from '@ilya/dictionary';
import { findYoSpelling, yieldsToYo } from './yo-restoration';

/** Result of a stress dictionary lookup */
export interface StressLookupResult {
  stress: number;
  gloss: any;
  pos: string;
  lemma: string;
  source: string;
  isHomograph: boolean;
  allEntries?: any[];
  canonicalForm: string;
  originalInput?: string;
}

/** Stress dictionary — 1.29M-word Russian dictionary with stress markings */
let STRESS_DICTIONARY: Record<string, any> = {};

/** Singer supplement — high-frequency vocabulary overrides */
let SINGER_SUPPLEMENT: Record<string, any> = {};

/** Inject the main stress dictionary (called by @ilya/dictionary after load) */
export function setStressDictionary(dict: Record<string, any>): void {
  STRESS_DICTIONARY = dict;
}

/** Inject the singer supplement (called by @ilya/dictionary after load) */
export function setSingerSupplement(supp: Record<string, any>): void {
  SINGER_SUPPLEMENT = supp;
}

/** One dictionary entry, short keys or long, as a lookup result for the spelling `cleanWord`. */
function normalizeEntry(entry: any, cleanWord: string, source: string): StressLookupResult | null {
  if (!entry) return null;

  // Handle homographs (arrays) - return first match for now, mark as homograph
  if (Array.isArray(entry)) {
    const firstEntry = entry[0];
    const rawGloss = firstEntry.gloss ?? firstEntry.g;
    return {
      stress: firstEntry.stress ?? firstEntry.s,
      gloss: rawGloss,
      pos: firstEntry.pos ?? firstEntry.p ?? '',
      lemma: firstEntry.lemma ?? firstEntry.l ?? '',
      source: source,
      isHomograph: true,
      allEntries: entry,
      canonicalForm: cleanWord
    };
  }

  // Single entry
  const rawGloss = entry.gloss ?? entry.g;
  return {
    stress: entry.stress ?? entry.s,
    gloss: rawGloss,
    pos: entry.pos ?? entry.p ?? '',
    lemma: entry.lemma ?? entry.l ?? '',
    source: entry.source || source,
    isHomograph: false,
    canonicalForm: cleanWord
  };
}

/** The dictionary's answer for a word, with its first reading where it is a homograph; null where nothing lists it. */
export function lookupStress(word: string): StressLookupResult | null {
  const cleanWord = stripMarks(word.normalize('NFC').replace(/\u0301/g, '')).toLowerCase();

  // Phase 1: Check SINGER_SUPPLEMENT first (authoritative overrides)
  // This catches critical corrections like и→"and" (not "the tenth letter")
  const supplementEntry = SINGER_SUPPLEMENT[cleanWord];
  if (supplementEntry) {
    return normalizeEntry(supplementEntry, cleanWord, 'supplement');
  }

  // Phase 1b: dictionary. A dotless spelling (stress −1, or Wiktionary's alternative spelling) yields to a stressed ё-spelling (lane 160, yo-restoration.ts)
  const exactEntry = STRESS_DICTIONARY[cleanWord];
  if (exactEntry && !yieldsToYo(cleanWord, exactEntry)) return normalizeEntry(exactEntry, cleanWord, 'dictionary');

  // Phase 2: ё-restoration. Publishers often print ⟨е⟩ where ⟨ё⟩ belongs
  const yoWord = findYoSpelling(cleanWord, (w) => STRESS_DICTIONARY[w] || SINGER_SUPPLEMENT[w], !!exactEntry);
  if (yoWord) {
    const result = normalizeEntry(STRESS_DICTIONARY[yoWord] || SINGER_SUPPLEMENT[yoWord], cleanWord, 'yo-restored');
    if (result) { result.canonicalForm = yoWord; result.originalInput = cleanWord; }
    return result;
  }
  if (exactEntry) return normalizeEntry(exactEntry, cleanWord, 'dictionary');

  // Phase 2b: Try ё→е normalization
  // Some dictionaries store the е-form even when ё is correct
  // If user types ёлка but dictionary has елка, try that
  if (cleanWord.includes('ё')) {
    const normalizedWord = cleanWord.replace(/ё/g, 'е');
    const normalizedEntry = STRESS_DICTIONARY[normalizedWord] || SINGER_SUPPLEMENT[normalizedWord];
    if (normalizedEntry) {
      const result = normalizeEntry(normalizedEntry, cleanWord, 'yo-normalized');
      if (result) {
        result.canonicalForm = cleanWord; // Keep the ё form as canonical
        result.originalInput = cleanWord;
      }
      return result;
    }
  }

  // Phase 3: No match found
  return null;
}
