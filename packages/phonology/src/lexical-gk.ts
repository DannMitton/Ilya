/**
 * The letter ⟨г⟩ before ⟨к⟩ is [x] before a hard [k] and [xʲ] before a soft [kʲ], within a word, in the roots мягк- and лёгк-/легк-.
 *
 * THE RULE (Grayson 2012, p. 240, PDF p. 256): "The letter -г- is read as /x/ or /xʲ/, when followed by /k/ or /kʲ/, respectively,
 * within a word." He prints /ˈmʲɑx kʌ/ for мягко and /lʲɪx ˈko/ for легко (hard к: /xk/), and /ˈmʲɑxʲ kʲij/ for мягкий and
 * /ˈlʲoxʲ kʲij/ for лёгкий (soft к: /xʲkʲ/); he calls it the мягко/мягкий rule. Dann ruled the letter name «мягкий знак»
 * [ˈmʲɑx kɨj ˈznɑk] (2026-11-09 15:42), which is the first case: the engine's stage profile keeps the к of -кий hard, so its г is
 * plain [x]; the forms whose к the engine softens (мягкие, лёгкие) take [xʲ]. (Page 17 is a correction of another author, not this
 * rule: an earlier version of this comment cited it.) It holds only WITHIN a word: a ⟨г⟩ at the end of one word before a к that
 * begins the next is not touched, because this reads one word's IPA.
 *
 * RESTRICTED to the two roots on purpose: it is NOT every ⟨гк⟩. A ⟨гк⟩ across a prefix boundary or in any other word keeps the
 * ordinary devoicing, [k]. It reads the letters of the word, so a derivative that keeps the root (нелегко, слегка, легковой) is
 * covered. «смягчить» (мягч-, no ⟨гк⟩) falls under the related легче rule below. The root is matched on the folded spelling, ⟨ё⟩ as ⟨е⟩.
 *
 * WHEN IT FAILS: a word with the root shows [k] where the rule gives [x], a soft к is preceded by [x] where Grayson gives [xʲ], or a
 * word outside the roots shows [x]. It relates to `applyRegressiveVoicing` (word-voicing.ts), which it follows, and to LEARN's
 * letter-name table, which `learn-letter-names.test.ts` pins to the engine.
 */
import type { TranscriptionLogEntry } from './log-entry';

/** The roots whose ⟨гк⟩ is [x]; ⟨ё⟩ is folded to ⟨е⟩ before the match. */
export const LEXICAL_GK_ROOTS: readonly string[] = ['мягк', 'легк'];

/** The index in the word of the ⟨г⟩ of a root's ⟨гк⟩, or -1 where the word has none of the roots. */
export function lexicalGkIndex(word: string): number {
  const w = word.toLowerCase().replace(/ё/g, 'е');
  for (const root of LEXICAL_GK_ROOTS) {
    const i = w.indexOf(root);
    if (i >= 0) return i + root.indexOf('г');
  }
  return -1;
}

/** The roots whose ⟨гч⟩ is [x]: the comparatives легче, мягче and their derivatives (облегчать, смягчать); ⟨ё⟩ is folded to ⟨е⟩. */
export const LEXICAL_GCH_ROOTS: readonly string[] = ['мягч', 'легч'];

/**
 * The index in the word of the ⟨г⟩ of a root's ⟨гч⟩, or -1 where the word has none of the roots.
 *
 * THE RULE (Grayson 2012, p. 241): ⟨гч⟩ is read /xtʃʲ/ within a word, in легче, мягче, облегчать, смягчать, the same roots as the
 * мягко rule; he calls it the легче rule. The [x] stays hard before the soft [tʃʲ], an exception to regressive palatalization. It holds
 * only within a word (Олег читает keeps [k]). His one listed exception, тягчайший, lies outside the roots, so it keeps [k].
 */
export function lexicalGchIndex(word: string): number {
  const w = word.toLowerCase().replace(/ё/g, 'е');
  for (const root of LEXICAL_GCH_ROOTS) {
    const i = w.indexOf(root);
    if (i >= 0) return i + root.indexOf('г');
  }
  return -1;
}

/**
 * The word's IPA after regressive devoicing, with the root's [k] of ⟨г⟩ made [x]: the first [k], [kʲ], [ɡ] or [ɡʲ] that is followed (through an
 * optional stress mark) by [k] (made [x]) or [kʲ] (made [xʲ]). The log's ⟨г⟩ entry follows, flagged `lexicalGk`. In the легче roots, the
 * first such velar before [tʃʲ] is made a hard [x], flagged `lexicalGch` (Grayson p. 241).
 */
export function lexicalGk(word: string, ipa: string, log: TranscriptionLogEntry[]): string {
  if (lexicalGchIndex(word) >= 0) return mark(ipa.replace(/[kɡ]ʲ?(?=ˈ?tʃ)/, 'x'), ipa, log, 'lexicalGch');
  if (lexicalGkIndex(word) < 0) return ipa;
  // The г is [kʲ] or [ɡʲ] before a soft к (мягкие) and [k] or [ɡ] before a hard one: Grayson's /xʲ/ and /x/ (p. 240), by the к that follows.
  return mark(ipa.replace(/[kɡ]ʲ?(?=ˈ?k(ʲ?))/, (_m, soft: string) => (soft ? 'xʲ' : 'x')), ipa, log, 'lexicalGk');
}

/** The rewritten IPA, with the log's ⟨г⟩ entry given the same [x] or [xʲ] and flagged, or the IPA untouched where nothing was rewritten. */
function mark(out: string, ipa: string, log: TranscriptionLogEntry[], flag: 'lexicalGk' | 'lexicalGch'): string {
  if (out === ipa) return ipa;
  const entry = log.find((e) => e.char === 'г');
  if (entry) {
    entry.ipa = /xʲ(?=ˈ?k)/.test(out) ? 'xʲ' : 'x'; // мягкие, лёгким: [xʲ] before the soft [kʲ], as the line prints it (p. 240)
    entry.features[flag] = true;
  }
  return out;
}
