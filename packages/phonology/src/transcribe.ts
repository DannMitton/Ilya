/**
 * One word read into IPA, letter by letter (out of `engine.ts`): `readWord` gathers what is known of the whole word before any letter
 * is read, `readLetter` gives each letter its sound and its entry in the log, and the last steps pass voicing through the word.
 */
import { stripMarks } from '@ilya/dictionary';
import { appendixFHard, appendixFNoGlide, appendixFPlainL, appendixFSilent, appendixFVowel } from './appendix-f';
import { CLITIC_DATA, type CliticEntry } from './clitic-data';
import {
  agaAspirate, commonExceptionHard, commonExceptionSilent, commonExceptionSoft, commonExceptionVowel, commonExceptionVowelName,
} from './common-exceptions';
import { silentLetters, type SilentLetter } from './consonant-deletion';
import { DEFAULT_ENGINE_CONFIG, type EngineConfig, type ProcliticPosition, type SyllableData, type TranscriptionResult } from './engine-types';
import { isGenitiveG } from './genitive-ending';
import { getSyllablePosition, transcribeConsonant, transcribeVowel, type VowelPosition } from './letter-sounds';
import { CONSONANT_IPA, countVowels, isConsonant, isPalatalized, isVowel } from './letters';
import { lexicalExceptionVowelIndex } from './lexical-exception';
import { lexicalGk } from './lexical-gk';
import { lexicalSoftIndices } from './lexical-palatalization';
import { lexicalSoftRIndices } from './lexical-r';
import { followVoicing } from './log-assimilation';
import type { TranscriptionLogEntry } from './log-entry';
import { ALWAYS_HARD, annotatePalatalization, computePalatalization, IOTATED, softAt, type PalMap } from './palatalization';
import { modernReflexive, reflexiveParticleAt } from './reflexive';
import { findSpecialClusters, type SpecialClusterInfo } from './special-clusters';
import { lookupStress, type StressLookupResult } from './stress-lookup';
import { NO_STRESS } from './stress-values';
import { findYoSyllable, readingOf } from './syllabify';
import { chaReduced, isAyaSuffixVowel } from './unstressed-a-endings';
import { velarEndingRole } from './velar-adjectival';
import { settleVoicingAgents } from './voicing-agent';
import { isBog } from './voicing-rule2';
import { applyFinalDevoicing, applyRegressiveVoicing, parseIPASegments, voicedToVoiceless, voicelessToVoiced } from './word-voicing';

/** What is known of the whole word before its letters are read. */
interface WordReading {
  word: string;
  lookup: StressLookupResult | null;
  /** The stressed syllable, or one of the values of `stress-values.ts`. */
  stress: number;
  syllables: string[];
  /** Letters written but not read, by place. */
  silent: ReadonlyMap<number, SilentLetter>;
  clusters: SpecialClusterInfo[];
  /** Consonants softened by the word's lemma (ц, ш). */
  lexicalSoft: ReadonlySet<number>;
  palMap: PalMap;
  /** The place of the с of a reflexive -ся, or -1. */
  reflexiveS: number;
  config: EngineConfig;
  /** A й not read after an /i/ from а (Чайковский, Grayson p. 32), filled while the vowels are read. */
  jAfterI: Set<number>;
}

/** One letter and where it stands: its place in the word, its syllable, and that syllable's place from the stress. */
interface LetterPlace {
  char: string;
  index: number;
  syllable: number;
  position: VowelPosition;
}

type Log = TranscriptionLogEntry[];

export function transcribe(
  word: string,
  stressIndex: number = NO_STRESS,
  isClitic: boolean = false,
  procliticPosition: ProcliticPosition = null,
  config: EngineConfig = DEFAULT_ENGINE_CONFIG,
): TranscriptionResult {
  const cleanWord = stripMarks(word).toLowerCase();

  // A clitic within a phrase arrives with `procliticPosition` set by the caller; one that stands alone takes its registry form.
  const cliticInfo = CLITIC_DATA.get(cleanWord);
  if (cliticInfo && isClitic && !procliticPosition && countVowels(cleanWord) === 0) return isolatedClitic(cleanWord, cliticInfo);

  const reading = readWord(cleanWord, stressIndex, isClitic, config);
  const log: Log = [];
  const syllables: SyllableData[] = [];
  let ipa = '';
  let start = 0;
  reading.syllables.forEach((syl, syllable) => {
    // A proclitic is reduced by its host's stress: 'pretonic' or 'remote', not the 'unstressed' of a word alone.
    const position = isClitic && procliticPosition ? procliticPosition.type : getSyllablePosition(syllable, reading.stress);
    const isStressed = position === 'stressed' && reading.stress >= 0;
    const sounds = [...syl].map((char, i) => readLetter(reading, { char, index: start + i, syllable, position }, log)).join('');
    start += syl.length;
    syllables.push({ cyrillic: syl, ipa: sounds, isStressed });
    // Every stressed syllable is marked, a monosyllable's too: otherwise it loses the mark when words are joined.
    ipa += (isStressed ? 'ˈ' : '') + sounds;
  });

  // Regressive voicing (Grayson p. 247); then мягк-, лёгк-, whose г before к is [x] (lexical-gk.ts), and ага, whose г is [h] (common-exceptions.ts)
  ipa = agaAspirate(cleanWord, lexicalGk(cleanWord, applyRegressiveVoicing(ipa), log), log);
  resplit(ipa, syllables);
  annotatePalatalization(log, cleanWord, reading.palMap, (ch) => CONSONANT_IPA[ch] || ch);
  passSilentTriggers(log, reading.silent);
  followVoicing(log, syllables, voicelessToVoiced, voicedToVoiceless); // the log was built before voicing (log-assimilation.ts)
  settleVoicingAgents(log, cleanWord, voicelessToVoiced, voicedToVoiceless); // so the card names the agent (voicing-agent.ts)

  // A clitic's last consonant waits for the next word (cross-word-voicing.ts).
  const surface = isClitic ? ipa : devoiceFinal(cleanWord, ipa, syllables, log);
  return { ipa: surface, ipaUnderlying: ipa, syllables, transcriptionLog: log };
}

/** A clitic with no vowel, on its own: its citation form, as one entry. */
function isolatedClitic(word: string, info: CliticEntry): TranscriptionResult {
  const ipa = info.canonicalIpa;
  const pal = computePalatalization({ word }).get(0); // reasons here too (row 175)
  return {
    ipa,
    ipaUnderlying: ipa,
    syllables: [{ cyrillic: word, ipa, isStressed: false }],
    transcriptionLog: [{
      char: word,
      ipa,
      features: {
        type: 'consonant',
        soft: pal?.soft ?? false,
        palReason: pal?.reason ?? 'no-soft-follower',
        source: 'isolated-clitic',
        note: 'Canonical citation form — contextual pronunciation varies'
      },
      syllableIndex: 0,
      position: 0
    }],
    source: 'isolated-clitic'
  };
}

/** Everything the letters need to know of the word: its silent letters, syllables, clusters, stress, and softness (Grayson pp. 207-209). */
function readWord(word: string, stressIndex: number, isClitic: boolean, config: EngineConfig): WordReading {
  const lookup = lookupStress(word);
  // Letters written but not read (Grayson pp. 233, 242-246, consonant-deletion.ts). The syllables and the palatalization map are
  // taken from the letters that ARE read, so поздний divides and softens as позний would (its з soft before the soft н).
  // сейчас's й (p. 288); loanword pairs (appendix-f.ts)
  const silent = appendixFSilent(word, lookup, commonExceptionSilent(word, silentLetters(word)), () => ({ cluster: 'loanword', page: 'p. 344', geminateSimplified: true }));
  const read = readingOf(word, silent);
  const stress = stressedSyllable(word, lookup, stressIndex, isClitic);

  const lexicalSoft = new Set(lexicalSoftIndices(word, lookup)); // ц, ш softened by lemma (Grayson pp. 163, 168, 283-284)
  // A stressed -ся after a vowel is a stem's (гнуся́); the с of a reflexive -ся reads hard (Grayson pp. 282, 284).
  const modernSya = lookup || stress === countVowels(word) - 1 ? null : modernReflexive(word);
  const reflexiveS = reflexiveParticleAt(word, lookup ?? (modernSya ? lookupStress(modernSya) : null));
  // к, г, х kept hard in -кий/-гий/-хий by the stage profile (Grayson pp. 301-303)
  const velar = word.length - 3;
  const velarHard = config.adjectival !== 'modern' && velarEndingRole(word, velar, lookupStress) === 'velar' ? [velar] : [];
  const palMap = read.palatalize({
    stressIndex: stress,
    lexicalSoft: new Set([...lexicalSoft, ...lexicalSoftRIndices(word, lookup), ...commonExceptionSoft(word)]),
    lexicalHard: new Set(reflexiveS >= 0 ? [reflexiveS] : []),
    wordHard: new Set(commonExceptionHard(word)), // сейчас's с (p. 288)
    loanHard: new Set(appendixFHard(word, lookup)), // loanwords (appendix-f.ts)
    velarAdjectivalHard: new Set(velarHard),
  });
  return { word, lookup, stress, syllables: read.syllables, silent, clusters: findSpecialClusters(word), lexicalSoft, palMap, reflexiveS, config, jAfterI: new Set() };
}

/** ё carries the stress, unless the dictionary's falls later (a compound: yo-stress.ts); a word of one syllable that is no clitic is stressed on it. */
function stressedSyllable(word: string, lookup: StressLookupResult | null, stressIndex: number, isClitic: boolean): number {
  const yo = findYoSyllable(word, lookup && lookup.source !== 'yo-normalized' ? lookup.stress : stressIndex);
  if (yo !== -1) return yo;
  return countVowels(word) === 1 && !isClitic ? 0 : stressIndex;
}

/** The sound of one letter, with its entry in the log. A letter with no sound of its own gives ''. */
function readLetter(r: WordReading, at: LetterPlace, log: Log): string {
  const { char, index, syllable } = at;
  const write = (entry: Pick<TranscriptionLogEntry, 'char' | 'ipa' | 'features'>, position = index) => {
    log.push({ ...entry, syllableIndex: syllable, position });
    return entry.ipa;
  };
  if (char === 'ь' || char === 'ъ') return write({ char, ipa: '', features: signFeatures(r, char, index) });
  if (r.jAfterI.has(index)) return write({ char, ipa: '', features: { type: 'consonant', soft: true, palReason: 'always-soft', silent: true, jAfterI: true } });

  const silent = r.silent.get(index);
  if (silent) return write({ char, ipa: '', features: silentFeatures(silent) });

  const cluster = clusterAt(r.clusters, index);
  if (cluster) {
    // One long sound is output at the last letter, so it opens the next syllable (отца /ɑ ˈtːsɑ/, p. 238); [ʃn], [ʃt] are two sounds, one a letter (скуч|ный)
    const twoSounds = /^ʃ[nɲt]$/.test(cluster.ipa);
    const long = /ː|ʃʲʃʲ/.test(cluster.ipa);
    const speaks = index === (long ? cluster.endIndex : cluster.startIndex);
    if (speaks) write({ char: cluster.cluster, ipa: cluster.ipa, features: { type: 'cluster', clusterChars: cluster.cluster.length } }, cluster.startIndex);
    if (twoSounds) return cluster.ipa[index - cluster.startIndex];
    return speaks ? cluster.ipa : '';
  }

  if (isVowel(char)) {
    const source = glideBefore(r, at);
    // The glide has no letter of its own: it is logged between the letter before and the vowel that calls for it.
    const glide = source ? write({ char: '', ipa: 'j', features: { type: 'glide', source, triggeredBy: char } }, index - 0.5) : '';
    return glide + write({ char, ...readVowel(r, at) });
  }
  if (isConsonant(char)) return write({ char, ...readConsonant(r, char, index) });
  return '';
}

function clusterAt(clusters: readonly SpecialClusterInfo[], index: number): SpecialClusterInfo | undefined {
  return clusters.find((c) => index >= c.startIndex && index <= c.endIndex);
}

/** A sign has no sound; the card says which it is, and what it does where a rule names it. */
function signFeatures(r: WordReading, char: string, index: number): TranscriptionLogEntry['features'] {
  const before = r.palMap.get(index - 1)?.reason;
  return {
    type: 'sign',
    signType: char === 'ь' ? 'soft' : 'hard',
    ...(char === 'ъ' && before === 'hard-sign-vzs' ? { prefixFinal: r.word[index - 1] } : {}), // the prefix's в, с, з (p. 193)
    ...(char === 'ь' && before === 'cluster' && /[тд]ься$/.test(r.word) && index === r.word.length - 3 ? { clusterSource: r.word.slice(-4, -1) } : {}), // the ь of -ться, -дься (p. 198)
    silent: true
  };
}

/** A letter not read (Grayson pp. 233, 242-246): why, for the word card's silent-letter note. */
function silentFeatures(info: SilentLetter): TranscriptionLogEntry['features'] {
  return {
    type: 'consonant',
    soft: false,
    palReason: 'cluster',
    silent: true,
    ...(info.byTradition ? { silentByTradition: true } : info.geminateSimplified ? { geminateSimplified: true } : { deletionCluster: true }),
    clusterSource: info.cluster,
    ...(info.rootSingle ? { rootSingle: true } : {}), // класс vs русский (pp. 232-233)
  };
}

/** Do the letters give this vowel a /j/ of its own: е, ё, ю, я at the start of the word, or after a vowel or a sign? */
function isIotated(word: string, index: number): boolean {
  const before = word[index - 1];
  return IOTATED.has(word[index]) && (index === 0 || isVowel(before) || before === 'ь' || before === 'ъ');
}

/**
 * Why a /j/ is sung before this vowel, or null where none is. Beside the iotated vowels, the ending -ии takes one, /i ji/
 * (Grayson pp. 89, 120): странствии → /ˈstrɑnst vʲi ji/.
 */
function glideBefore(r: WordReading, { char, index }: LetterPlace): string | null {
  const before = r.word[index - 1];
  if (char === 'и' && before === 'и' && index === r.word.length - 1) return 'ii-suffix';
  if (!isIotated(r.word, index) || appendixFNoGlide(r.word, index, r.lookup)) return null; // поэтесса, ателье (p. 346)
  if (index === 0) return 'word-initial';
  return isVowel(before) ? 'after-vowel' : 'after-sign';
}

/** A vowel's sound and what is known of why: a named exception where one applies, else the rules. */
function readVowel(r: WordReading, at: LetterPlace): Pick<TranscriptionLogEntry, 'ipa' | 'features'> {
  const features: TranscriptionLogEntry['features'] = { type: 'vowel', position: at.position, interpalatal: false, afterHard: false, exception: null };
  const named = exceptionVowel(r, at);
  if (named) {
    features.exception = named.exception;
    if (named.ofWord) features.word = r.word;
    return { ipa: named.ipa, features };
  }
  return { ipa: ruleVowel(r, at, features), features };
}

/** The vowels that a word or an ending decides, in the order they are asked. */
function exceptionVowel(r: WordReading, { index, position }: LetterPlace): { ipa: string; exception: string; ofWord?: true } | null {
  const { word, lookup, config } = r;
  if (lexicalExceptionVowelIndex(word) === index) return { ipa: 'ɑ', exception: 'lexical-exception', ofWord: true };
  const common = commonExceptionVowel(word, index); // сейчас, танцевать (common-exceptions.ts)
  if (common !== null) return { ipa: common, exception: commonExceptionVowelName(word), ofWord: true };
  const loan = appendixFVowel(word, index, lookup); // loanwords (appendix-f.ts)
  if (loan !== null) return { ipa: loan, exception: 'loanword', ofWord: true };

  // -ая/-яя keeps /ɑ jɑ/ (Grayson pp. 124, 266; unstressed-a-endings.ts)
  if (isAyaSuffixVowel(word, index, lookup, lookupStress)) return { ipa: 'ɑ', exception: 'aya-suffix' };

  // Reflexive я: [ʌ] in -ться/-тся (p. 109), and in -дься/-дся (Уладься! /u ˈɫɑ tːsʌ/, p. 238); else [ɑ] right after the stress
  // (улёгся, грызся, pp. 216, 233) and [ʌ] further (вьющийся /sʌ/, pp. 197, 282)
  if (r.reflexiveS >= 0 && index === word.length - 1) {
    if (/[тд](ь)?ся$/.test(word)) return { ipa: 'ʌ', exception: 'reflexive' };
    const near = position === 'stressed' || position === 'posttonic-immediate';
    return near ? { ipa: 'ɑ', exception: 'reflexive-sa' } : { ipa: 'ʌ', exception: 'reflexive-remote' };
  }

  // The adjective ending -кий/-гий/-хий (Grayson pp. 301-303): 'stage' has [ɨ] after the hard velar; 'literary', rhymed with -ой, has [ʌ]
  if (config.adjectival !== 'modern' && velarEndingRole(word, index, lookupStress) === 'i') {
    return config.adjectival === 'literary' ? { ipa: 'ʌ', exception: 'velar-adjectival-rhyme' } : { ipa: 'ɨ', exception: 'velar-adjectival' };
  }
  return null;
}

/** A vowel read by the rules, from the stress and the softness on either side. Notes on `features` what the card tells of it. */
function ruleVowel(r: WordReading, { char, index, syllable, position }: LetterPlace, features: TranscriptionLogEntry['features']): string {
  const { word } = r;
  const next = nextConsonant(r, index);
  const softBefore = isSoftBefore(r, char, index);
  const softAfter = isSoftAfter(r, char, index, position, next);
  const before = isConsonant(word[index - 1]) && !r.lexicalSoft.has(index - 1) ? word[index - 1] : null; // after lexical ц, и stays [i] (Grayson p. 284)
  features.interpalatal = softBefore && softAfter && word[index - 1] !== 'ъ';
  features.afterHard = ALWAYS_HARD.has(before as string);
  if (index === 0 && position === 'remote' && (char === 'а' || char === 'о')) features.position = 'initial'; // [ɑ] however far from the stress (Grayson p. 97)

  // Unstressed а after ч or щ (Grayson pp. 101, 112, 128; unstressed-a-endings.ts), before /j/ too (p. 101)
  const jNext = IOTATED.has(word[index + 1]);
  if (features.position !== 'stressed' && r.stress >= 0 && (next !== null || jNext)) {
    const cha = chaReduced(word, [...word], index, next ?? index + 1, syllable < r.stress, softAfter || jNext, isConsonant);
    if (cha) {
      features.exception = 'cha-reduced';
      if (cha.jAt !== undefined) r.jAfterI.add(cha.jAt);
      return cha.ipa;
    }
  }
  const ipa = transcribeVowel(char, features.position, softBefore, softAfter, before);
  if (features.position === 'stressed' && (char === 'е' || char === 'э') && ipa === 'e') features.closedBySoft = true; // the [e] of pp. 106-107: a soft sound follows
  return ipa;
}

/** The place of the next consonant read, in this syllable or the next, or null where a vowel or the end of the word comes first. */
function nextConsonant(r: WordReading, index: number): number | null {
  for (let j = index + 1; j < r.word.length; j++) {
    const c = r.word[j];
    if (c === 'ь' || c === 'ъ' || r.silent.has(j)) continue;
    if (isConsonant(c)) return j;
    if (isVowel(c)) return null;
  }
  return null;
}

/** Is the sound before this vowel soft? A cluster answers by its own sound, and the vowel's own /j/ counts (Grayson p. 125). */
function isSoftBefore(r: WordReading, char: string, index: number): boolean {
  const cluster = r.clusters.find((c) => c.endIndex === index - 1);
  if (cluster) return /[ʲɲ]/.test(cluster.ipa);
  const before = r.word[index - 1];
  if (isConsonant(before)) return softAt(r.palMap, index - 1) || isPalatalized(before, char);
  return isIotated(r.word, index);
}

/** Is the sound after this vowel soft (Grayson pp. 104, 106)? `next` is the next consonant read. */
function isSoftAfter(r: WordReading, char: string, index: number, position: VowelPosition, next: number | null): boolean {
  if (next !== null) {
    if (r.word[next] === 'й') return true;
    // A cluster answers by its first sound: чн, /ʃn/, is hard; сч, /ʃʲʃʲ/, is soft.
    const cluster = clusterAt(r.clusters, next);
    return cluster ? cluster.ipa[1] === 'ʲ' : softAt(r.palMap, next); // the map alone: всякий's к is hard (Dann, 2026-11-19)
  }
  // With no consonant between, the /j/ of е, ё, ю, я is the soft sound: её.
  for (let j = index + 1; j < r.word.length; j++) {
    const c = r.word[j];
    if (!isVowel(c) && !isConsonant(c)) continue; // a sign, a space, or a hyphen: оркестровая яма
    // A stressed е before и is [e]: "followed by a palatalized phoneme" (Grayson p. 106; музеи /mu ˈzʲe i/, p. 107)
    return IOTATED.has(c) || (c === 'и' && (char === 'е' || char === 'э') && position === 'stressed');
  }
  return false;
}

/** A consonant's sound. Its softness and the reason come from the palatalization map alone (palatalization.ts). */
function readConsonant(r: WordReading, char: string, index: number): Pick<TranscriptionLogEntry, 'ipa' | 'features'> {
  const pal = r.palMap.get(index) ?? { soft: false, reason: 'no-soft-follower' as const };
  const genitiveEnding = char === 'г' && isGenitiveG(r.word, index);
  const plainL = char === 'л' && !pal.soft && appendixFPlainL(r.word, r.lookup).includes(index); // тремоло (p. 350)
  const mergedDz = char === 'ц' && r.silent.get(index + 1)?.cluster === 'цз'; // Лао Цзы /ɫɑo ˈdzɨ/ (Grayson p. 223)
  return {
    ipa: mergedDz ? 'dz' : genitiveEnding ? 'v' : plainL ? 'l' : transcribeConsonant(char, pal.soft),
    features: {
      type: 'consonant',
      soft: pal.soft, // the map's verdict, so й says soft too
      palReason: pal.reason,
      genitiveEnding,
      ...(mergedDz && { mergedDz: true }),
      ...(index === r.reflexiveS && { reflexive: true })
    },
  };
}

/**
 * Divide the word's IPA into its syllables again after voicing, which reaches across them (the кз of вок-зал). Every change so far
 * swaps a sound for one of the same length (d → t, ts → dz), so the split is by length: a count of segments drifts where [t] + [s]
 * re-parses as one [ts] (подсказка, lane 169). By segments only if the length moved.
 */
function resplit(ipa: string, syllables: SyllableData[]): void {
  const flat = ipa.replace(/ˈ/g, '');
  const byLength = flat.length === syllables.reduce((n, syl) => n + syl.ipa.length, 0);
  const segments = parseIPASegments(flat);
  let at = 0;
  for (const syl of syllables) {
    const n = byLength ? syl.ipa.length : parseIPASegments(syl.ipa).length;
    syl.ipa = byLength ? flat.slice(at, at + n) : segments.slice(at, at + n).join('');
    at += n;
  }
}

/** A softening trigger is the next consonant READ: before a silent letter, name the one after it (честнее: с softens before н). */
function passSilentTriggers(log: Log, silent: WordReading['silent']): void {
  if (silent.size === 0) return;
  for (const e of log) {
    if (e.features?.type !== 'consonant' || e.features.trigger !== '' || !silent.has(e.position + 1)) continue;
    let next = e.position + 1;
    while (silent.has(next)) next++;
    const after = log.find((x) => x.position === next && x.features?.type === 'consonant');
    if (after) e.features.trigger = after.ipa;
  }
}

/** The word as sung on its own, its last consonants devoiced (Grayson pp. 199-202). бог keeps /x/, /box/ (p. 144): a Church Slavonic reading, for which no source is cited yet (`docs/open-questions.md`). */
function devoiceFinal(word: string, ipa: string, syllables: SyllableData[], log: Log): string {
  if (!isBog(word) || !ipa.endsWith('ɡ')) return applyFinalDevoicing(ipa);
  const last = syllables[syllables.length - 1];
  if (last?.ipa.endsWith('ɡ')) last.ipa = last.ipa.slice(0, -1) + 'x';
  const g = [...log].reverse().find((e) => e.char === 'г');
  if (g) {
    g.ipa = 'x';
    g.features.bogException = true;
    g.features.finalDevoicing = false; // not standard devoicing
  }
  return ipa.slice(0, -1) + 'x';
}
