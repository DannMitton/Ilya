/**
 * Voicing inside a word: the pairs, the assimilation through a cluster, and the final devoicing (N.204, entry 33; out of `engine.ts`).
 */
import { isIpaVowel } from './ipa-vowels';

// Final consonant devoicing (Grayson Ch. 4 Sec. 4, pp. 199-202)
// "In Russian, as in German, final consonants are generally unvoiced,
// regardless of spelling. This does not apply to sonorants."
export const voicedToVoiceless = Object.freeze({
  'b': 'p',    // б → п (p. 199-200)
  'bʲ': 'pʲ',  // бь → пь
  'v': 'f',    // в → ф (p. 200)
  'vʲ': 'fʲ',  // вь → фь
  'd': 't',    // д → т (p. 201)
  'dʲ': 'tʲ',  // дь → ть
  'ɡ': 'k',    // г → к (p. 201) — note: гь does not occur
  'ɡʲ': 'kʲ',  // a softened г before a voiceless consonant: тягчайший /tʲikʲ ˈtʃʲaj ʃɨj/ (p. 241)
  'z': 's',    // з → с (p. 202)
  'zʲ': 'sʲ',  // зь → сь
  'ʒ': 'ʃ'     // ж → ш (p. 202) — ж never palatalizes, so жь also → ш
} as Record<string, string>);

// Reverse mapping for voicing (voiceless → voiced)
export const voicelessToVoiced = Object.freeze({
  'p': 'b',    // п → б
  'pʲ': 'bʲ',  // пь → бь
  'f': 'v',    // ф → в
  'fʲ': 'vʲ',  // фь → вь
  't': 'd',    // т → д
  'tʲ': 'dʲ',  // ть → дь
  'k': 'ɡ',    // к → г
  's': 'z',    // с → з
  'sʲ': 'zʲ',  // сь → зь
  'ʃ': 'ʒ',    // ш → ж
  'tʃ': 'dʒ', 'tʃʲ': 'dʒʲ', 'ts': 'dz' // ч, ц: алчба /ɑɫdʒʲ ˈbɑ/, начдив, Шварцберг /ˈʃvɑrd‿z bʲɪrk/ (p. 223); 'tʃ' + 'ʲ' in the segmenter
} as Record<string, string>);

// Sets for classification (Grayson Ch. 6 Sec. 1, pp. 213-214)
// Sonorants: "do not influence the voicing of preceding, unvoiced consonants
// and are never devoiced themselves in lyric diction"
export const sonorantIPA = new Set(['ɫ', 'l', 'lʲ', 'm', 'mʲ', 'n', 'nʲ', 'ɲ', 'r', 'rʲ', 'j']);

// Voiced obstruents (can trigger voicing of preceding consonants)
export const voicedObstruents = new Set(['b', 'bʲ', 'd', 'dʲ', 'ɡ', 'ɡʲ', 'z', 'zʲ', 'ʒ', 'ʒʲ', 'dʒː', 'dʒʲ', 'dz']);

// Regressive voicing assimilation within words (Grayson Ch. 6 Sec. 1, pp. 214-224)
// "The baseline approach to consonant clusters in Russian is to pronounce each
// consonant member in the cluster and to determine the voicing of all the
// consonants based upon the status of the last member of the cluster."
export function applyRegressiveVoicing(ipa: string): string {
  // Parse IPA into segments (consonants may be multi-char like tʃ, ʃtʃ, or have ʲ)
  const segments = parseIPASegments(ipa);
  if (segments.length < 2) return ipa;

  // Process clusters: find sequences of consonants
  // Note: stress marks (ˈ) can appear mid-cluster and must be preserved
  const result: string[] = [];
  let i = 0;

  while (i < segments.length) {
    const seg = segments[i];

    // If it's a vowel, just add it
    if (isIpaVowel(seg)) {
      result.push(seg);
      i++;
      continue;
    }

    // If it's a stress mark at start (before any consonant), just add it
    if (seg === 'ˈ') {
      result.push(seg);
      i++;
      continue;
    }

    // Found a consonant - collect the cluster (including any stress marks)
    const cluster: string[] = [seg];
    const stressPositions: number[] = []; // Track where stress marks appear in cluster
    let j = i + 1;
    while (j < segments.length && !isIpaVowel(segments[j])) {
      if (segments[j] === 'ˈ') {
        // Record position and skip for now (will reinsert after assimilation)
        stressPositions.push(cluster.length);
      } else {
        cluster.push(segments[j]);
      }
      j++;
    }

    // Apply voicing assimilation to this cluster (consonants only)
    let assimilated = cluster;
    if (cluster.length > 1) {
      assimilated = assimilateClusterVoicing(cluster);
    }

    // Reinsert stress marks at their original positions
    for (let k = stressPositions.length - 1; k >= 0; k--) {
      assimilated.splice(stressPositions[k], 0, 'ˈ');
    }

    result.push(...assimilated);
    i = j;
  }

  return result.join('');
}

// Parse IPA string into segments (handling multi-char consonants)
export function parseIPASegments(ipa: string): string[] {
  const segments: string[] = [];
  let i = 0;

  while (i < ipa.length) {
    // Check for multi-char consonants first (longest match)
    if (ipa.slice(i, i + 3) === 'ʃtʃ') {
      segments.push('ʃtʃ');
      i += 3;
    } else if (ipa.startsWith('tʃ', i) || ipa.startsWith('dʒː', i)) { // with the length of тш, дш, чш, дж, тж (p. 237) kept on: tʃː, dʒː
      const n = ipa[i + 2] === 'ː' ? 3 : 2; segments.push(ipa.slice(i, i + n));
      i += n;
    } else if ((ipa.startsWith('ts', i) && ipa[i + 2] !== 'ʲ') || ipa.startsWith('tʲsʲ', i)) { // t+sʲ (отсюда, p. 238) is two sounds; tʲsʲ: lexical ц (Grayson pp. 163, 168, 283-284)
      segments.push(ipa[i + 1] === 'ʲ' ? 'tʲsʲ' : 'ts');
      i += ipa[i + 1] === 'ʲ' ? 4 : 2;
    } else if (ipa[i + 1] === 'ʲ' && ipa[i + 2] === 'ː') {
      // Consonant + palatalization + length (e.g., ʃʲː)
      segments.push(ipa.slice(i, i + 3));
      i += 3;
    } else if (ipa[i + 1] === 'ʲ') {
      // Consonant + palatalization marker
      segments.push(ipa.slice(i, i + 2));
      i += 2;
    } else if (ipa[i + 1] === 'ː') {
      // Consonant + length marker (e.g., ʃː, ʒː)
      segments.push(ipa.slice(i, i + 2));
      i += 2;
    } else {
      segments.push(ipa[i]);
      i++;
    }
  }

  return segments;
}

// Assimilate voicing within a consonant cluster (Grayson p. 214-215)
// "the voicing of the entire cluster is that of the final member"
export function assimilateClusterVoicing(cluster: string[]): string[] {
  // Find the last non-sonorant, non-/v/ consonant - this is the "agent"
  let agentIndex = -1;
  for (let i = cluster.length - 1; i >= 0; i--) {
    const seg = cluster[i];
    if (sonorantIPA.has(seg)) continue;
    // /v/ is not an agent; ⟨ф⟩ is (подфарник, Grayson p. 214): here [f] comes only from ⟨ф⟩, ⟨в⟩ is still [v]
    if (seg === 'v' || seg === 'vʲ') continue;
    agentIndex = i;
    break;
  }

  // No agent found (all sonorants or /v/) - no assimilation
  if (agentIndex === -1) return cluster;

  const agent = cluster[agentIndex];
  const agentIsVoiced = voicedObstruents.has(agent);

  // Apply voicing/devoicing backwards from agent — sonorants block the chain
  const result = [...cluster];
  for (let i = agentIndex - 1; i >= 0; i--) {
    const seg = result[i];

    // Sonorants block assimilation — stop here (Grayson p. 213-214)
    if (sonorantIPA.has(seg)) break;

    if (agentIsVoiced) {
      // Voice the consonant if it's voiceless
      if (voicelessToVoiced[seg]) {
        result[i] = voicelessToVoiced[seg];
      }
    } else {
      // Devoice the consonant if it's voiced
      if (voicedToVoiceless[seg]) {
        result[i] = voicedToVoiceless[seg];
      }
    }
  }

  return result;
}

// Apply final devoicing to IPA string
export function applyFinalDevoicing(ipa: string): string {
  // Find the final consonant segment (may include palatalization marker)
  // Sonorants (ɫ, lʲ, m, mʲ, n, ɲ, r, rʲ, j) are never devoiced
  const sonorantPattern = /[ɫmnrj]ʲ?$/;
  if (sonorantPattern.test(ipa)) {
    return ipa; // Sonorants don't devoice
  }

  // Remove any trailing spaces for matching
  const trimmedIpa = ipa.trimEnd();

  // Check for voiced consonants at end and replace
  for (const [voiced, voiceless] of Object.entries(voicedToVoiceless)) {
    if (trimmedIpa.endsWith(voiced)) {
      // The whole final cluster devoices: въезд /vjɛst/ (Grayson pp. 194, 201, 214); a vowel or sonorant stops it.
      const head = parseIPASegments(trimmedIpa.slice(0, -voiced.length));
      for (let k = head.length - 1; k >= 0 && !(isIpaVowel(head[k]) || head[k] === 'ˈ' || sonorantIPA.has(head[k])); k--) head[k] = voicedToVoiceless[head[k]] ?? head[k];
      return head.join('') + voiceless;
    }
  }

  return ipa;
}
