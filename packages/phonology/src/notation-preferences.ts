/** The singer's choice of symbols, applied to the IPA as it is shown (out of `engine.ts`). */
import { renderGeminates } from './geminate-notation';

/** Notation display preferences — pure cosmetic transforms, never modify engine data */
export interface NotationPreferences {
  /** false = ʌ (Grayson default), true = ə */
  reducedVowel: boolean;
  /** false = nn (Grayson default), true = nː */
  geminate: boolean;
  /** false = ʃʲʃʲ (Grayson default), true = ʃʲː */
  shcha: boolean;
  /** false = ɲ (Grayson default), true = nʲ */
  palatalNasal: boolean;
  /** The app restores the reduced vowels itself (`lib/reconstitution.ts`), so `applyNotationPreferences` does not read this one */
  reconstitution: boolean;
}


export function applyNotationPreferences(
  ipa: string,
  prefs: NotationPreferences,
  includeGeminates: boolean = false,
): string {
  if (!ipa) return ipa;
  let result = ipa;

  if (prefs.reducedVowel) {
    result = result.replace(/ʌ/g, 'ə');
  }
  if (prefs.shcha) {
    result = result.replace(/ʃʲʃʲ/g, 'ʃʲː');
  }
  if (prefs.palatalNasal) {
    result = result.replace(/ɲ/g, 'nʲ');
  }
  // Every long consonant, doubled or with ː, one way throughout (geminate-notation.ts, lane 161)
  if (includeGeminates) result = renderGeminates(result, prefs.geminate ? 'mark' : 'doubled');

  return result;
}
