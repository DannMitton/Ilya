/**
 * One word of the poem before the engine reads it (out of `pipeline.ts`): its modern spelling, its stress and where that came from, its
 * meaning, and the ё it may have lost in print. `buildPreTranscribeWord` is the way in.
 */
import { GraysonEngine, UNKNOWN_STRESS, type BoundarySource, type RightBoundary, type StressLookupResult } from '@ilya/phonology';
import {
  applyCasePattern, hasAbolishedLetter, modernisePreReform, normalizePoetic, restoreCasing, stripDashes, stripMarks, TRAILING_MARKS, withoutAcute,
  type BilingualGloss,
} from '@ilya/dictionary';
import { withContextYo } from './context-reading';
import { compoundFields, compoundParts, saidTwice, twoYo, vowelsIn, type CompoundPart } from './hyphen-compound';
import { compoundGloss } from './hyphen-pairs';
import { adoptOldEnding, lookupOnlyTwinFor, stripForLookup } from './old-spelling';
import { colourHead, printedStress, restoredCompound, settleStress, withPrintedStress } from './settled-stress';
import { mendWord } from './text/look-alikes';
import { carryBreaks, reinsertBreaks, resolveTypedHyphens, settleBreaks, type KnownForm, type ToClean } from './typed-hyphens';
import type { VseMark } from './vse-yo';

/** Word data after stress lookup, before engine transcription. */
export interface PreTranscribeWord {
  vse?: VseMark;
  /** Its ё was put back from the line it stands in (`line-readings.ts`). */
  lineYo?: boolean;
  /** The meaning its line gives (`line-readings.ts`), ahead of the spelling's own. */
  lineGloss?: { en: string; fr: string };
  /** The print carries its own accent, which outranks a reading from the line. */
  printedAccent?: boolean;
  /** That accent chose this homograph, so the form's own gloss, which speaks for the likelier reading, stands aside. */
  printedReading?: boolean;
  cyrillic: string;
  cleanWord: string;
  /** The resolved spelling, punctuation and dashes out but a lexical hyphen kept: the Dictionary panel's key. */
  lookupWord: string;
  /** Row 106: letter offsets of the typed syllable hyphens that cut a syllable. */
  typedBreaks: number[];
  compound?: CompoundPart[]; // a hyphenated word the dictionary lacks, by its parts (`hyphen-compound.ts`)
  punctuation: string;
  /** Row 139: a typed # follows this word (`syntactic-break.ts`). */
  syntacticBreak?: boolean;
  stress: number;
  stressSource: string;
  gloss: string | BilingualGloss | undefined;
  pos: string;
  lemma: string;
  isHomograph: boolean;
  originalInput: string | null;
  dictionaryForm: string | null;
  /**
   * The spelling the engraver set, when N.12 modernised a pre-1918 form at
   * intake; null otherwise. NOT for display: the page prints the modernised
   * form. This retains the score's witness so the change is recoverable, and it
   * is the homograph disambiguator the reform destroyed, because миръ and міръ
   * both print мир today. Consuming it for the homograph pick is NOT built.
   *
   * Deliberately a field of its own rather than a second use of `originalInput`,
   * which belongs to ё restoration. A word can be both, and one field cannot
   * carry two reasons.
   */
  preReformSource: string | null;
  yoSource: string | null;
  hasYo: boolean;
  rightBoundary: RightBoundary;
  boundarySource: BoundarySource;
  /** Engine's original stress (before any user override). */
  originalStress: number;
  /** Engine's original stress source (before any user override). */
  originalStressSource: string;
  /** Whether ё ↔ е toggle is available (both forms exist independently). */
  yoAlternation: boolean;
  /** The other form (not currently displayed) for ё ↔ е toggle. */
  yoAlternateForm: string | null;
  /** True when a clitic has been promoted to independent word via user stress assignment. */
  promotedFromClitic?: boolean;
}

/** The dictionary's reading of one spelling (N.12, row 25, the twin, the poetic forms), with no side effects. */
function readSpelling(rawNormalized: string) {
  // ── N.12: INTAKE MODERNISATION ──────────────────────────────────
  // Dann ruled on 2026-08-08 that a pre-1918 spelling is modernised HERE, at the
  // top, before anything downstream sees the word. One string then serves all
  // four jobs, and each is correct for the first time:
  //
  //   DISPLAY. MELODY and Transcribe print дети. This keeps the promise Ilya already
  //   makes at `GuideContent.svelte`, "It automatically updates and normalises
  //   spelling", and the instruction its own Learn table gives the singer at
  //   `LearnContent.svelte`, to use each old letter's modern counterpart.
  //
  //   TRANSCRIPTION. `cleanWord` below is what reaches `GraysonEngine.transcribe`,
  //   whose grapheme inventory (`letters.ts`) holds NO pre-reform letter
  //   and silently DELETES what it does not recognise. Measured in E.33: дѣти as
  //   printed gives `ˈttʲi`, because dropping ѣ leaves д beside т and the д
  //   assimilates. As дети it gives `ˈdʲetʲi`.
  //
  //   LOOKUP. The dictionary holds 12,119 pre-reform headwords, of which 2,756
  //   carry a stress index disagreeing with their modern twin and 926 mark a
  //   content word unstressed at -1. Modernising first reads the modern entry
  //   instead. Census: `claude/sonnet-memo-e33-pre-reform-dictionary-census_2026-08-08.md`.
  //
  //   PROVENANCE. `preReformSource` retains what the engraver set, so the change
  //   is quiet rather than invisible.
  //   THE DICTIONARY DISPOSES, AT DISPLAY AS WELL AS AT LOOKUP. Dann ruled on
  //   2026-08-08 that intake modernisation adopts its own output only when the
  //   modernised form is a word Ilya knows. This is the module's existing "the
  //   rule proposes, the dictionary disposes" discipline extended from the lookup
  //   to the page.
  //
  //   Without the gate, the 322 dictionary-attested words that need the
  //   morphological endings print a form that never existed in any orthography:
  //   большія → большия, однѣхъ → однех where the real modern form is одних.
  //   Gated, дети modernises and большія stays exactly as the engraver set it,
  //   which is at least historically true. Sized by the census at
  //   `claude/sonnet-memo-e33-pre-reform-dictionary-census_2026-08-08.md`.
  //
  //   The probe strips guillemets and a trailing dash to match `bareWord` below,
  //   because `lookupStress` strips punctuation and lowercases but does neither of
  //   those. A wholly modern word costs nothing here: `modernisePreReform` returns
  //   null and the lookup is never reached.
  const modernisedCandidate = modernisePreReform(rawNormalized);
  const candidateIsKnown = modernisedCandidate !== null && GraysonEngine.lookupStress(stripForLookup(modernisedCandidate)) !== null;
  // QUEUE row 25: an old genitive ending (-аго, -яго) modernises too, on a known form whose lemma agrees (`old-spelling.ts`).
  const modernisedForm = adoptOldEnding(modernisedCandidate ?? rawNormalized, rawNormalized) ?? (candidateIsKnown ? modernisedCandidate : null);
  const word = modernisedForm ?? rawNormalized;
  // Strip guillemets and trailing hyphens for dictionary lookups only; word retains them for display
  const bareWord = stripForLookup(word);
  let lookup = GraysonEngine.lookupStress(bareWord);
  const direct = lookup;
  // QUEUE row 25: -ыя, -ія, онѣ, ея, нея take stress and gloss from a modern twin; the page keeps the word (`old-spelling.ts`).
  const twin = lookupOnlyTwinFor(rawNormalized, lookup);
  if (twin) lookup = twin.lookup;

  // Normalisation fallback, tried ONLY when the direct lookup above misses.
  // That ordering is the safety property the whole design rests on: a word
  // that is already modern resolves before any rule here can touch it.
  //
  // ONE normaliser remains here. N.12's pre-reform modernisation moved to intake
  // at the top of this function on Dann's ruling of 2026-08-08, so `bareWord` is
  // already modern by the time we arrive and a pre-reform candidate could never
  // differ from it. What is left is `normalizePoetic`, which undoes soft-sign
  // contractions (восстанье → восстание).
  //
  // The two are no longer siblings, and the asymmetry is why. A poetic
  // contraction is a spelling modern Russian actually uses, so the engine reads it
  // and the printed form is kept: measured in E.33, восстанье transcribes to
  // `vɑssˈtɑɲjɪ`, correct for what is printed, and only the LOOKUP needs
  // восстание. A pre-reform letter is a spelling Russian abandoned and the engine
  // has never heard of it, so only that one has its display changed.
  //
  // Every candidate is only a PROPOSAL. It becomes the answer solely by hitting
  // the 943,096-entry dictionary, which is what stops a rule from overreaching
  // onto a modern word that merely looks contracted.
  let normalizedToForm: string | null = null;
  if (!lookup) {
    const cleanForNormalize = stripMarks(withoutAcute(bareWord)).toLowerCase();

    for (const candidate of normalizePoetic(cleanForNormalize)) {
      const normalized = GraysonEngine.lookupStress(candidate);
      if (normalized) {
        lookup = normalized;
        normalizedToForm = restoreCasing(bareWord, candidate);
        break;
      }
    }
  }
  return { modernisedCandidate, modernisedForm, word, bareWord, lookup, direct, twin, normalizedToForm };
}

/** Is a candidate a word the dictionary holds? N.12 and row 25 apply. A twin reads bare letters, so it cannot vouch for a form still carrying a hyphen. */
export const knownForm: KnownForm = (form) => { const r = readSpelling(withoutAcute(form)); return r.direct !== null || (r.lookup !== null && !r.bareWord.includes('-')); };
/** «все» read as всё by the line it stands in: the word as its ё spelling builds it, marked restored as any other ё Ilya puts back. */
export const buildRestoredVse = (spelling: string, was: PreTranscribeWord): PreTranscribeWord => ({ ...was, ...buildPreTranscribeWord(spelling, true), stressSource: 'yo-restored', originalStressSource: 'yo-restored', yoSource: 'yo-restored', originalInput: was.cyrillic, dictionaryForm: toClean(spelling), yoAlternation: true, yoAlternateForm: was.cleanWord });

/** What `cleanWord` keeps: no punctuation, no dash. */
export const toClean: ToClean = (s) => stripDashes(stripMarks(s));

// Row 106: the token is RESOLVED FIRST (`typed-hyphens.ts`), so every lookup below reads a word it can find.
// `cyrillic` is still what was typed (hyphens back in); `typedBreaks` are where the engine's syllables are cut.
export function buildPreTranscribeWord(token: string, suppressYoRestore: boolean = false, prev?: string): PreTranscribeWord {
  const asPrinted = buildAsSpelled(token, suppressYoRestore, prev);
  // AN OLD SPELLING WHOSE MODERN FORM IS NO HEADWORD («видѣнье», «печальнѣй», «тоскѣ-кручинѣ»). `readSpelling` adopts a modern form only where
  // the dictionary lists it, so these stopped there, although a later rule reads «виденье», «печальней», and «тоске-кручине». A modern form
  // that any of those rules gives a stress is a word Ilya knows, so it is adopted too. An accent or a ё alone is no proof: either stresses a
  // word nobody knows.
  const modern = modernisePreReform(token);
  if (modern === null || (asPrinted.stress >= 0 && modernisePreReform(asPrinted.cleanWord) === null && !saidTwice(modern))) return asPrinted; // «давнымъ-давно»
  const read = buildAsSpelled(modern, suppressYoRestore, prev);
  const bare = read.printedAccent ? buildAsSpelled(withoutAcute(mendWord(modern)), suppressYoRestore, prev) : read;
  if (!bare.compound && (bare.stress < 0 || (/ё/iu.test(modern) && !bare.lemma))) return asPrinted;
  return { ...read, preReformSource: withoutAcute(token), originalInput: read.originalInput === null ? null : token };
}

/** The word by the letters it is given: the old ones only where the dictionary lists their modern form. */
function buildAsSpelled(token: string, suppressYoRestore: boolean, prev?: string): PreTranscribeWord {
  const rawWord = mendWord(token); // «зáмок» with a Latin á, «за´мок», «замОк»
  const spelled = withoutAcute(rawWord);
  const typed = resolveTypedHyphens(spelled, knownForm, toClean);
  // «белым-бело»: the first half is stressed on its ending, where the second is stressed at the end (`saidTwice`).
  const pieces = spelled.split(/[-‐‑]/u);
  const end = saidTwice(spelled) === 'full' ? buildResolvedWord(pieces[1], true) : null;
  const full = end !== null && end.stress === vowelsIn(end.cleanWord) - 1;
  if (full) suppressYoRestore = true; // черны́м-черно́, with no ё
  const word = buildResolvedWord(typed.spelling, suppressYoRestore || printedStress(rawWord) >= 0, prev); // «е́» is not a ё
  const withYo = (word.stress < 0 || colourHead(rawWord)) && !suppressYoRestore ? restoredCompound(rawWord, (p) => buildResolvedWord(p)) : null;
  if (withYo) return buildRestoredVse(withYo, { ...word, cyrillic: rawWord }); // «темно-зеленые» reads тёмно-зелёные
  const breaks = carryBreaks(typed.breaks, toClean(typed.spelling), word.cleanWord);
  const part = (p: string) => {
    if (full && p === pieces[0]) return { letters: toClean(p), stress: vowelsIn(p) - 1 };
    const w = buildResolvedWord(p, suppressYoRestore);
    return { letters: w.cleanWord, stress: GraysonEngine.proclitics.has(w.cleanWord.toLowerCase()) ? -1 : w.stress };
  };
  const compound = word.stress >= 0 && typed.found && !twoYo(word.cleanWord) && !full && !(word.pos === 'adv' && saidTwice(spelled)) ? null : compoundParts(spelled, word.cleanWord, part, toClean); // «баю-баю», «он-то»
  return {
    ...word,
    ...(compound && { ...compoundFields(compound), gloss: (word.gloss || compoundGloss(rawWord, (w) => readSpelling(w).lookup)) as string }), ...withPrintedStress(rawWord, word), // «поу́тру»
    cyrillic: reinsertBreaks(word.cyrillic, breaks, toClean),
    typedBreaks: settleBreaks(word.cleanWord, breaks).kept,
    originalInput: word.originalInput === null ? null : rawWord,
  };
}

/** The stress of a word, where it came from, and whether a ё was put back: `ё` first, then the dictionary, else unknown. */
function stressOf(lookup: StressLookupResult | null, yoSyllable: number, yoRestored: boolean, suppressYoRestore: boolean): Pick<PreTranscribeWord, 'stress' | 'stressSource' | 'yoSource'> {
  if (yoSyllable !== -1) {
    // Native ё (the poet wrote it) is unambiguous, with no departure to signal; a restored one (е→ё) shows its provenance icon.
    return { stress: yoSyllable, stressSource: yoRestored ? 'yo-restored' : 'dictionary', yoSource: yoRestored ? 'yo-restored' : null };
  }
  if (lookup && lookup.stress != null && lookup.stress >= 0) {
    const switchedBack = suppressYoRestore && lookup.source === 'yo-restored'; // the singer switched the ё back (lane 160)
    return { stress: lookup.stress, stressSource: switchedBack ? 'dictionary' : lookup.source, yoSource: null };
  }
  return UNKNOWN;
}

/** No stress data: every vowel is read as stressed, no mark is printed, and 'inferred' brings the VERIFY badge. */
const UNKNOWN = { stress: UNKNOWN_STRESS, stressSource: 'inferred', yoSource: null };

/** The other spelling of a word whose ё and е forms are both words of their own, or null: what the ё switch offers. */
function otherYoForm(displayWord: string): string | null {
  if (/[ёЁ]/.test(displayWord)) {
    const eForm = displayWord.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
    const known = GraysonEngine.lookupStress(stripForLookup(eForm));
    return known && known.source !== 'yo-restored' ? eForm : null;
  }
  // Each е in turn as ё: the first that makes a stressed word
  for (const { index, 0: e } of displayWord.matchAll(/[еЕ]/g)) {
    const yoForm = displayWord.slice(0, index) + (e === 'е' ? 'ё' : 'Ё') + displayWord.slice(index + 1);
    const known = GraysonEngine.lookupStress(stripForLookup(yoForm));
    if (known && known.stress != null && known.stress >= 0) return yoForm;
  }
  return null;
}

/** The word by its resolved spelling, no typed hyphen in it. */
function buildResolvedWord(rawWord: string, suppressYoRestore: boolean = false, prev?: string): PreTranscribeWord {
  const rawNormalized = withoutAcute(rawWord);
  const { modernisedCandidate, modernisedForm, word, bareWord, lookup, twin, normalizedToForm } = settleStress(withContextYo(readSpelling(rawNormalized), prev, (w) => GraysonEngine.lookupStress(w))); // «в моем» reads моём (`context-reading.ts`)
  const preReformSource = modernisedForm !== null ? rawNormalized : null;

  //   AND WHEN THE GATE DECLINES, ABSTAIN. Dann ruled on 2026-08-08 that a printed
  //   form still carrying an abolished letter gets no stress mark at all. It is a
  //   word Ilya could not resolve, so it says so, rather than borrowing the
  //   pre-reform entry's number: большіе's own entry gives stress 0 where большие
  //   gives 1, and the engine has already deleted the і from the IPA. The gloss is
  //   still trusted, because the census found the pre-reform and modern glosses
  //   agree where the stress values do not.
  const unresolvedPreReform = modernisedCandidate !== null && modernisedForm === null && hasAbolishedLetter(word);
  // Extract trailing punctuation
  const trailingPunctMatch = word.match(TRAILING_MARKS);
  const punctuation = trailingPunctMatch ? trailingPunctMatch[0] : '';

  let displayWord = word;
  let wasYoRestored = false;
  let dictionaryForm: string | null = null;

  if (!suppressYoRestore && lookup?.source === 'yo-restored' && lookup.canonicalForm) {
    const restored = applyCasePattern(bareWord, lookup.canonicalForm);
    dictionaryForm = restored;
    // Reattach guillemets for display fidelity
    const gl = word.startsWith('«') ? '«' : '';
    const gr = word.endsWith('»') ? '»' : '';
    displayWord = gl + restored + gr;
    wasYoRestored = true;
  }

  // Poetic normalisation: record the standard form for provenance
  if (!dictionaryForm && normalizedToForm) {
    dictionaryForm = normalizedToForm;
  }

  const yoSyllable = GraysonEngine.findYoSyllable(displayWord, lookup?.source === 'yo-normalized' ? null : lookup?.stress);
  // Abstention outranks a ё: the transcription is built from a spelling the engine cannot read, so no mark on it would be honest.
  const { stress, stressSource, yoSource } = unresolvedPreReform && !twin ? UNKNOWN : stressOf(lookup, yoSyllable, wasYoRestored, suppressYoRestore);

  // Clean word for pipeline use (strip punctuation and dashes)
  const cleanWord = toClean(twin?.letters ?? displayWord);
  const lookupWord = stripMarks(twin?.letters ?? displayWord).replace(/[\u2010\u2011–—]/g, '').replace(/-+$/, '');

  // For a restored ё the printed form is the other one (все/всё, where Russians conventionally omit the dieresis).
  const yoAlternateForm = wasYoRestored ? toClean(word) : otherYoForm(displayWord);

  return {
    cyrillic: displayWord,
    cleanWord,
    lookupWord,
    typedBreaks: [],
    punctuation,
    stress,
    stressSource,
    gloss: lookup?.gloss ?? '',
    pos: lookup?.pos ?? '',
    lemma: lookup?.lemma ?? '',
    isHomograph: lookup?.isHomograph ?? false,
    originalInput: wasYoRestored ? rawWord : null,
    dictionaryForm,
    preReformSource,
    yoSource,
    hasYo: yoSyllable !== -1,
    // Placeholder until autoDetectBoundaries() runs immediately after, in Step 2
    // below; every word passes through one of its branches (a typed # sets
    // boundarySource to 'user' there, nothing sets it before), so
    // these placeholders are never observed. Matches the function's own 'soft'/
    // 'auto' default branch.
    rightBoundary: 'soft',
    boundarySource: 'auto',
    originalStress: stress,
    originalStressSource: stressSource,
    yoAlternation: yoAlternateForm !== null,
    yoAlternateForm,
  };
}
