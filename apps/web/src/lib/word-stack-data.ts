/**
 * One transcribed word as the page and its card take it (out of `pipeline.ts`): the IPA in its display forms, the meaning printed under
 * the word, and the dictionary's full entry.
 */
import type { BoundarySource, ProcliticPosition, RightBoundary, SyllableData, TranscriptionLogEntry, TranscriptionResult } from '@ilya/phonology';
import { addStressMarkToCyrillic, CLITIC_GLOSSES, extractGloss, formatGlossWithSource, lookupFullEntry, reviewedForm, type DictionaryEntry, type GlossLanguage } from '@ilya/dictionary';
import { buildDisplayLog } from '@ilya/blurb';
import type { PageGloss } from './gloss-resolve';
import { governingStress } from './hyphen-compound';
import { pairSyllables } from './pair-syllables';
import type { PreTranscribeWord } from './pre-word';
import { readByPart } from './settled-stress';
import { oGloss } from './text/o-exclamation';
import type { WordStackData } from './types';
import { vseGloss } from './vse-yo';

/** Word data after engine transcription, used for cross-word assimilation. */
export interface TranscribedWord {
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
  isOInterjection: boolean;
  syntacticBreak?: boolean;
  procliticPosition: ProcliticPosition;
  hasYo: boolean;
  /** Raw engine result (syllables and transcriptionLog may be mutated in place). */
  engineResult: TranscriptionResult;
  syllables: SyllableData[];
  ipaUnderlying: string;
  transcriptionLog: TranscriptionLogEntry[];
  /** Placeholder until GraysonEngine.applyCrossWordAssimilation() runs; that
   * call unconditionally overwrites this with ipaUnderlying before anything
   * else in the pipeline reads it, so the placeholder itself is never observed. */
  ipaSurface: string;
  skipFinalDevoicing: boolean;
  rightBoundary: RightBoundary;
  boundarySource: BoundarySource;
  ipaContent?: string;
  ipaDisplay?: string;
  ipaReconstituted?: string;
  ipaOwnReconstituted?: string;
  isVowellessClitic?: boolean; retainedVoicing?: boolean; softenedFinal?: boolean;
}

/** The word at `at` in its line, as the page takes it. `rhymePartner` is the word it rhymes with under the literary reading. */
export function toWordStack(line: readonly TranscribedWord[], at: number, language: GlossLanguage, rhymePartner: string | undefined): WordStackData {
  const tw = line[at];
  // A word alone in the dictionary may have no stress there (-2), and the engine marks a word of one syllable as stressed: its answer
  // stands. A compound the singer has not re-stressed keeps the stress that governs it.
  const governing = readByPart(tw.wordData) && tw.wordData.compound ? governingStress(tw.wordData.compound) : undefined;
  const engineStress = governing ? tw.wordData.stress : tw.syllables.findIndex((s) => s.isStressed);
  const stress = engineStress >= 0 ? engineStress : tw.wordData.stress;

  // The dictionary's whole entry, for the card. A homograph shows the reading whose stress is sung, else its first.
  const raw = lookupFullEntry(tw.wordData.lookupWord);
  const entries = raw && [raw].flat();
  const matched = entries && entries.length > 1 ? entries.find((e) => (e.s ?? e.stress) === stress) : undefined;
  const shown = matched ?? entries?.[0];
  const gloss = printedGloss(line, at, language, matched);

  return {
    cyrillic: tw.wordData.cyrillic,
    cleanWord: tw.cleanWord,
    typedBreaks: tw.wordData.typedBreaks,
    ...(governing ? { governingStress: governing } : {}),
    punctuation: tw.punct,
    stressIndex: stress,
    stressSource: tw.wordData.stressSource,
    stressedCyrillic: addStressMarkToCyrillic(tw.cleanWord, tw.syllables),
    originalStressIndex: tw.wordData.originalStress,
    originalStressSource: tw.wordData.originalStressSource,
    yoAlternation: tw.wordData.yoAlternation,
    yoAlternateForm: tw.wordData.yoAlternateForm,
    rhymePartner,
    result: tw.engineResult,
    ipaDisplay: tw.ipaDisplay ?? tw.ipaContent ?? '',
    ipaReconstituted: tw.ipaReconstituted ?? tw.ipaDisplay ?? tw.ipaContent ?? '',
    ipaContent: tw.ipaContent ?? '',
    ipaOwnReconstituted: tw.ipaOwnReconstituted ?? tw.ipaContent ?? '',
    displayLog: pairSyllables(buildDisplayLog(tw.transcriptionLog), tw.syllables),
    syllables: tw.syllables,
    gloss: gloss.text,
    ...(gloss.machine ? { glossMachine: true } : {}),
    isProclitic: tw.isProclitic,
    isEnclitic: tw.isEnclitic,
    ...(tw.syntacticBreak ? { syntacticBreak: true } : {}),
    isVowellessClitic: tw.isVowellessClitic ?? false,
    hasYo: tw.hasYo,
    rightBoundary: tw.rightBoundary,
    boundarySource: tw.boundarySource,
    pos: tw.wordData.pos,
    lemma: tw.wordData.lemma,
    isHomograph: tw.wordData.isHomograph,
    originalInput: tw.wordData.originalInput,
    dictionaryForm: tw.wordData.dictionaryForm,
    preReformSource: tw.wordData.preReformSource,
    yoSource: tw.wordData.yoSource,
    fullGlossEn: shown?.E || shown?.e || '',
    fullGlossFr: shown?.F || shown?.f || '',
    allDictEntries: entries,
    wordIndex: tw.wordIdx,
    lineIndex: tw.lineIdx,
  };

}

/**
 * The meaning printed under a word: the interjection «о», всё the adverb ("still"), and a clitic have their own; any other word goes
 * through the gloss pipeline (lane 149: with its machine flag). `matched` is the homograph entry whose stress is sung, if there is one.
 */
function printedGloss(line: readonly TranscribedWord[], at: number, language: GlossLanguage, matched: DictionaryEntry | undefined): PageGloss {
  const tw = line[at];
  const isClitic = tw.isProclitic || tw.isEnclitic;
  // N.14c. The printed gloss must name the reading the singer chose.
  // buildWordData took its gloss from normalizeEntry, which returns
  // element 0 of a homograph array unconditionally (`stress-lookup.ts`), so
  // without this the page would carry the stress of one word above the
  // meaning of another. Non-homographs are untouched: there is one entry,
  // it is element 0, and matchedEntry is that same entry. A homograph the
  // singer has not touched is untouched too, because the effective stress
  // is still element 0's and it is the first entry carrying it.
  // Only a stress the SINGER set may move the printed gloss. Anything
  // else and a disagreement between singer-supplement.json, which is
  // consulted first (`stress-lookup.ts`), and the dictionary would rewrite the
  // page on load rather than on a tap. вода was the case that exposed
  // this: the supplement asserted stress 0 with the gloss "water" while
  // the dictionary holds вода́ at stress 1 for water and вóда at stress 0
  // for the tag-game sense, and a stress-only test printed "it". That
  // entry has since been removed from the supplement, so the example is
  // historical, but the guard is not: it holds for the next one.
  if (matched && !isClitic && String(tw.wordData.stressSource).startsWith('user-')) {
    return formatGlossWithSource(matched.g ?? matched.gloss, matched.l ?? '', tw.cleanWord, language, false);
  }
  const ownO = oGloss(line.map((w) => w.wordData), at, tw.isOInterjection);
  if (ownO) return { text: ownO[language], machine: false };
  const sense = vseGloss(tw.wordData) ?? tw.wordData.lineGloss;
  if (sense || isClitic) return { text: extractGloss(sense ?? CLITIC_GLOSSES.get(tw.cleanWord.toLowerCase()) ?? null, language), machine: false };
  return formatGlossWithSource(tw.wordData.gloss, tw.wordData.lemma, reviewedForm(tw.cleanWord, tw.wordData.dictionaryForm), language, !tw.wordData.printedReading);
}
