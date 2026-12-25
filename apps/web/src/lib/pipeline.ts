/**
 * Text processing pipeline for Ilya.
 *
 * This module orchestrates the three Phase 1 packages to transform
 * Russian text into fully annotated transcription data. It replicates
 * the prototype's InputManager.transcribe() + InputManager.transcribeAllLines()
 * logic as a single processText() function.
 *
 * Architectural guardrail: this file is the ONLY place in the app
 * that imports from @ilya/phonology, @ilya/dictionary, and @ilya/blurb.
 * Components receive prepared data via props.
 */

import {
  GraysonEngine,
  DEFAULT_ENGINE_CONFIG,
  resolveCliticChain, isUnstressedConjunction,
} from '@ilya/phonology';
import type {
  EngineConfig,
  TranscriptionResult,
  SyllableData,
  ProcliticPosition,
} from '@ilya/phonology';

import {
  formatGlossWithSource,
  extractGloss,
  addStressMarkToCyrillic,
  lookupFullEntry,
  normalizePoetic,
  hasAbolishedLetter,
  modernisePreReform,
  restoreCasing,
} from '@ilya/dictionary';
import type { GlossLanguage, BilingualGloss, DictionaryEntry } from '@ilya/dictionary';

import { buildDisplayLog } from '@ilya/blurb'; import { pairSyllables } from './pair-syllables';

import { applyReconstitution } from './reconstitution';
import { writeSurfaceToWord } from './voicing-log';
import { compoundFields, compoundParts, governingStress, transcribeCompound, twoYo, type CompoundPart } from './hyphen-compound';
import { hasVowel, mergeCliticDisplay } from './clitic-merge';
import { peelSyntacticBreaks, tokenSpans, type TokenSpan } from './syntactic-break';
import { markLatinWords } from './latin'; import { hearOldLetters, adoptOldEnding, lookupOnlyTwinFor, stripForLookup } from './old-spelling';

import type { WordStackData, LineData, ProcessTextOptions, UserStressOverride, YoToggle } from './types';
import { joinAfterNe } from './ne-join'; import { applyContextReadings, withContextYo } from './context-reading'; import { colourHead, printedStress, readByPart, restoredCompound, settleStress, withPrintedStress } from './settled-stress'; import { restoreVse, vseGloss, type VseMark } from './vse-yo'; import { restoreFromLine } from './plural-yo'; import { restoreLineYo } from './line-readings';
import { applyYoToggles } from './yo-swap';
import { rhymeReading, stampRhymePartner } from './rhyme-reading'; import { keepRhymingE } from './rhyme-yo';
import { autoDetectBoundaries } from './boundaries';
import { isOExclamation, oGloss } from './text/o-exclamation'; import { compoundGloss } from './hyphen-pairs';
import { carryBreaks, cutAlongTypedBreaks, expandHyphenatedParticles, reinsertBreaks, resolveTypedHyphens, resolvesToWord, settleBreaks } from './typed-hyphens';
import type { KnownForm, ToClean } from './typed-hyphens';

// ── Constants ────────────────────────────────────────────────────

const PUNCTUATION_REGEX = /[.,!?;:"""''–—…()«»\u201C\u201D\u201E]/g; // U+2018 and U+2019 are stripped at a word's ends only, where it is used: inside a word U+2019 is an apostrophe
const TRAILING_PUNCT_REGEX = /[.,!?;:"""''\-\u2010\u2011–—\u2026()\u201C\u201D\u201E\u2018\u2019]+$/;
const DASH_REGEX = /[-\u2010\u2011–—]/g;

// ── Intermediate types (internal to pipeline) ────────────────────

/** Word data after stress lookup, before engine transcription. */
interface PreTranscribeWord {
  vse?: VseMark; lineYo?: boolean; printedAccent?: boolean; lineGloss?: { en: string; fr: string };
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
  rightBoundary: 'hard' | 'soft' | 'clitic';
  boundarySource: 'user' | 'auto' | 'punctuation' | 'score';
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

/** Word data after engine transcription, used for cross-word assimilation. */
interface TranscribedWord {
  wordData: PreTranscribeWord;
  wordIdx: number;
  lineIdx: number;
  /** Flattened from wordData.cyrillic; GraysonEngine.applyCrossWordAssimilation
   * expects BoundaryWord, which requires cyrillic at the top level. */
  cyrillic: string;
  cleanWord: string;
  punct: string;
  isProclitic: boolean;
  isEnclitic: boolean;
  syntacticBreak?: boolean;
  isOInterjection: boolean;
  isFirstWord: boolean;
  lineEndsWithQuestion: boolean;
  procliticPosition: ProcliticPosition;
  hasYo: boolean;
  /** Raw engine result (syllables and transcriptionLog may be mutated in place). */
  engineResult: TranscriptionResult;
  syllables: SyllableData[];
  ipaUnderlying: string;
  transcriptionLog: any[];
  /** Placeholder until GraysonEngine.applyCrossWordAssimilation() runs; that
   * call unconditionally overwrites this with ipaUnderlying before anything
   * else in the pipeline reads it, so the placeholder itself is never observed. */
  ipaSurface: string;
  skipFinalDevoicing: boolean;
  rightBoundary: 'hard' | 'soft' | 'clitic';
  boundarySource: 'user' | 'auto' | 'punctuation' | 'score';
  ipaContent?: string;
  ipaDisplay?: string;
  ipaReconstituted?: string;
  ipaOwnReconstituted?: string;
  isVowellessClitic?: boolean; retainedVoicing?: boolean; softenedFinal?: boolean;
}

// ── Main pipeline ────────────────────────────────────────────────

/**
 * Process Russian text into fully annotated transcription data.
 *
 * This is the single entry point for the transcription loop.
 * Call it when the user clicks Transcribe.
 *
 * @param text - Raw Russian text (may contain multiple lines)
 * @param options - Engine config and display language
 * @returns Array of LineData, one per non-empty input line
 */
/**
 * Step 1 of `processText`, lifted out whole so N.112's word diff can ask what
 * the words ARE without transcribing them.
 *
 * IT IS LIFTED RATHER THAN COPIED, and that is the whole point. The diff has
 * to agree with the pipeline about what counts as a word, down to the
 * punctuation set, the hyphenated-particle split, the ё restoration and N.12's
 * pre-1918 modernisation. A second tokenizer would agree on the day it was
 * written and drift the first time any of those five moved.
 *
 * ONE CALLER PAIR, and no behaviour change: `processText` calls this where the block used to sit,
 * `wordGrid` calls it to read `cleanWord`, and `text/break-text.ts` reads `spans` (N.194 step 3).
 */
export function splitIntoPreLines(
  allRawLines: readonly string[],
): { rawIndex: number; words: PreTranscribeWord[]; spans: TokenSpan[] }[] {
  return allRawLines
    .map((line, rawIndex) => ({ line, rawIndex }))
    .filter((entry) => entry.line.trim())
    .map((entry) => {
      // Row 139: a typed # is peeled off the tokens here, onto the word before it, so no later step counts it as a word.
      const { words, broken, source } = peelSyntacticBreaks(tokenSpans(entry.line), (word) => word.replace(PUNCTUATION_REGEX, '').replace(/^[\u2018\u2019]+|[\u2018\u2019]+$/g, '').length > 0);

      // Expand hyphenated particles into separate tokens before lookup (unless the whole token is a word).
      // The # ends the last piece of a word that was split in two.
      const expanded = words.flatMap((word, i) =>
        expandHyphenatedParticles([word], (t) => resolvesToWord(t, knownForm, toClean)).map((piece, k, all) => ({ piece, brk: broken[i] && k === all.length - 1, span: source[i] })),
      );

      return {
        rawIndex: entry.rawIndex, spans: expanded.map(({ span }) => span), // N.194 step 3: each word's raw token, for the Loupe's break button
        words: expanded.map(({ piece, brk }, k) => ({ ...buildPreTranscribeWord(piece, false, expanded[k - 1]?.piece), ...(brk ? { syntacticBreak: true } : {}) })),
      };
    })
    .filter((entry) => entry.words.length > 0);
}

/**
 * The poem's words, cleaned, line by line, in the pipeline's own reckoning.
 *
 * N.112. THIS IS THE IDENTITY THE WHOLE ITEM TURNS ON: `[lineIndex][wordIndex]`
 * here is the same coordinate the override maps key on
 * (`+page.svelte`'s `"lineIndex-wordIndex"`) and the same one `SlotOrigin`
 * records, so a diff computed over this grid re-keys both without a second
 * mapping in between.
 *
 * IT READS THE WORD BEFORE ANY OVERRIDE TOUCHES IT, which is why it takes the
 * raw text rather than `LineData[]`. `processText`'s step 1.5 applies the ё
 * toggles, and a ё toggle CHANGES `cleanWord` (е ↔ ё). Diffing the transcribed
 * lines would therefore compare the singer's marks as though they were their
 * text, and a toggle would read as a word replaced. The grid is the text and
 * nothing else.
 *
 * An empty or whitespace-only poem is an empty grid, matching `processText`.
 */
export function wordGrid(text: string): string[][] {
  if (!text.trim()) return [];
  return splitIntoPreLines(text.split('\n')).map((entry) =>
    entry.words.map((w) => w.cleanWord),
  );
}

/**
 * N.146 step 2: is `word` a Russian word Ilya's own dictionary knows?
 * The one door `ScoreUploader.svelte`'s OCR guard (`ingestion/ocr-guard.ts`)
 * reaches the dictionary through, since this file is the guardrailed sole
 * importer of `@ilya/phonology` in the app. The same first lookup
 * `processText` itself makes before any poetic-forms retry.
 */
export function isKnownWord(word: string): boolean {
  return GraysonEngine.lookupStress(word) !== null;
}

export function processText(
  text: string,
  options: ProcessTextOptions = {},
): LineData[] {
  const {
    engineConfig = DEFAULT_ENGINE_CONFIG,
    language = 'en' as GlossLanguage,
    userStressOverrides,
    yoToggles,
    phraseEnds,
    rhymeSetAside,
  } = options;

  if (!text.trim()) return [];

  // ── Step 1: Split into lines, build pre-transcribe word data ──

  // N.73 portrait C. The raw split is kept so a line can be asked what
  // FOLLOWED it in the singer's text. Blank lines are still dropped from the
  // document; they are read once, here, and recorded as `endsStanza`, because
  // no other part of the tree remembers where a poem breaks.
  const allRawLines = text.split('\n');

  const preEntries = splitIntoPreLines(allRawLines);

  const preLines: PreTranscribeWord[][] = preEntries.map((entry) => entry.words);
  restoreVse(preLines, (w) => lookupFullEntry(w), buildRestoredVse); restoreFromLine(preLines, (s, was) => buildRestoredVse(was.cyrillic.replace(new RegExp(was.cleanWord), GraysonEngine.applyCasePattern(was.cleanWord, s)), was)); restoreLineYo(preLines, buildRestoredVse); // «Все спит» reads всё (`vse-yo.ts`, lane 186); «слезы лью» reads слёзы (`plural-yo.ts`), «ангелов полет» полёт (`line-readings.ts`)

  /** True where the singer's next raw line is blank. Nothing else is read. */
  const endsStanza: boolean[] = preEntries.map((entry) => {
    const next = allRawLines[entry.rawIndex + 1];
    return next !== undefined && next.trim() === '';
  });

  // ── Step 1.5: Apply user overrides and yo toggles ────────────

  if (userStressOverrides?.size || yoToggles?.size) {
    preLines.forEach((line, lineIdx) => {
      for (let wordIdx = 0; wordIdx < line.length; wordIdx++) {
        const wordKey = `${lineIdx}-${wordIdx}`;

        // Apply character-level yo toggles first (changes individual е ↔ ё)
        if (yoToggles?.size) {
          const prefix = `${wordKey}-`;
          const wordToggles = new Map<number, YoToggle['to']>();
          for (const [key, toggle] of yoToggles) {
            if (key.startsWith(prefix)) {
              const charIdx = parseInt(key.substring(prefix.length), 10);
              if (!isNaN(charIdx)) wordToggles.set(charIdx, toggle.to);
            }
          }
          if (wordToggles.size > 0) {
            // Swap е ↔ ё at specified character positions in the cyrillic string,
            // then rebuild the PreTranscribeWord with yo-restoration suppressed
            // so the pipeline doesn't auto-restore ё on top of a user's toggle.
            const modified = applyYoToggles(line[wordIdx].cyrillic, wordToggles, line[wordIdx].vse?.restored || line[wordIdx].lineYo);
            line[wordIdx] = { ...buildPreTranscribeWord(modified, true), ...(line[wordIdx].syntacticBreak ? { syntacticBreak: true } : {}) };
          }
        }

        // Apply stress override on top of current form
        const override = userStressOverrides?.get(wordKey);
        if (override) {
          line[wordIdx].stress = override.stressIndex;
          line[wordIdx].stressSource = override.stressSource;
          if (override.promotedFromClitic) {
            line[wordIdx].promotedFromClitic = true;
          }
        }
      }
    });
  }

  // ── Step 2: Auto-detect boundaries per line ───────────────────

  // A restored ё yields to a rhyme on е (`rhyme-yo.ts`, p. 252). «не» + a word the dictionary lacks borrows the joined word's stress (`ne-join.ts`); «по горе» reads горе́ (`context-reading.ts`). After every override.
  keepRhymingE(preLines, endsStanza, (s, was) => ({ ...buildPreTranscribeWord(s, true), ...(was.syntacticBreak ? { syntacticBreak: true } : {}) })); preLines.forEach((line, lineIdx) => { joinAfterNe(line, (w) => GraysonEngine.lookupStress(w)); applyContextReadings(line, (w) => GraysonEngine.lookupStress(w) as any, preLines[lineIdx - 1]); autoDetectBoundaries(line, GraysonEngine, phraseEnds, lineIdx); });

  // An unstressed -кий that rhymes with an unstressed -кой reads [ʌj] (`rhyme-reading.ts`, Grayson p. 302); the probe is one engine call.
  const rhyme = rhymeReading(preLines.map((words, i) => ({ words, endsStanza: endsStanza[i] })), (w, adjectival) => GraysonEngine.transcribe(w.cleanWord, w.stress, false, null, { ...engineConfig, adjectival }).ipa);

  // ── Step 3: Transcribe each line with cross-word assimilation ─

  // Row 108 C: the engine runs over every line first, and cross-word assimilation once over all of them,
  // so it crosses a line end the music does not end (`boundaries.ts`). A `hard` boundary stops it, as before.
  const transcribedLines = preLines.map((preLine, lineIdx) => transcribeWords(preLine, lineIdx, engineConfig, rhyme, rhymeSetAside));
  GraysonEngine.applyCrossWordAssimilation(transcribedLines.flat());
  transcribedLines.forEach(finishLine);

  const lineDataArray: LineData[] = preLines.map((preLine, lineIdx) => {
    const transcribedWords = transcribedLines[lineIdx];

    // ── Step 4: Build final WordStackData for each word ─────────

    const wordStackDataArray: WordStackData[] = transcribedWords.map(
      (tw, wordIdx) => {
        const displayLog = pairSyllables(buildDisplayLog(tw.transcriptionLog), tw.syllables);

        // Gloss: clitics use their canonical gloss; regular words use the pipeline (lane 149: with its machine flag)
        let gloss: string, glossMachine = false; const ownO = oGloss(transcribedWords.map((w) => w.wordData), wordIdx, tw.isOInterjection);
        const sense = vseGloss(tw.wordData) ?? tw.wordData.lineGloss; // всё the adverb: "still"; a meaning its line gives (`line-readings.ts`)
        if (ownO) {
          gloss = ownO[language];
        } else if (sense || tw.isProclitic || tw.isEnclitic) {
          gloss = extractGloss(sense ?? GraysonEngine.cliticData.get(tw.cleanWord.toLowerCase())?.gloss ?? null, language);
        } else {
          ({ text: gloss, machine: glossMachine } = formatGlossWithSource(tw.wordData.gloss, tw.wordData.pos, tw.wordData.lemma, tw.cleanWord, language));
        }

        const stressedCyrillic = addStressMarkToCyrillic(tw.cleanWord, tw.syllables);

        // Derive effective stress from engine syllables (monosyllable normalization).
        // The engine correctly marks monosyllables as stressed on syllable 0,
        // but the pre-engine lookup may have -2 (unknown). Use engine truth.
        const governing = readByPart(tw.wordData) && tw.wordData.compound ? governingStress(tw.wordData.compound) : undefined;
        const effectiveStressIndex = governing ? tw.wordData.stress : tw.syllables.findIndex(s => s.isStressed);

        // ── Dictionary panel: full entry lookup ──────────────────
        // Retrieve the raw dictionary entry with E/F (full gloss) fields
        // for the Inspector's Dictionary expansion panel.
        const rawEntry = lookupFullEntry(tw.wordData.lookupWord);
        let fullGlossEn = '';
        let fullGlossFr = '';
        let allDictEntries: DictionaryEntry[] | null = null;
        /** N.14c: the homograph reading the singer's stress selects, if any. */
        let matchedEntry: DictionaryEntry | null = null;

        if (rawEntry) {
          if (Array.isArray(rawEntry)) {
            // Homograph: array of entries
            allDictEntries = rawEntry;
            // Use the stress-matched entry for primary display
            const matched = rawEntry.find(
              (ent: DictionaryEntry) => (ent.s ?? ent.stress) === (effectiveStressIndex >= 0 ? effectiveStressIndex : tw.wordData.stress)
            );
            matchedEntry = matched ?? null;
            const primary = matched || rawEntry[0];
            fullGlossEn = (primary as any).E || (primary as any).e || '';
            fullGlossFr = (primary as any).F || (primary as any).f || '';
          } else {
            // Single entry
            allDictEntries = [rawEntry];
            fullGlossEn = (rawEntry as any).E || (rawEntry as any).e || '';
            fullGlossFr = (rawEntry as any).F || (rawEntry as any).f || '';
          }
        }

        // N.14c. The printed gloss must name the reading the singer chose.
        // buildWordData took its gloss from normalizeEntry, which returns
        // element 0 of a homograph array unconditionally (engine.ts:709), so
        // without this the page would carry the stress of one word above the
        // meaning of another. Non-homographs are untouched: there is one entry,
        // it is element 0, and matchedEntry is that same entry. A homograph the
        // singer has not touched is untouched too, because the effective stress
        // is still element 0's and it is the first entry carrying it.
        // Only a stress the SINGER set may move the printed gloss. Anything
        // else and a disagreement between singer-supplement.json, which is
        // consulted first (engine.ts:735), and the dictionary would rewrite the
        // page on load rather than on a tap. вода was the case that exposed
        // this: the supplement asserted stress 0 with the gloss "water" while
        // the dictionary holds вода́ at stress 1 for water and вóда at stress 0
        // for the tag-game sense, and a stress-only test printed "it". That
        // entry has since been removed from the supplement, so the example is
        // historical, but the guard is not: it holds for the next one.
        const chosenBySinger =
          typeof tw.wordData.stressSource === "string" &&
          tw.wordData.stressSource.startsWith("user-");
        if (
          chosenBySinger &&
          allDictEntries &&
          allDictEntries.length > 1 &&
          matchedEntry &&
          !tw.isProclitic &&
          !tw.isEnclitic
        ) {
          ({ text: gloss, machine: glossMachine } = formatGlossWithSource((matchedEntry as any).g ?? (matchedEntry as any).gloss, matchedEntry.p ?? '', matchedEntry.l ?? '', tw.cleanWord, language, false));
        }

        return {
          cyrillic: tw.wordData.cyrillic,
          cleanWord: tw.cleanWord,
          typedBreaks: tw.wordData.typedBreaks, ...(governing ? { governingStress: governing } : {}),
          punctuation: tw.punct,
          stressIndex: effectiveStressIndex >= 0 ? effectiveStressIndex : tw.wordData.stress,
          stressSource: tw.wordData.stressSource,
          stressedCyrillic,
          originalStressIndex: tw.wordData.originalStress,
          originalStressSource: tw.wordData.originalStressSource,
          yoAlternation: tw.wordData.yoAlternation,
          yoAlternateForm: tw.wordData.yoAlternateForm,
          rhymePartner: rhyme.get(`${lineIdx}-${wordIdx}`),
          result: tw.engineResult,
          ipaDisplay: tw.ipaDisplay ?? tw.ipaContent ?? '',
          ipaReconstituted: tw.ipaReconstituted ?? tw.ipaDisplay ?? tw.ipaContent ?? '',
          ipaContent: tw.ipaContent ?? '',
          ipaOwnReconstituted: tw.ipaOwnReconstituted ?? tw.ipaContent ?? '',
          displayLog,
          syllables: tw.syllables,
          gloss, ...(glossMachine ? { glossMachine } : {}),
          isProclitic: tw.isProclitic,
          isEnclitic: tw.isEnclitic,
          ...(tw.syntacticBreak ? { syntacticBreak: true } : {}),
          isVowellessClitic: tw.isVowellessClitic ?? false,
          hasYo: tw.hasYo,
          isOInterjection: tw.isOInterjection,
          rightBoundary: tw.rightBoundary,
          boundarySource: tw.boundarySource,
          pos: tw.wordData.pos,
          lemma: tw.wordData.lemma,
          isHomograph: tw.wordData.isHomograph,
          originalInput: tw.wordData.originalInput,
          dictionaryForm: tw.wordData.dictionaryForm,
          preReformSource: tw.wordData.preReformSource,
          yoSource: tw.wordData.yoSource,
          fullGlossEn,
          fullGlossFr,
          allDictEntries,
          wordIndex: wordIdx,
          lineIndex: lineIdx,
        };
      },
    );

    return {
      lineNumber: lineIdx,
      words: wordStackDataArray,
      endsStanza: endsStanza[lineIdx] ?? false,
    };
  });

  return markLatinWords(lineDataArray);
}

// ── Step 1 helper: stress lookup and ё restoration ──────────────

/** The dictionary's reading of one spelling (N.12, row 25, the twin, the poetic forms), with no side effects. */
function readSpelling(rawNormalized: string) {
  // ── N.12: INTAKE MODERNISATION ──────────────────────────────────
  // Dann ruled on 2026-08-08 that a pre-1918 spelling is modernised HERE, at the
  // top, before anything downstream sees the word. One string then serves all
  // four jobs, and each is correct for the first time:
  //
  //   DISPLAY. Markup and Transcribe print дети. This keeps the promise Ilya already
  //   makes at `GuideContent.svelte:291`, "It automatically updates and normalises
  //   spelling", and the instruction its own Learn table gives the singer at
  //   `LearnContent.svelte:2124-2127`, "Substitute its modern counterpart."
  //
  //   TRANSCRIPTION. `cleanWord` below is what reaches `GraysonEngine.transcribe`,
  //   whose grapheme inventory (`engine.ts:232-233`) holds NO pre-reform letter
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
    const cleanForNormalize = bareWord.normalize('NFC').replace(/\u0301/g, '').replace(/[.,!?;:"""''–—\u2026()\u201C\u201D\u201E]/g, '').replace(/^[\u2018\u2019]+|[\u2018\u2019]+$/g, '').toLowerCase();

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
const knownForm: KnownForm = (form) => { const r = readSpelling(form.normalize('NFC').replace(/\u0301/g, '')); return r.direct !== null || (r.lookup !== null && !r.bareWord.includes('-')); };
/** «все» read as всё by the line it stands in: the word as its ё spelling builds it, marked restored as any other ё Ilya puts back. */
const buildRestoredVse = (spelling: string, was: PreTranscribeWord): PreTranscribeWord => ({ ...was, ...buildPreTranscribeWord(spelling, true), stressSource: 'yo-restored', originalStressSource: 'yo-restored', yoSource: 'yo-restored', originalInput: was.cyrillic, dictionaryForm: toClean(spelling), yoAlternation: true, yoAlternateForm: was.cleanWord });

/** What `cleanWord` keeps: no punctuation, no dash. */
const toClean: ToClean = (s) => s.replace(PUNCTUATION_REGEX, '').replace(/^[\u2018\u2019]+|[\u2018\u2019]+$/g, '').replace(DASH_REGEX, '');

// Row 106: the token is RESOLVED FIRST (`typed-hyphens.ts`), so every lookup below reads a word it can find.
// `cyrillic` is still what was typed (hyphens back in); `typedBreaks` are where the engine's syllables are cut.
function buildPreTranscribeWord(rawWord: string, suppressYoRestore: boolean = false, prev?: string): PreTranscribeWord {
  const typed = resolveTypedHyphens(rawWord.normalize('NFC').replace(/\u0301/g, ''), knownForm, toClean);
  const word = buildResolvedWord(typed.spelling, suppressYoRestore || printedStress(rawWord) >= 0, prev); // «е́» is not a ё
  const withYo = (word.stress < 0 || colourHead(rawWord)) && !suppressYoRestore ? restoredCompound(rawWord, (p) => buildResolvedWord(p)) : null; if (withYo) return buildRestoredVse(withYo, { ...word, cyrillic: rawWord }); // «темно-зеленые» reads тёмно-зелёные
  const breaks = carryBreaks(typed.breaks, toClean(typed.spelling), word.cleanWord);
  const compound = word.stress >= 0 && typed.found && !twoYo(word.cleanWord) ? null : compoundParts(rawWord.normalize('NFC').replace(/\u0301/g, ''), word.cleanWord, (p) => { const w = buildResolvedWord(p, suppressYoRestore); return { letters: w.cleanWord, stress: GraysonEngine.proclitics.has(w.cleanWord.toLowerCase()) ? -1 : w.stress }; }, toClean); // «баю-баю», «он-то»
  return {
    ...word,
    ...(compound && { ...compoundFields(compound), gloss: (word.gloss || compoundGloss(rawWord, (w) => readSpelling(w).lookup)) as string }), ...withPrintedStress(rawWord, word), // «поу́тру»
    cyrillic: reinsertBreaks(word.cyrillic, breaks, toClean),
    typedBreaks: settleBreaks(word.cleanWord, breaks).kept,
    originalInput: word.originalInput === null ? null : rawWord,
  };
}

function buildResolvedWord(rawWord: string, suppressYoRestore: boolean = false, prev?: string): PreTranscribeWord {
  // Normalize NFC so precomposed ё is preserved, then strip combining acutes
  const rawNormalized = rawWord.normalize('NFC').replace(/\u0301/g, '');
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
  const trailingPunctMatch = word.match(TRAILING_PUNCT_REGEX);
  const punctuation = trailingPunctMatch ? trailingPunctMatch[0] : '';

  let displayWord = word;
  let wasYoRestored = false;
  let dictionaryForm: string | null = null;

  if (!suppressYoRestore && lookup?.source === 'yo-restored' && lookup.canonicalForm) {
    const restored = GraysonEngine.applyCasePattern(bareWord, lookup.canonicalForm);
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

  let stress: number;
  let stressSource: string;
  let yoSource: string | null;

  if (unresolvedPreReform && !twin) {
    // Abstention, and it outranks ё detection: whatever the stress would have
    // been, the transcription below is built from a spelling the engine cannot
    // read, so no mark on it would be honest.
    stress = -2;
    stressSource = 'inferred';
    yoSource = null;
  } else if (yoSyllable !== -1) {
    stress = yoSyllable;
    // Native ё (poet wrote it): stress is unambiguous, no departure to signal.
    // Restored ё (engine changed е→ё): signal the departure with provenance icon.
    stressSource = wasYoRestored ? 'yo-restored' : 'dictionary';
    yoSource = wasYoRestored ? 'yo-restored' : null;
  } else if (lookup && lookup.stress != null && lookup.stress >= 0) {
    stress = lookup.stress;
    stressSource = suppressYoRestore && lookup.source === 'yo-restored' ? 'dictionary' : lookup.source; // the singer switched the ё back (lane 160)
    yoSource = null;
  } else {
    // No stress data: -2 signals unknown. All vowels render cardinal,
    // no stress mark displayed. VERIFY badge shows via stressSource 'inferred'.
    stress = -2;
    stressSource = 'inferred';
    yoSource = null;
  }

  // Clean word for pipeline use (strip punctuation and dashes)
  const cleanWord = toClean(twin?.letters ?? displayWord);
  const lookupWord = (twin?.letters ?? displayWord).replace(PUNCTUATION_REGEX, '').replace(/^[\u2018\u2019]+|[\u2018\u2019]+$/g, '').replace(/[\u2010\u2011–—]/g, '').replace(/-+$/, '');

  // ── Yo alternation detection ──────────────────────────────────
  // Detect whether this word has a genuine ё ↔ е alternation,
  // meaning both forms exist independently in the dictionary.

  let yoAlternation = false;
  let yoAlternateForm: string | null = null;

  if (wasYoRestored) {
    // For yo-restored words (user typed е-form, engine restored ё),
    // the original form is the toggle target. Covers все/всё and similar pairs
    // where Russians conventionally omit the dieresis.
    const cleanOriginal = toClean(word);
    yoAlternation = true;
    yoAlternateForm = cleanOriginal;
  } else {
    const hasYoChar = /[ёЁ]/.test(displayWord);

    if (hasYoChar) {
      // Word has native ё: check if the е-version exists as its own word
      const eForm = displayWord.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
      if (eForm !== displayWord) {
        const eLookup = GraysonEngine.lookupStress(eForm.replace(/[«»]/g, '').replace(/[-–—]+$/, ''));
        if (eLookup && eLookup.source !== 'yo-restored') {
          yoAlternation = true;
          yoAlternateForm = eForm;
        }
      }
    } else if (/[еЕ]/.test(displayWord)) {
      // Word has no ё but has е: check each е→ё substitution
      const chars = Array.from(displayWord);
      for (let i = 0; i < chars.length; i++) {
        const isLowerE = chars[i] === 'е';
        const isUpperE = chars[i] === 'Е';
        if (isLowerE || isUpperE) {
          const swapped = [...chars];
          swapped[i] = isLowerE ? 'ё' : 'Ё';
          const yoForm = swapped.join('');
          const yoLookup = GraysonEngine.lookupStress(yoForm.replace(/[«»]/g, '').replace(/[-–—]+$/, ''));
          if (yoLookup && yoLookup.stress != null && yoLookup.stress >= 0) {
            yoAlternation = true;
            yoAlternateForm = yoForm;
            break; // Take the first valid alternation
          }
        }
      }
    }
  }

  return {
    cyrillic: displayWord,
    cleanWord,
    lookupWord,
    typedBreaks: [],
    punctuation,
    stress,
    stressSource,
    gloss: lookup ? lookup.gloss ?? '' : '',
    pos: lookup ? lookup.pos ?? '' : '',
    lemma: lookup ? lookup.lemma ?? '' : '',
    isHomograph: lookup ? lookup.isHomograph ?? false : false,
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
    yoAlternation,
    yoAlternateForm,
  };
}

// ── Step 3: per-line transcription with cross-word assimilation ──

function transcribeWords(
  preLine: PreTranscribeWord[],
  lineIdx: number,
  engineConfig: EngineConfig,
  rhyme: ReadonlyMap<string, string>,
  setAside?: { has(key: string): boolean },
): TranscribedWord[] {
  // Build line text for context detection
  const lineText = preLine.map((w) => w.cyrillic).join(' ');
  const lineEndsWithQuestion = /\?$/.test(lineText.trim());

  // Transcribe each word
  const transcribedWords: TranscribedWord[] = preLine.map(
    (wordData, wordIdx) => {
      const cleanWord = wordData.cleanWord;
      const cleanLower = cleanWord.toLowerCase();

      const isFirstWord = wordIdx === 0;

      // Detect о as interjection vs. preposition (`text/o-exclamation.ts`)
      const isOInterjection = isOExclamation(preLine, wordIdx, lineEndsWithQuestion);

      const isProclitic =
        !isOInterjection && GraysonEngine.proclitics.has(cleanLower) && !wordData.promotedFromClitic;

      // Enclitic guards: a word cannot attach leftward if there is nothing
      // to attach to (first word) or if punctuation separates it from the
      // preceding word. Resolves Issues #7, #10, #19.
      const prevHasPunct = wordIdx > 0 && preLine[wordIdx - 1].punctuation.length > 0;
      const isEnclitic =
        !isFirstWord &&
        !prevHasPunct &&
        GraysonEngine.enclitics.has(cleanLower) &&
        !wordData.promotedFromClitic;

      // Determine proclitic reduction position relative to host stress.
      // Forward-scans past any intervening proclitics to find the actual host.
      // Fixes chain bug: "не в силах" — "не" must look past "в" to find "силах".
      let procliticPosition: ProcliticPosition = null;
      if (isProclitic && wordIdx < preLine.length - 1) {
        const chain = resolveCliticChain(preLine, wordIdx);
        procliticPosition = chain.position;
      }

      // Clitic stress is -1 (unstressed); so is the conjunction и's (Grayson pp. 103, 254), unless the singer stressed it
      const unstressed = isProclitic || isEnclitic || isUnstressedConjunction(cleanLower, wordData.stressSource, preLine[wordIdx + 1]?.cleanWord);
      const effectiveStress = unstressed ? -1 : wordData.stress;

      // Call the engine; a matched line end reads under 'literary' and names its partner on the ⟨и⟩ entry, unless the singer set the rhyme aside
      const partner = rhyme.get(`${lineIdx}-${wordIdx}`);
      const literary = partner !== undefined && !setAside?.has(`${lineIdx}-${wordIdx}`);
      const compound = readByPart(wordData) ? wordData.compound : undefined; // a stress the singer set makes it one word again
      const engineResult = compound ? transcribeCompound(compound, { transcribe: (w, s, u) => GraysonEngine.transcribe(w, s, u, null, engineConfig), assimilate: (ws) => GraysonEngine.applyCrossWordAssimilation(ws), writeSurface: writeSurfaceToWord }) : hearOldLetters(cleanWord, (letters) => GraysonEngine.transcribe(
        letters, effectiveStress, unstressed, procliticPosition,
        literary ? { ...engineConfig, adjectival: 'literary' } : engineConfig,
      ));
      if (literary) stampRhymePartner(engineResult.transcriptionLog, partner);
      // Row 106: the engine's own syllables are cut along the typed hyphens, before anything reads them.
      if (wordData.typedBreaks.length > 0 && !compound) {
        cutAlongTypedBreaks(engineResult, wordData.typedBreaks, buildDisplayLog(engineResult.transcriptionLog).map((e) => e.ipa ?? ''), (part) => GraysonEngine.syllabify(part));
      }

      return {
        wordData,
        wordIdx,
        lineIdx,
        cyrillic: wordData.cyrillic,
        cleanWord,
        punct: wordData.punctuation,
        isProclitic,
        isEnclitic,
        syntacticBreak: wordData.syntacticBreak,
        isOInterjection,
        isFirstWord,
        lineEndsWithQuestion,
        procliticPosition,
        hasYo: wordData.hasYo,
        engineResult,
        syllables: engineResult.syllables,
        ipaUnderlying: engineResult.ipaUnderlying,
        transcriptionLog: engineResult.transcriptionLog,
        ipaSurface: '',
        skipFinalDevoicing: false,
        rightBoundary: wordData.rightBoundary,
        boundarySource: wordData.boundarySource,
      };
    },
  );

  return transcribedWords;
}

/** The rest of a line's transcription, after cross-word assimilation: syllable IPA, reconstitution, clitic merging. */
function finishLine(transcribedWords: TranscribedWord[]): void {
  // ── Post-process: update syllable IPA after assimilation ──

  transcribedWords.forEach((tw) => {
    writeSurfaceToWord(tw);

    // Build ipaContent from syllable data (preserves intersyllabic spaces)
    const ipaCore = tw.syllables
      .map((s: SyllableData) => (s.isStressed ? 'ˈ' + s.ipa : s.ipa))
      .join(' ');
    tw.ipaContent = ipaCore;
    tw.ipaDisplay = ipaCore;

    // Pre-compute reconstituted IPA from per-word ipaContent + transcription log.
    // This runs on the word's own IPA before clitic merging, so the positional
    // vowel count in ipaContent always matches the transcription log's vowel count.
    tw.ipaReconstituted = applyReconstitution(ipaCore, tw.transcriptionLog);
  });

  // ── Clitic display merging ──

  // Preserve pre-merge reconstituted IPA for Inspector analysis.
  // After merge, ipaReconstituted on host words contains fused clitic material;
  // Inspector needs the word's own reconstituted form.
  transcribedWords.forEach((tw) => {
    tw.ipaOwnReconstituted = tw.ipaReconstituted ?? tw.ipaContent ?? '';
  });

  // First pass: resolve vowelless clitic IPA
  transcribedWords.forEach((tw) => {
    if (tw.isProclitic || tw.isEnclitic) {
      const isVowelless = !hasVowel(tw.cleanWord);
      if (isVowelless) {
        if (tw.ipaSurface !== tw.ipaUnderlying) {
          tw.ipaContent = tw.ipaSurface ?? '';
        } else {
          const cliticInfo = GraysonEngine.cliticData.get(
            tw.cleanWord.toLowerCase(),
          );
          tw.ipaContent = cliticInfo?.canonicalIpa || tw.ipaContent || '';
        }
      }
    }
  });

  mergeCliticDisplay(transcribedWords);

}
