/**
 * Two readings of an unstressed ⟨а⟩ or ⟨я⟩ that depend on the word around it (Grayson 2012; lane 169, rulings of 2026-12-18).
 *
 * 1. The adjectival feminine ending -ая/-яя is always /ɑ jɑ/ (pp. 124, 266: "the adjectival, feminine ending -ая (always
 *    /ɑ jɑ/, in Russian lyric diction)"), and the reflexive participle keeps it before -ся (засмеявшаяся, pp. 266, 341).
 *    Not a verbal adverb (начиная /nɑ tʃʲi ˈnɑ jɪ/, бросая, p. 272) or a noun that is not adjectival (сарая): there я is an
 *    ordinary unstressed я, [jɪ] (p. 266). Without a dictionary entry the ending is read as adjectival.
 * 2. Unstressed а after ч or щ (pp. 101, 112, 128): before a hard consonant it is [ɪ] (часы /tʃɪ ˈsɨ/, в часы /f‿tʃɪ ˈsɨ/
 *    p. 22, человек); before a soft consonant or й it is /i/ before the stress (чадить /tʃʲi ˈdʲitʲ/, щавель p. 101;
 *    Чайковский /tʃʲi ˈkofʲ sʲkʲij/ pp. 32, 308, 310) and [ɪ] after it ("post-stress even when interpalatal", p. 112).
 *    The /j/ of a following е, ё, ю, я counts as soft ("including /j/", p. 101: чаёвничать, ворочаемся). Word-final
 *    and in a hyphenated word, the а keeps its usual reading. The rule names the letters ч and щ: сч read [ʃʲʃʲ] keeps
 *    [ɑ] (счастливо /ʃʲʃʲɑ ˈsʲlʲi vʌ/, p. 243). The й after that /i/ is not read before a consonant (Чайковский, p. 32;
 *    сейчас p. 288: "deleted due to the preceding, closed /i/ and the subsequent, palatalized" consonant).
 *
 * WHEN IT FAILS: красивая prints [jɪ], начиная [jɑ], or часы [tʃʲɑ]. `apps/web/src/lib/grayson-pass.pipeline.test.ts` pins each.
 */

interface Entry { pos?: string; p?: string; lemma?: string; l?: string }
export interface AyaLookup { pos?: string; lemma?: string; isHomograph?: boolean; allEntries?: unknown }
type Lookup = (word: string) => AyaLookup | null;

const entriesOf = (r: AyaLookup): Entry[] => (r.isHomograph && Array.isArray(r.allEntries) ? r.allEntries : [{ pos: r.pos, lemma: r.lemma }]);

/** True when the а or я at `charIndex` of `cleanWord` belongs to the adjectival ending -ая/-яя (with or without -ся). */
export function isAyaSuffixVowel(cleanWord: string, charIndex: number, lookup: AyaLookup | null, lookupStress: Lookup): boolean {
  const m = /(ая|яя)(ся)?$/.exec(cleanWord);
  if (!m || (charIndex !== m.index && charIndex !== m.index + 1)) return false;
  if (!lookup) return !m[2]; // -аяся needs the dictionary to know it is a participle
  return entriesOf(lookup).some((e) => {
    const pos = (e.pos ?? e.p ?? '').toLowerCase();
    const lemma = (e.lemma ?? e.l ?? '').toLowerCase();
    if (/(ть|ти|чь)(ся|сь)?$/.test(lemma)) return false; // a verbal adverb of an infinitive
    if (pos !== 'noun' && pos !== 'name') return true;
    if (/(ой|ый|ий)$/.test(lemma)) return true;
    // A noun in -ая is adjectival when it declines like an adjective: столовой, столовую (стая, стаи is not). The
    // accusative -ую/-юю is tried too, because ванной is also a form of ванна (lane 169, Fable review: ванная, прихожая).
    if (!/(ая|яя)$/.test(lemma)) return false;
    const stem = lemma.slice(0, -2), soft = lemma.endsWith('яя');
    return [soft ? 'ей' : 'ой', soft ? 'юю' : 'ую'].some((end) => {
      const g = lookupStress(stem + end);
      return g ? entriesOf(g).some((x) => (x.lemma ?? x.l ?? '').toLowerCase() === lemma) : false;
    });
  });
}

/**
 * The reading of an unstressed а after the letter ч or щ, or null when rule 2 does not apply. `jAt` is set when the й that
 * follows the /i/ is not read.
 */
export function chaReduced(
  cleanWord: string, chars: readonly string[], at: number, consonantAt: number, preStress: boolean, followedBySoft: boolean,
  isConsonant: (c: string) => boolean,
): { ipa: 'i' | 'ɪ'; jAt?: number } | null {
  const prev = chars[at - 1];
  if (chars[at] !== 'а' || (prev !== 'ч' && prev !== 'щ') || consonantAt < 0) return null;
  if (cleanWord.includes('-')) return null; // not in a hyphenated word: ча-ча-ча, ампер-час (its part keeps its own stress)
  const ipa = preStress && followedBySoft ? 'i' : 'ɪ';
  const after = chars[consonantAt + 1];
  return ipa === 'i' && chars[consonantAt] === 'й' && after !== undefined && isConsonant(after) ? { ipa, jAt: consonantAt } : { ipa };
}
