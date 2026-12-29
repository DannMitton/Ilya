/**
 * The step from a poem's text to its words with their IPA: `processText` reads the lines (`pre-word.ts`), applies the singer's own marks,
 * finds which words lean on which, transcribes, passes voicing across the words, and hands each word to the page (`word-stack-data.ts`).
 */
import {
  DEFAULT_ENGINE_CONFIG, GraysonEngine, isUnstressedConjunction, resolveCliticChain,
  type EngineConfig, type ProcliticPosition, type SyllableData,
} from '@ilya/phonology';
import { applyCasePattern, lookupFullEntry, stripMarks, type GlossLanguage } from '@ilya/dictionary';
import { buildDisplayLog } from '@ilya/blurb';
import { autoDetectBoundaries } from './boundaries';
import { hasVowel, mergeCliticDisplay } from './clitic-merge';
import { applyContextReadings } from './context-reading';
import { transcribeCompound } from './hyphen-compound';
import { markLatinWords } from './latin';
import { restoreLineYo } from './line-readings';
import { joinAfterNe } from './ne-join';
import { hearOldLetters } from './old-spelling';
import { restoreFromLine } from './plural-yo';
import { buildPreTranscribeWord, buildRestoredVse, knownForm, toClean, type PreTranscribeWord } from './pre-word';
import { applyReconstitution } from './reconstitution';
import { rhymeReading, stampRhymePartner } from './rhyme-reading';
import { keepRhymingE } from './rhyme-yo';
import { readByPart } from './settled-stress';
import { peelSyntacticBreaks, tokenSpans, type TokenSpan } from './syntactic-break';
import { unitWordsFromPre } from './text/syntactic-break-adapters';
import { wordKey } from './text-diff';
import { cutAlongTypedBreaks, expandHyphenatedParticles, resolvesToWord } from './typed-hyphens';
import type { LineData, ProcessTextOptions, YoToggle } from './types';
import { writeSurfaceToWord } from './voicing-log';
import { restoreVse } from './vse-yo';
import { toWordStack, type TranscribedWord } from './word-stack-data';
import { applyYoToggles } from './yo-swap';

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
): { rawIndex: number; words: PreTranscribeWord[]; spans: TokenSpan[]; pieces: string[] }[] {
  return allRawLines
    .map((line, rawIndex) => ({ line, rawIndex }))
    .filter((entry) => entry.line.trim())
    .map((entry) => {
      // Row 139: a typed # is peeled off the tokens here, onto the word before it, so no later step counts it as a word.
      const { words, broken, source } = peelSyntacticBreaks(tokenSpans(entry.line), (word) => stripMarks(word).length > 0);

      // Expand hyphenated particles into separate tokens before lookup (unless the whole token is a word).
      // The # ends the last piece of a word that was split in two.
      const expanded = words.flatMap((word, i) =>
        expandHyphenatedParticles([word], (t) => resolvesToWord(t, knownForm, toClean)).map((piece, k, all) => ({ piece, brk: broken[i] && k === all.length - 1, span: source[i] })),
      );

      return {
        rawIndex: entry.rawIndex, pieces: expanded.map(({ piece }) => piece), spans: expanded.map(({ span }) => span), // N.194 step 3: each word's raw token, for the Loupe's break button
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
 * reaches the dictionary through, so the reader never asks
 * the engine itself. The same first lookup
 * `processText` itself makes before any poetic-forms retry.
 */
export function isKnownWord(word: string): boolean {
  return GraysonEngine.lookupStress(word) !== null;
}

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
  restoreVse(preLines, (w) => lookupFullEntry(w), buildRestoredVse); // «Все спит» reads всё (`vse-yo.ts`)
  restoreFromLine(preLines, (s, was) => buildRestoredVse(was.cyrillic.replace(was.cleanWord, applyCasePattern(was.cleanWord, s)), was)); // «слезы лью» reads слёзы (`plural-yo.ts`)
  restoreLineYo(preLines, buildRestoredVse); // «ангелов полет» reads полёт (`line-readings.ts`)

  /** True where the singer's next raw line is blank. Nothing else is read. */
  const endsStanza: boolean[] = preEntries.map((entry) => {
    const next = allRawLines[entry.rawIndex + 1];
    return next !== undefined && next.trim() === '';
  });

  applySingerEdits(preLines, userStressOverrides, yoToggles);

  // ── Step 2: Auto-detect boundaries per line ───────────────────

  // A restored ё yields to a rhyme on е (`rhyme-yo.ts`, p. 252). «не» + a word the dictionary lacks borrows the joined word's stress (`ne-join.ts`); «по горе» reads горе́ (`context-reading.ts`). After every override.
  keepRhymingE(preLines, endsStanza, (s, was) => ({ ...buildPreTranscribeWord(s, true), ...(was.syntacticBreak ? { syntacticBreak: true } : {}) }));
  preLines.forEach((line, lineIdx) => {
    joinAfterNe(line, GraysonEngine.lookupStress);
    applyContextReadings(line, GraysonEngine.lookupStress as any, preLines[lineIdx - 1]);
    autoDetectBoundaries(line, GraysonEngine, phraseEnds, lineIdx);
  });

  // An unstressed -кий that rhymes with an unstressed -кой reads [ʌj] (`rhyme-reading.ts`, Grayson p. 302); the probe is one engine call.
  const rhyme = rhymeReading(preLines.map((words, i) => ({ words, endsStanza: endsStanza[i] })), (w, adjectival) => GraysonEngine.transcribe(w.cleanWord, w.stress, false, null, { ...engineConfig, adjectival }).ipa);

  // ── Step 3: Transcribe each line with cross-word assimilation ─

  // Row 108 C: the engine runs over every line first, and cross-word assimilation once over all of them,
  // so it crosses a line end the music does not end (`boundaries.ts`). A `hard` boundary stops it, as before.
  const transcribedLines = preLines.map((preLine, lineIdx) => transcribeWords(preLine, lineIdx, engineConfig, rhyme, rhymeSetAside));
  GraysonEngine.applyCrossWordAssimilation(transcribedLines.flat());
  transcribedLines.forEach(finishLine);

  const lineDataArray: LineData[] = transcribedLines.map((words, lineIdx) => ({
    lineNumber: lineIdx,
    words: words.map((_, wordIdx) => toWordStack(words, wordIdx, language, rhyme.get(wordKey(lineIdx, wordIdx)))),
    endsStanza: endsStanza[lineIdx] ?? false,
  }));

  return markLatinWords(lineDataArray);
}

/** The singer's own marks on the words: each ё or е they switched, then each stress they set, which outranks the switch. */
function applySingerEdits(preLines: PreTranscribeWord[][], stresses: ProcessTextOptions['userStressOverrides'], yoToggles: ProcessTextOptions['yoToggles']): void {
  if (!stresses?.size && !yoToggles?.size) return;
  // The switches by word: "line-word-letter" keys, gathered under "line-word"
  const swaps = new Map<string, Map<number, YoToggle['to']>>();
  for (const [key, toggle] of yoToggles ?? []) {
    const dash = key.lastIndexOf('-');
    const letter = parseInt(key.slice(dash + 1), 10);
    if (isNaN(letter)) continue;
    const word = key.slice(0, dash);
    swaps.set(word, (swaps.get(word) ?? new Map()).set(letter, toggle.to));
  }
  preLines.forEach((line, lineIdx) => line.forEach((was, wordIdx) => {
    const key = wordKey(lineIdx, wordIdx);
    const swap = swaps.get(key);
    // Built again with no restoration, so Ilya doesn't put a ё back over the singer's choice.
    if (swap) line[wordIdx] = { ...buildPreTranscribeWord(applyYoToggles(was.cyrillic, swap, was.vse?.restored || was.lineYo), true), ...(was.syntacticBreak ? { syntacticBreak: true } : {}) };
    const stress = stresses?.get(key);
    if (!stress) return;
    line[wordIdx].stress = stress.stressIndex;
    line[wordIdx].stressSource = stress.stressSource;
    if (stress.promotedFromClitic) line[wordIdx].promotedFromClitic = true;
  }));
}

// ── Step 3: per-line transcription with cross-word assimilation ──

function transcribeWords(
  preLine: PreTranscribeWord[],
  lineIdx: number,
  engineConfig: EngineConfig,
  rhyme: ReadonlyMap<string, string>,
  setAside?: { has(key: string): boolean },
): TranscribedWord[] {
  // Which words lean on a neighbour, «о» as an interjection and a word after punctuation included.
  const lean = unitWordsFromPre(preLine, GraysonEngine);

  // Transcribe each word
  const transcribedWords: TranscribedWord[] = preLine.map(
    (wordData, wordIdx) => {
      const cleanWord = wordData.cleanWord;
      const cleanLower = cleanWord.toLowerCase();

      const { isProclitic, isEnclitic, isOInterjection } = lean[wordIdx];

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
      const partner = rhyme.get(wordKey(lineIdx, wordIdx));
      const literary = partner !== undefined && !setAside?.has(wordKey(lineIdx, wordIdx));
      const compound = readByPart(wordData) ? wordData.compound : undefined; // a stress the singer set makes it one word again
      const engineResult = compound ? transcribeCompound(compound, {
        transcribe: (w, s, u) => GraysonEngine.transcribe(w, s, u, null, engineConfig),
        assimilate: (ws) => GraysonEngine.applyCrossWordAssimilation(ws),
        writeSurface: writeSurfaceToWord,
      }) : hearOldLetters(cleanWord, (letters) => GraysonEngine.transcribe(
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
        isOInterjection,
        syntacticBreak: wordData.syntacticBreak,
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
          const cliticInfo = GraysonEngine.cliticData.get(tw.cleanWord.toLowerCase());
          tw.ipaContent = cliticInfo?.canonicalIpa || tw.ipaContent || '';
        }
      }
    }
  });

  mergeCliticDisplay(transcribedWords);

}
