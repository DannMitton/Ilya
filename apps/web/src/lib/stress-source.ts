/**
 * Where a word's stress can come from, listed once (N.204, entry 6). `word.stressSource` holds one of these names.
 *
 * `clitic`, `yo-rule`, and `unknown` are not here: nothing writes them. A clitic is known by `isProclitic` or `isEnclitic`.
 */

/** The singer's own choices. A saved song stores these names (`library/word-mark-rows.ts`), so a name is never removed. */
export const USER_STRESS_SOURCES = ['user-dictionary', 'user-composer', 'user-override'] as const;
export type UserStressSource = (typeof USER_STRESS_SOURCES)[number];

/** The sources that carry an icon on the page and a line in the legend, in the legend's order. */
export const MARKED_STRESS_SOURCES: readonly string[] = ['yo-restored', ...USER_STRESS_SOURCES];

/** Every name: the two word lists, ё restored, ё written as е and matched, no stress found, and the singer's own. */
export const STRESS_SOURCES: readonly string[] = ['dictionary', 'supplement', 'yo-normalized', 'inferred', ...MARKED_STRESS_SOURCES];

/**
 * Whether the page may draw the acute on a word. The acute is a confidence signal: a clitic has no stress of its own, and an inferred stress
 * is not certain, so neither takes one. WordStack (TEXT) and `score/drawn-underlay.ts` (MELODY) both ask here, so they cannot disagree.
 */
export const takesAcute = (word: { stressIndex?: number; isProclitic?: boolean; isEnclitic?: boolean; stressSource?: string }): boolean =>
	word.stressIndex !== undefined && word.stressIndex >= 0 && !word.isProclitic && !word.isEnclitic && word.stressSource !== 'inferred';
