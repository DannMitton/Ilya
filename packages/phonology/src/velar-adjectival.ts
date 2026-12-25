/**
 * Is a word in -кий, -гий, -хий an adjective? Only the adjective ending takes the Stage reading [ɨj] after a hard velar (Grayson 2012,
 * pp. 301-303, "The Adjective Ending -ий": великий /vʲi ˈlʲi kɨj/, долгий, тихий). A noun that ends in the same letters does not:
 *   - the genitive plural of a noun in -ия: элегий (элегия), коллегий, стратегий, монархий, and стихий, whose ⟨и⟩ is stressed;
 *   - a noun or a name whose dictionary form ends that way: кий, амфибрахий, Георгий, Сергий.
 * A surname or a noun in -ский or -цкий (Чайковский, дворецкий) is an adjective in form and keeps the adjective's reading.
 *
 * WHEN IT FAILS: элегий prints [ɡɨj], or великий prints [kʲij] in the Stage reading. `tests/velar-adjectival.test.ts` pins both.
 */
interface VelarLookup { lemma?: string; pos?: string; allEntries?: ReadonlyArray<{ lemma?: string; l?: string; pos?: string; p?: string }> }

/** Names in -гий, -хий that the dictionary does not list. */
const NAMES: ReadonlySet<string> = new Set(['сергий', 'евтихий', 'пелагий']);

/** True where the ending is the adjective's. `lookup` is the dictionary's answer for a word. */
export function isVelarAdjective(word: string, lookup: (w: string) => VelarLookup | null): boolean {
  const w = word.toLowerCase();
  if (NAMES.has(w)) return false;
  if (/[сц]кий$/.test(w)) return true;
  const found = lookup(w);
  if (!found) {
    const nominative = lookup(w.slice(0, -1) + 'я'); // a genitive plural the dictionary leaves out
    return !(nominative?.pos === 'noun' || nominative?.pos === 'name');
  }
  const entries = found.allEntries?.length ? found.allEntries : [found];
  const noun = (e: { lemma?: string; l?: string; pos?: string; p?: string }) => {
    const pos = e.pos ?? e.p ?? '', lemma = (e.lemma ?? e.l ?? '').toLowerCase();
    return lemma.endsWith('ия') || ((pos === 'noun' || pos === 'name') && lemma === w);
  };
  return !entries.every(noun);
}

/**
 * Which part of the adjective's ending -кий, -гий, or -хий the letter at `index` is, or null. In the Stage reading the velar stays
 * hard and ⟨и⟩ is [ɨ] (Grayson 2012, pp. 301-303). русский keeps the modern, soft ending (p. 233).
 */
export function velarEndingRole(word: string, index: number, lookup: (w: string) => VelarLookup | null): 'velar' | 'i' | null {
  const start = word.length - 3;
  if (index !== start && index !== start + 1) return null;
  if (word === 'русский' || !/[кгх]ий$/.test(word) || !isVelarAdjective(word, lookup)) return null;
  return index === start ? 'velar' : 'i';
}
