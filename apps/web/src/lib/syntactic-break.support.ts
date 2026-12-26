/**
 * Row 139's tests read the real dictionary and the real singer supplement, as
 * `components/Paper/provenance-icon.test.ts` does, so every IPA below is the engine's.
 */
import { processText } from '$lib/pipeline';
import type { WordStackData } from '$lib/types';


export const wordsOf = (text: string): WordStackData[] => processText(text).flatMap((l) => l.words);

/** Each word's printed IPA, as Text draws it. */
export const ipaOf = (text: string): string[] => wordsOf(text).map((w) => w.ipaDisplay);
