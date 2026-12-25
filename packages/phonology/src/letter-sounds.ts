/** The sung sound of one vowel or consonant letter, from its place and its neighbours (out of `engine.ts`). */
import { CONSONANT_IPA } from './letters';
import { ALWAYS_HARD, ALWAYS_SOFT } from './palatalization';
import { NO_STRESS, UNKNOWN_STRESS } from './stress-values';

/**
 * Where a vowel stands from the stress, as the rules read it and the word card names it. 'initial': an а or о that begins the word away
 * from the stress (p. 97). 'unstressed': a word known to have no stress of its own.
 */
export type VowelPosition = 'stressed' | 'pretonic' | 'initial' | 'posttonic-immediate' | 'remote' | 'unstressed';

export function getSyllablePosition(index: number, stressIndex: number): VowelPosition {
  if (index === stressIndex) return 'stressed';
  if (stressIndex === UNKNOWN_STRESS) return 'stressed'; // all vowels cardinal
  if (stressIndex === NO_STRESS) return 'unstressed';
  if (index === stressIndex - 1) return 'pretonic';
  // Grayson p. 266, fn. 306: immediate post-tonic а stays /ɑ/ to distinguish from о
  if (index === stressIndex + 1) return 'posttonic-immediate';
  return 'remote';
}

// Transcribe vowel based on position and palatal context
// Grayson Ch. 3: Fronting to [a] requires INTERPALATAL position (soft on both sides).
// Fronting to [e] is broader: preceded by soft OR always-hard (ж/ш/ц), AND followed by soft.
// These are separate code paths per Grayson Ch. 3 §4, pp. 104–107.
export function transcribeVowel(
  vowel: string,
  position: VowelPosition,
  isPrecededByPalatalized: boolean,
  isFollowedByPalatalized: boolean,
  precedingConsonant: string | null,
): string {
  vowel = vowel.toLowerCase();
  if (vowel === 'ё') return 'o'; // away from the main stress too: четырёхкратный /tʃɪ tɨ ˌrʲox ˈkrɑt nɨj/ (Grayson p. 50)

  // Interpalatal = preceded by soft C AND followed by soft C (Grayson p. 207)
  // Note: For word-initial position, the /j/ glide counts as "preceded by soft"
  const isInterpalatal = isPrecededByPalatalized && isFollowedByPalatalized;

  // Always-hard consonants ж, ш, ц (Grayson p. 102-103)
  const isAfterAlwaysHard = ALWAYS_HARD.has(precedingConsonant as string);

  if (position === 'stressed') {
    // а → [a] only when interpalatal (Grayson p. 104)
    if (vowel === 'а') return isInterpalatal ? 'a' : 'ɑ';
    if (vowel === 'о') return 'o';

    // RULE B: Stressed [e] allophone (Grayson Ch. 3 §4, pp. 106–107)
    // Broader than interpalatal: preceded by soft consonant OR always-hard
    // (ж/ш/ц), AND followed by soft consonant or /j/.
    // The always-hard trio qualify as preceding triggers even though they
    // never palatalize. Separate code path from bright [a] (which genuinely
    // requires interpalatal — the always-hard trio do NOT qualify there).
    if (vowel === 'е') {
      const ePrecededByEligible = isPrecededByPalatalized || isAfterAlwaysHard;
      return (ePrecededByEligible && isFollowedByPalatalized) ? 'e' : 'ɛ';
    }

    // и after ж/ш/ц → ɨ (Grayson p. 93-95)
    if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
    if (vowel === 'ы') return 'ɨ';
    if (vowel === 'у') return 'u';
    if (vowel === 'ю') return 'u';
    // я → [a] only when interpalatal (Grayson p. 104)
    if (vowel === 'я') return isInterpalatal ? 'a' : 'ɑ';

    // RULE A: -э- only checks FOLLOWING consonant for [e] (Grayson p. 207)
    // "-э- shifts from /ɛ/ to [e] when followed by a palatalized consonant"
    // (Note: -э- cannot follow soft consonants orthographically)
    if (vowel === 'э') return isFollowedByPalatalized ? 'e' : 'ɛ';
  } else {
    // а and о alone read the place. 'initial': they begin the word (p. 97). Right after the stress а stays [ɑ], so that блюда
    // /ˈblʲu dɑ/ is told from блюдо /ˈblʲu dʌ/ (p. 266, fn. 306); further away both are [ʌ] (pp. 109-112).
    const nearBefore = position === 'pretonic' || position === 'initial';
    if (vowel === 'а') return nearBefore || position === 'posttonic-immediate' ? 'ɑ' : 'ʌ';
    if (vowel === 'о') return nearBefore ? 'ɑ' : 'ʌ';
    // е after ж/ш/ц → ɨ (Grayson p. 102-103)
    // Interpalatal: /ɪ/ fronts to /i/ (Grayson p. 125, Ch. 3.7)
    if (vowel === 'е') return isAfterAlwaysHard ? 'ɨ' : (isInterpalatal ? 'i' : 'ɪ');
    // я is [ɪ] word-final too (Grayson pp. 266, 271-272, 285-286; reconstitution restores [ɑ])
    if (vowel === 'я' || vowel === 'э') return isInterpalatal ? 'i' : 'ɪ';
    // и after ж/ш/ц → ɨ (Grayson p. 102)
    if (vowel === 'и') return isAfterAlwaysHard ? 'ɨ' : 'i';
    if (vowel === 'ы') return 'ɨ';
    if (vowel === 'у' || vowel === 'ю') return 'u';
  }

  return vowel;
}

// The sung form of a consonant, given its softness from the palatalization map.
// The map is the only source of softness (palatalization.ts); nothing here re-derives it.
export function transcribeConsonant(consonant: string, soft: boolean): string {
  consonant = consonant.toLowerCase();
  const base = CONSONANT_IPA[consonant] || consonant;
  if (consonant === 'л') return soft ? 'lʲ' : 'ɫ';
  if (consonant === 'н' && soft) return 'ɲ';
  if (soft && !ALWAYS_SOFT.has(consonant)) {
    return consonant === 'ц' ? 'tʲsʲ' : base + 'ʲ'; // ц is soft only lexically: Grayson's tʲsʲ, tie bar omitted (pp. 168, 283-284)
  }
  return base;
}
