/**
 * Consonant deletion in three- and four-letter clusters: the letters of a word that are written but not read.
 *
 * THE RULE (Grayson 2012, pp. 242 to 246, PDF pp. 258 to 262). "The consonant clusters below engage this principle and delete one
 * of their members in pronunciation" (p. 242), "presented in the form of reading rules, since phonemically the clusters are just
 * what they are" (p. 242). So the rule is by cluster, not by word: every word that carries one of the clusters below loses the
 * letter marked, unless an exception Grayson names takes it out. The clusters, with his readings and examples:
 *
 * Internal т or д not read (p. 243):
 *   стн /sn/, /sʲnʲ/   страстный /ˈstrɑ snɨj/, честнее /tʃʲɪ ˈsʲɲe jɪ/
 *   здн /zn/, /zʲɲ/    поздно /ˈpo znʌ/, поздний /ˈpo zʲɲij/
 *   стл /sʲlʲ/         счастливо /ʃʲʃʲɑ ˈsʲlʲi vʌ/ (/sɫ/ "seem rare")
 *   стц, здц /sts/     истца /is ˈtsɑ/, под уздцы /pʌd us ˈtsɨ/
 *   ндц [нтц] /nts/    голландцы /ɡɑ ˈɫɑn tsɨ/ (нтц "seems to exist only in artificially created words")
 *   рдц /rts/          сердце /ˈsʲɛr tsɨ/
 *   стск /sʲːkʲ/       марксистский /mʌrk ˈsʲi sʲːkʲij/
 *   ндск, нтск /ɲsʲkʲ/ голландский /ɡɑ ˈɫɑɲ sʲkʲij/, гигантский /ɡʲi ˈɡɑɲ sʲkʲij/, парламентский /pɑr ˈɫɑ mʲiɲ sʲkʲij/
 * First member not read (p. 246):
 *   лнц /nts/          солнце /ˈson tsɨ/
 *   вств /stv/         чувство /ˈtʃu stvʌ/, Здравствуйте /ˈzdrɑ stvuj tʲɪ/, безмолвствовать /bʲɪz ˈmoɫ stvʌ vɑtʲ/,
 *                      чувственный /ˈtʃu sʲtʲvʲɪ nːɨj/
 *
 * THE EXCEPTIONS, each from the page that names it:
 *   здн, p. 244: all three letters are read where без-, мез- or воз- meets the root дн- (дно, деньги): бездна /ˈbʲɛz dnɑ/,
 *     безмездный, безвозмездный, при бездне /prʲi ˈbʲɛzʲ dʲɲɪ/. Matched here as ⟨бездн⟩, ⟨мездн⟩, ⟨воздн⟩.
 *   стл, p. 245: all three letters are read in the roots стла- and костля-: стлать /stɫɑtʲ/, стлаться, постлать, костлявый.
 *   стл across a prefix (истлевать, растление): kept by inference from p. 244, not named by Grayson; see PREFIX_THEN_TL_ROOT.
 *   нтск, p. 245: /ɲsʲkʲ/ "is an exception that applies only to the words given in the example" (гигантский, парламентский);
 *     "in all other cases" it reads /ntsk/ (комендантский). So нтск deletes only in the stems гигантск- and парламентск-.
 *   лнц, p. 246: солнце "is a unique word"; a singer "will not come across the internal cluster of -лнц- in any other Russian word".
 *     So лнц deletes only in the stem солнц-.
 *   вств, p. 246: /stv/ "applies to all words using the -чувств-, здравств- or the -молвств- root stems"; хвастовство
 *     /xvʌ stɑ ˈfstvo/ and девственный /ˈdʲe fʲsʲtʲvʲɪ nːɨj/ "lie outside of this pronunciation group". So вств deletes only in
 *     those three stems.
 *
 * русский (p. 233; again p. 288): "pronounced with only a single /s/-phoneme, /ˈru sʲkʲij/", "in any declensional form". Not a
 * deletion cluster but the same kind of reading (a letter written, not read), so it lives here too: the second ⟨с⟩ is not read.
 *
 * WHAT THIS MODULE DOES NOT DECIDE. It names the silent letters only. Softness, voicing, and length come from the engine's own
 * rules applied to the letters that ARE read (`transcribe.ts` runs palatalization on the word without its silent letters), which is
 * what Grayson's "the clusters are just what they are" asks for: поздний reads as if spelled позний, so its з softens before
 * the soft н (/zʲɲ/), and уздцы reads as if spelled узцы, so its з devoices before ц (/s/).
 *
 * WHEN IT FAILS: a word with one of the clusters prints the deleted letter's sound, or a word an exception names loses a letter.
 * The unit tests in `tests/consonant-deletion.test.ts` pin every example word from pp. 233 and 243 to 246.
 */

/** Why a letter is not read: a deletion cluster (pp. 242 to 246) or the single ⟨с⟩ of русский (p. 233). */
import { singleGeminates } from './geminates';

export interface SilentLetter {
  /** The cluster as written, e.g. 'стн'; 'сс' for русский. */
  cluster: string;
  /** Grayson's page for the rule that silences it. */
  page: string;
  /** True for a doubled letter read as one consonant: русский's ⟨сс⟩ (p. 233) and the pairs of geminates.ts (pp. 228-231). */
  geminateSimplified: boolean;
  /** True for a letter a word leaves unread by tradition, not by a cluster rule: сейчас's ⟨й⟩ (Grayson p. 288, common-exceptions.ts). */
  byTradition?: boolean;
  /** True for сс single in a word root (класс, ссора; Grayson pp. 232-233, geminates.ts), not русский's suffix exception. */
  rootSingle?: boolean;
}

interface DeletionRule {
  cluster: string;
  /** Offset in the cluster of the letter not read. */
  silent: number;
  page: string;
  /** When given, the cluster deletes only where this returns true (an exception list or a closed set of stems). */
  applies?: (word: string, at: number) => boolean;
}

/** True where the cluster found at `at` sits inside one of the stems (the stem written around it, letter for letter). */
const inStems = (stems: readonly string[], cluster: string) => (word: string, at: number) =>
  stems.some((stem) => {
    const start = at - stem.indexOf(cluster);
    return start >= 0 && word.startsWith(stem, start);
  });
const outside = (stems: readonly string[], cluster: string) => {
  const inside = inStems(stems, cluster);
  return (word: string, at: number) => !inside(word, at);
};

/**
 * стл keeps its т where the ⟨с⟩ ends the prefix ис- or рас- and тл- begins the root тле-/тли- (тлеть, тлить): истлевать,
 * истлевший, растление, растлить, with не- before them too. INFERENCE, not Grayson's words: he names no such word. It is the
 * reasoning he gives for бездна on p. 244 (the cluster's letters sit on both sides of a prefix boundary, so all three are read),
 * applied to стл; the desk ruled it 2026-12-14 (the live build already read the т). No pronouncing dictionary was checked.
 * Anchored at the start of the word, so завистливый (за-вист-лив-) still loses its т. Searched across the dictionary's
 * 943,106 words: no other prefix ending in ⟨с⟩ (бес-, вос-, нис-, черес-) meets a root in тл- or тн-.
 */
const PREFIX_THEN_TL_ROOT = /^(?:не)?(?:ис|рас)$/;
const notAcrossPrefix = (word: string, at: number) => !PREFIX_THEN_TL_ROOT.test(word.slice(0, at + 1));

/** нтск deletes only in гигантск- and парламентск- (p. 245). */
const NTSK_STEMS = ['гигантск', 'парламентск'] as const;
/** лнц deletes only in солнц- (p. 246). */
const LNTS_STEMS = ['солнц'] as const;
/** вств deletes only in -чувств-, здравств-, -молвств- (p. 246). */
const VSTV_STEMS = ['чувств', 'здравств', 'молвств'] as const;
/** здн keeps its д where без-, мез- or воз- meets the root дн- (p. 244). */
const ZDN_KEPT = ['бездн', 'мездн', 'воздн'] as const;
/** стл keeps its т in the roots стла- and костля- (p. 245). */
const STL_KEPT = ['стла', 'костля'] as const;

/** Four-letter clusters first, so that a longer cluster is matched before a shorter one inside it. */
const RULES: readonly DeletionRule[] = [
  { cluster: 'стск', silent: 1, page: 'p. 243' },
  { cluster: 'ндск', silent: 1, page: 'p. 243' },
  { cluster: 'нтск', silent: 1, page: 'pp. 243, 245', applies: inStems(NTSK_STEMS, 'нтск') },
  { cluster: 'вств', silent: 0, page: 'p. 246', applies: inStems(VSTV_STEMS, 'вств') },
  { cluster: 'стн', silent: 1, page: 'p. 243' },
  { cluster: 'здн', silent: 1, page: 'pp. 243, 244', applies: outside(ZDN_KEPT, 'здн') },
  { cluster: 'стл', silent: 1, page: 'pp. 243, 245', applies: (w, at) => outside(STL_KEPT, 'стл')(w, at) && notAcrossPrefix(w, at) },
  { cluster: 'стц', silent: 1, page: 'p. 243' },
  { cluster: 'здц', silent: 1, page: 'p. 243' },
  { cluster: 'ндц', silent: 1, page: 'p. 243' },
  { cluster: 'нтц', silent: 1, page: 'p. 243' },
  { cluster: 'рдц', silent: 1, page: 'p. 243' },
  { cluster: 'лнц', silent: 0, page: 'p. 246', applies: inStems(LNTS_STEMS, 'лнц') },
  { cluster: 'цз', silent: 1, page: 'p. 223', applies: (w, at) => !/[еёиюяь]/.test(w[at + 2] ?? '') }, // Лао Цзы /ɫɑo ˈdzɨ/: the з voices the ц and merges into it; a soft з (байцзю) is not shown merging
];

/** русский in every form: the second ⟨с⟩ of the stem русск- is not read (p. 233). Not этрусский, which keeps /sʲː/ (p. 233). */
const RUSSKIJ = /^русск/;

/**
 * The letters of a lowercased word that are written but not read, by index in the word. Empty for most words.
 * ⟨ё⟩ is matched as written; none of the clusters or stems contain a vowel that ⟨ё⟩ could stand for.
 */
export function silentLetters(word: string): Map<number, SilentLetter> {
  const out = new Map<number, SilentLetter>();
  if (RUSSKIJ.test(word)) out.set(3, { cluster: 'сс', page: 'p. 233', geminateSimplified: true });
  for (const rule of RULES) {
    let at = word.indexOf(rule.cluster);
    while (at !== -1) {
      const index = at + rule.silent;
      const overlaps = [...rule.cluster].some((_, k) => out.has(at + k));
      if (!overlaps && (!rule.applies || rule.applies(word, at))) {
        out.set(index, { cluster: rule.cluster, page: rule.page, geminateSimplified: false });
      }
      at = word.indexOf(rule.cluster, at + 1);
    }
  }
  for (const [index, letter] of singleGeminates(word)) if (!out.has(index) && !out.has(index + 1)) out.set(index, letter); // pp. 228-231
  return out;
}
