/**
 * ⟨и⟩ AFTER A HARD CONSONANT ACROSS A WORD BOUNDARY (lane 159).
 *
 * Grayson (2012) states the rule five times. Read by page image and decoded text, 2026-12-16:
 *
 *  - p. 38: "this progressive assimilation only occurs across a word boundary, as in к Ивану /k‿ɨ ˈva nu/ ...
 *    The word boundary cannot be regressively breached by palatalization. The rule applies because the
 *    /i/-phoneme cannot follow a hard consonant, and if some boundary keeps the preceding consonant
 *    unpalatalized, then the /i/-phoneme must be replaced by its hard allophone, /ɨ/."
 *  - p. 102: "When a word ends in a hard consonant and is followed by the conjunction и (and) or a word with
 *    an initial -и-, the -и- will be read as [ɨ]."
 *  - p. 103 (examples): к Ивану /k‿ɨ ˈvɑ nu/; брат и сестра /ˌbrɑt ɨ sʲɪ ˈstrɑ/.
 *  - p. 129: under reconstitution it remains: к Ивану /k‿ɨ ˈvɑ nu/ = /k‿ɨ ˈvɑ nu/.
 *  - p. 131: [ɨ] for и "stressed or unstressed; across word boundary after hard consonants".
 *  - p. 135: и is [ɨ] "across the word boundary, when preceded by a hard consonant".
 *  - pp. 254-255: an implied phrase break stops it: «меж нас и видел» is /mʲɪʒ nɑs i ˈvʲi dʲɪɫ/, because the
 *    break "negates the assimilative effect that changes the reading".
 *
 * WHERE IT CROSSES: the same boundaries as the voicing rule (`engine.ts` `applyCrossWordAssimilation`): a `soft`
 * or `clitic` boundary is crossed, a `hard` one is not. Punctuation, a line end the music also ends, and the
 * singer's own break (the Loupe's "Break after this word", or a typed #) are `hard` (`apps/web/src/lib/boundaries.ts`).
 * An implied break with no punctuation (pp. 254-255) is the singer's to place; Ilya does not guess at syntax.
 *
 * HARD: the left word's last sound, as the cross-word pass leaves it, is a consonant with no palatalization mark.
 * [ʒ], [ʃ], and [ts] count (брат и, уж и, отец и). A soft final ([tʲ], [ɲ], [tʃʲ], [ʃʲʃʲ], [j]) and a vowel do not.
 *
 * The conjunction и is unstressed (p. 103 /ˌbrɑt ɨ .../, p. 254 /... nɑs i ˈvʲi .../), unless the singer stresses it.
 *
 * This file imports one type and no code; `engine.ts` is at its line ceiling (`scripts/ratchets.json`).
 */
import type { RightBoundary } from './cross-word-voicing';

/** Consonant symbols the engine prints without a palatalization mark that are hard. [j] and [ɲ] are soft. */
const HARD_CONSONANTS: ReadonlySet<string> = new Set([...'bpvfdtɡgkzsʒʃxɣmnlɫr']);

/** Does this IPA end in a hard consonant? A trailing length mark reads the consonant before it. */
export function endsInHardConsonant(ipa: string): boolean {
  const sounds = [...ipa.replace(/[ˈˌ\s‿]/g, '')];
  let last = sounds.pop();
  if (last === 'ː') last = sounds.pop();
  return last !== undefined && HARD_CONSONANTS.has(last);
}

/** The second word of a letter name that begins with и (й «и краткое», і «и десятеричное»): there и is the letter, stressed. */
const LETTER_NAME_SECONDS: ReadonlySet<string> = new Set(['краткое', 'десятеричное', 'восьмеричное']);

/** The conjunction и, unstressed unless the singer set its stress (a `user-` stress source) or it names a letter. */
export function isUnstressedConjunction(cleanWord: string, stressSource?: string, nextWord?: string): boolean {
  if (cleanWord.toLowerCase() !== 'и' || LETTER_NAME_SECONDS.has(nextWord?.toLowerCase() ?? '')) return false;
  return !(typeof stressSource === 'string' && stressSource.startsWith('user-'));
}

/** The fields of a word this reads and writes. The pipeline's words carry the syllables and the log. */
export interface CrossWordIWord {
  ipaSurface: string;
  ipaUnderlying: string;
  rightBoundary: RightBoundary;
  syllables?: Array<{ ipa: string }>;
  transcriptionLog?: Array<{ ipa: string; features?: { type?: string; [key: string]: any } }>;
}

const INITIAL_I = /^([ˈˌ]*)i/;

/**
 * Reads a word-initial [i] as [ɨ] after a hard final across a `soft` or `clitic` boundary. Runs after the voicing
 * pass, on the surface that pass leaves. The word's own underlying form takes the [ɨ] too, so `writeSurfaceToWord`
 * (apps/web `voicing-log.ts`), which compares the two to find a changed FINAL consonant, still sees only that.
 * The first syllable and the ⟨и⟩'s log entry are written here; the entry carries `crossWordHard` for the word card.
 */
export function applyCrossWordI(words: CrossWordIWord[]): void {
  for (let i = 0; i < words.length - 1; i++) {
    const left = words[i];
    const right = words[i + 1];
    if (left.rightBoundary === 'hard') continue;
    if (!INITIAL_I.test(right.ipaSurface) || !endsInHardConsonant(left.ipaSurface)) continue;

    right.ipaSurface = right.ipaSurface.replace(INITIAL_I, '$1ɨ');
    right.ipaUnderlying = right.ipaUnderlying.replace(INITIAL_I, '$1ɨ');
    const first = right.syllables?.[0];
    if (first) first.ipa = first.ipa.replace(INITIAL_I, '$1ɨ');
    const entry = right.transcriptionLog?.find((e) => e.features?.type === 'vowel');
    if (entry && entry.ipa === 'i') {
      entry.ipa = 'ɨ';
      entry.features!.crossWordHard = true;
    }
  }
}
