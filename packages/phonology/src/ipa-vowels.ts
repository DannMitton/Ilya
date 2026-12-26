/**
 * WHICH IPA SYMBOLS ARE VOWELS: the one list (N.204, consolidation entry 36). The ten sung vowels of Russian (Mitton 2020, Fig. 4.2)
 * and ə, which the engine writes under its schwa option (`notation-preferences.ts`, `reducedVowel`). A leaf: it imports nothing.
 */
export const IPA_VOWELS: ReadonlySet<string> = new Set(['ɑ', 'a', 'o', 'ɛ', 'e', 'ɪ', 'i', 'ɨ', 'u', 'ʌ', 'ə']);

export const isIpaVowel = (char: string): boolean => IPA_VOWELS.has(char);
