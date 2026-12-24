/**
 * Which syllable a word spelled with ⟨ё⟩ is stressed on.
 *
 * ⟨ё⟩ carries the stress, except in a compound, where an earlier ⟨ё⟩ keeps its [o] and the main stress comes later. Grayson (2012, p. 50):
 * compound words "maintain the stresses of each individual word producing a de facto secondary stress", четырёхкратный
 * /tʃɪ tɨ ˌrʲox ˈkrɑt nɨj/. So:
 *   1. the dictionary's stress wins where it falls after the first ⟨ё⟩: трёхэтажный, чёрно-белый, трёхколёсный (the second ⟨ё⟩);
 *   2. where the dictionary gives none and the word has two ⟨ё⟩, the last one is stressed (DESK INFERENCE from the same rule);
 *      An ⟨ё⟩ in -ёван- is always the stressed one (отмежёванный, where the dictionary's number is wrong);
 *   3. otherwise the ⟨ё⟩ is stressed, whatever the dictionary says (its stress before a ⟨ё⟩ is an error: царёмградом).
 *
 * WHEN IT FAILS: четырёхкратный prints [ˈrʲox], or трёхколёсный prints a Cyrillic ё inside its IPA. `tests/yo-stress.test.ts` pins both.
 */

/** The stressed syllable's index, or -1 where no syllable has ⟨ё⟩. `stress` is the dictionary's index, or null or negative for none. */
export function yoStress(syllables: readonly string[], stress: number | null | undefined): number {
  const yo = syllables.flatMap((s, i) => (s.toLowerCase().includes('ё') ? [i] : []));
  if (yo.length === 0) return -1;
  if (stress != null && stress > yo[0] && stress < syllables.length && !/ёван/.test(syllables.join('').toLowerCase())) return stress;
  return stress != null && stress === yo[0] ? stress : yo[yo.length - 1];
}
