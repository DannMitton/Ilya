/**
 * @ilya/dictionary – Public API
 *
 * Dictionary data management, gloss formatting pipeline,
 * curated glosses, and Cyrillic display helpers.
 */

// Which letters are vowels: the one list
export {
  MODERN_VOWEL_LETTERS,
  VOWEL_LETTER,
  countVowelLetters,
  isModernVowelLetter,
  countModernVowelLetters,
	VOWEL_LETTERS,
} from './vowel-letters';

// The marks around a word: the one list
export { withoutAcute, stripMarks, stripDashes, isMark, endsInMark, TRAILING_MARKS } from './word-marks';

// The dictionary and the supplement, held once
export { setDictionary, setSingerSupplement, entryOf, supplementOf, dictionaryInUse, dictionaryIsIn } from './dictionary-store';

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
  reviewedForm,
  lookupFullEntry,
} from './gloss';

// The short meanings of the little words that lean on a neighbour
export { CLITIC_GLOSSES } from './clitic-glosses';

// Poetic form normalisation
export { normalizePoetic } from './poetic-normalizer';
export { applyCasePattern, restoreCasing } from './casing';

// Old and poetic forms that take their stress from the listed form they stand for
export { wordTwin, markedTwin } from './word-twins';

// The exact-word list: stresses nothing general finds, each with its source
export { exactWord, correctedWord, CORRECTED_WORDS, EXACT_WORDS } from './exact-words';

// Spelling from before the reform of 1917-1918
// `modernisePreReform` is the intake entry point and returns one form or null.
export {
  hasAbolishedLetter,
  modernisePreReform,
  oldEndingCandidates,
  lookupOnlyTwin,
} from './pre-reform-normalizer';

// Compact dictionary reader. The compiler, compileCompactDictionary,
// is for scripts/build-compact-dictionary.mjs and tests: import it from
// '@ilya/dictionary/src/compact' there, not from here.
export {
  CompactDictionary,
  compactDictionaryRecord,
} from './compact';
// The same files, packed for the first download
export { unpackCore, unpackGloss } from './compact-pack';

// Curated glosses
export { CURATED_GLOSSES } from './curated-glosses';

// Cyrillic display helpers
export {
  addStressMarkToCyrillic,
  withAcute,
} from './cyrillic';

export type {
  BilingualGloss,
  GlossLanguage,
  DictionaryEntry,
  StressDictionary,
} from './types';

