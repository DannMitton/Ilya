/**
 * Two-letter clusters that read as one LONG consonant (Grayson 2012, pp. 237-238).
 *
 * 1. The clusters that read as one long hushing affricate (Grayson 2012, p. 237, PDF p. 253, "Two- and Three-Letter Clusters that Read
 * Like another Consonant or Cluster", continued):
 *
 *   ТШ, ДШ, ЧШ  /tʃː/  ветшать /vʲɪ ˈtʃːɑ tʲ/, младший /ˈmɫɑ tʃːij/, лучший /ˈɫu tʃːij/, под шапкой /pɑtʃ ˈʃɑp kʌj/
 *   ДЖ, ТЖ      [dʒː]  поджёг /pɑ ˈdʒːok/, отжил /ˈo dʒːiɫ/, под жакет /pʌdʒ ʒɑ ˈkɛt/
 *
 * "The clusters /tʃː/ and [dʒː] are unpalatalized and are boundaries to palatalization" (p. 237, note). Before this module the engine
 * printed the two letters one after the other, with no length (младший ˈmɫɑtʃ ɨj, поджёг pɑd ˈʒok), and лучший with a soft ч
 * (ˈɫutʃʲ ʃɨj).
 *
 * 2. ТЦ, ДЦ /tːs/ (p. 238, PDF p. 254): "treated like unpalatalized /ts/ (-ц-)" with "an elongated stop on the /t/-portion":
 *   отца /ɑ ˈtːsɑ/, молодцы /mʌ ɫɑ ˈtːsɨ/. The exception Grayson names is the derivative of цвет, where ц is soft (p. 168):
 *   отцветать /ɑ tʲːsʲvʲɪ ˈtɑtʲ/. Every тц or дц before the root цвет reads /tʲːsʲ/ here (отцвёл): DESK INFERENCE from his one
 *   example. Before this module the engine printed two segments, [t] then [ts] (ɑt ˈtsɑ), and [ttʲsʲ] in отцветать.
 *   ТС, ДС (отсюда, подсказка) stay two sounds, /t-s/ (p. 238); the reflexive -тся, -ться are engine.ts's reflexiveSuffixes.
 *
 * NOT HERE: ТЧ, ДЧ /tʲːʃʲ/ (вотчина, подчас). The engine already prints [tʲtʃʲ], a soft stop before the soft affricate, which is the
 * same double-stopped sound: Grayson treats a doubled symbol and a length mark as interchangeable (p. 226).
 *
 * A word that BEGINS with ⟨дж⟩ (джаз, джунгли) is a loanword with one affricate, not a junction of two consonants, so the cluster is
 * not read there: every example Grayson gives is a junction inside the word or across a preposition. DESK INFERENCE from his examples.
 *
 * WHEN IT FAILS: one of the words above prints [tʃ] or [dʒ] without the length, or a soft [tʃʲ] in лучший; a word that begins with
 * дж prints [dʒː]; отца prints [t ts]. `tests/long-clusters.test.ts` pins Grayson's examples.
 */
import { silentLetters } from './consonant-deletion';
import type { SpecialClusterInfo } from './engine';

/** ⟨тш⟩, ⟨дш⟩, ⟨чш⟩ as /tʃː/, ⟨дж⟩, ⟨тж⟩ as [dʒː] (p. 237), and ⟨тц⟩, ⟨дц⟩ as /tːs/ (p. 238), spread into the engine's special clusters. */
export const LONG_CLUSTERS: Readonly<Record<string, string>> = {
  'тш': 'tʃː',
  'дш': 'tʃː',
  'чш': 'tʃː',
  'дж': 'dʒː',
  'тж': 'dʒː',
  'тц': 'tːs',
  'дц': 'tːs',
};

/**
 * The word's special clusters, adjusted: a ⟨дж⟩ that begins the word is dropped (a loanword's single affricate); a long cluster whose
 * first letter is silent is dropped (сердце, рдц: the д is not read, p. 242, so ц is read alone); ⟨тц⟩, ⟨дц⟩ before the root цвет read
 * soft, /tʲːsʲ/ (отцветать, p. 238).
 */
export function adjustLongClusters<T extends Pick<SpecialClusterInfo, 'startIndex' | 'endIndex' | 'cluster' | 'ipa'>>(clusters: T[], word: string): T[] {
  const silent = silentLetters(word);
  return clusters
    .filter((c) => !(c.startIndex === 0 && c.cluster === 'дж') && !(c.cluster in LONG_CLUSTERS && silent.has(c.startIndex)))
    .map((c) => ((c.cluster === 'тц' || c.cluster === 'дц') && /^цвет/.test(word.slice(c.endIndex)) ? { ...c, ipa: 'tʲːsʲ' } : c));
}
