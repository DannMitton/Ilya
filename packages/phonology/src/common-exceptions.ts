/**
 * Grayson's short list of common words that stand outside the rules (Grayson 2012, pp. 287 to 288, PDF pp. 303 to 304,
 * "Section 5 – A Few Common Pronunciation Exceptions"), for the words the engine did not already read his way.
 *
 * Grayson lists seven words there. Three were already in hand: счастье (`lexical-exception.ts`), церковь (`lexical-r.ts`), and
 * русский (`consonant-deletion.ts`). This module carries the other four, each read as he prints it:
 *
 *   ангел  /ˈɑɲ ɡʲɪɫ/ (p. 288). "Dental sonorants do not get regressively palatalized by palatalized velar consonants", so the
 *          rules give [n]; ангел softens it anyway. "It applies to all derivative words, as well": the stem ангел- at the start
 *          of the word, and архангел-. Евангелие is left to the rules: Grayson does not name it, and it is a different word.
 *   ага!   /ɑ ˈhɑ/ (p. 288). ⟨г⟩ is the aspirate [h] "and not the velar /x/", a very old reading kept in the interjection. The
 *          stress on the second syllable comes from the singer supplement (the dictionary's ага is the cane toad).
 *   сейчас /si ˈtʃʲɑs/ or /se ˈtʃʲɑs/ (p. 288). By the rules /sʲi ˈtʃʲɑs/, with the ⟨й⟩ not read; "a strong tradition has
 *          depalatalized the /s/". The engine prints his first form: ⟨с⟩ hard, ⟨е⟩ [i], ⟨й⟩ not read.
 *   танцевать /tʌn tsɑ ˈvɑtʲ/ (p. 288). An unstressed ⟨е⟩ after ⟨ц⟩ would be [ɨ]; "a fairly strong Old Muscovite tradition"
 *          makes it [ɑ] "in this word, and any derivatives where the -це- spelling is in an unstressed position". Matched by the
 *          stem танцев- (танцевать, танцевала, танцевальный, станцевать, протанцевать), where the stress never falls on that ⟨е⟩.
 *
 * Three loanwords he prints elsewhere with a full vowel are here too (`PRINTED_LOAN_VOWELS`): Чарльстон, пиццикато, пиччикато.
 *
 * The words whose ⟨чн⟩ is [ʃn] (p. 239, "the скучно rule") are `chnAsShn`. The derivatives of что (p. 240) are listed here too, as `CHTO_DERIVATIVES`, and spread into `engine.ts` `wordSpecificClusters`.
 *
 * WHEN IT FAILS: one of these words prints the rules' reading again ([n] in ангел, [ɡ] in ага, [sʲ] or [j] in сейчас, [ɨ] in
 * танцевать), or a word outside the stems changes. `tests/common-exceptions.test.ts` pins each to Grayson's printed form.
 */

import type { SilentLetter } from './consonant-deletion';
import type { TranscriptionLogEntry } from './log-entry';

const lower = (word: string) => word.toLowerCase().replace(/ё/g, 'е');

/** The index of the ⟨н⟩ of ангел- or архангел- at the start of the word, or -1. */
export function angelSoftNIndex(word: string): number {
  const m = /^(арх)?ангел/.exec(lower(word));
  return m ? (m[1] ? 3 : 0) + 1 : -1;
}

/** True for the interjection ага (Grayson's /ɑ ˈhɑ/). */
export const isAga = (word: string) => lower(word) === 'ага';

/** True for сейчас (Grayson's /si ˈtʃʲɑs/). Its ⟨с⟩ (index 0) is hard, its ⟨е⟩ (1) is [i], and its ⟨й⟩ (2) is not read. */
export const isSeychas = (word: string) => lower(word) === 'сейчас';

/** The index of the ⟨е⟩ of the stem танцев-, which Grayson reads [ɑ], or -1. */
export function tantsevatEIndex(word: string): number {
  const i = lower(word).indexOf('танцев');
  return i < 0 ? -1 : i + 4;
}

/** The consonants these words soften against the rules (ангел-'s ⟨н⟩). */
export function commonExceptionSoft(word: string): number[] {
  const n = angelSoftNIndex(word);
  // тягчайший /tʲikʲ ˈtʃʲaj ʃɨj/ (p. 241): "only one exception" to the легче rule, its г a soft [kʲ] before ч, not [x]
  const g = /^тягча/.test(lower(word)) ? 2 : -1;
  return [n, g].filter((i) => i >= 0);
}

/** The consonants these words keep hard against the rules (сейчас's ⟨с⟩). */
export function commonExceptionHard(word: string): number[] {
  return isSeychas(word) ? [0] : [];
}

/**
 * Loanwords outside Appendix F that Grayson prints with an unstressed vowel in full: Чарльстон /tʃɑrʲlʲ ˈston/, "not" reduced
 * (p. 113), and пиццикато /pʲi tːsɨ ˈkɑ to/, пиччикато /pʲi tːʃʲi ˈkɑ to/ (p. 235). [stem, letter index, vowel, page]
 */
const PRINTED_LOAN_VOWELS: ReadonlyArray<readonly [string, number, string, 113 | 235]> = [
  ['чарльстон', 1, 'ɑ', 113],
  ['пиццикато', 8, 'o', 235],
  ['пиччикато', 8, 'o', 235],
];
const printedLoan = (word: string) => PRINTED_LOAN_VOWELS.find(([stem]) => lower(word).startsWith(stem));

/** The vowel these words read against the rules, at `charIndex`, or null. */
export function commonExceptionVowel(word: string, charIndex: number): string | null {
  if (isSeychas(word) && charIndex === 1) return 'i';
  if (tantsevatEIndex(word) === charIndex) return 'ɑ';
  const loan = printedLoan(word);
  if (loan && loan[1] === charIndex) return loan[2];
  return null;
}

/** The name the vowel's log entry carries for its note (`blurb-composer.json`: seychas:е, tantsevat:е, loanword-113, loanword-235). */
export function commonExceptionVowelName(word: string): 'seychas' | 'tantsevat' | 'loanword-113' | 'loanword-235' {
  const loan = printedLoan(word);
  if (loan) return `loanword-${loan[3]}`;
  return isSeychas(word) ? 'seychas' : 'tantsevat';
}

/** The word's silent letters, with сейчас's unread ⟨й⟩ (index 2) added, marked as unread by tradition rather than by a cluster rule. */
export function commonExceptionSilent(word: string, silent: Map<number, SilentLetter>): Map<number, SilentLetter> {
  if (isSeychas(word)) silent.set(2, { cluster: 'й', page: 'p. 288', geminateSimplified: false, byTradition: true });
  return silent;
}

/** ага's IPA with its ⟨г⟩ made [h], and the log's ⟨г⟩ entry made [h] and flagged; any other word's IPA untouched. */
export function agaAspirate(word: string, ipa: string, log: TranscriptionLogEntry[]): string {
  if (!isAga(word)) return ipa;
  const g = log.find((e) => e.char.toLowerCase() === 'г');
  if (g) {
    g.ipa = 'h';
    g.features.agaAspirate = true;
  }
  return ipa.replace('ɡ', 'h');
}

/**
 * The derivatives of что, whose ⟨чт⟩ is [ʃt] (Grayson p. 240: "only read as /ʃt/ when it is part of the word что or its
 * derivatives"). нечто, his one exception, stays off the list. Each form is listed with its hyphen and without it, because the
 * pipeline hands the engine the word with its hyphen out (чтото).
 */
export const CHTO_DERIVATIVES: Readonly<Record<string, Record<string, string>>> = Object.fromEntries(
  ['что-то', 'что-нибудь', 'что-либо', 'кое-что'].flatMap((w) => [w, w.replace(/-/g, '')]).map((w) => [w, { 'чт': 'ʃt' }]),
);

/**
 * The words whose ⟨чн⟩ is [ʃn] (Grayson p. 239): скучный, скучно, конечно, and "more examples can be found". He also prints булочную
 * /ˈbu ɫʌ ʃnu ju/ (p. 294). Every form of the word reads the same way, so the test is the stem: скучная, скучны, прескучно.
 *   - конечно and нарочно are listed whole: the adjectives конечный (p. 239, "BUT") and нарочный keep [tʃʲn], as does бесконечно.
 *   - булочник (baker) is left to the rules: Grayson prints only булочную.
 *   - нарочно and яичница are not in Grayson; they were on the engine's list before this module and stay.
 */
const CHN_AS_SHN = /^(конечно|нарочно)$|скучн|^булочн(?!и[кц])|^яичниц/;

/** The word's ⟨чн⟩ override, for `findSpecialClusters` (special-clusters.ts); undefined where ⟨чн⟩ is read by the rules. */
export function chnAsShn(word: string): Record<string, string> | undefined {
  if (!CHN_AS_SHN.test(lower(word))) return undefined;
  return { 'чн': /чн[еёиюя]/.test(word.toLowerCase()) ? 'ʃɲ' : 'ʃn' }; // яичница, скучнее: a soft ⟨н⟩
}
