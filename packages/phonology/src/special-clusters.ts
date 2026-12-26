/** Groups of letters read as one sound or by a rule of their own, found in a word before it is read letter by letter (out of `engine.ts`). */
import { chnAsShn, CHTO_DERIVATIVES } from './common-exceptions';
import { adjustLongClusters, LONG_CLUSTERS } from './long-clusters';
import { SHCHA_CLUSTERS } from './shcha-clusters';

/** Special cluster match info */
export interface SpecialClusterInfo {
  startIndex: number;
  endIndex: number;
  cluster: string;
  ipa: string;
}

// Special consonant clusters (Grayson p. 225-247)
// These are detected and transcribed as units before letter-by-letter processing
export const SPECIAL_CLUSTERS: Readonly<Record<string, string>> = {
  ...SHCHA_CLUSTERS, ...LONG_CLUSTERS, // сч зч жч стч здч ссч → ʃʲʃʲ, longest first (shcha-clusters.ts; p. 236); тш дш чш тж дж тц дц (long-clusters.ts; pp. 237-238)
  // Sibilant mergers (Grayson pp. 235-236)
  'сш': 'ʃː',     // с + ш → long unvoiced postalveolar (p. 235)
  'зш': 'ʃː',     // з + ш → long unvoiced postalveolar (devoices, p. 235)
  'сж': 'ʒː',     // с + ж → long voiced postalveolar (voices, p. 236)
  'зж': 'ʒː',     // з + ж → long voiced postalveolar (p. 236)
};

// Reflexive verb suffix clusters (Grayson p. 237-238)
// "The clusters -тс-/-дс- and -тьс-/-дьс- resemble /ts/ but have an elongated stop"
// These are ONLY checked at word end (suffix position)
// The consonants only, before a word-final я: the я is its own vowel entry, [ʌ] (reflexive.ts)
const REFLEXIVE_SUFFIXES: Readonly<Record<string, string>> = {
  'тьс': 'tːs', 'дьс': 'tːs',  // купаться → /kuˈpɑtːsʌ/; Уладься! /u ˈɫɑ tːsʌ/ (p. 238)
  'тс': 'tːs', 'дс': 'tːs',   // боится → /bɑˈitːsʌ/; -дся (p. 238)
};

// Word-specific cluster overrides (p. 239-240)
const WORD_CLUSTERS: Readonly<Record<string, Record<string, string>>> = {
  'что': { 'чт': 'ʃt' },
  'чтоб': { 'чт': 'ʃt' },
  'чтобы': { 'чт': 'ʃt' },
  'ничто': { 'чт': 'ʃt' },
  ...CHTO_DERIVATIVES, // что-то, что-нибудь, что-либо, кое-что (common-exceptions.ts; Grayson p. 240)
  // Consonant deletion (стн, здн, рдц, лнц, вств, and the rest) and русский's single /s/ are rules, not word entries here:
  // consonant-deletion.ts (Grayson pp. 233, 242-246).
};

/** Every special cluster in a word, in order: the word's own first, then a reflexive ending, then the general ones. */
export function findSpecialClusters(word: string): SpecialClusterInfo[] {
  const cleanWord = word.toLowerCase();
  const clusters: SpecialClusterInfo[] = [];

  // Check word-specific clusters first (higher priority)
  const wordOverrides = WORD_CLUSTERS[cleanWord] ?? chnAsShn(cleanWord); // скучно, конечно, булочная (common-exceptions.ts; Grayson pp. 239, 294)
  if (wordOverrides) {
    for (const [cluster, ipa] of Object.entries(wordOverrides)) {
      let idx = cleanWord.indexOf(cluster);
      while (idx !== -1) {
        clusters.push({
          startIndex: idx,
          endIndex: idx + cluster.length - 1,
          cluster: cluster,
          ipa: ipa
        });
        idx = cleanWord.indexOf(cluster, idx + 1);
      }
    }
  }

  // Check reflexive suffixes (only at word end)
  for (const [suffix, ipa] of Object.entries(REFLEXIVE_SUFFIXES)) {
    if (cleanWord.endsWith(suffix + 'я')) {
      const startIdx = cleanWord.length - 1 - suffix.length;
      clusters.push({
        startIndex: startIdx,
        endIndex: cleanWord.length - 2,
        cluster: suffix,
        ipa: ipa
      });
      break; // Only one reflexive suffix per word
    }
  }

  // Check universal clusters
  for (const [cluster, ipa] of Object.entries(SPECIAL_CLUSTERS)) {
    let idx = cleanWord.indexOf(cluster);
    while (idx !== -1) {
      // Skip if already covered
      const alreadyCovered = clusters.some(c =>
        (idx >= c.startIndex && idx <= c.endIndex) ||
        (idx + cluster.length - 1 >= c.startIndex && idx + cluster.length - 1 <= c.endIndex)
      );
      if (!alreadyCovered) {
        clusters.push({
          startIndex: idx,
          endIndex: idx + cluster.length - 1,
          cluster: cluster,
          ipa: ipa
        });
      }
      idx = cleanWord.indexOf(cluster, idx + 1);
    }
  }

  return adjustLongClusters(clusters.sort((a, b) => a.startIndex - b.startIndex), cleanWord); // джаз keeps one affricate; отцветать (long-clusters.ts)
}
