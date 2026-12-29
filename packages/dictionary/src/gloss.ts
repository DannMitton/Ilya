/**
 * @ilya/dictionary – Gloss Pipeline
 *
 * Functions for extracting, cleaning, formatting, and truncating
 * dictionary glosses for display in the word stack.
 *
 * The pipeline handles:
 * - Bilingual {en, fr} gloss objects
 * - Verbose kaikki.org grammatical descriptions
 * - Semicolon-separated multi-sense entries
 * - Lemma fallback for inflected forms
 * - Curated gloss overrides for common words
 * - Truncation to word/character limits for display
 *
 * The language is a parameter (default: 'en'). The dictionary is not: the
 * lookups read the one that `setDictionary` (`dictionary-store.ts`) was last
 * given, so a test must load one first.
 */

import { stripMarks, withoutAcute } from './word-marks';
import { countModernVowelLetters } from './vowel-letters';
import type { BilingualGloss, GlossLanguage, DictionaryEntry } from './types';
import { entryOf } from './dictionary-store';
import { CURATED_GLOSSES } from './curated-glosses';
import { CURATED_FORM_GLOSSES } from './curated-form-glosses';
import { LIBRARY_GLOSSES } from './library-glosses';
import { describesName, nameInLatinLetters } from './name-glosses';
import { normalizePoetic } from './poetic-normalizer';

/**
 * Look up the raw dictionary entry for a word, preserving all fields
 * including full glosses (E/F), part of speech (p), lemma (l), and
 * stress (s). Returns null if the word is not found.
 *
 * Used by the Dictionary panel in the Inspector to display complete
 * dictionary information. The returned entry is the same object stored
 * in the dictionary — do not mutate it.
 *
 * For homographs, returns an array of entries.
 *
 * @param word - Cyrillic word to look up (any case, may include punctuation)
 * @returns Raw dictionary entry, array of entries (homographs), or null
 */
export function lookupFullEntry(word: string): DictionaryEntry | DictionaryEntry[] | null {
  const clean = stripMarks(withoutAcute(word))
    .replace(/[-–—]+$/, '')
    .toLowerCase();
  const entry = entryOf(clean);
  if (entry) return entry;

  // Poetic normalization fallback: try soft-sign contraction rules
  const candidates = normalizePoetic(clean);
  for (const candidate of candidates) {
    const normalized = entryOf(candidate);
    if (normalized) {
      // Return a shallow copy tagged with provenance (never mutate the dictionary)
      if (Array.isArray(normalized)) {
        return normalized.map((e) => ({ ...e, normalizedFrom: clean }));
      }
      return { ...normalized, normalizedFrom: clean };
    }
  }

  return null;
}

// ---------------------------------------------------------------------------
// extractGloss — Resolve bilingual objects to a string
// ---------------------------------------------------------------------------

/**
 * Extract gloss in the specified language from bilingual format.
 * Handles both legacy string format and bilingual {en, fr} objects.
 *
 * Returns empty string when the target language is unavailable.
 * Blank glosses leave space for pencil users on the printed page.
 *
 * @param g - A gloss value: string, BilingualGloss object, or null/undefined
 * @param language - Target language ('en' or 'fr')
 * @returns The resolved gloss string, or '' if unavailable
 */
export function extractGloss(
  g: string | BilingualGloss | null | undefined,
  language: GlossLanguage = 'en'
): string {
  if (!g) return '';

  // String format = English-only (legacy kaikki.org entries)
  if (typeof g === 'string') {
    // French users get blank for English-only strings.
    // The lemma fallback in formatGlossForDisplay will attempt
    // to find a French gloss via the base form.
    return language === 'fr' ? '' : g;
  }

  // Object format = bilingual {en, fr}
  if (typeof g === 'object') {
    if (language === 'fr') {
      return g.fr || '';
    }
    return g.en || g.fr || '';
  }

  return '';
}

// ---------------------------------------------------------------------------
// extractCleanGloss — Clean verbose dictionary glosses
// ---------------------------------------------------------------------------

/**
 * Extract clean translation from verbose dictionary glosses.
 * Handles patterns like "Usually translated as 'this'" -> "this".
 *
 * Applies semicolon splitting (takes first sense only),
 * pattern extraction, and parenthetical stripping.
 *
 * @param gloss - Raw gloss string from dictionary
 * @returns Cleaned gloss string
 */
export function extractCleanGloss(gloss: string): string {
  if (!gloss) return '';

  // Take only the first sense before semicolons (duplicate senses in kaikki.org)
  let working = gloss.split(';')[0].trim();

  // Strip trailing period (common in French Wiktionary entries)
  working = working.replace(/\.\s*$/, '');

  // Pattern: "translated as X" or "Translated as X" — extract X
  let match = working.match(/translated as ["']?([^"'.,;/]+)/i);
  if (match) return match[1].replace(/["']/g, '').trim();

  // Pattern: "diminutive of X: Y" or "augmentative of X: Y" -> extract Y
  match = working.match(
    /^(?:diminutive|augmentative|pejorative|endearing form) of [^:]+:\s*(.+)$/i
  );
  if (match) return match[1].trim();

  // Pattern: simple gloss followed by verbose parenthetical explanation
  // e.g., "I (first-person singular subject pronoun)" -> "I"
  // e.g., "house, building (a residential building)" -> "house, building"
  // But keep useful clarifications like "birch (tree or wood)"
  match = working.match(
    /^([^(]+)\s*\((?:a |the |first|second|third|singular|plural|subject|object|nominative|genitive|dative|accusative|masculine|feminine|neuter)[^)]*\)$/i
  );
  if (match) return match[1].trim();

  // Pattern: starts with linguistic jargon followed by simple gloss in parens
  // e.g., "proximal demonstrative (this)" but NOT "birch (tree or wood)"
  if (/^(mostly |generic |proximal |distal |demonstrative )/i.test(working)) {
    match = working.match(/\(([a-z][^)]{0,20})\)\s*$/i);
    if (match && !/\d/.test(match[1])) return match[1].trim();
  }

  // No extraction pattern matched — return first sense
  return working;
}

// ---------------------------------------------------------------------------
// isGrammatical — Detect verbose grammatical descriptions
// ---------------------------------------------------------------------------

/**
 * Test whether a gloss string is a grammatical description rather than
 * a semantic translation.
 *
 * Catches: inflection forms, case forms, alternative spellings,
 * participles, gerunds, transgressives, comparatives, superlatives.
 * Handles both English (kaikki.org via English Wiktionary) and
 * French (kaikki.org via French Wiktionary) patterns.
 *
 * @param gloss - Cleaned gloss string to test
 * @returns true if the gloss is a grammatical description
 */
export function isGrammatical(gloss: string): boolean {
  if (!gloss) return false;

  // Lane 149 (A0): the stored short gloss is cut to 20 characters with a
  // trailing "…" ("instrumental…", "accusatif…"), which defeated the
  // `(?:\s|$)` anchors below. Test the text without it.
  const cut = /(?:\.{2,}|…)\s*$/.test(gloss);
  gloss = gloss.replace(/\s*(?:\.{2,}|…)\s*$/, '');
  if (!gloss) return false;

  // English grammatical patterns (English Wiktionary via kaikki.org)
  if (
    /^(short|inflection of|nominative|genitive|dative|accusative|instrumental|prepositional|comparative|superlative|alternative (spelling|form) of)(?:\s|$)/i.test(
      gloss
    ) ||
    /\b(singular|plural)\s+(of|past|present|future)\b/i.test(gloss) ||
    /\b(participle|gerund|transgressive) of\b/i.test(gloss)
  ) {
    return true;
  }

  // French grammatical patterns (French Wiktionary via kaikki.org)
  if (
    /^(forme|flexion|inflexion|nominatif|g[ée]nitif|datif|accusatif|instrumental|pr[ée]positionnel|comparatif|superlatif|variante)(?:\s|$)/i.test(
      gloss
    ) ||
    // Verb tense, mood, and aspect patterns
    // A bare "passé" or "présent" is a meaning (прошлый, "past"); it is a tense label only
    // when more follows, or when the 20-character cut removed what followed (lane 149).
    (cut
      ? /^(pass[ée]|pr[ée]sent|futur|imparfait|conditionnel|imp[ée]ratif|subjonctif|perfectif|imperfectif|infinitif|aspect)(?:\s|$)/i
      : /^(pass[ée]|pr[ée]sent|futur|imparfait|conditionnel|imp[ée]ratif|subjonctif|perfectif|imperfectif|infinitif|aspect)\s/i
    ).test(gloss) ||
    // Person patterns (première/deuxième/troisième personne du...)
    /^(premi[èe]re|deuxi[èe]me|troisi[èe]me) personne/i.test(gloss) ||
    // Gender-form descriptions (Masculin singulier de..., Féminin pluriel de...)
    /^(masculin|f[ée]minin) (singulier|pluriel)/i.test(gloss) ||
    /\b(singulier|pluriel)\s+(de|du|des)\b/i.test(gloss) ||
    /\b(participe|g[ée]rondif) (de|du|pass[ée]|pr[ée]sent)\b/i.test(gloss)
  ) {
    return true;
  }

  // Catch-all: any gloss referencing a Cyrillic word via "of" is a
  // grammatical description (e.g., "perfective of делать", "short form of бежать").
  // A real semantic translation never contains Cyrillic.
  if (/\bof\s+[а-яёА-ЯЁ]/i.test(gloss)) {
    return true;
  }

  // Catch-all: any gloss referencing a Cyrillic word via de/du/d' is a
  // grammatical description (e.g., "Perfectif de делать", "Forme de бежать").
  // A real semantic translation never contains Cyrillic.
  if (/(?:de|du|d')\s+[а-яёА-ЯЁ]/i.test(gloss)) {
    return true;
  }

  return false;
}

// ---------------------------------------------------------------------------
// extractLemmaFromGloss — Extract Cyrillic lemma from grammatical glosses
// ---------------------------------------------------------------------------

/**
 * Extract lemma from grammatical gloss text.
 * e.g., "short feminine singular past indicative perfective of уга́снуть (ugásnutʹ)" -> "угаснуть"
 * e.g., "forme féminine singulière de надежда" -> "надежда"
 *
 * Handles both English "of" and French "de/du/d'" prepositions.
 *
 * @param gloss - Raw gloss string potentially containing "of/de CYRILLIC_WORD"
 * @returns The extracted lowercase lemma, or null if not found
 */
export function extractLemmaFromGloss(gloss: string): string | null {
  if (!gloss) return null;

  // Pattern: "... of/de/du/d' CYRILLIC_WORD (transliteration)" or just "... of/de CYRILLIC_WORD"
  const match = gloss.match(/(?:of|de|du|d')\s+([а-яёА-ЯЁ\u0301]+)(?:\s*\(|$|\s|,)/i);
  if (match) {
    // Remove any combining accents from the extracted lemma
    return match[1]
      .normalize('NFC')
      .replace(/\u0301/g, '')
      .toLowerCase();
  }
  return null;
}

// ---------------------------------------------------------------------------
// getLemmaGloss — Look up semantic gloss for a lemma
// ---------------------------------------------------------------------------

/**
 * Lane 181: which reading of a homograph headword a grammatical gloss names. The
 * gloss prints the headword with its stress ("inflection of му́ка (múka)"), and
 * two headwords may share the letters: му́ка is torment, мука́ is flour. Returns
 * the entry of that headword stressed there, or element 0 where the gloss marks
 * no stress or no entry carries it.
 *
 * WHEN IT FAILS: муки moved to му́ки prints "flour, fine meal".
 */
export function lemmaReading<T extends { s?: number; l?: string; e?: string; E?: string; f?: string; p?: string }>(entries: T[], lemma: string, pointer: string | null | undefined): T | undefined {
  const want = lemma.toLowerCase();
  // A sibling often has no French of its own. An aspect partner (отреза́ть beside отре́зать) shares the first entry's
  // English, so the first entry, with its French, speaks for both; any other word keeps its blank, not another's meaning.
  // The first entry's short English may be cut ("to cut off, to…").
  const english = entries[0]?.e ?? '';
  const same = (e?: string) => !!e && (english.endsWith('…') ? e.startsWith(english.slice(0, -1)) : e === english);
  const partner = (e: T) => (e.p === 'verb' && !e.f && same(e.e) ? entries[0] : e);
  for (const [word] of (pointer ?? '').normalize('NFC').toLowerCase().matchAll(/[а-яё\u0301]+/g)) {
    const at = word.indexOf('\u0301');
    if (at < 1 || word.replace(/\u0301/g, '') !== want) continue;
    const stress = countModernVowelLetters(word.slice(0, at)) - 1;
    return partner(entries.find((e) => e.s === stress && (e.l ?? '').toLowerCase() === want) ?? entries[0]);
  }
  // A meaning rather than a pointer ("guilt, fault; blame", with no French): the entry that carries that same meaning.
  if (pointer) return partner(entries.find((e) => e.e === pointer || e.E === pointer) ?? entries[0]);
  return entries[0];
}

/**
 * Look up the semantic gloss for a lemma in the dictionary.
 * Returns null if the lemma is not found or if its gloss is also grammatical.
 *
 * @param lemma - Lowercase Cyrillic lemma to look up
 * @param pointer - The English gloss that named the lemma, whose stress mark picks the reading of a homograph
 * @param follow - False on the second step, so two entries that point at each other cannot loop
 * @returns The raw gloss value (string or BilingualGloss), or null
 */
export function getLemmaGloss(
  lemma: string,
  pointer?: string | null,
  follow = true
): string | BilingualGloss | null {
  if (!lemma) return null;

  const entry = entryOf(lemma.toLowerCase());
  if (!entry) return null;

  // Handle homographs: the reading the pointer's stress names, else the first entry
  const singleEntry = Array.isArray(entry) ? lemmaReading(entry, lemma, pointer)! : entry;
  const entryGloss = singleEntry.gloss ?? singleEntry.g;

  if (Array.isArray(entry) && singleEntry !== entry[0]) {
    // The reading may itself only point at a word ("imperfective of изме́рить"): follow it once.
    const own1 = typeof entryGloss === 'object' ? entryGloss?.en : entryGloss;
    const next = follow && own1 && isGrammatical(own1) ? extractLemmaFromGloss(own1) : null;
    if (next && next !== lemma.toLowerCase()) return getLemmaGloss(next, own1, false);
  }

  // Don't return if it's also a grammatical description
  if (
    entryGloss &&
    typeof entryGloss === 'string' &&
    !isGrammatical(entryGloss)
  ) {
    return entryGloss;
  }

  // Also handle bilingual objects — check both sides for semantics
  if (entryGloss && typeof entryGloss === 'object') {
    const enGloss = (entryGloss as BilingualGloss).en || '';
    if (enGloss && !isGrammatical(enGloss)) {
      return entryGloss;
    }
    // English side is grammatical, but French side might be semantic
    const frGloss = (entryGloss as BilingualGloss).fr || '';
    if (frGloss && !isGrammatical(frGloss)) {
      return entryGloss;
    }
  }

  return null;
}

// ---------------------------------------------------------------------------
// truncateGloss — Enforce word and character limits
// ---------------------------------------------------------------------------

/**
 * Truncate gloss to N words max AND M characters max.
 * Strips all parenthetical content first. Removes dangling particles
 * after truncation (e.g., "to wander, to" -> "to wander").
 *
 * @param gloss - Cleaned gloss string to truncate
 * @param maxWords - Maximum number of words (default: 5)
 * @param maxChars - Maximum number of characters (default: 20)
 * @returns Truncated gloss string
 */
export function truncateGloss(
  gloss: string,
  maxWords: number = 5,
  maxChars: number = 20
): string {
  if (!gloss) return '';

  const printed = cutToPage(gloss, maxWords, maxChars);
  // A cut inside a quotation leaves its mark open: "to cheat, to "stray". Cut the text again without the marks.
  return hasOpenQuote(printed) ? cutToPage(gloss.replace(/«\s*|\s*»|[“”"]/g, ''), maxWords, maxChars) : printed;
}

/** A quotation mark without its partner. */
const hasOpenQuote = (text: string): boolean => {
  const count = (mark: RegExp) => (text.match(mark) ?? []).length;
  return count(/"/g) % 2 === 1 || count(/“/g) !== count(/”/g) || count(/«/g) !== count(/»/g);
};

function cutToPage(gloss: string, maxWords: number, maxChars: number): string {
  // First, strip ALL parenthetical content for word stack display, and the notes on usage in square brackets, whole:
  // "to please [with dative ‘someone’]", "to ford [with". A doubled bracket is the mark of a link, « [[minou », not a note, and phonetic
  // letters are the meaning itself: « prononcer g en [ɣ] ».
  let cleaned = gloss.replace(/\[\[|\]\]/g, '').replace(/\s*\([^)]*\)|\s*\[(?![^\]]*[\u0250-\u02af])[^\]]*\]/g, '');
  cleaned = cleaned.replace(/\s*[([][^)\]]*$/, ''); // Remove unclosed notes
  // A bracket that closes nothing: the source lost its other half ("Kalinin), a city").
  cleaned = cleaned.replace(cleaned.includes('[') ? /\)/g : /[)\]]/g, '');
  // What the source left where a label or a note was taken out: "to come , to arrive" (lane 187).
  cleaned = cleaned.replace(/\s+(?=,)/g, '').trim();
  const whole = cleaned;

  // Word limit (no ellipsis)
  const words = cleaned.split(/\s+/);
  if (words.length > maxWords) {
    cleaned = words.slice(0, maxWords).join(' ');
  }

  // Character limit — truncate at word boundary, no ellipsis
  if (cleaned.length > maxChars) {
    const truncatedWords: string[] = [];
    let charCount = 0;
    for (const word of cleaned.split(/\s+/)) {
      if (
        charCount + word.length + (truncatedWords.length > 0 ? 1 : 0) <=
        maxChars
      ) {
        truncatedWords.push(word);
        charCount += word.length + (truncatedWords.length > 1 ? 1 : 0);
      } else {
        break;
      }
    }
    cleaned = truncatedWords.join(' ') || cleaned.slice(0, maxChars);
  }

  // Remove trailing ellipsis from source dictionary (indicates more definitions exist)
  cleaned = cleaned.replace(/\s*(?:\.{2,}|…)\s*$/, '');

  // Remove dangling particles after comma/semicolon
  // English: "to wander, to" -> "to wander"
  // French: "errer, de" -> "errer"
  // French reflexive and contracted particles too (lane 149, A4): "se souvenir, se" -> "se souvenir".
  cleaned = cleaned.replace(/[,;]\s+(to|a|the|of|in|on|for|and|or|de|du|des|le|la|les|un|une|et|ou|se|s’|s'|à|au|aux|en|y)$/i, '');
  // A trailing elided word, "errer, d’un" -> "errer" (lane 149, A4).
  cleaned = cleaned.replace(/[,;]\s+(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)[’'][^\s,;]*$/i, '');

  // Remove trailing punctuation for cleaner appearance, and a sign that joined words the cut left out: "to be based / founded".
  cleaned = cleaned.replace(/(?:[,;:]+|\s+[/=+–-])$/, '');
  // Where a note is gone from the middle of a sense: "to get [with в] by running or as if by running".
  if (/\]\s*[^\s,;:]/.test(gloss) && isCutShort(whole, cleaned)) cleaned = cleaned.replace(/\s+(?:and|or|et|ou)$/, '');

  return dropRepeatedSense(isCutShort(whole, cleaned) ? dropCutSense(cleaned) : cleaned);
}

/** Words that no sense ends on when the text was cut after them: "news, piece of", "to weary, to make", « soif, besoin de ». */
const CUT_AFTER = new Set(
  ('to a an the of in on at for from with by into as or and not that be is being become have get give make cause take put one one’s one\'s someone same more very full usually ' +
    'de du des d’un d’une le la les un une et ou à au aux en dans par pour sur avec sans sous qui que dont où ne se ce son sa ses être avoir faire rendre mettre plus très pas a est').split(' '),
);

/** The printed text stops inside a sense: more of the same sense followed, or the 20-character dictionary cut fell there ("…"). */
function isCutShort(whole: string, printed: string): boolean {
  if (!whole.startsWith(printed)) return false;
  return /^\s*[^\s,;:]/.test(whole.slice(printed.length));
}

/** Lane 187: "to rush, to rush around" cut to "to rush, to rush" prints "to rush". */
function dropRepeatedSense(printed: string): string {
  const senses = printed.split(', ');
  const last = senses.pop()!;
  return senses.includes(last) ? senses.join(', ') : printed;
}

/** Lane 187: leaves out a last sense that was cut after a word it cannot end on, where a whole sense stands before it. */
function dropCutSense(printed: string): string {
  const at = Math.max(printed.lastIndexOf(','), printed.lastIndexOf(':'));
  if (at < 1) return printed;
  const last = printed.slice(at + 1).trim().split(/\s+/).pop()!.toLowerCase();
  return CUT_AFTER.has(last) ? printed.slice(0, at).trim() : printed;
}

// ---------------------------------------------------------------------------
// formatGlossForDisplay — The main pipeline orchestrator
// ---------------------------------------------------------------------------

/**
 * Format a gloss for word-stack display (minimal, translation only).
 *
 * Pipeline:
 * 1. Check curated glosses (word form, then lemma) — return as-is if found
 * 2. Resolve bilingual objects to target language via extractGloss
 * 3. If no gloss in target language, try lemma fallback
 * 4. Clean verbose dictionary patterns
 * 5. Detect grammatical descriptions — attempt lemma fallback
 * 6. Truncate to display limits
 *
 * @param gloss - Raw gloss from dictionary (string or BilingualGloss)
 * @param lemma - Lemma (base form) from dictionary
 * @param word - The actual word form being displayed
 * @param language - Target display language ('en' or 'fr')
 * @returns Formatted gloss string ready for display
 */
export function formatGlossForDisplay(
  gloss: string | BilingualGloss | null | undefined,
  lemma: string | null | undefined,
  word: string | null | undefined,
  language: GlossLanguage = 'en'
): string {
  return formatGlossWithSource(gloss, lemma, word, language).text;
}

/**
 * Lane 155: is this English gloss the name of a letter rather than a meaning?
 * "The tenth letter", "The Cyrillic letter Х", "The name of the Latin letter",
 * "Name of the letter", "A letter of the", "T, t". Not "letter" (письмо), "love
 * letter", or "letter of credit": a meaning that happens to contain the word.
 */
export function isLetterNameGloss(en: string | null | undefined): boolean {
  const e = (en ?? '').replace(/\s*(?:\.{2,}|…)\s*$/, '').trim();
  if (!e) return false;
  if (/^[A-Z], [a-z]$/.test(e)) return true;
  if (/^(?:the\s+)?name\s+of\s+the(?:\s+(?:\w+\s+)?letter\b|\s+(?:cyrillic|latin|roman|greek)\b|$)/i.test(e)) return true;
  if (/^a\s+letter\s+of\s+the\b/i.test(e)) return true;
  if (/^the\s+(?:archaic|cyrillic|roman|latin|greek|german|english)\b/i.test(e)) return true;
  return /^the\s+\w+(?:-\w+)?\s+letter\b/i.test(e);
}

/** The full English gloss (E) of a word's first entry, where the gloss tier has loaded; else ''. */
function fullEnglishOf(word: string | null | undefined): string {
  if (!word) return '';
  const hit = lookupFullEntry(word);
  const one = Array.isArray(hit) ? hit[0] : hit;
  return ((one as any)?.E as string) || '';
}

/** A displayed gloss, and whether its French is a machine translation (lane 149). */
export interface DisplayedGloss {
  text: string;
  /**
   * True when the printed text is French that the gloss fill machine-translated
   * from the English Wiktionary gloss: set from whichever entry supplied it, the
   * form's own (`g.t`) or its lemma's. Curated and clitic glosses never are.
   */
  machine: boolean;
}

/**
 * `formatGlossForDisplay`, with the machine-translation flag of the entry that
 * supplied the text (brief r4, section 9, amendment 1). The text is identical.
 */
export function formatGlossWithSource(
  gloss: string | BilingualGloss | null | undefined,
  lemma: string | null | undefined,
  word: string | null | undefined,
  language: GlossLanguage = 'en',
  formCurated = true
): DisplayedGloss {
  const shown = glossOfWord(gloss, lemma, word, language, formCurated);
  // Lane 187: a name prints as itself, never as "a male given name".
  const english = gloss && typeof gloss === 'object' ? gloss.en : gloss;
  return lemma && (describesName(shown.text) || (!shown.text && describesName(english))) && isName(word, lemma) ? { text: nameInLatinLetters(lemma, language), machine: false } : shown;
}

/**
 * Whose reviewed meaning a word prints: its own, or, where it has none and Ilya reads it by another form («божия» by «божья»), that form's.
 * Without this «божия» printed the dictionary's « maladie », though the reviewed meaning of «божья» is « de Dieu, divin ».
 */
export function reviewedForm(word: string, readAs: string | null | undefined): string {
  const has = (w: string) => CURATED_GLOSSES.has(w.toLowerCase()) || CURATED_FORM_GLOSSES.has(w.toLowerCase());
  return readAs && !has(word) && has(readAs) ? readAs : word;
}

/** Does the dictionary list this word, or its headword, as a name? «столик», "a diminutive of", is not one. */
function isName(...words: (string | null | undefined)[]): boolean {
  return words.some((w) => w && [entryOf(w.toLowerCase()) ?? []].flat().some((e) => (e.p ?? e.pos) === 'name'));
}

function glossOfWord(
  gloss: string | BilingualGloss | null | undefined,
  lemma: string | null | undefined,
  word: string | null | undefined,
  language: GlossLanguage = 'en',
  formCurated = true
): DisplayedGloss {
  const plain = (text: string): DisplayedGloss => ({ text, machine: false });
  // Curated glosses are hand-written and always clean — return as-is
  if (word && CURATED_GLOSSES.has(word.toLowerCase())) {
    return plain(extractGloss(CURATED_GLOSSES.get(word.toLowerCase())!, language));
  }
  // Lane 155: exact-form corrections, never reached through a lemma. The caller
  // passes formCurated false when the singer chose a homograph's stress, so the
  // gloss follows the reading they picked rather than the likelier one.
  if (formCurated && word && CURATED_FORM_GLOSSES.has(word.toLowerCase())) {
    return plain(extractGloss(CURATED_FORM_GLOSSES.get(word.toLowerCase())!, language));
  }
  if (lemma && CURATED_GLOSSES.has(lemma.toLowerCase())) {
    return plain(extractGloss(CURATED_GLOSSES.get(lemma.toLowerCase())!, language));
  }

  // Lane 187: the headword's reviewed opening meaning, for every form without a meaning of its own.
  const opening = openingGloss(gloss, lemma, word);
  if (opening) return { text: extractGloss(opening, language), machine: isMachine(opening, language) };

  // Keep raw English gloss for lemma extraction (grammatical patterns
  // and Cyrillic lemma references are always in English from kaikki.org)
  const rawEnglishGloss =
    gloss && typeof gloss === 'object'
      ? ((gloss as BilingualGloss).en || '')
      : ((gloss as string) || '');

  // Lane 155: an entry that names a letter of an alphabet (ти "T, t", ха "The
  // Cyrillic letter Х") is never the meaning of a word in a sung text. On the
  // page such a hit is almost always half a word whose syllables arrived apart
  // («ти ха» for тиха), so print nothing in either language: a blank invites the
  // singer to look, where "The Cyrillic" or « lettre kha » misleads.
  if (isLetterNameGloss(rawEnglishGloss) && isLetterNameGloss(fullEnglishOf(word) || rawEnglishGloss)) return plain('');

  // Route ALL glosses through extractGloss for proper language resolution.
  // Plain English strings return '' for French users (blank for pencil users).
  // Bilingual objects return the target language value.
  const resolvedGloss = extractGloss(gloss, language);

  // No gloss in target language — try lemma fallback before giving up
  if (!resolvedGloss) {
    return attemptLemmaFallback(rawEnglishGloss, lemma, language);
  }

  // Clean verbose dictionary patterns
  const cleanedGloss = extractCleanGloss(resolvedGloss);

  // Detect verbose grammatical patterns from kaikki.org (English or French)
  if (isGrammatical(cleanedGloss)) {
    // Use rawEnglishGloss for lemma extraction (English patterns are more reliable),
    // then fall back to resolvedGloss for French "de" patterns
    const effectiveLemma =
      lemma ||
      extractLemmaFromGloss(rawEnglishGloss) ||
      extractLemmaFromGloss(resolvedGloss);

    // Grammatical description with no semantic fallback: blank for pencil users
    return (effectiveLemma && meaningOfLemma(effectiveLemma, rawEnglishGloss, language)) || plain('');
  }

  // Clean, semantic gloss — truncate to 5 words max for PDF display
  return { text: truncateGloss(cleanedGloss, 5), machine: isMachine(gloss, language) };
}

/**
 * Lane 187: the LIBRARY_GLOSSES entry that speaks for this form, or undefined. It speaks for the headword itself, and
 * for a form whose own English is its headword's or only a grammar label. A form with a meaning of its own keeps it:
 * тучка, "cloudlet", beside туча; стать, "build", beside стать, "to become"; ласок, "weasel", beside ласка.
 */
function openingGloss(gloss: string | BilingualGloss | null | undefined, lemma: string | null | undefined, word: string | null | undefined): BilingualGloss | undefined {
  const key = (lemma || word || '').toLowerCase();
  const opening = LIBRARY_GLOSSES.get(key);
  if (!opening || opening.except?.includes((word ?? '').toLowerCase())) return undefined;
  const own = extractGloss(gloss, 'en');
  if (opening.only) return opening.only.some((mark) => own.includes(mark)) ? opening : undefined;
  if (opening.all || !own || isGrammatical(extractCleanGloss(own))) return opening;
  const entry = entryOf(key);
  const head = Array.isArray(entry) ? entry.find((e) => (e.l ?? '').toLowerCase() === key) : entry;
  return head && extractGloss(head.gloss ?? head.g, 'en') === own ? opening : undefined;
}

/**
 * The lemma's own meaning from the dictionary, cut to five words, or null. The lemma's gloss may itself be
 * grammatical (сделать's French is "Perfectif de делать"), and that is no meaning.
 */
function meaningOfLemma(lemma: string, rawEnglishGloss: string, language: GlossLanguage): DisplayedGloss | null {
  const gloss = getLemmaGloss(lemma, rawEnglishGloss);
  const resolved = gloss && extractGloss(gloss, language);
  if (!resolved) return null;
  const cleaned = extractCleanGloss(resolved);
  if (isGrammatical(cleaned)) return null;
  return { text: truncateGloss(cleaned, 5), machine: isMachine(gloss, language) };
}

/** The French of this gloss object is machine-translated (its entry carries `t`). */
function isMachine(gloss: string | BilingualGloss | null | undefined, language: GlossLanguage): boolean {
  return language === 'fr' && !!gloss && typeof gloss === 'object' && gloss.t === 1;
}

// ---------------------------------------------------------------------------
// attemptLemmaFallback — Internal helper for lemma-based gloss recovery
// ---------------------------------------------------------------------------

/**
 * When no direct gloss is available in the target language, attempt to
 * find a semantic gloss via the lemma (base form).
 *
 * Uses the English gloss text for lemma extraction (more reliable patterns),
 * then looks up the lemma entry for a gloss in the target language.
 *
 * @param rawEnglishGloss - The English gloss text for pattern extraction
 * @param lemma - Explicit lemma from dictionary, if available
 * @param language - Target display language
 * @returns Formatted gloss or '' if no fallback available
 */
function attemptLemmaFallback(
  rawEnglishGloss: string,
  lemma: string | null | undefined,
  language: GlossLanguage
): DisplayedGloss {
  // Determine the lemma: explicit field first, then extract from English gloss
  const effectiveLemma =
    lemma || extractLemmaFromGloss(rawEnglishGloss);

  if (effectiveLemma) {
    // Check curated glosses for the lemma
    if (CURATED_GLOSSES.has(effectiveLemma.toLowerCase())) {
      const curated = extractGloss(
        CURATED_GLOSSES.get(effectiveLemma.toLowerCase())!,
        language
      );
      if (curated) return { text: curated, machine: false };
    }

    const meaning = meaningOfLemma(effectiveLemma, rawEnglishGloss, language);
    if (meaning) return meaning;
  }

  // No fallback available — blank for pencil users
  return { text: '', machine: false };
}
