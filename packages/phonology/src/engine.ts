/**
 * GraysonEngine — Phonological analysis engine for Russian lyric diction
 *
 * Implements the phonological rules from Craig Grayson's 2012 dissertation
 * "Russian Lyric Diction" — the sole phonological authority for Ilya.
 *
 * Extracted from prototype v6.0.114 (index.html, lines 6169–8202).
 * This is a clean extraction, not a rewrite. Internal logic is preserved
 * identically. TypeScript types are added to the public API only.
 *
 * @module @ilya/phonology
 */
import { MODERN_VOWEL_LETTERS, stripMarks, TRAILING_MARKS } from '@ilya/dictionary'; import { isIpaVowel } from './ipa-vowels';
import { CLITIC_DATA, ENCLITICS, PROCLITICS } from './clitic-data';
import { applyCrossWordAssimilation, getFinalConsonant, getInitialConsonant } from './cross-word-voicing';
import { applyFinalDevoicing, applyRegressiveVoicing, parseIPASegments, voicedToVoiceless, voicelessToVoiced } from './word-voicing';
import { settleVoicingAgents } from './voicing-agent';
import { lexicalSoftIndices } from './lexical-palatalization';
import { lexicalSoftRIndices } from './lexical-r';
import { annotatePalatalization, computePalatalization, softAt } from './palatalization';
import { SHCHA_CLUSTERS } from './shcha-clusters'; import { isVelarAdjective } from './velar-adjectival'; import { yoStress } from './yo-stress';
import { lexicalExceptionVowelIndex } from './lexical-exception'; import { lexicalGk } from './lexical-gk';
import { followVoicing } from './log-assimilation'; import { modernReflexive, reflexiveParticleAt } from './reflexive';
import { silentLetters } from './consonant-deletion'; import { chaReduced, isAyaSuffixVowel } from './unstressed-a-endings'; import { adjustLongClusters, LONG_CLUSTERS } from './long-clusters'; import { appendixFHard, appendixFNoGlide, appendixFPlainL, appendixFSilent, appendixFVowel } from './appendix-f'; import { agaAspirate, chnAsShn, CHTO_DERIVATIVES, commonExceptionHard, commonExceptionSilent, commonExceptionSoft, commonExceptionVowel, commonExceptionVowelName } from './common-exceptions';
import { findYoSpelling, yieldsToYo } from './yo-restoration'; import { renderGeminates } from './geminate-notation';

// ─────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────

/** Multi-authority engine configuration (Grayson default, supports Belov, Richter, etc. later) */
export interface EngineConfig {
  /** Velar adjectival suffix treatment: 'stage' = Old Muscovite [ɨj], 'modern' = [ij], 'literary' = [ʌj], where the poem rhymes it with -ой (Grayson p. 302) */
  adjectival: 'stage' | 'modern' | 'literary';
}

/** Notation display preferences — pure cosmetic transforms, never modify engine data */
export interface NotationPreferences {
  /** false = ʌ (Grayson default), true = ə */
  reducedVowel: boolean;
  /** false = nn (Grayson default), true = nː */
  geminate: boolean;
  /** false = ʃʲʃʲ (Grayson default), true = ʃʲː */
  shcha: boolean;
  /** false = ɲ (Grayson default), true = nʲ */
  palatalNasal: boolean;
  /** Phase 3 — not wired yet */
  reconstitution: boolean;
}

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

/** Per-syllable transcription data */
export interface SyllableData {
  cyrillic: string;
  ipa: string;
  isStressed: boolean;
}

/** Per-character transcription log entry (for Phoneme Ribbon) */
export interface TranscriptionLogEntry {
  char: string;
  ipa: string;
  features: {
    type: 'vowel' | 'consonant' | 'sign' | 'glide' | 'cluster';
    [key: string]: any;
  };
  syllableIndex: number;
  position: number;
}

/** Full transcription result from the engine */
export interface TranscriptionResult {
  ipa: string;
  ipaUnderlying: string;
  syllables: SyllableData[];
  transcriptionLog: TranscriptionLogEntry[];
  source?: string;
}

/**
 * Proclitic reduction position relative to host word stress.
 * Determines vowel quality in proclitic transcription.
 * Binary model for v1; structured type supports future distance-sensitive reduction.
 */
export type ProcliticPosition =
  | null                    // Not a proclitic, or no host found
  | { type: 'pretonic' }    // Adjacent to host stress (first pretonic)
  | { type: 'remote' };     // Not adjacent to host stress
  // Future: | { type: 'distance'; syllables: number }

/** Special cluster match info */
export interface SpecialClusterInfo {
  startIndex: number;
  endIndex: number;
  cluster: string;
  ipa: string;
}


// ─────────────────────────────────────────────────────────────────────
// MODULE-LEVEL STATE (injectable dictionaries)
// ─────────────────────────────────────────────────────────────────────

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

/** Default engine configuration: Old Muscovite / Grayson */
export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  adjectival: 'stage',
};

// ─────────────────────────────────────────────────────────────────────
// NOTATION PREFERENCES (display transform)
// ─────────────────────────────────────────────────────────────────────

/**
 * Apply cosmetic notation preferences to an IPA string.
 * Pure display transform — engine data is never modified.
 *
 * @param ipa - The IPA string to transform
 * @param prefs - Notation preference settings
 * @param includeGeminates - Apply geminate notation (paper only, not ribbon)
 * @returns Transformed IPA string
 */
export function applyNotationPreferences(
  ipa: string,
  prefs: NotationPreferences,
  includeGeminates: boolean = false,
): string {
  if (!ipa) return ipa;
  let result = ipa;

  if (prefs.reducedVowel) {
    result = result.replace(/ʌ/g, 'ə');
  }
  if (prefs.shcha) {
    result = result.replace(/ʃʲʃʲ/g, 'ʃʲː');
  }
  if (prefs.palatalNasal) {
    result = result.replace(/ɲ/g, 'nʲ');
  }
  // Every long consonant, doubled or with ː, one way throughout (geminate-notation.ts, lane 161)
  if (includeGeminates) result = renderGeminates(result, prefs.geminate ? 'mark' : 'doubled');

  return result;
}

// ─────────────────────────────────────────────────────────────────────
// GRAYSON ENGINE
// ─────────────────────────────────────────────────────────────────────

export const GraysonEngine = {

  inventory: Object.freeze({
    vowels_stressed: {
      'а': 'ɑ', 'а_interpalatal': 'a',
      'о': 'o',
      'е': 'ɛ', 'е_interpalatal': 'e',
      'ё': 'o',
      'и': 'i',
      'ы': 'ɨ',
      'у': 'u',
      'ю': 'u',
      'я': 'ɑ', 'я_interpalatal': 'a',
      'э': 'ɛ'
    },
    vowels_unstressed: {
      'а_pretonic': 'ɑ', 'а_remote': 'ʌ',
      'о_pretonic': 'ɑ', 'о_remote': 'ʌ',
      'е_unstressed': 'ɪ',
      'и': 'i',
      'ы_unstressed': 'ɨ',
      'у_unstressed': 'u',
      'ю_unstressed': 'u',
      'я_unstressed': 'ɪ',
      'э_unstressed': 'ɪ'
    },
    consonants: {
      'б': 'b', 'п': 'p',
      'в': 'v', 'ф': 'f',
      'д': 'd', 'т': 't',
      'г': 'ɡ', 'к': 'k',
      'з': 'z', 'с': 's',
      'ж': 'ʒ', 'ш': 'ʃ',
      'х': 'x',
      'ц': 'ts',
      'ч': 'tʃʲ',
      'щ': 'ʃʲʃʲ',
      'л': 'l', 'л_hard': 'ɫ', 'л_soft': 'lʲ',
      'м': 'm',
      'н': 'n', 'н_soft': 'ɲ',
      'р': 'r',
      'й': 'j'
    } as Record<string, string>,
    markers: {
      'palatalization': 'ʲ',
      'stress': 'ˈ'
    }
  }),

  vowels: new Set(MODERN_VOWEL_LETTERS),
  consonants: new Set(['б', 'в', 'г', 'д', 'ж', 'з', 'й', 'к', 'л', 'м', 'н', 'п', 'р', 'с', 'т', 'ф', 'х', 'ц', 'ч', 'ш', 'щ']),
  alwaysSoft: new Set(['ч', 'щ', 'й']),
  alwaysHard: new Set(['ж', 'ш', 'ц']),

  // The clitics, from `clitic-data.ts`
  cliticData: CLITIC_DATA,
  proclitics: PROCLITICS,
  enclitics: ENCLITICS,

  // Special consonant clusters (Grayson p. 225-247)
  // These are detected and transcribed as units before letter-by-letter processing
  specialClusters: {
    ...SHCHA_CLUSTERS, ...LONG_CLUSTERS, // сч зч жч стч здч ссч → ʃʲʃʲ, longest first (shcha-clusters.ts; p. 236); тш дш чш тж дж тц дц (long-clusters.ts; pp. 237-238)
    // Sibilant mergers (Grayson pp. 235-236)
    'сш': 'ʃː',     // с + ш → long unvoiced postalveolar (p. 235)
    'зш': 'ʃː',     // з + ш → long unvoiced postalveolar (devoices, p. 235)
    'сж': 'ʒː',     // с + ж → long voiced postalveolar (voices, p. 236)
    'зж': 'ʒː',     // з + ж → long voiced postalveolar (p. 236)
  } as Record<string, string>,

  // Reflexive verb suffix clusters (Grayson p. 237-238)
  // "The clusters -тс-/-дс- and -тьс-/-дьс- resemble /ts/ but have an elongated stop"
  // These are ONLY checked at word end (suffix position)
  // The consonants only, before a word-final я: the я is its own vowel entry, [ʌ] (reflexive.ts)
  reflexiveSuffixes: {
    'тьс': 'tːs', 'дьс': 'tːs',  // купаться → /kuˈpɑtːsʌ/; Уладься! /u ˈɫɑ tːsʌ/ (p. 238)
    'тс': 'tːs', 'дс': 'tːs',   // боится → /bɑˈitːsʌ/; -дся (p. 238)
  } as Record<string, string>,

  // Word-specific cluster overrides (p. 239-240)
  wordSpecificClusters: {
    'что': { 'чт': 'ʃt' },
    'чтоб': { 'чт': 'ʃt' },
    'чтобы': { 'чт': 'ʃt' },
    'ничто': { 'чт': 'ʃt' }, ...CHTO_DERIVATIVES, // что-то, что-нибудь, что-либо, кое-что (common-exceptions.ts; Grayson p. 240)
    // Consonant deletion (стн, здн, рдц, лнц, вств, and the rest) and русский's single /s/ are rules, not word entries here:
    // consonant-deletion.ts (Grayson pp. 233, 242-246).
  } as Record<string, Record<string, string>>,

  // Exception words where normal phonological rules don't apply. The счаст- family
  // (Grayson 2012, p. 287, ch. 6 section 5) is lexical-exception.ts.
  exceptionWords: {
    // русский exception (Grayson p. 233): uses modern -кий (soft), not Old Muscovite
    'русский': { skipVelarAdjectival: true },
    'русская': { skipVelarAdjectival: true },
    'русское': { skipVelarAdjectival: true },
    'русские': { skipVelarAdjectival: true },
    'русского': { skipVelarAdjectival: true },
    'русскому': { skipVelarAdjectival: true },
    'русским': { skipVelarAdjectival: true },
    'русскими': { skipVelarAdjectival: true },
    'русской': { skipVelarAdjectival: true },
    'русских': { skipVelarAdjectival: true },
    'русскую': { skipVelarAdjectival: true },
    'русском': { skipVelarAdjectival: true },
  } as Record<string, any>,

  // Find special clusters in a word
  findSpecialClusters(word: string): SpecialClusterInfo[] {
    const cleanWord = word.toLowerCase();
    const clusters: SpecialClusterInfo[] = [];

    // Check word-specific clusters first (higher priority)
    const wordOverrides = this.wordSpecificClusters[cleanWord] ?? chnAsShn(cleanWord); // скучно, конечно, булочная (common-exceptions.ts; Grayson pp. 239, 294)
    if (wordOverrides) {
      for (const [cluster, ipa] of Object.entries(wordOverrides)) {
        let idx = cleanWord.indexOf(cluster);
        while (idx !== -1) {
          clusters.push({
            startIndex: idx,
            endIndex: idx + cluster.length - 1,
            cluster: cluster,
            ipa: ipa
          });
          idx = cleanWord.indexOf(cluster, idx + 1);
        }
      }
    }

    // Check reflexive suffixes (only at word end)
    for (const [suffix, ipa] of Object.entries(this.reflexiveSuffixes)) {
      if (cleanWord.endsWith(suffix + 'я')) {
        const startIdx = cleanWord.length - 1 - suffix.length;
        clusters.push({
          startIndex: startIdx,
          endIndex: cleanWord.length - 2,
          cluster: suffix,
          ipa: ipa
        });
        break; // Only one reflexive suffix per word
      }
    }

    // Check universal clusters
    for (const [cluster, ipa] of Object.entries(this.specialClusters)) {
      let idx = cleanWord.indexOf(cluster);
      while (idx !== -1) {
        // Skip if already covered
        const alreadyCovered = clusters.some(c =>
          (idx >= c.startIndex && idx <= c.endIndex) ||
          (idx + cluster.length - 1 >= c.startIndex && idx + cluster.length - 1 <= c.endIndex)
        );
        if (!alreadyCovered) {
          clusters.push({
            startIndex: idx,
            endIndex: idx + cluster.length - 1,
            cluster: cluster,
            ipa: ipa
          });
        }
        idx = cleanWord.indexOf(cluster, idx + 1);
      }
    }

    return adjustLongClusters(clusters.sort((a, b) => a.startIndex - b.startIndex), cleanWord); // джаз keeps one affricate; отцветать (long-clusters.ts)
  },

  // Check for vowel override in exception words
  getVowelOverride(word: string, charIndex: number, lookup: Parameters<typeof appendixFVowel>[2] = null): string | null {
    const cleanWord = stripMarks(word).toLowerCase();
    return lexicalExceptionVowelIndex(cleanWord) === charIndex ? 'ɑ' : commonExceptionVowel(cleanWord, charIndex) ?? appendixFVowel(cleanWord, charIndex, lookup); // сейчас, танцевать (common-exceptions.ts); loanwords (appendix-f.ts)
  },

  // -ая/-яя keeps /ɑ jɑ/ (Grayson pp. 124, 266; unstressed-a-endings.ts)
  isAyaSuffixVowel(word: string, charIndex: number, lookup: StressLookupResult | null = null): boolean {
    return isAyaSuffixVowel(stripMarks(word).toLowerCase(), charIndex, lookup, (w) => GraysonEngine.lookupStress(w));
  },

  // Check for Old Muscovite adjectival suffix -кий/-гий/-хий (Grayson p. 301-303)
  // When profile is 'stage': velars stay hard, и → [ɨ], й → [j]
  // Returns: { isVelarAdjectival: bool, charRole: 'velar'|'i'|'j'|null }
  checkVelarAdjectival(word: string, charIndex: number): { isVelarAdjectival: boolean; charRole: string | null } {
    const cleanWord = stripMarks(word).toLowerCase();
    const len = cleanWord.length;

    // Check if this word is an exception (e.g., русский uses modern -кий)
    const exception = this.exceptionWords[cleanWord];
    if (exception?.skipVelarAdjectival) {
      return { isVelarAdjectival: false, charRole: null };
    }

    // Check if word ends in -кий, -гий, or -хий
    if (len >= 3) {
      const ending = cleanWord.slice(-3);
      const velarEndings = ['кий', 'гий', 'хий'];

      if (velarEndings.includes(ending) && isVelarAdjective(cleanWord, (w) => this.lookupStress(w))) { // not элегий, стихий (velar-adjectival.ts)
        const suffixStart = len - 3;

        // Check which part of the suffix this charIndex is
        if (charIndex === suffixStart) {
          return { isVelarAdjectival: true, charRole: 'velar' };
        } else if (charIndex === suffixStart + 1) {
          return { isVelarAdjectival: true, charRole: 'i' };
        } else if (charIndex === suffixStart + 2) {
          return { isVelarAdjectival: true, charRole: 'j' };
        }
      }
    }
    return { isVelarAdjectival: false, charRole: null };
  },

  // Check for genitive ending -ого/-его where г → /v/ (Grayson p. 243)
  // Exception: много, строго, etc. where -ого is NOT a genitive ending
  checkGenitiveEnding(word: string, charIndex: number): boolean {
    const cleanWord = stripMarks(word).toLowerCase();
    const len = cleanWord.length;

    // Exceptions: words where -ого/-его is NOT a genitive ending
    const exceptions = new Set([
      'много', 'немного', 'строго', 'нестрого', 'убого',
      'отлого', 'полого', 'дорого', 'недорого'
    ]);

    if (exceptions.has(cleanWord.replace(/(?<=го)(то|нибудь|либо|таки)$/, ''))) return false;
    // A particle after the ending leaves it an ending: чего-то [tʃʲɪˈvotʌ], какого-нибудь
    if (/[ое]го(то|нибудь|либо|таки)$/.test(cleanWord)) return charIndex === cleanWord.search(/го(то|нибудь|либо|таки)$/);

    // Check if word ends in -ого or -его
    if (len >= 3) {
      const ending3 = cleanWord.slice(-3);
      if (ending3 === 'ого' || ending3 === 'его') {
        // The г is at position len - 2 (second to last character)
        const gPosition = len - 2;
        return charIndex === gPosition;
      }
    }

    return false;
  },

  // Look up stress from dictionary
  // Handles both old format and new kaikki format (including homographs)
  lookupStress(word: string): StressLookupResult | null {
    const cleanWord = stripMarks(word.normalize('NFC').replace(/\u0301/g, '')).toLowerCase();

    // Helper to normalize entry format
    const normalizeEntry = (entry: any, source: string = 'dictionary'): StressLookupResult | null => {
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
    };

    // Phase 1: Check SINGER_SUPPLEMENT first (authoritative overrides)
    // This catches critical corrections like и→"and" (not "the tenth letter")
    const supplementEntry = SINGER_SUPPLEMENT[cleanWord];
    if (supplementEntry) {
      return normalizeEntry(supplementEntry, 'supplement');
    }

    // Phase 1b: dictionary. A dotless spelling (stress −1, or Wiktionary's alternative spelling) yields to a stressed ё-spelling (lane 160, yo-restoration.ts)
    const exactEntry = STRESS_DICTIONARY[cleanWord];
    if (exactEntry && !yieldsToYo(cleanWord, exactEntry)) return normalizeEntry(exactEntry, 'dictionary');

    // Phase 2: ё-restoration. Publishers often print ⟨е⟩ where ⟨ё⟩ belongs
    const yoWord = findYoSpelling(cleanWord, (w) => STRESS_DICTIONARY[w] || SINGER_SUPPLEMENT[w], !!exactEntry);
    if (yoWord) {
      const result = normalizeEntry(STRESS_DICTIONARY[yoWord] || SINGER_SUPPLEMENT[yoWord], 'yo-restored');
      if (result) { result.canonicalForm = yoWord; result.originalInput = cleanWord; }
      return result;
    }
    if (exactEntry) return normalizeEntry(exactEntry, 'dictionary');

    // Phase 2b: Try ё→е normalization
    // Some dictionaries store the е-form even when ё is correct
    // If user types ёлка but dictionary has елка, try that
    if (cleanWord.includes('ё')) {
      const normalizedWord = cleanWord.replace(/ё/g, 'е');
      const normalizedEntry = STRESS_DICTIONARY[normalizedWord] || SINGER_SUPPLEMENT[normalizedWord];
      if (normalizedEntry) {
        const result = normalizeEntry(normalizedEntry, 'yo-normalized');
        if (result) {
          result.canonicalForm = cleanWord; // Keep the ё form as canonical
          result.originalInput = cleanWord;
        }
        return result;
      }
    }

    // Phase 3: No match found
    return null;
  },

  // Apply the case pattern from original word to canonical form
  // Preserves uppercase/lowercase pattern when restoring ё
  applyCasePattern(original: string, canonical: string): string {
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
  },

  isVowel(char: string): boolean {
    return this.vowels.has(char?.toLowerCase());
  },

  isConsonant(char: string): boolean {
    return this.consonants.has(char?.toLowerCase());
  },

  isPalatalized(char: string, nextChar: string | undefined): boolean {
    const c = char?.toLowerCase();
    const nc = nextChar?.toLowerCase();

    if (this.alwaysSoft.has(c)) return true;
    if (this.alwaysHard.has(c)) return false;
    if (nc === 'ь') return true;
    if (['е', 'ё', 'и', 'ю', 'я'].includes(nc as string)) return true;

    return false;
  },

  // The palatalization map, with a reason for every consonant, is computed in
  // palatalization.ts (row 175). Direct softening by the letter that follows:

  // Protected suffixes that must stay together as syllable units (Grayson p. 237-238)
  // Format: { cyrillic: 'suffix', placeholder: '◊' }
  // The placeholder replaces consonants, keeping the vowel visible for syllable counting
  protectedSuffixes: [
    { suffix: 'ться', placeholder: '◊', vowelKept: 'я' }, { suffix: 'дься', placeholder: '◊', vowelKept: 'я' }, // купаться, уладься
    { suffix: 'тся', placeholder: '◊', vowelKept: 'я' }, { suffix: 'дся', placeholder: '◊', vowelKept: 'я' },   // боится
  ],

  // Main syllabification entry point
  // Wraps the open-syllable logic with morphological exception handling
  /**
   * The word as read, with its silent letters out (consonant-deletion.ts): its syllables, with each silent letter put back into
   * the syllable of the letter read before it, and its palatalization map, keyed by index in the full word. Putting the letter back
   * that way keeps the Cyrillic division `syllabify` gives (серд|це, позд|но), which the score's hyphens follow; only the IPA's
   * division moves (/ˈsʲɛr tsɨ/, /ˈpoz nʌ/). A silent letter maps to
   * reason `cluster` (no softness of its own). With no silent letter this is `syllabify` and `computePalatalization` as they are.
   */
  readingOf(word: string, silent: ReadonlyMap<number, unknown>) {
    const kept: number[] = [];
    for (let i = 0; i < word.length; i++) if (!silent.has(i)) kept.push(i);
    const readWord = kept.map((i) => word[i]).join('');
    const readSyllables = this.syllabify(readWord);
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
      palatalize(
        compute: typeof computePalatalization,
        input: { stressIndex: number; lexicalSoft: Set<number>; lexicalHard: Set<number>; wordHard: Set<number>; loanHard: Set<number>; velarAdjectivalHard: Set<number> },
      ): ReturnType<typeof computePalatalization> {
        if (silent.size === 0) return compute({ word, syllables, ...input });
        const readMap = compute({
          word: readWord, syllables: readSyllables, stressIndex: input.stressIndex,
          lexicalSoft: onRead(input.lexicalSoft), lexicalHard: onRead(input.lexicalHard), wordHard: onRead(input.wordHard), loanHard: onRead(input.loanHard),
          velarAdjectivalHard: onRead(input.velarAdjectivalHard),
        });
        const map: ReturnType<typeof computePalatalization> = new Map();
        for (const [r, entry] of readMap) map.set(kept[r], entry);
        for (const i of silent.keys()) map.set(i, { soft: false, reason: 'cluster' });
        return map;
      },
    };
  },

  syllabify(word: string): string[] {
    const cleanWord = stripMarks(word).toLowerCase();

    // STEP 1: Check for protected suffixes and replace with placeholders
    let processedWord = cleanWord;
    let activeProtection: any = null;

    for (const protection of this.protectedSuffixes) {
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
    const rawSyllables = this.syllabifyOpenSyllable(processedWord);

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
  },

  // Core open-syllable logic (Maximum Onset Principle)
  // This is the original syllabify, now renamed and called by the wrapper
  syllabifyOpenSyllable(word: string): string[] {
    const chars = [...word];
    const syllables: string[] = [];
    let current = '';

    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      current += char;

      if (this.isVowel(char)) {
        let j = i + 1;
        // Advance through consonants AND soft/hard signs (they attach to consonants)
        while (j < chars.length && !this.isVowel(chars[j])) {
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
          // Keep at least one consonant for the next syllable (unless it's all signs)
          if (splitPoint === cluster.length - 1) {
            splitPoint = Math.max(1, cluster.length - 1);
          }
          current += cluster.slice(0, splitPoint).join('');
          syllables.push(current);
          current = '';
          i = i + splitPoint;
        }
      }
    }

    if (current && !syllables.includes(current)) {
      syllables.push(current);
    }

    return syllables.length > 0 ? syllables : [word];
  },

  countVowels(word: string): number {
    return [...word.toLowerCase()].filter(c => this.isVowel(c)).length;
  },

  // The stressed syllable of a word with ё, or -1: the ё, or a compound's later stress, четырёхкратный (yo-stress.ts; Grayson p. 50)
  findYoSyllable(word: string, stress: number | null = null): number {
    return yoStress(this.syllabify(stripMarks(word).toLowerCase()), stress);
  },

  // Check if word contains ё (for UI decisions)
  hasYo(word: string): boolean {
    const cleanWord = stripMarks(word).toLowerCase();
    return cleanWord.includes('ё');
  },

  getSyllablePosition(index: number, stressIndex: number, total: number): string {
    if (index === stressIndex) return 'stressed';
    if (stressIndex === -2) return 'stressed'; // Unknown stress: all vowels cardinal
    if (stressIndex === -1) return 'unstressed';
    if (index === stressIndex - 1) return 'pretonic';
    // Grayson p. 266, fn. 306: immediate post-tonic а stays /ɑ/ to distinguish from о
    if (index === stressIndex + 1) return 'posttonic-immediate';
    return 'remote';
  },

  // Transcribe vowel based on position and palatal context
  // Grayson Ch. 3: Fronting to [a] requires INTERPALATAL position (soft on both sides).
  // Fronting to [e] is broader: preceded by soft OR always-hard (ж/ш/ц), AND followed by soft.
  // These are separate code paths per Grayson Ch. 3 §4, pp. 104–107.
  transcribeVowel(
    vowel: string,
    position: string,
    isPrecededByPalatalized: boolean,
    isFollowedByPalatalized: boolean,
    precedingConsonant: string | null,
  ): string {
    vowel = vowel.toLowerCase();
    if (vowel === 'ё') return 'o'; // away from the main stress too: четырёхкратный /tʃɪ tɨ ˌrʲox ˈkrɑt nɨj/ (Grayson p. 50)

    // Interpalatal = preceded by soft C AND followed by soft C (Grayson p. 207)
    // Note: For word-initial position, the /j/ glide counts as "preceded by soft"
    const isInterpalatal = isPrecededByPalatalized && isFollowedByPalatalized;

    if (vowel === 'ё') return 'o'; // with or without the main stress: трёх- of трёхколёсный keeps its [o]
    // Always-hard consonants ж, ш, ц (Grayson p. 102-103)
    const isAfterAlwaysHard = ['ж', 'ш', 'ц'].includes(precedingConsonant as string);

    if (position === 'stressed') {
      // а → [a] only when interpalatal (Grayson p. 104)
      if (vowel === 'а') return isInterpalatal ? 'a' : 'ɑ';
      if (vowel === 'о') return 'o';

      // RULE B: Stressed [e] allophone (Grayson Ch. 3 §4, pp. 106–107)
      // Broader than interpalatal: preceded by soft consonant OR always-hard
      // (ж/ш/ц), AND followed by soft consonant or /j/.
      // The always-hard trio qualify as preceding triggers even though they
      // never palatalize. Separate code path from bright [a] (which genuinely
      // requires interpalatal — the always-hard trio do NOT qualify there).
      if (vowel === 'е') {
        const ePrecededByEligible = isPrecededByPalatalized || isAfterAlwaysHard;
        return (ePrecededByEligible && isFollowedByPalatalized) ? 'e' : 'ɛ';
      }

      // и after ж/ш/ц → ɨ (Grayson p. 93-95)
      if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
      if (vowel === 'ы') return 'ɨ';
      if (vowel === 'у') return 'u';
      if (vowel === 'ю') return 'u';
      // я → [a] only when interpalatal (Grayson p. 104)
      if (vowel === 'я') return isInterpalatal ? 'a' : 'ɑ';

      // RULE A: -э- only checks FOLLOWING consonant for [e] (Grayson p. 207)
      // "-э- shifts from /ɛ/ to [e] when followed by a palatalized consonant"
      // (Note: -э- cannot follow soft consonants orthographically)
      if (vowel === 'э') return isFollowedByPalatalized ? 'e' : 'ɛ';
    } else if (position === 'pretonic' || position === 'initial') { // 'initial': а, о that begin the word (p. 97)
      if (vowel === 'а' || vowel === 'о') return 'ɑ';
      // е after ж/ш/ц → ɨ (Grayson p. 102-103)
      // Interpalatal: /ɪ/ fronts to /i/ (Grayson p. 125, Ch. 3.7)
      if (vowel === 'е') return isAfterAlwaysHard ? 'ɨ' : (isInterpalatal ? 'i' : 'ɪ');
      if (vowel === 'я' || vowel === 'э') return isInterpalatal ? 'i' : 'ɪ';
      // и after ж/ш/ц → ɨ (Grayson p. 102)
      if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
      if (vowel === 'ы') return 'ɨ';
      if (vowel === 'у' || vowel === 'ю') return 'u';
    } else if (position === 'posttonic-immediate') {
      // Grayson p. 266, footnote 306: "This guide suggests that -а- in
      // the immediate-post-stress position be read as /ɑ/ in order to
      // aurally differentiate from words that have the letter -о- in
      // the same position."
      // Example: блюдa /ˈblʲu dɑ/ (platters) vs блюдо /ˈblʲu dʌ/ (a platter)
      if (vowel === 'а') return 'ɑ';
      // Unstressed я is [ɪ] (/i/ interpalatal), word-final too (Grayson pp. 266, 271-272, 285-286; reconstitution restores [ɑ])
      if (vowel === 'я') return isInterpalatal ? 'i' : 'ɪ';
      if (vowel === 'о') return 'ʌ';
      // Other vowels follow remote patterns
      // Interpalatal: /ɪ/ fronts to /i/ (Grayson p. 125, Ch. 3.7)
      if (vowel === 'е') return isAfterAlwaysHard ? 'ɨ' : (isInterpalatal ? 'i' : 'ɪ');
      if (vowel === 'э') return isInterpalatal ? 'i' : 'ɪ';
      if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
      if (vowel === 'ы') return 'ɨ';
      if (vowel === 'у' || vowel === 'ю') return 'u';
    } else {
      // Remote unstressed positions (Grayson p. 109-112)
      if (vowel === 'а') return 'ʌ';
      if (vowel === 'о') return 'ʌ';
      // е after ж/ш/ц → ɨ (Grayson p. 102-103)
      // Interpalatal: /ɪ/ fronts to /i/ (Grayson p. 125, Ch. 3.7)
      if (vowel === 'е') return isAfterAlwaysHard ? 'ɨ' : (isInterpalatal ? 'i' : 'ɪ');
      if (vowel === 'я' || vowel === 'э') return isInterpalatal ? 'i' : 'ɪ';
      // и after ж/ш/ц → ɨ (Grayson p. 102)
      if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
      if (vowel === 'ы') return 'ɨ';
      if (vowel === 'у' || vowel === 'ю') return 'u';
    }

    return vowel;
  },

  // The sung form of a consonant, given its softness from the palatalization map.
  // The map is the only source of softness (palatalization.ts); nothing here re-derives it.
  transcribeConsonant(consonant: string, soft: boolean): string {
    consonant = consonant.toLowerCase();
    const base = this.inventory.consonants[consonant] || consonant;
    if (consonant === 'л') return soft ? 'lʲ' : 'ɫ';
    if (consonant === 'н' && soft) return 'ɲ';
    if (soft && !this.alwaysSoft.has(consonant)) {
      return consonant === 'ц' ? 'tʲsʲ' : base + 'ʲ'; // ц is soft only lexically: Grayson's tʲsʲ, tie bar omitted (pp. 168, 283-284)
    }
    return base;
  },

  transcribe(
    word: string,
    stressIndex: number = -1,
    isClitic: boolean = false,
    procliticPosition: ProcliticPosition = null,
    config: EngineConfig = DEFAULT_ENGINE_CONFIG,
  ): TranscriptionResult {
    const cleanWord = stripMarks(word).toLowerCase();

    // Check for isolated clitic — use canonical form from registry
    // (Phrase-context clitics have procliticPosition set by the caller)
    const cliticInfo = this.cliticData.get(cleanWord);
    if (cliticInfo && isClitic && !procliticPosition && this.countVowels(cleanWord) === 0) {
      // Return canonical citation form for isolated clitic
      const cliticPal = computePalatalization({ word: cleanWord }).get(0); // reasons here too (row 175)
      return {
        ipa: cliticInfo.canonicalIpa,
        ipaUnderlying: cliticInfo.canonicalIpa,
        syllables: [{
          cyrillic: cleanWord,
          ipa: cliticInfo.canonicalIpa,
          isStressed: false
        }],
        transcriptionLog: [{
          char: cleanWord,
          ipa: cliticInfo.canonicalIpa,
          features: {
            type: 'consonant' as const,
            soft: (cliticPal ?? { soft: false }).soft,
            palReason: (cliticPal ?? { reason: 'no-soft-follower' }).reason,
            source: 'isolated-clitic',
            note: 'Canonical citation form — contextual pronunciation varies'
          },
          syllableIndex: 0,
          position: 0
        }],
        source: 'isolated-clitic'
      };
    }

    // Letters written but not read (Grayson pp. 233, 242-246, consonant-deletion.ts). The syllables and the palatalization map are
    // taken from the letters that ARE read, so поздний divides and softens as позний would (its з soft before the soft н).
    const silent = appendixFSilent(cleanWord, this.lookupStress(cleanWord), commonExceptionSilent(cleanWord, silentLetters(cleanWord)), () => ({ cluster: 'loanword', page: 'p. 344', geminateSimplified: true })); // сейчас's й (p. 288); loanword pairs (appendix-f.ts)
    const read = this.readingOf(cleanWord, silent);
    const syllables = read.syllables;
    const vowelCount = this.countVowels(cleanWord);

    // Find special clusters (e.g., сч → /ʃʲʃʲ/)
    const specialClusters = this.findSpecialClusters(cleanWord);

    // ё carries the stress, unless the dictionary's falls later (a compound: yo-stress.ts); a hyphenated compound arrives here without its hyphen
    const lookup = this.lookupStress(cleanWord);
    const yoSyllable = this.findYoSyllable(cleanWord, lookup && lookup.source !== 'yo-normalized' ? lookup.stress : stressIndex);
    let effectiveStress: number;
    if (yoSyllable !== -1) {
      // ё found: stress is locked to that syllable
      effectiveStress = yoSyllable;
    } else if (vowelCount === 1 && !isClitic) {
      // Monosyllable (non-clitic): stress on only syllable
      effectiveStress = 0;
    } else {
      // Normal case: use provided stress index
      effectiveStress = stressIndex;
    }

    // Compute COMPLETE palatalization map for the whole word (Grayson p. 207-209)
    // This includes regressive AND progressive palatalization (for р after front vowels)
    // Architecture: single source of truth computed BEFORE any transcription
    const lexicalSoft = new Set(lexicalSoftIndices(cleanWord, lookup)); // ц, ш softened by lemma (Grayson pp. 163, 168, 283-284)
    const modernSya = lookup || effectiveStress === vowelCount - 1 ? null : modernReflexive(cleanWord); /* a stressed -ся after a vowel is a stem's (гнуся́) */ const reflexiveS = reflexiveParticleAt(cleanWord, lookup ?? (modernSya ? this.lookupStress(modernSya) : null)); // the с of a reflexive -ся reads hard, Grayson pp. 282, 284
    const velarAdjHard = new Set<number>(); // к, г, х kept hard in -кий/-гий/-хий by the stage profile (Grayson pp. 301-303)
    if (config.adjectival !== 'modern') {
      for (let k = 0; k < cleanWord.length; k++) if (this.checkVelarAdjectival(cleanWord, k).charRole === 'velar') velarAdjHard.add(k);
    }
    const palMap = read.palatalize(computePalatalization, {
      stressIndex: effectiveStress,
      lexicalSoft: new Set([...lexicalSoft, ...lexicalSoftRIndices(cleanWord, lookup), ...commonExceptionSoft(cleanWord)]),
      lexicalHard: new Set(reflexiveS >= 0 ? [reflexiveS] : []), wordHard: new Set(commonExceptionHard(cleanWord)), loanHard: new Set(appendixFHard(cleanWord, lookup)), // сейчас's с (p. 288); loanwords (appendix-f.ts)
      velarAdjectivalHard: velarAdjHard,
    });
    const jAfterI = new Set<number>(); // a й not read after an /i/ from а (Чайковский, Grayson p. 32), filled while the vowels are read

    // Build a map of character position in full word to track palatalization
    let charIndexInWord = 0;

    let ipa = '';
    const syllableData: SyllableData[] = [];
    const transcriptionLog: TranscriptionLogEntry[] = [];

    syllables.forEach((syl, sylIdx) => {
      // For proclitics with host-stress-aware reduction, use procliticPosition
      // This overrides the default 'unstressed' position for accurate vowel reduction
      let position: string;
      if (isClitic && procliticPosition) {
        position = procliticPosition.type;  // 'pretonic' or 'remote' based on host word stress
      } else {
        position = this.getSyllablePosition(sylIdx, effectiveStress, syllables.length);
      }
      let sylIpa = '';
      const chars = [...syl];

      // v5.11.45: Always add stress mark for stressed syllables
      // Previously only polysyllables got marks in underlying IPA, causing
      // monosyllables to lose their mark after cross-word assimilation
      if (position === 'stressed' && effectiveStress >= 0) {
        sylIpa += 'ˈ';
      }

      for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        const globalIndex = charIndexInWord + i; // Position in full word

        // Log soft/hard signs before skipping
        if (char === 'ь' || char === 'ъ') {
          transcriptionLog.push({
            char: char,
            ipa: '',  // Signs produce no sound of their own (v5.11.1)
            features: {
              type: 'sign' as any,
              signType: char === 'ь' ? 'soft' : 'hard', ...(char === 'ъ' && palMap.get(globalIndex - 1)?.reason === 'hard-sign-vzs' ? { prefixFinal: chars[i - 1] ?? [...cleanWord][globalIndex - 1] } : {}), ...(char === 'ь' && palMap.get(globalIndex - 1)?.reason === 'cluster' && /[тд]ься$/.test(cleanWord) && globalIndex === cleanWord.length - 3 ? { clusterSource: cleanWord.slice(-4, -1) } : {}), // lane 166: the prefix's в, с, з (p. 193); lane 169: the ь of -ться, -дься (p. 198)
              silent: true  // Mark as silent for ribbon display
            },
            syllableIndex: sylIdx,
            position: globalIndex
          });
          continue;
        }

        if (jAfterI.has(globalIndex)) {
          transcriptionLog.push({ char, ipa: '', features: { type: 'consonant', soft: true, palReason: 'always-soft', silent: true, jAfterI: true }, syllableIndex: sylIdx, position: globalIndex });
          continue;
        }

        // A letter not read (Grayson pp. 233, 242-246): no sound, logged for the word card's silent-letter note
        const silentInfo = silent.get(globalIndex);
        if (silentInfo) {
          transcriptionLog.push({
            char,
            ipa: '',
            features: {
              type: 'consonant',
              soft: false,
              palReason: 'cluster',
              silent: true,
              ...(silentInfo.byTradition ? { silentByTradition: true } : silentInfo.geminateSimplified ? { geminateSimplified: true } : { deletionCluster: true }),
              clusterSource: silentInfo.cluster, ...(silentInfo.rootSingle ? { rootSingle: true } : {}), // класс vs русский (pp. 232-233)
            },
            syllableIndex: sylIdx,
            position: globalIndex
          });
          continue;
        }

        // Check if this character is part of a special cluster
        const clusterInfo = specialClusters.find(c =>
          globalIndex >= c.startIndex && globalIndex <= c.endIndex
        );

        if (clusterInfo) {
          // One long sound is output at the last letter, so it opens the next syllable (отца /ɑ ˈtːsɑ/, p. 238); [ʃn], [ʃt] are two sounds, one a letter (скуч|ный)
          const two = /^ʃ[nɲt]$/.test(clusterInfo.ipa); if (two) sylIpa += clusterInfo.ipa[globalIndex - clusterInfo.startIndex];
          if (globalIndex === (/ː|ʃʲʃʲ/.test(clusterInfo.ipa) ? clusterInfo.endIndex : clusterInfo.startIndex)) {
            if (!two) sylIpa += clusterInfo.ipa;

            transcriptionLog.push({
              char: clusterInfo.cluster,
              ipa: clusterInfo.ipa,
              features: {
                type: 'cluster',
                clusterChars: clusterInfo.cluster.length
              },
              syllableIndex: sylIdx,
              position: clusterInfo.startIndex
            });
          }
          continue;
        }

        if (this.isVowel(char)) {
          const prevCharInSyllable = chars[i - 1];
          // Use word-level previous char for j-glide and interpalatal detection
          const prevCharInWord = cleanWord[globalIndex - 1];

          // Standard j-glide: iotated vowels at word-initial or after vowel/ъ/ь
          let needsGlide = ['е', 'ё', 'ю', 'я'].includes(char) &&
                           (globalIndex === 0 || this.isVowel(prevCharInWord) || prevCharInWord === 'ь' || prevCharInWord === 'ъ') && !appendixFNoGlide(cleanWord, globalIndex, lookup); // поэтесса, ателье (p. 346)

          // EXCEPTION: -ии suffix (Grayson p. 89, 120)
          // The suffix -ии is pronounced /i ji/ for singing clarity.
          // This is an exception to the rule that и after vowels doesn't get a j-glide.
          // Example: странствии → /ˈstrɑnst vʲi ji/, в здании → /v ˈzdɑ ɲi ji/
          const isIiSuffix = char === 'и' && prevCharInWord === 'и' && globalIndex === cleanWord.length - 1;
          if (isIiSuffix) {
            needsGlide = true;
          }

          // Add j-glide to IPA and log it
          if (needsGlide) {
            sylIpa += 'j';

            // Determine j-glide source for ribbon display
            let jGlideSource = 'iotated';  // default: iotated vowel
            if (isIiSuffix) {
              jGlideSource = 'ii-suffix';
            } else if (prevCharInWord === 'ь') {
              jGlideSource = 'after-sign';
            } else if (prevCharInWord === 'ъ') {
              jGlideSource = 'after-sign';
            } else if (this.isVowel(prevCharInWord)) {
              jGlideSource = 'after-vowel';
            } else if (globalIndex === 0) {
              jGlideSource = 'word-initial';
            }

            // Log j-glide for Phoneme Ribbon
            transcriptionLog.push({
              char: '',  // No Cyrillic character - it's implicit
              ipa: 'j',
              features: {
                type: 'glide',
                source: jGlideSource,
                triggeredBy: char  // The vowel that triggered the glide
              },
              syllableIndex: sylIdx,
              position: globalIndex - 0.5  // Position between prev and current char
            });
          }

          // Initialize vowel tracking
          let vowelIpa: string | null = null;
          const vowelFeatures: any = {
            type: 'vowel',
            position: position,
            interpalatal: false,
            afterHard: false,
            exception: null
          };

          // Check for exception word vowel override
          const vowelOverride = this.getVowelOverride(cleanWord, globalIndex, lookup);
          if (vowelOverride !== null) {
            vowelIpa = vowelOverride;
            vowelFeatures.exception = lexicalExceptionVowelIndex(cleanWord) === globalIndex ? 'lexical-exception' : commonExceptionVowel(cleanWord, globalIndex) !== null ? commonExceptionVowelName(cleanWord) : 'loanword';
            vowelFeatures.word = cleanWord;
          }

          // Check for -ая/-яя suffix exception (Grayson p. 124)
          // These endings are ALWAYS /ɑjɑ/, never reduced
          if (vowelIpa === null && this.isAyaSuffixVowel(cleanWord, globalIndex, lookup)) {
            vowelIpa = 'ɑ';
            vowelFeatures.exception = 'aya-suffix';
          }

          // Reflexive я: [ʌ] in -ться/-тся (p. 109); else [ɑ] right after the stress (улёгся, грызся, pp. 216, 233) and [ʌ] further
          if (vowelIpa === null && reflexiveS >= 0 && globalIndex === cleanWord.length - 1) { // (вьющийся /sʌ/ p. 197, p. 282; lane 169)
            const tsya = /[тд](ь)?ся$/.test(cleanWord); // -дься, -дся too (Уладься! /u ˈɫɑ tːsʌ/, p. 238)
            vowelIpa = tsya ? 'ʌ' : position === 'stressed' || position === 'posttonic-immediate' ? 'ɑ' : 'ʌ';
            vowelFeatures.exception = tsya ? 'reflexive' : vowelIpa === 'ɑ' ? 'reflexive-sa' : 'reflexive-remote';
          }

          // Check for Old Muscovite velar adjectival suffix -кий/-гий/-хий (Grayson p. 301-303)
          // 'stage': и → [ɨ] after hard velar; 'literary' (rhymed with -ой, p. 302): [ʌ]
          const velarAdj = this.checkVelarAdjectival(cleanWord, globalIndex);
          if (vowelIpa === null && velarAdj.isVelarAdjectival && velarAdj.charRole === 'i' && config.adjectival !== 'modern') {
            vowelIpa = config.adjectival === 'literary' ? 'ʌ' : 'ɨ';
            vowelFeatures.exception = config.adjectival === 'literary' ? 'velar-adjectival-rhyme' : 'velar-adjectival';
          }

          // Normal vowel transcription (if no exception applied)
          if (vowelIpa === null) {
            // Check preceding consonant palatalization (using regressive analysis)
            // Use word-level previous char, not within-syllable
            const prevConsonant = this.isConsonant(prevCharInWord) ? prevCharInWord : null;
            const prevGlobalIndex = globalIndex - 1;

            // Check if preceded by a special cluster (for interpalatal)
            const prevCluster = specialClusters.find(c => c.endIndex === prevGlobalIndex);

            // Iotated vowels at word-initial or after vowel/ъ/ь produce /j/ glide
            // The /j/ glide counts as a palatalizing agent (Grayson p. 125)
            const iotatedVowels = ['е', 'ё', 'ю', 'я'];
            const isIotated = iotatedVowels.includes(char);
            const isWordInitialOrAfterVowel = globalIndex === 0 ||
              this.isVowel(prevCharInWord) || prevCharInWord === 'ъ' || prevCharInWord === 'ь';
            const precededByJGlide = isIotated && isWordInitialOrAfterVowel;

            const isPrecededByPal = prevCluster ?
              /[ʲɲ]/.test(prevCluster.ipa) :
              (prevConsonant ?
                (softAt(palMap, prevGlobalIndex) || this.isPalatalized(prevConsonant, char)) :
                precededByJGlide);  // Word-initial iotated → preceded by /j/

            // Check following consonant palatalization (Grayson p. 104, 106: interpalatal requires BOTH)
            // Find the next consonant after this vowel - must search in FULL WORD, not just current syllable
            let followingConsonant: string | null = null;
            let followingConsonantGlobalIndex = -1;
            const wordChars = [...cleanWord];
            for (let j = globalIndex + 1; j < wordChars.length; j++) {
              if (wordChars[j] === 'ь' || wordChars[j] === 'ъ' || silent.has(j)) continue;
              if (this.isConsonant(wordChars[j])) {
                followingConsonant = wordChars[j];
                followingConsonantGlobalIndex = j;
                break;
              }
              if (this.isVowel(wordChars[j])) break; // Hit another vowel first
            }

            // Check if the following consonant is part of a special cluster
            // If so, check the cluster's IPA for palatalization, not the Cyrillic letter
            const followingCluster = followingConsonant ?
              specialClusters.find(c =>
                followingConsonantGlobalIndex >= c.startIndex &&
                followingConsonantGlobalIndex <= c.endIndex
              ) : null;

            let isFollowedByPal = false;
            if (followingConsonant === 'й') {
              // й always counts as palatalized
              isFollowedByPal = true;
            } else if (followingCluster) {
              // Check the cluster's IPA output for palatalization
              // e.g., чн→/ʃn/ starts with /ʃ/ which is hard (no ʲ at start)
              // But сч→/ʃʲʃʲ/ starts with /ʃʲ/ which is soft
              const clusterIPA = followingCluster.ipa;
              // The first sound in the cluster is what follows the vowel
              isFollowedByPal = clusterIPA.length > 1 && clusterIPA[1] === 'ʲ';
            } else if (followingConsonant) {
              // Normal case: check the Cyrillic consonant
              isFollowedByPal = softAt(palMap, followingConsonantGlobalIndex); // the map alone: всякий's к is hard (Dann, 2026-11-19)
            } else {
              // No following consonant found - check if next vowel is iotated
              // Iotated vowels (е, ё, ю, я) produce /j/ glide which is a palatalizing agent
              // This handles cases like её where /j/-[vowel]-/j/ is interpalatal
              const iotatedV = ['е', 'ё', 'ю', 'я'];
              for (let j = globalIndex + 1; j < wordChars.length; j++) {
                if (wordChars[j] === 'ь' || wordChars[j] === 'ъ') continue;
                if (this.isVowel(wordChars[j])) {
                  // A stressed е before и is [e]: "followed by a palatalized phoneme" (Grayson p. 106; музеи /mu ˈzʲe i/, p. 107)
                  isFollowedByPal = iotatedV.includes(wordChars[j]) || (wordChars[j] === 'и' && (char === 'е' || char === 'э') && position === 'stressed');
                  break;
                }
                if (this.isConsonant(wordChars[j])) break;
              }
            }

            // Capture interpalatal and afterHard features
            const prevConsonantForFeatures = this.isConsonant(prevCharInWord) && !lexicalSoft.has(prevGlobalIndex) ? prevCharInWord : null; // after lexical ц, и stays [i] (Grayson p. 284)
            vowelFeatures.interpalatal = isPrecededByPal && isFollowedByPal && prevCharInWord !== 'ъ';
            vowelFeatures.afterHard = ['ж', 'ш', 'ц'].includes(prevConsonantForFeatures as string);
            if (globalIndex === 0 && position === 'remote' && (char === 'а' || char === 'о')) vowelFeatures.position = 'initial'; // [ɑ] however far from the stress (Grayson p. 97)
            // Unstressed а after the letter ч or щ (Grayson pp. 101, 112, 128; unstressed-a-endings.ts)
            const jNext = 'еёюя'.includes(wordChars[globalIndex + 1] ?? '-'), cha = vowelFeatures.position !== 'stressed' && effectiveStress >= 0 && (followingConsonant || jNext) ? chaReduced(cleanWord, wordChars, globalIndex, followingConsonant ? followingConsonantGlobalIndex : globalIndex + 1, sylIdx < effectiveStress, isFollowedByPal || jNext, (c) => this.isConsonant(c)) : null; // before /j/ too (p. 101)
            if (cha) { vowelIpa = cha.ipa; vowelFeatures.exception = 'cha-reduced'; if (cha.jAt !== undefined) jAfterI.add(cha.jAt); }
            else vowelIpa = this.transcribeVowel(char, vowelFeatures.position, isPrecededByPal, isFollowedByPal, prevConsonantForFeatures);
            if (vowelFeatures.position === 'stressed' && (char === 'е' || char === 'э') && vowelIpa === 'e') vowelFeatures.closedBySoft = true; // the [e] of pp. 106-107: a soft sound follows (lane 166)
          }

          sylIpa += vowelIpa;

          // Populate transcriptionLog for vowel
          transcriptionLog.push({
            char: char,
            ipa: vowelIpa!,
            features: vowelFeatures,
            syllableIndex: sylIdx,
            position: globalIndex
          });
        } else if (this.isConsonant(char)) {
          // Softness and its reason come from the palatalization map alone (palatalization.ts).
          const pal = palMap.get(globalIndex) ?? { soft: false, reason: 'no-soft-follower' as const };

          // Genitive -ого/-его: г → /v/ (Grayson p. 243)
          const isGenitiveG = (char === 'г') && this.checkGenitiveEnding(cleanWord, globalIndex);
          const plainL = char === 'л' && !pal.soft && appendixFPlainL(cleanWord, lookup).includes(globalIndex); // тремоло (p. 350)
          const mergedDz = char === 'ц' && silent.get(globalIndex + 1)?.cluster === 'цз'; // Лао Цзы /ɫɑo ˈdzɨ/ (Grayson p. 223)
          const consonantIpa = mergedDz ? 'dz' : isGenitiveG ? 'v' : plainL ? 'l' : this.transcribeConsonant(char, pal.soft);
          sylIpa += consonantIpa;

          transcriptionLog.push({
            char: char,
            ipa: consonantIpa,
            features: {
              type: 'consonant',
              soft: pal.soft, // the map's verdict, so й says soft too
              palReason: pal.reason,
              genitiveEnding: isGenitiveG, ...(mergedDz && { mergedDz: true }),
              ...(globalIndex === reflexiveS && { reflexive: true })
            },
            syllableIndex: sylIdx,
            position: globalIndex
          });
        }
      }

      charIndexInWord += syl.length;

      syllableData.push({
        cyrillic: syl,
        ipa: sylIpa.replace(/^ˈ/, ''),
        isStressed: position === 'stressed' && effectiveStress >= 0
      });

      ipa += sylIpa;
    });

    // Step 2 (Grayson p. 247): Apply regressive voicing assimilation
    ipa = agaAspirate(cleanWord, lexicalGk(cleanWord, applyRegressiveVoicing(ipa), transcriptionLog), transcriptionLog); // мягк-, лёгк-: г before к is [x] (lexical-gk.ts); ага: г is [h] (common-exceptions.ts)

    // Sync syllable IPAs with word-level assimilation (v5.10.20)
    // Cross-syllable clusters (e.g., кз in вок-зал) are only caught at word level
    // Re-split the assimilated word IPA back into syllables
    // Every assimilation here swaps a sound for one of the same length (d → t, ts → dz), so the split is by length: a count of
    // segments drifts where [t] + [s] re-parses as one [ts] (подсказка, lane 169). By segments only if the length moved.
    const flat = ipa.replace(/ˈ/g, '');
    const byLength = flat.length === syllableData.reduce((n, syl) => n + syl.ipa.length, 0);
    const assimilatedSegments = parseIPASegments(flat);
    let at = 0;
    syllableData.forEach(syl => {
      const n = byLength ? syl.ipa.length : parseIPASegments(syl.ipa).length;
      syl.ipa = byLength ? flat.slice(at, at + n) : assimilatedSegments.slice(at, at + n).join('');
      at += n;
    });

    // Sync transcriptionLog to match surface IPA after voicing assimilation (v5.10.20)
    annotatePalatalization(transcriptionLog, cleanWord, palMap, (ch) => this.inventory.consonants[ch] || ch);
    // A softening trigger is the next consonant READ: before a silent letter, name the one after it (честнее: с softens before н)
    if (silent.size > 0) {
      for (const e of transcriptionLog) {
        if (e.features?.type !== 'consonant' || e.features.trigger !== '' || !silent.has(e.position + 1)) continue;
        let next = e.position + 1;
        while (silent.has(next)) next++;
        const after = transcriptionLog.find((x) => x.position === next && x.features?.type === 'consonant');
        if (after) e.features.trigger = after.ipa;
      }
    }

    followVoicing(transcriptionLog, syllableData, voicelessToVoiced, voicedToVoiceless); // the log was built before voicing (log-assimilation.ts)
    // Lane 166: settle each voiced log entry against its agent, so the card names it (voicing-agent.ts).
    settleVoicingAgents(transcriptionLog, cleanWord, voicelessToVoiced, voicedToVoiceless);
    // Final consonant devoicing (Grayson Ch. 4 Sec. 4, pp. 199-202)
    // For clitics, devoicing is deferred to cross-word stage (boundary-dependent)
    // For standalone words, apply devoicing now
    let ipaSurface = ipa;
    if (!isClitic) {
      // Exception: бог → /box/ (Grayson p. 144) — г becomes /x/ not /k/
      // This is a Church Slavonic preservation
      if (cleanWord === 'бог' && ipa.endsWith('ɡ')) {
        ipaSurface = ipa.slice(0, -1) + 'x';
        // Update syllable data to show /x/ not /ɡ/
        const lastSyl = syllableData[syllableData.length - 1];
        if (lastSyl && lastSyl.ipa.endsWith('ɡ')) {
          lastSyl.ipa = lastSyl.ipa.slice(0, -1) + 'x';
        }
        // Update transcriptionLog for the final г
        const lastConsonantEntry = [...transcriptionLog].reverse().find(e => e.char === 'г');
        if (lastConsonantEntry) {
          lastConsonantEntry.ipa = 'x';
          lastConsonantEntry.features.bogException = true;
          lastConsonantEntry.features.finalDevoicing = false; // Not standard devoicing
        }
      } else {
        ipaSurface = applyFinalDevoicing(ipa);
      }
    }

    return { ipa: ipaSurface, ipaUnderlying: ipa, syllables: syllableData, transcriptionLog };
  },

  // Voicing, inside a word (`word-voicing.ts`) and across words (`cross-word-voicing.ts`)
  voicedToVoiceless,
  voicelessToVoiced,
  parseIPASegments,
  getFinalConsonant,
  getInitialConsonant,
  applyCrossWordAssimilation,
};

// ─────────────────────────────────────────────────────────────────────
// CONVENIENCE API
// ─────────────────────────────────────────────────────────────────────

/**
 * Transcribe a single Russian word to IPA.
 * Convenience wrapper that handles stress lookup + engine transcription in one call.
 *
 * @param word - Russian word (Cyrillic)
 * @param config - Optional engine configuration (defaults to Grayson/Old Muscovite)
 * @returns Full transcription result with surface IPA, underlying IPA, syllable breakdown, and log
 */
export function transcribeWord(word: string, config?: EngineConfig): TranscriptionResult {
  const cleanWord = stripMarks(word).toLowerCase();
  const isProclitic = GraysonEngine.proclitics.has(cleanWord);
  const isEnclitic = GraysonEngine.enclitics.has(cleanWord);
  const isClitic = isProclitic || isEnclitic;

  // Look up stress from dictionary
  const lookup = GraysonEngine.lookupStress(cleanWord);
  const stressIndex = lookup ? lookup.stress : -2; // -2 = unknown stress (VERIFY cascade)

  return GraysonEngine.transcribe(cleanWord, stressIndex, isClitic, null, config);
}
