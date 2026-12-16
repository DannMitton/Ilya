/**
 * Restoring ⟨ё⟩ where a text prints ⟨е⟩ (lane 160).
 *
 * Russian texts usually print ⟨е⟩ for ⟨ё⟩. When the printed word is not in
 * the dictionary, `lookupStress` tries each ⟨е⟩ as ⟨ё⟩ and takes the first
 * spelling the dictionary holds.
 *
 * The dictionary also holds 676 е-spellings of ё-words with stress −1
 * (unknown): ещё as еще, чёрный as черный, берёза as береза, and so on. Those
 * entries were found first, so restoration never ran. An entry with stress −1
 * cannot place the stress, so where the ё-spelling is also listed with its
 * stress, the ё entry wins. This is the dictionary's own signal: every one of
 * the 676 is a dotless spelling of the same word (checked by hand, 2026-12-16).
 *
 * A е-spelling WITH a stress is left alone. True homographs such as все/всё,
 * небо/нёбо, and совершенный/совершённый are both listed with a stress, so
 * the е reading stays and the singer switches with the ⟨ё⟩ on the letter row.
 *
 * Kept here, not in `engine.ts`, which is at its line ceiling
 * (`scripts/ratchets.json`). This file imports nothing from the engine.
 */

type Lookup = (word: string) => unknown;

/** An entry whose stress is unknown (−1). Homograph arrays never count. */
export function isStresslessEntry(entry: unknown): boolean {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
  const e = entry as { s?: number; stress?: number };
  return (e.stress ?? e.s) === -1;
}

/**
 * The first spelling with one ⟨е⟩ turned into ⟨ё⟩ that `lookup` finds,
 * scanning left to right, or null. With `needStress`, a candidate whose own
 * stress is unknown is skipped.
 */
export function findYoSpelling(word: string, lookup: Lookup, needStress = false): string | null {
  const chars = [...word];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] !== 'е') continue;
    const candidate = [...chars];
    candidate[i] = 'ё';
    const spelled = candidate.join('');
    const entry = lookup(spelled);
    if (entry && !(needStress && isStresslessEntry(entry))) return spelled;
  }
  return null;
}
