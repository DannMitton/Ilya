/** POEM's own spelling on TEXT's page, where the singer chose it (Dann 2026-12-29). Only the Russian line changes: no sound, stress, or meaning reads it. */
import { withoutAcute } from '@ilya/dictionary';
import { splitIntoPreLines } from '$lib/pipeline';
import type { LineData } from '$lib/types';

/** `lines` of `text`, each word with the spelling it has in the text, whatever the page modernised or put a ё in. An accent typed over it goes. */
export function withSourceSpelling(lines: readonly LineData[], text: string): LineData[] {
	const entries = splitIntoPreLines(text.split('\n'));
	return lines.map((line, at) => ({
		...line,
		words: line.words.map((word) => ({ ...word, sourceSpelling: withoutAcute(entries[at]?.pieces[word.wordIndex] ?? word.cyrillic) })),
	}));
}
