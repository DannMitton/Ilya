/**
 * Shared data interfaces: a line, its words, and what `processText` is asked for.
 *
 * These types define the data structures that flow from pipeline.ts
 * into Svelte components. Components receive prepared data via props;
 * they never import engine functions directly.
 */

import type {
  TranscriptionResult,
  SyllableData,
  EngineConfig,
} from '@ilya/phonology';
import type { DisplayLogEntry } from '@ilya/blurb';
import type { BoundarySource, RightBoundary } from '@ilya/phonology';
import type { UserStressSource } from './stress-source';
import type { GlossLanguage, DictionaryEntry } from '@ilya/dictionary';

// ── User overrides ───────────────────────────────────────────────

/** User stress override for a specific word (keyed by "lineIndex-wordIndex"). */
export interface UserStressOverride {
  stressIndex: number;
  stressSource: UserStressSource;
  /** True when a clitic has been silently promoted to independent word status. */
  promotedFromClitic?: boolean;
}

/** Character-level ё toggle (keyed by "lineIndex-wordIndex-charIndex"). */
export interface YoToggle {
  source: UserStressSource;
  /** The letter the singer chose. Absent on marks saved before lane 186, which only say "switched". */
  to?: 'е' | 'ё';
}

/** Per-word syllable boundary override (keyed by "lineIndex-wordIndex"). */
export interface SyllableOverride {
  /** Character indices of the last character in each non-final syllable.
   *  For K syllables, boundaries has K-1 entries.
   *  Example: москва as мос|ква → boundaries: [2]
   *  Example: москва as мо|сква → boundaries: [1]
   */
  boundaries: number[];
}

// ── Pipeline output ──────────────────────────────────────────────

/** A single word fully processed for rendering. */
export interface WordStackData {
  /** Original Cyrillic as entered (with ё restored if applicable). */
  cyrillic: string;
  /** Cyrillic stripped of punctuation and dashes. */
  cleanWord: string;
  /**
   * Row 106: the letter offsets (into `cleanWord`) where the singer typed a
   * syllable hyphen that cuts a syllable; absent or empty where none did. The
   * open-syllables switch leaves these boundaries alone.
   */
  typedBreaks?: number[];
  /**
   * Only on a hyphenated word read by its parts («Баю-баю», `hyphen-compound.ts`): for each syllable, the stressed syllable of its own
   * part (-1 where the part has none). `stressIndex` is then the last part's stress, the main one.
   */
  governingStress?: number[];
  /** Trailing punctuation stripped from the word. */
  punctuation: string;
  /** Row 139: the singer typed a # after this word (`syntactic-break.ts`). Absent where none did. Never in `punctuation` or `cyrillic`. */
  syntacticBreak?: boolean;
  /** Stress index (0-based syllable). -1 = clitic, -2 = unknown. */
  stressIndex: number;
  /** Where stress came from: one of `STRESS_SOURCES` (`stress-source.ts`). */
  stressSource: string;
  /** Cyrillic with combining acute on stressed vowel. */
  stressedCyrillic: string;

  /** Engine's original stress assignment before any user override. */
  originalStressIndex: number;
  /** Engine's original stress source before any user override. */
  originalStressSource: string;
  /** Whether ё ↔ е toggle is available for this word. */
  yoAlternation: boolean;
  /** The other form (not currently displayed) for ё ↔ е toggle. Null if no alternation. */
  yoAlternateForm: string | null;

  /** Engine transcription result (raw output from GraysonEngine.transcribe). */
  result: TranscriptionResult;
  /** Final IPA for display (after cross-word assimilation and clitic merging). */
  ipaDisplay: string;
  /** A Latin word (`latin.ts`): kept on the page in italics, with no gloss or stress mark. */
  latin?: boolean;
  /**
   * The -кой word this line-final -кий rhymes with (`rhyme-reading.ts`, Grayson p. 302), as typed without punctuation. Set whenever the
   * matcher finds the rhyme, WHETHER OR NOT the singer set it aside, so the Inspector can still draw the box the singer unticks.
   */
  rhymePartner?: string;
  /**
   * IPA with vowel reconstitution applied (Grayson Ch. 3, §8).
   * Pre-computed at pipeline time using the transcription log for
   * source-character disambiguation. Clitic merging applied in parallel
   * with ipaDisplay so the two strings have identical structure.
   */
  ipaReconstituted: string;
  /** IPA content before clitic display merging (used for clitic prepend/append). */
  ipaContent: string;
  /** IPA with reconstitution applied, before clitic merging (for Inspector analysis). */
  ipaOwnReconstituted: string;

  /** Display log entries from @ilya/blurb (the Inspector shows it). */
  displayLog: DisplayLogEntry[];
  /** Per-syllable transcription data from the engine (the Inspector divides the word by it). */
  syllables: SyllableData[];
  /** Formatted gloss string for display. */
  gloss: string;
  /**
   * The printed French gloss is a machine translation of the English
   * Wiktionary gloss (`formatGlossWithSource`). The page prints the circled T
   * after it, in French only. Absent or false otherwise.
   */
  glossMachine?: boolean;

  /** True if this word is a proclitic (в, на, об, ...). */
  isProclitic: boolean;
  /** True if this word is an enclitic (ли, же, бы, ...). */
  isEnclitic: boolean;
  /** True if this clitic has no vowel (в, к, с, ...). */
  isVowellessClitic: boolean;
  /** True if word contains ё. */
  hasYo: boolean;

  /** What stands after the word. */
  rightBoundary: RightBoundary;
  /** Who set it. */
  boundarySource: BoundarySource;

  /** Part of speech from dictionary lookup. */
  pos: string;
  /** Lemma from dictionary lookup. */
  lemma: string;
  /** True if word has multiple dictionary entries. */
  isHomograph: boolean;
  /** Original input before ё restoration (null if no restoration). */
  originalInput: string | null;
  /** Dictionary form after ё restoration (null if no restoration). */
  dictionaryForm: string | null;
  /** The engraver's spelling where intake modernised an old one (N.12; QUEUE row 25), so MELODY can pair the score's word with it. */
  preReformSource?: string | null;
  /** The word as POEM's source spells it, where the singer asked for that spelling: what the page prints in place of `cyrillic`. */
  sourceSpelling?: string;
  /** Source of ё: yo-restored or null. */
  yoSource: string | null;

  // ── Dictionary panel fields ──────────────────────────────────

  /** Full English gloss from dictionary (E field). Semicolon-separated senses. Empty string if absent. */
  fullGlossEn: string;
  /** Full French gloss from dictionary (F field). Semicolon-separated senses. Empty string if absent. */
  fullGlossFr: string;
  /**
   * All dictionary entries for this word form. Null when no entry exists.
   * Single-entry words have a one-element array. Homographs have multiple.
   * Used by the Dictionary panel to display the full entry and homograph stack.
   */
  allDictEntries: DictionaryEntry[] | null;

  /** Position in the line (0-based). */
  wordIndex: number;
  /** Position of the line (0-based). */
  lineIndex: number;
}

/** A single line of transcribed words. */
export interface LineData {
  lineNumber: number;
  words: WordStackData[];
  /**
   * True when the singer left a blank line after this one in the input.
   *
   * N.73 portrait C. The reading aid draws a line rule where the poem breaks
   * and closes each verse with an end mark, and nothing else in the tree
   * records where a poem breaks: `processText` drops blank lines at its first
   * step, so the break is gone by the time `LineData` exists. This carries it
   * across, taken from the singer's own line breaks and from nothing else.
   *
   * The page does not draw it. Only the aid does, and the aid does not print.
   */
  endsStanza?: boolean;
  /**
   * The sentence this printed line belongs to, in the reader's language (`text/fourth-line.ts`). A sentence that covers several printed lines
   * stands on the last of them only. None where the word meanings are clear without it. It is given whether or not the singer shows the translations: its space stays
   * either way. The page draws the parentheses.
   */
  translation?: string;
  /** This line and the next one share a translation. Every line of such a piece but its last carries it. */
  joinsNext?: boolean;
}

// ── Pipeline input ───────────────────────────────────────────────

/** Options for processText(). */
export interface ProcessTextOptions {
  engineConfig?: EngineConfig;
  language?: GlossLanguage;
  /** User stress overrides keyed by "lineIndex-wordIndex". */
  userStressOverrides?: Map<string, UserStressOverride>;
  /** Character-level ё ↔ е toggles keyed by "lineIndex-wordIndex-charIndex". */
  yoToggles?: Map<string, YoToggle>;
  /**
   * Row 108 C: where the music ends a phrase, keyed "lineIndex-wordIndex"
   * (`score/phrase-ends.ts`). Absent: a line end is a phrase end.
   */
  phraseEnds?: ReadonlyMap<string, boolean>;
  /** Words (keyed "lineIndex-wordIndex") whose rhyme reading the singer set aside: they take the stage reading, and still link their rhyme group. */
  rhymeSetAside?: { has(key: string): boolean };
}

// ── WYSIWYG Paper ────────────────────────────────────────────────

/** Page size options. */
export type PageSize = 'letter' | 'a4';

/** Song metadata for page headers and footers. */
export interface SongMetadata {
  title: string;
  composer: string;
  poet: string;
  translator: string;
  opus: string;
  transcriber: string;
}

