/**
 * @ilya/dictionary – Shared type definitions
 *
 * Types for the gloss pipeline, dictionary data structures,
 * and bilingual content handling.
 */

/** Supported gloss display languages */
export type GlossLanguage = 'en' | 'fr';

/** Bilingual gloss object as stored in curated glosses and some dictionary entries */
export interface BilingualGloss {
  en: string;
  fr?: string | null;
  /** Lane 149: `1` when `fr` is a machine translation (the core entry's `t`, composed by the loader's mapSingleEntry()). */
  t?: 1;
}

/**
 * A single dictionary entry as stored in the compressed JSON dictionary.
 * Uses short keys (s, g, p, l) in the compressed format and
 * long keys (stress, gloss, pos, lemma) in the expanded format.
 */
export interface DictionaryEntry {
  /** Stress index (0-based syllable index, or -1 for monosyllable, -2 for unknown) */
  stress?: number;
  s?: number;
  /** Gloss — may be a string, bilingual object, or absent */
  gloss?: string | BilingualGloss;
  g?: string | BilingualGloss;
  /** Part of speech */
  pos?: string;
  p?: string;
  /** Lemma (base form) */
  lemma?: string;
  l?: string;
  /** Short English gloss, composed into g.en by the loader's mapSingleEntry() */
  e?: string;
  /** Short French gloss, composed into g.fr by the loader's mapSingleEntry() */
  f?: string;
  /** Full English gloss (Tier 2), merged in place by the loader's mergeGlossTier() after interactive */
  E?: string;
  /** Full French gloss (Tier 2), merged in place by the loader's mergeGlossTier() after interactive */
  F?: string;
  /** Lane 149: `1` when the short French gloss `f` is a machine translation of the English (the circled T). */
  t?: 1;
  /** Lane 149: `1` when the full French gloss `F` is a machine translation (gloss tier, merged with E and F). */
  T?: 1;
  /** Source tag (e.g., 'supplement') */
  source?: string;
  /** Original poetic form, present when entry was resolved via normalisation */
  normalizedFrom?: string;
}

/**
 * The full stress dictionary: a record mapping lowercase Cyrillic words
 * to either a single entry or an array of entries (homographs).
 */
export type StressDictionary = Record<string, DictionaryEntry | DictionaryEntry[]>;

/**
 * Singer supplement entry format.
 * Same structure as DictionaryEntry but typically includes
 * hand-curated stress and gloss data for high-frequency vocabulary.
 */
export type SingerSupplement = Record<string, DictionaryEntry | DictionaryEntry[]>;
