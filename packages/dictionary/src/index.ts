/**
 * @ilya/dictionary – Public API
 *
 * Dictionary data management, gloss formatting pipeline,
 * curated glosses, and Cyrillic display helpers.
 */

// Which letters are vowels: the one list
export {
  VOWEL_LETTERS,
  MODERN_VOWEL_LETTERS,
  VOWEL_LETTER,
  countVowelLetters,
  isModernVowelLetter,
  countModernVowelLetters,
} from './vowel-letters';

// The marks around a word: the one list
export { stripMarks, stripDashes, isMark, endsInMark, TRAILING_MARKS } from './word-marks';

// Gloss pipeline
export {
  extractGloss,
  extractCleanGloss,
  isGrammatical,
  extractLemmaFromGloss,
  getLemmaGloss,
  lemmaReading,
  truncateGloss,
  formatGlossForDisplay,
  formatGlossWithSource,
  isLetterNameGloss,
  setGlossDictionary,
  lookupFullEntry,
} from './gloss';

// Poetic form normalisation
export {
  normalizePoetic,
  restoreCasing,
} from './poetic-normalizer';

// Old and poetic forms that take their stress from the listed form they stand for
export { wordTwin, markedTwin } from './word-twins';

// The exact-word list: stresses nothing general finds, each with its source
export { exactWord, correctedWord, CORRECTED_WORDS, EXACT_WORDS } from './exact-words';

// Pre-1918 orthography normalisation (N.12)
// `modernisePreReform` is the intake entry point and returns one form or null.
export {
  hasAbolishedLetter,
  modernisePreReform,
  oldEndingCandidates,
  lookupOnlyTwin,
} from './pre-reform-normalizer';

// Compact dictionary reader (lane 146a). The compiler, compileCompactDictionary,
// is for scripts/build-compact-dictionary.mjs and tests: import it from
// '@ilya/dictionary/src/compact' there, not from here.
export {
  CompactDictionary,
  isCompactDictionary,
  compactDictionaryRecord,
  COMPACT_FORMAT_VERSION,
} from './compact';

// Curated glosses
export { CURATED_GLOSSES } from './curated-glosses';
export { CURATED_FORM_GLOSSES } from './curated-form-glosses';

// Cyrillic display helpers
export {
  addStressMarkToCyrillic,
  withAcute,
} from './cyrillic';

// Types
export type { DisplayedGloss } from './gloss';
export type {
  BilingualGloss,
  GlossLanguage,
  DictionaryEntry,
  StressDictionary,
  SingerSupplement,
} from './types';

export type { SyllableInfo } from './cyrillic';
